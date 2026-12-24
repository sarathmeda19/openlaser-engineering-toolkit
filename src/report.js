'use strict';
function makeReport(rows, label, api) {
  const {fmt}=api;
  const s=api.resistanceStats(rows);
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function table(titles,keys) {
    return '<table><thead><tr>'+titles.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(row=>'<tr>'+keys.map(k=>'<td>'+ (k==='run'?esc(row[k]):fmt(row[k],5))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  const lengths=new Set(rows.filter(r=>r.resistance_ohm!==null).map(r=>r.length_mm));
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenLaser • Experiment report</title><style>
body{font:16px/1.5 system-ui;color:#11243a;margin:5% auto;padding:0 3%;max-width:1100px}b{color:#007067}
h1{margin:.25em 0;line-height:1.15}h2{font-size:19px;border-top:2px solid #12978a;padding-top:10px}
table{width:100%;font-size:13px;border-collapse:collapse;font-variant-numeric:tabular-nums}
td,th{text-align:right;border-bottom:1px solid #d5dfe6;padding:6px;overflow-wrap:anywhere;max-width:130px}tr{break-inside:avoid}
td:first-child,th:first-child{text-align:left}th{background:#edf5f5}h2{break-after:avoid}
section{overflow-x:auto}@page{size:A4 landscape;margin:12mm}@media print{body{padding:0;margin:0;font-size:12px}section{overflow:visible}table{font-size:11px}}
</style><body><b>OPENLASER &nbsp; / &nbsp; v0.2.0</b><h1>Deposition experiment report</h1>
${esc(label)} · ${rows.length} runs · Generated ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC
<h2>Measured resistance</h2>
<p>${s.n? `${s.n} ${s.n===1?"reading":"readings"} · Range ${fmt(s.min)}–${fmt(s.max)} Ω · Mean ${fmt(s.mean)} Ω · Sample SD ${fmt(s.sd)} Ω`:'No readings supplied.'}
${lengths.size>1?'Track lengths differ. Compare resistance only for equivalent geometries.':''}
Blank readings are excluded. These statistics describe the dataset across settings. Sample SD requires at least two recorded values.</p>
<h2>Inputs and measurements</h2><section>
${table(['Run','Power (W)','Speed (mm/s)','Spot Ø (mm)','Track (mm)','Feed (g/min)','R (Ω)'],api.inputs)}</section>
<h2>Calculated results</h2><section>
${table(['Run','Line (J/mm)','Area (J/mm²)','Time (s)','Energy (J)','Feed (mg/mm)','Fed (mg)','Feed (mg/mm²)'],['run',...api.outputs])}</section>
${rows.some(r=>api.uncertaintyInputs.some(k=>r[k]!=null))?`<h2>Standard uncertainties</h2><section>
${table(['Run','u(P) W','u(v) mm/s','u(d) mm','u(line) J/mm','u(area) J/mm²'],['run',...api.uncertaintyInputs,...api.uncertaintyOutputs])}</section>
<p>First-order propagation of independent standard uncertainties. Relative line uncertainty is the root sum of squares of u(P)/P and u(v)/v. Area also includes u(d)/d. Blank terms propagate as unknown. These are standard uncertainties, without a coverage multiplier.</p>`:''}
<h2>Method and limits</h2><p>One constant-speed pass with average incident power P, speed v, spot diameter d, track length L and feed F. Line energy = P/v. Nominal area energy = P/(vd). Time = L/v. Energy = PL/v. Powder supplied per length = 1000F/(60v), multiplied by L for total mass and divided by d for areal feed. Excludes acceleration, pre-feed, losses, overlap and capture efficiency. Resistance is entered, never inferred. Dashes mark missing values. Use the CSV for full precision.</p>
<p>For offline analysis only. These values do not establish operating limits or predict material outcomes.</p></body></html>`;
}
if(typeof module!=='undefined') module.exports=makeReport;
