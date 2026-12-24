'use strict';
const sample='__EXAMPLE_CSV__';
const $=id=>document.getElementById(id);
const {inputs,uncertaintyInputs,analyze,readCSV,fmt,csv,MAX_RUNS}=Laser;
const fields=[
  ['Run ID',''],['Laser power','W'],['Scan speed','mm/s'],['Spot diameter','mm'],
  ['Track length','mm'],['Powder feed','g/min'],['Resistance','Ω']
];
let unsaved=false;
window.addEventListener('beforeunload',event=>{
  if(unsaved||dirty){event.preventDefault();event.returnValue=true}
});
let rows=readCSV(sample),dataset='Synthetic example',editing=null,draft=null,dirty=false,notice;
const dialog=$('modal');
$('fields').innerHTML=fields.map(([name,unit],i)=>`<label>${name}${i>4?'<small>Optional</small>':''}
<span class="control"><input id="${inputs[i]}" ${i?'inputmode="decimal"':'maxlength="40"'} autocomplete="off" ${i<5?'required':''}><span class="unit">${unit}</span></span></label>`).join('');
const uLabels=['Power (W)','Speed (mm/s)','Diameter (mm)'];
const entryKeys=[...inputs,...uncertaintyInputs];
$('uInputs').innerHTML=uncertaintyInputs.map((key,i)=>
  `<label>${uLabels[i]}<input id="${key}" inputmode="decimal" autocomplete="off" placeholder="Unknown"></label>`).join('');
function show(title,html) {
  $('modalHeading').textContent=title;
  $('content').innerHTML=html;
  if(!dialog.open) dialog.showModal();
}
$('close').onclick=()=>dialog.close();
function confirmAction(title,msg,button,fn) {
  show(title,'<p>'+msg+'</p><button id="proceed" class="wide primary">'+button+'</button><button id="cancel" class="wide">Cancel</button>');
  $('proceed').onclick=()=>{dialog.close();fn()};
  $('cancel').onclick=()=>dialog.close();
  $('cancel').focus();
}
function flash(msg) {
  $('toast').textContent=msg;clearTimeout(notice);
  notice=setTimeout(()=>$('toast').textContent='',3200);
}
function download(name,data,type) {
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function nextID(){
  let i=1;
  const ids=new Set(rows.map(r=>r.run));
  while(ids.has('R'+String(i).padStart(2,'0'))) i++;
  return 'R'+String(i).padStart(2,'0');
}
function loadForm(row=null) {
  editing=row;
  const base=row||{...((dataset==='Synthetic example'&&rows[4])||rows.at(-1)),run:nextID(),resistance_ohm:null};
  if(!row) uncertaintyInputs.forEach(k=>base[k]=null);
  entryKeys.forEach(k=>$(k).value=base[k]??'');
  $('uncertainties').open=uncertaintyInputs.some(k=>base[k]!=null);
  dirty=false;
  $('reset').textContent=editing?'Cancel edit':'Reset';
  $('save').innerHTML=editing?'Update run':'<svg><use href="#plus"/></svg>Add run';
  update();
}
function update() {
  let message='';
  draft=null;
  try {
    draft=analyze(Object.fromEntries(entryKeys.map((k,i)=>[k,i?$(k).value.replace(',','.') : $(k).value])));
    if(rows.some(r=>r!==editing&&r.run===draft.run)) message='That ID is in use. Choose another or edit the existing run.';
    if(!editing && rows.length>=MAX_RUNS) message='Dataset full. Export before starting a new one.';
  } catch(e) {message=e.message;uncertaintyInputs.forEach((k,i)=>message=message.replace(k,uLabels[i]+' uncertainty'));fields.forEach(([label],i)=>message=message.replace(inputs[i],label))}
  $('save').disabled=!!message;
  $('validation').textContent=dirty?message:'';
  $('active').textContent=(editing?'Editing':'Live preview')+(draft?' · '+draft.run:'');
  const metrics={line:'line_J_mm',area:'area_J_mm2',time:'time_s',energy:'energy_J',feed:'feed_mg_mm',mass:'feed_mg'};
  for(const [el,key] of Object.entries(metrics)) $(el).textContent=fmt(draft?.[key]);
  $('uPreview').textContent='u(line) '+fmt(draft?.u_line_J_mm,5)+' J/mm · u(area) '+fmt(draft?.u_area_J_mm2,5)+' J/mm²';
  $('svgPower').textContent=fmt(draft?.power_W)+' W';
  $('svgSpeed').textContent=fmt(draft?.speed_mm_s)+' mm/s';
  $('particles').innerHTML=draft?.feed_g_min?Array.from({length:42},(_,i)=>
    '<circle cx="'+(131+i*1.78)+'" cy="'+(91+i*1.25+Math.sin(i*37)*(4+i*.12))+'" r="'+(i%3*.45+.65)+'"/>').join(''):'';
  draw();
}
$('settings').oninput=()=>{dirty=true;update()};
$('settings').onsubmit=e=>{
  e.preventDefault();update();
  if(!draft||$('save').disabled) return;
  const saved=draft;unsaved=true;
  if(editing) rows[rows.indexOf(editing)]=saved; else rows.push(saved);
  if(dataset==='Synthetic example') dataset='Edited example';
  render();loadForm();
  entryKeys.forEach((k,i)=>{if(i && i<6) $(k).value=saved[k]??''});
  update();flash(saved.run+' saved to the experiment log');
};
$('reset').onclick=()=>loadForm();

const views=[
 ['line_J_mm','resistance_ohm','Line energy (J/mm)','Resistance (Ω)'],
 ['speed_mm_s','power_W','Scan speed (mm/s)','Power (W)'],
 ['line_J_mm','feed_mg_mm','Line energy (J/mm)','Powder (mg/mm)']
];
function draw(){
  const [x,y,xName,yName]=views[$('plotType').selectedIndex];
  const points=rows.filter(r=>r[x]!=null&&r[y]!=null);
  const el=$('graph'),w=Math.max(265,el.clientWidth),h=w<450?225:205;
  const preview=draft&&draft[y]!=null&&draft[x]!=null&&dirty;
  const all=preview?points.concat(draft):points;
  $('caption').textContent=points.length+' saved points'+(preview?' · Orange ring shows unsaved inputs':'')+
    (points.length<rows.length?' · Missing values omitted':'');
  if(!all.length) {
    el.innerHTML='<p>Add a run with '+(y==='resistance_ohm'?'measured resistance':y==='feed_mg_mm'?'a powder feed value':'power and speed')+' to see it here.</p>';return;
  }
  const axes=(key,start,end,ticks)=>{
    const data=all.map(r=>r[key]),low=Math.min(...data),hi=Math.max(...data);
    const padding=(hi-low)*.06 || Math.abs(low)*.1 || 1;
    const min=Math.max(0,low-padding),max=Math.min(Number.MAX_VALUE,hi+padding);
    const map=n=>max===min?(start+end)/2:start+(n-min)/(max-min)*(end-start);
    const interval=(max-min)/ticks;
    const base=10**Math.floor(Math.log10(interval));
    const step=[1,2,2.5,5,10].map(v=>base*v).find(v=>v>=interval) || interval;
    const labels=[];
    if(step>0) {
      const first=Math.ceil(min/step);
      for(let i=0;i<=ticks+1;i++){
        const value=(first+i)*step;
        if(value>max) break;
        labels.push([map(value),fmt(value,Math.max(0,Math.min(12,1-Math.floor(Math.log10(step)))))]);
      }
    }
    return {map,labels};
  };
  const top=15,bottom=h-48,left=w<450?60:76,right=w-28;
  const X=axes(x,left,right,w<450?3:6),Y=axes(y,bottom,top,4);
  let marks='';
  for(const [v,label] of Y.labels) marks+=`<path d="M${left} ${v}H${right}" stroke="#dce5eb" stroke-dasharray="4 4"/><text x="${left-9}" y="${v+4}" text-anchor="end">${label}</text>`;
  for(const [v,label] of X.labels) marks+=`<text x="${v}" y="${bottom+19}">${label}</text>`;
  const dot=(r,i)=>`<circle cx="${X.map(r[x])}" cy="${Y.map(r[y])}" r="${i===points.length?8:5.8}" fill="${i===points.length?'none':'#00897c'}" stroke="${i===points.length?'#e46527':'white'}" stroke-width="2" data-point="${i}"><title>${r.run} · ${fmt(r[x])}, ${fmt(r[y])}</title></circle>`;
  el.innerHTML=`<svg role="img" aria-label="${yName} against ${xName}. Values in the experiment log." viewBox="0 0 ${w} ${h}" font-size="12" fill="#54697c" text-anchor="middle">${marks}
  <text x="${(left+right)/2}" y="${h-4}" font-size="13">${xName}</text>
  <text transform="translate(12 ${(top+bottom)/2}) rotate(-90)" font-size="13">${yName}</text>${all.map(dot).join('')}</svg>`;
  el.querySelectorAll('circle').forEach((circle,i)=>{
    const r=all[i];
    circle.style.cursor='pointer';
    circle.onpointerenter=circle.onclick=()=>{
      $('caption').textContent=(i===points.length?'Preview · ':'')+r.run+' · '+xName+' '+fmt(r[x])+' · '+yName+' '+fmt(r[y]);
    };
  });
}
$('plotType').onchange=draw;
new ResizeObserver(draw).observe($('graph'));

function render() {
  refreshAnalysis();
  $('dataset').textContent=dataset;
  $('count').textContent=rows.length+' saved run'+(rows.length===1?'':'s');
  const s=Laser.resistanceStats(rows);
  $('summary').textContent=s.n?s.n+(s.n===1?' resistance reading':' resistance readings')+' · Mean '+fmt(s.mean)+' Ω · Sample SD '+fmt(s.sd)+' Ω · Range '+fmt(s.min)+'–'+fmt(s.max)+' Ω'+
    (new Set(rows.filter(r=>r.resistance_ohm!=null).map(r=>r.length_mm)).size>1?' · Track lengths differ. Compare like geometries only.':'')
    :'No measured resistance values yet.';
  $('rows').innerHTML=rows.map((r,i)=>`<tr><td><b>${r.run}</b></td>${[...inputs.slice(1,6),'line_J_mm','area_J_mm2','resistance_ohm'].map(k=>'<td>'+fmt(r[k])+'</td>').join('')}
  <td><button class="link" data-edit="${i}" aria-label="Edit ${r.run}">Edit</button><button class="link remove" data-remove="${i}" aria-label="Remove ${r.run}">Remove</button></td></tr>`).join('');
  $('export').disabled=!rows.length;
}
$('rows').onclick=e=>{
  const {edit,remove}=e.target.dataset;
  if(edit!=null) {
    const start=()=>{loadForm(rows[+edit]);$('settings').scrollIntoView({block:'center'});$('run').focus({preventScroll:true})};
    if(dirty) confirmAction('Discard draft?','Opening this run will replace the current input values.','Edit run',start);else start();
  }
  if(remove!=null) confirmAction('Remove '+rows[+remove].run+'?','This removes the run from the current log.','Remove run',()=>{
    unsaved=true;const [removed]=rows.splice(+remove,1);
    if(dataset==='Synthetic example') dataset='Edited example';
    render();if(removed===editing||!dirty&&!editing) loadForm();else update();
  });
};
function replaceData(newRows,name) {
  function apply(){unsaved=false;rows=newRows;dataset=name;render();loadForm();flash(name+' loaded')}
  if(rows.length||dirty) confirmAction('Replace current dataset?', 'This will replace all saved runs and the current draft. Export first if you need to keep them.', 'Replace dataset', apply);
  else {dialog.close();apply()}
}
$('newTop').onclick=$('clear').onclick=()=>replaceData([],'My experiments');
$('example').onclick=()=>replaceData(readCSV(sample),'Synthetic example');
$('import').onclick=()=>{
  show('Import CSV','<p>Import up to 1,000 runs (2 MB). Use the template headers. Feed and resistance can be blank. Semicolons with decimal commas are supported.</p><button class="wide" id="template">Download CSV template</button><p><label>Choose a CSV file<input id="file" type="file" accept=".csv,text/csv"></label></p><p class="error" role="alert" id="issue"></p>');
  $('template').onclick=()=>download('openlaser-template.csv',entryKeys.join(',')+'\r\n','text/csv');
  const file=$('file');
  file.onchange=async()=>{
    const f=file.files[0];if(!f) return;
    try {
      if(f.size>2000000) throw Error('File exceeds 2 MB.');
      const imported=readCSV(await f.text());
      if(dialog.open && $('file')===file) replaceData(imported,'Imported data');
    }catch(e){if($('file')===file){$('issue').textContent=e.message;file.value=''}}
  };
};
$('export').onclick=()=>{
  show('Export results','<p>Includes all '+rows.length+' saved runs. '+(dirty?'Unsaved inputs are excluded. ':'')+'Open the HTML report and choose Print → Save as PDF for a PDF copy.</p><button id="outCSV" class="primary wide">Download results CSV</button><button id="outReport" class="wide">Download HTML report</button>');
  $('outCSV').onclick=()=>{download('openlaser-results.csv',csv(rows),'text/csv');unsaved=false};
  $('outReport').onclick=()=>download('openlaser-report.html',makeReport(rows,dataset,Laser),'text/html');
};
$('methods').onclick=()=>{
  show('Calculation methods',`<p>OpenLaser models one constant-speed pass. Use average incident power P (W), speed v (mm/s), spot diameter d at the work surface (mm), track length L (mm) and powder flow F (g/min).</p>
  <ul><li>Line energy = P / v</li><li>Nominal area energy = P / (v × d)</li><li>Scan time = L / v</li><li>Track energy = P × L / v</li><li>Powder per length = 1000 × F / (60 × v)</li><li>Powder supplied = powder per length × L</li></ul>
  <p>Energy values exclude absorption and beam profile. Supplied mass excludes pre-feed and does not measure captured mass. Resistance is a measurement in ohms. Compare tracks of matching geometry and measurement conditions.</p>
  <p>Sample SD measures spread using n − 1. The log pools different settings. The map groups exact power and speed pairs, without interpolation. Its SD needs two or more readings per cell. A group can still contain different materials or geometries.</p>
  <p>Energy uncertainties use first-order propagation for independent inputs. Relative line uncertainty is the root sum of squares of u(P)/P and u(v)/v. Area adds u(d)/d in quadrature. Leave missing inputs blank. These estimates omit correlation and systematic effects outside the model.</p>
  <p>Example values are synthetic. Select <b>New dataset</b> before entering real data. The diagram is schematic. Never use these results as operating limits.</p>
  <p><a href="https://doi.org/10.3791/56966" rel="noopener noreferrer" target="_blank">Reference for area energy and powder density</a></p>`);
};

const metricsToCompare=[
  ['power_W','Power (W)'],['speed_mm_s','Speed (mm/s)'],['diameter_mm','Spot Ø (mm)'],
  ['length_mm','Track (mm)'],['feed_g_min','Feed (g/min)'],['line_J_mm','Line (J/mm)'],
  ['area_J_mm2','Area (J/mm²)'],['feed_mg','Supplied (mg)'],['resistance_ohm','Resistance (Ω)'],
  ['u_line_J_mm','u(line) (J/mm)'],['u_area_J_mm2','u(area) (J/mm²)']
];
function renderPair(){
  const a=rows.find(r=>r.run===$('leftRun').value);
  const b=rows.find(r=>r.run===$('rightRun').value);
  const valid=a && b && a!==b;
  $('swap').disabled=!valid;
  $('pairNote').textContent='';
  if(!valid) {
    $('pairTable').textContent=rows.length<2?'Save at least two runs to compare them.':'Choose two different runs.';
    return;
  }
  const signed=(n,precision=4)=>(n>0?'+':'')+fmt(n,precision);
  const body=metricsToCompare.map(([key,title])=>{
    const {left,right,delta,percent}=Laser.compare(a,b,key);
    if(key.startsWith('u_')&&left==null&&right==null) return '';
    return '<tr><td>'+title+'</td><td>'+fmt(left,4)+'</td><td>'+fmt(right,4)+'</td><td>'+
      signed(delta)+'</td><td>'+(Number.isFinite(percent)?signed(percent,2)+'%':'—')+'</td></tr>';
  }).join('');
  $('pairTable').innerHTML='<table><thead><tr><th>Quantity</th><th>'+a.run+'</th><th>'+b.run+'</th><th>Δ</th><th>Δ %</th></tr></thead><tbody>'+body+'</tbody></table>';
  $('pairNote').textContent='Δ is comparison minus baseline. Percent change needs a nonzero baseline.'+
    (a.length_mm!==b.length_mm?' Track lengths differ. Check the probe spacing before comparing resistance.':'');
}
$('leftRun').onchange=$('rightRun').onchange=renderPair;
$('swap').onclick=()=>{
  const left=$('leftRun'),right=$('rightRun');
  [left.value,right.value]=[right.value,left.value];
  renderPair();
};
let mapData,selectedPair;
function describeCell(key){
  selectedPair=key;
  const cell=mapData.cells.get(key);
  const area=$('cellDetail');
  area.textContent='';
  if(!cell) return;
  const title=document.createElement('b');
  title.textContent=cell.power+' W · '+cell.speed+' mm/s';
  const readout=document.createElement('div');
  readout.textContent=cell.n+(cell.n===1?' reading':' readings')+' · Mean '+fmt(cell.mean)+' Ω · Sample SD '+fmt(cell.sd)+' Ω';
  const ids=document.createElement('div');
  ids.textContent=cell.ids.join(', ');
  area.append(title,readout,ids);
  if(cell.mixed) area.append('Mixed feed, track length or diameter. Interpret the spread with care.');
  $('heat').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pair===key)));
}
function renderHeat(){
  const {powers,speeds,cells}=mapData;
  const metric=$('colorBy').value;
  const unit=metric==='line'?'J/mm':'Ω';
  const display=$('heat');
  $('mapLabel').textContent='Power (W) down the rows · Scan speed (mm/s) across';
  $('scale').textContent='';
  $('cellDetail').textContent='';
  if(!cells.size){display.textContent='Save a run to see its power and speed.';return}
  const values=[...cells.values()].map(c=>c[metric]).filter(Number.isFinite);
  const lo=Math.min(...values),hi=Math.max(...values);
  if(values.length) {
    $('scale').innerHTML=lo===hi?fmt(lo)+' '+unit:
      fmt(lo)+' '+unit+'<span class="ramp"></span>'+fmt(hi)+' '+unit;
  } else $('scale').textContent=metric==='sd'?'SD needs at least two readings at the same power and speed.':'No resistance readings supplied.';
  function tile(p,v) {
    const key=p+'|'+v;
    const c=cells.get(key);
    if(!c) return '<td>—</td>';
    const value=c[metric], t=value==null?null:hi===lo ? 0.5 : (value-lo)/(hi-lo);
    const color=t==null?'':'background:hsl(174 60% '+(94-t*69)+'%);color:'+(t>.64?'white':'#102439');
    return '<td><button type="button" class="tile" data-pair="'+key+'" style="'+color+
      '" aria-label="'+p+' W, '+v+' mm/s, '+fmt(value)+' '+unit+'">'+fmt(value)+'</button></td>';
  }
  // With many distinct settings, avoid allocating up to a million empty cells.
  if(powers.length*speeds.length>2500) {
    $('mapLabel').textContent='Sparse dataset · showing recorded pairs only';
    display.innerHTML='<table><thead><tr><th>W</th><th>mm/s</th><th>'+unit+'</th></tr></thead><tbody>'+
      [...cells.values()].map(c=>'<tr><td>'+c.power+'</td><td>'+c.speed+'</td>'+tile(c.power,c.speed)+'</tr>').join('')+'</tbody></table>';
  } else {
    display.innerHTML='<table><thead><tr><th>W</th>'+speeds.map(v=>'<th scope="col">'+v+'</th>').join('')+
      '</tr></thead><tbody>'+powers.slice().reverse().map(p=>'<tr><th scope="row">'+p+'</th>'+
      speeds.map(v=>tile(p,v)).join('')+'</tr>').join('')+'</tbody></table>';
  }
  describeCell(cells.has(selectedPair)?selectedPair:cells.keys().next().value);
}
$('heat').onclick=e=>{if(e.target.dataset.pair) describeCell(e.target.dataset.pair)};
$('colorBy').onchange=renderHeat;
function refreshAnalysis(){
  const options=rows.map(r=>'<option>'+r.run+'</option>').join('');
  for(const [i,id] of ['leftRun','rightRun'].entries()){
    const select=$(id),previous=select.value;
    select.innerHTML=options;
    const fallback=i===1&&dataset==='Synthetic example'?'B01':rows[i]?.run;
    select.value=rows.some(r=>r.run===previous)?previous:fallback??'';
    select.disabled=rows.length<2;
  }
  if(rows.length>1&&$('leftRun').value===$('rightRun').value)
    $('rightRun').value=rows.find(r=>r.run!==$('leftRun').value).run;
  renderPair();
  mapData=Laser.heatmap(rows);
  renderHeat();
}
render();loadForm();
