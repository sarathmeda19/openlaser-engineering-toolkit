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
const {compare,resistanceStats,heatmap}=require('../src/engine.js');
test('sample spread uses n-1 and skips missing readings',()=>{
  const s=resistanceStats([80,82,84,null].map(resistance_ohm=>calc({resistance_ohm})));
  close(s.sd,2);assert.equal(s.n,3);close(s.mean,82);
});
test('sample spread needs two observations, including zero',()=>{
  assert.equal(resistanceStats([]).sd,null);
  assert.equal(resistanceStats([calc()]).sd,null);
  assert.equal(resistanceStats([calc(),calc()]).sd,0);
});
test('uncertainty propagation uses independent standard inputs',()=>{
  const r=calc({u_power_W:.36,u_speed_mm_s:.8,u_diameter_mm:.06});
  close(r.u_line_J_mm,.03);close(r.u_area_J_mm2,.156);
  assert.deepEqual(readCSV(csv([r])),[r]);
});
test('absent uncertainty is distinct from known zero',()=>{
  assert.equal(calc().u_line_J_mm,null);
  const r=calc({u_power_W:0,u_speed_mm_s:0});
  assert.equal(r.u_line_J_mm,0);assert.equal(r.u_area_J_mm2,null);
  assert.equal(calc({u_speed_mm_s:0,u_diameter_mm:.001}).u_area_J_mm2,null);
});
test('uncertainty validation rejects negatives and nonfinite numbers',()=>{
  for(const key of ['u_power_W','u_speed_mm_s','u_diameter_mm']) {
    for(const n of [-1,Infinity,'abc']) assert.throws(()=>calc({[key]:n}));
  }
});
test('comparison uses the first row as the denominator',()=>{
  const r=compare(calc({speed_mm_s:25}),calc(),'line_J_mm');
  close(r.percent,25);close(r.delta,.12);
  assert.equal(compare(calc({feed_g_min:0}),calc(),'feed_mg').percent,null);
  assert.equal(compare(calc(),calc({feed_g_min:null}),'feed_mg').delta,null);
});
test('heatmap preserves sparse combinations and groups repeated settings',()=>{
  const grid=heatmap([calc({resistance_ohm:80}),calc({resistance_ohm:84}),calc({speed_mm_s:25,power_W:8})]);
  assert.deepEqual(grid.powers,[8,12]);assert.deepEqual(grid.speeds,[20,25]);
  assert.equal(grid.cells.size,2);assert.ok(!grid.cells.has('8|20'));
  const cell=grid.cells.get('12|20');
  close(cell.mean,82);close(cell.sd,Math.sqrt(8));assert.equal(cell.mixed,false);
});
test('heatmap flags mixed geometry and never imputes missing resistance',()=>{
  const grid=heatmap([calc({resistance_ohm:null}),calc({resistance_ohm:null,length_mm:150})]);
  const c=grid.cells.get('12|20');assert.equal(c.mixed,true);assert.equal(c.mean,null);close(c.line,.6);
});
test('report includes standard uncertainties when supplied',()=>{
  const html=report([calc({u_power_W:.36,u_speed_mm_s:.8,u_diameter_mm:.06})],'demo',require('../src/engine.js'));
  assert.match(html,/Standard uncertainties/);assert.match(html,/0.156/);assert.match(html,/Sample SD/);
});
const {gaussian}=require('../src/engine.js');
test('Gaussian center and relative intensity at w',()=>{
  const center=gaussian(12,.8,0), edge=gaussian(12,.8,.4);
  close(center.radius,.4);close(center.peak,150/Math.PI);close(center.local,center.peak);
  close(center.contained,0);close(edge.relative,Math.exp(-2));close(edge.contained,1-Math.exp(-2));
});
test('beam symmetry, power and area scaling',()=>{
  close(gaussian(12,.8,.2).local,gaussian(12,.8,-.2).local);
  close(gaussian(24,.8).peak,2*gaussian(12,.8).peak);
  close(gaussian(12,1.6).peak,gaussian(12,.8).peak/4);
});
test('Gaussian profile integrates to supplied power',()=>{
  let integral=0;
  for(let i=0;i<10000;i++){const r=(i+.5)*.0002;integral+=gaussian(12,.8,r).local*2*Math.PI*r*.0002}
  assert.ok(Math.abs(integral-12)<.00001);
});
test('invalid beam parameters fail explicitly',()=>{
  for(const args of [[0,1],[1,-1],[1,0],[1,1,Infinity],[NaN,1]]) assert.throws(()=>gaussian(...args));
});
test('German report formats numbers and preserves identifiers',()=>{
  const r=calc({run:'Control.2',u_power_W:.36,u_speed_mm_s:.8,u_diameter_mm:.06});
  const html=report([r],'Test',require('../src/engine.js'),true);
  assert.match(html,/lang="de"/);assert.match(html,/Standardunsicherheiten/);
  assert.match(html,/0,156/);assert.match(html,/Control\.2/);
});
test('static navigation and SVG definitions have distinct IDs',()=>{
  const markup=fs.readFileSync('src/index.html','utf8');
  const ids=[...markup.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const match of markup.matchAll(/<a [^>]*href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]));
});
