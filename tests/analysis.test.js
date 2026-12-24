'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
const {analyze,readCSV,csv,stats,inputs,fmt}=require('../src/engine.js');
const report=require('../src/report.js');
const base={run:'T1',power_W:12,speed_mm_s:20,diameter_mm:0.5,length_mm:100,feed_g_min:0.3,resistance_ohm:85};
const calc=overrides=>analyze({...base,...overrides});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10, a+' != '+b);
const example='examples/synthetic.csv';
const sample=fs.readFileSync(example,'utf8');
test('incident energy for a 100 mm pass',()=>{
  const r=calc();
  close(r.time_s,5);close(r.line_J_mm,.6);close(r.area_J_mm2,1.2);close(r.energy_J,60);
});
test('g/min converts to mg per track, length and area',()=>{
  const r=calc();
  close(r.feed_mg,25);close(r.feed_mg_mm,.25);close(r.feed_mg_mm2,.5);
});
test('doubling speed halves line energy, time and mass',()=>{
  for(const key of ['line_J_mm','time_s','feed_mg','area_J_mm2']) close(calc({speed_mm_s:40})[key],calc()[key]/2);
});
test('diameter affects area energy but not line energy',()=>{
  const r=calc({diameter_mm:1});close(r.line_J_mm,.6);close(r.area_J_mm2,.6);
});
test('energy and mass balance across multiple scales',()=>{
  for(const n of [.1,1,1.25,10,250]) {
    const r=calc({speed_mm_s:n});
    close(r.energy_J,r.line_J_mm*r.length_mm);close(r.feed_mg,r.time_s*r.feed_g_min*1000/60);
  }
});
test('missing powder data propagate to all powder results',()=>{
  const r=calc({feed_g_min:''});
  for(const key of ['feed_mg','feed_mg_mm','feed_mg_mm2']) assert.equal(r[key],null);
});
test('zero feed and measured zero are real values',()=>{
  const r=calc({feed_g_min:0,resistance_ohm:0});assert.equal(r.feed_mg,0);
  assert.deepEqual(stats([r,calc({resistance_ohm:null}),calc({resistance_ohm:80})]),{n:2,mean:40,min:0,max:80});
});
test('no readings is distinct from a zero mean',()=>{
  assert.equal(stats([calc({resistance_ohm:''})]).mean,null);assert.equal(fmt(null),'—');
});
test('invalid inputs never yield a partial result',()=>{
  for(const key of inputs.slice(1,5)) for(const value of [0,null,'','x',-1,'Infinity','1e-999']) assert.throws(()=>calc({[key]:value}));
  for(const key of inputs.slice(5)) for(const value of [-1,'NaN','0x10','1e-999']) assert.throws(()=>calc({[key]:value}));
  assert.throws(()=>calc({speed_mm_s:1e-310}));
});
test('reject invalid identifiers and allow international text',()=>{
  for(const run of ['','<b>','-5','@x','=3+2','+SUM(1)','a,b','a\nb','x'.repeat(41)]) assert.throws(()=>calc({run}));
  assert.equal(calc({run:'Prüfung 2'}).run,'Prüfung 2');
});
test('full precision CSV round trip, with zero and blanks',()=>{
  const rows=[...readCSV(sample),calc({feed_g_min:null,resistance_ohm:0})];
  assert.equal(rows.length,13);assert.deepEqual(readCSV(csv(rows)),rows);
});
test('optional headers, reordered columns, quoted headers and decimal commas',()=>{
  const [r]=readCSV('\uFEFF"power_W";run;length_mm;speed_mm_s;diameter_mm\r\n12,5;A;100;25;0,8');
  assert.equal(r.line_J_mm,.5);assert.equal(r.resistance_ohm,null);
});
test('stored derived values are recomputed',()=>{
  const [r]=readCSV(csv([calc()]).replace(',0.6,',',999,'));
  assert.equal(r.line_J_mm,.6);
});
test('duplicates, bad columns and empty CSVs fail clearly',()=>{
  assert.throws(()=>readCSV(sample+'\nA01,8,25,0.8,100,0.3,124'),/Duplicate/);
  assert.throws(()=>readCSV(sample.replace('power_W','power_kW')),/column/);
  assert.throws(()=>readCSV(inputs.join(',')),/data row/);
  assert.throws(()=>readCSV(sample+'\nXX,12,3'),/column count/);
});
test('dataset limits',()=>{
  assert.throws(()=>readCSV(' '.repeat(2000001)),/2 MB/);
  assert.throws(()=>readCSV(inputs.join(',')+'\n'+Array.from({length:1001},(_,i)=>'X'+i+',1,1,1,1,,').join('\n')),/1000/);
});
test('HTML report escapes labels and records methods',()=>{
  const html=report([calc()],'<script>',require('../src/engine.js'));
  assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));assert.match(html,/60v/);
});
test('CLI emits valid JSON, CSV and HTML',()=>{
  const run=format=>spawnSync(process.execPath,['cli.js',example,format],{encoding:'utf8'}).stdout;
  assert.equal(JSON.parse(run('json')).summary.n,12);
  assert.equal(readCSV(run('csv')).length,12);assert.match(run('html'),/synthetic.csv/);
});
test('CLI rejects a missing file',()=>{
  assert.equal(spawnSync(process.execPath,['cli.js','no-such-data.csv']).status,1);
});
test('workbench script parses with example embedded',()=>{
  const html=fs.readFileSync('OpenLaser.html','utf8');
  assert.doesNotMatch(html,/__EXAMPLE_CSV__|<script src=/);
  new (require('node:vm').Script)(html.split('<script>')[1].split('</script>')[0]);
});
