/* OpenLaser | MIT | Shared by the browser and the CLI */
'use strict';
const Laser = (() => {
  const inputs = ['run','power_W','speed_mm_s','diameter_mm','length_mm','feed_g_min','resistance_ohm'];
  const outputs = ['line_J_mm','area_J_mm2','time_s','energy_J','feed_mg_mm','feed_mg','feed_mg_mm2'];
  const uncertaintyInputs = ['u_power_W','u_speed_mm_s','u_diameter_mm'];
  const uncertaintyOutputs = ['u_line_J_mm','u_area_J_mm2'];
  const columns = [...inputs,...outputs,...uncertaintyInputs,...uncertaintyOutputs];
  const MAX_RUNS = 1000;
  function analyze(raw) {
    const row = {run:String(raw.run ?? '').trim()};
    if (!/^[\p{L}\p{N}][\p{L}\p{N} ._()-]{0,39}$/u.test(row.run))
      throw Error('Run ID must start with a letter or digit. Use up to 40 letters, digits, spaces or . _ ( ) -');
    for (const [i,key] of [...inputs,...uncertaintyInputs].entries()) {
      if (!i) continue;
      const str = String(raw[key] ?? '').trim();
      if (i>=5 && str==='') { row[key]=null; continue; }
      const n = Number(str);
      if (!/^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(str)
          || !Number.isFinite(n) || n<0 || (n===0 && (i<5 || /[1-9]/.test(str.split(/[eE]/)[0]))))
        throw Error(key+' must be '+(i<5?'positive.':'zero or positive, or left blank.'));
      row[key]=n;
    }
    const {power_W:p,speed_mm_s:v,diameter_mm:d,length_mm:l,feed_g_min:f}=row;
    const line = p/v, time = l/v, feed = f==null ? null : f*1000/60/v;
    Object.assign(row,{line_J_mm:line,area_J_mm2:line/d,time_s:time,energy_J:p*time,
      feed_mg_mm:feed,feed_mg:feed==null ? null : feed*l,feed_mg_mm2:feed==null ? null : feed/d});
    for (const key of outputs) {
      const n=row[key];
      if(n!==null && (!Number.isFinite(n) || (n===0 && !(key.startsWith('feed_') && f===0))))
        throw Error('Result outside numeric range. Check units.');
    }
    // First-order propagation for independent standard uncertainties.
    // Unknown inputs stay unknown, even when the remaining terms are zero.
    const {u_power_W:up,u_speed_mm_s:uv,u_diameter_mm:ud}=row;
    const relative=up==null||uv==null?null:Math.hypot(up/p,uv/v);
    row.u_line_J_mm=relative==null?null:line*relative;
    row.u_area_J_mm2=relative==null||ud==null?null:row.area_J_mm2*Math.hypot(relative,ud/d);
    for(const key of uncertaintyOutputs) {
      if(row[key]!=null && !Number.isFinite(row[key])) throw Error('Uncertainty outside numeric range.');
    }
    return row;
  }

  // The format deliberately restricts labels to a safe, single-line subset.
  function readCSV(data) {
    if(data.length>2000000) throw Error('Use a CSV smaller than 2 MB.');
    const lines=data.replace(/^\uFEFF/,'').trim().split(/\r\n|\n|\r/);
    const sep=lines[0].includes(';')?';':',';
    const split=line=>line.split(sep).map(s=>s.trim().replace(/^"([^"]*)"$/,'$1').trim());
    const header=split(lines[0]);
    if(new Set(header).size!==header.length || !inputs.slice(0,5).every(k=>header.includes(k))
       || header.some(k=>!columns.includes(k)))
      throw Error('Check column names. Start with the CSV template.');
    const ids=new Set(), rows=[];
    lines.slice(1).forEach((line,i)=>{
      if(!line.trim()) return;
      if(rows.length>=MAX_RUNS) throw Error('Limit is '+MAX_RUNS+' runs per dataset.');
      const fields=split(line);
      try {
        if(fields.length!==header.length) throw Error('Unexpected column count.');
        const raw=Object.fromEntries(header.map((k,j)=>[k,sep===';'&&k!=='run'?fields[j].replace(',','.'):fields[j]]));
        const row=analyze(raw);
        if(ids.has(row.run)) throw Error('Duplicate run ID '+row.run);
        ids.add(row.run);
        rows.push(row);
      } catch(err) { throw Error('Line '+(i+2)+': '+err.message); }
    });
    if(!rows.length) throw Error('Add at least one data row.');
    return rows;
  }
  function csv(rows) {
    return [columns.join(','), ...rows.map(row=>{
      const r=analyze(row);
      return columns.map(k=>r[k]??'').join(',');
    })].join('\r\n')+'\r\n';
  }
  function fmt(n, digits=3) {
    if(n==null || !Number.isFinite(n)) return '—';
    if(n && (Math.abs(n)<10**-digits || Math.abs(n)>=100000)) return n.toExponential(2);
    return String(+n.toFixed(digits));
  }
  function stats(rows) {
    const obs=rows.map(r=>r.resistance_ohm).filter(n=>n!=null);
    if(!obs.length) return {n:0,mean:null,min:null,max:null};
    return {n:obs.length,mean:obs.reduce((m,x,i)=>m+(x-m)/(i+1),0),min:Math.min(...obs),max:Math.max(...obs)};
  }
  function resistanceStats(rows) {
    const s=stats(rows);
    // Rescale before squaring to avoid overflow on large, finite readings.
    let sd=null;
    if(s.n>1) {
      const differences=rows.filter(r=>r.resistance_ohm!=null).map(r=>r.resistance_ohm-s.mean);
      sd=Math.hypot(...differences.map(x=>x/Math.sqrt(s.n-1)));
    }
    return {...s,sd};
  }
  function compare(a,b,key) {
    const left=a[key], right=b[key];
    const delta=left==null||right==null?null:right-left;
    return {left,right,delta,percent:delta==null||left===0?null:100*(delta/left)};
  }
  // Aggregate only observed pairs. No fitted surface or synthetic fill.
  function heatmap(rows) {
    const groups=new Map();
    const sorted=key=>[...new Set(rows.map(r=>r[key]))].sort((a,b)=>a-b);
    for(const r of rows) {
      const key=r.power_W+'|'+r.speed_mm_s;
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(r);
    }
    const cells=new Map();
    for(const [key,group] of groups) {
      const first=group[0];
      const mixed=group.some(r=>['diameter_mm','length_mm','feed_g_min'].some(k=>r[k]!==first[k]));
      cells.set(key,{...resistanceStats(group),mixed,line:first.line_J_mm,count:group.length,
        ids:group.map(r=>r.run),power:first.power_W,speed:first.speed_mm_s});
    }
    return {powers:sorted('power_W'),speeds:sorted('speed_mm_s'),cells};
  }
  // Circular TEM00 profile at a single plane. Diameter is full 1/e² width.
  function gaussian(power,diameter,offset=0) {
    if(![power,diameter,offset].every(Number.isFinite)||power<=0||diameter<=0)
      throw RangeError('Check beam inputs.');
    const radius=diameter/2;
    const peak=(power/radius)*(2/Math.PI)/radius;
    const exponent=-2*(offset/radius)**2;
    if(!Number.isFinite(peak)||peak<=0||radius===0) throw RangeError('Check beam scale.');
    const relative=Math.exp(exponent);
    return {radius,peak,relative,local:peak*relative,contained:-Math.expm1(exponent)};
  }
  return {gaussian,inputs,outputs,columns,analyze,readCSV,csv,fmt,stats,MAX_RUNS,
    uncertaintyInputs,uncertaintyOutputs,resistanceStats,compare,heatmap};
})();
if(typeof module!=='undefined') module.exports=Laser;
