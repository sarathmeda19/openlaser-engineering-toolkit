'use strict';
function makeReport(rows, label, api, de=false) {
  const fmt=(n,d=3)=>de?api.fmt(n,d).replace('.',','):api.fmt(n,d);
  const titleDE=['Versuch','Leistung (W)','Tempo (mm/s)','Spot-Ø (mm)','Spur (mm)','Pulver (g/min)','R (Ω)'];
  const resultsDE=['Versuch','Strecke (J/mm)','Fläche (J/mm²)','Zeit (s)','Energie (J)','Pulver (mg/mm)','Zufuhr (mg)','Pulver (mg/mm²)'];
  const s=api.resistanceStats(rows);
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function table(titles,keys) {
    return '<table><thead><tr>'+titles.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(row=>'<tr>'+keys.map(k=>'<td>'+ (k==='run'?esc(row[k]):fmt(row[k],5))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  const lengths=new Set(rows.filter(r=>r.resistance_ohm!==null).map(r=>r.length_mm));
  return `<!doctype html><html lang="${de?'de':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenLaser • ${de?'Versuchsbericht':'Experiment report'}</title><style>
body{font:16px/1.5 system-ui;color:#11243a;margin:5% auto;padding:0 3%;max-width:1100px}b{color:#007067}
h1{margin:.25em 0;line-height:1.15}h2{font-size:19px;border-top:2px solid #12978a;padding-top:10px}
table{width:100%;font-size:13px;border-collapse:collapse;font-variant-numeric:tabular-nums}
td,th{text-align:right;border-bottom:1px solid #d5dfe6;padding:6px;overflow-wrap:anywhere;max-width:130px}tr{break-inside:avoid}
td:first-child,th:first-child{text-align:left}th{background:#edf5f5}h2{break-after:avoid}
section{overflow-x:auto}@page{size:A4 landscape;margin:12mm}@media print{body{padding:0;margin:0;font-size:12px}section{overflow:visible}table{font-size:11px}}
</style><body><b>OpenEngineering Toolkit &nbsp; / &nbsp; OpenLaser v0.4.0</b><h1>${de?'Versuchsbericht zum Laserauftrag':'Deposition experiment report'}</h1>
${esc(label)} · ${rows.length} ${de?'Versuche · Erstellt am':'runs · Generated'} ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC
<h2>${de?'Gemessener Widerstand':'Measured resistance'}</h2>
<p>${de?(s.n?`${s.n} Messwerte · Bereich ${fmt(s.min)}–${fmt(s.max)} Ω · Mittelwert ${fmt(s.mean)} Ω · Standardabweichung ${fmt(s.sd)} Ω`:'Keine Messwerte.'):s.n? `${s.n} ${s.n===1?"reading":"readings"} · Range ${fmt(s.min)}–${fmt(s.max)} Ω · Mean ${fmt(s.mean)} Ω · Sample SD ${fmt(s.sd)} Ω`:'No readings supplied.'}
${lengths.size>1?de?'Unterschiedliche Spurlängen. Nur gleiche Geometrien vergleichen.':'Track lengths differ. Compare resistance only for equivalent geometries.':''}
${de?'Leere Messwerte werden ausgelassen. Die Statistik umfasst alle Einstellungen. Eine Stichprobenstandardabweichung setzt mindestens zwei Messungen voraus.':'Blank readings are excluded. These statistics describe the dataset across settings. Sample SD requires at least two recorded values.'}</p>
<h2>${de?'Eingaben und Messwerte':'Inputs and measurements'}</h2><section>
${table(de?titleDE:['Run','Power (W)','Speed (mm/s)','Spot Ø (mm)','Track (mm)','Feed (g/min)','R (Ω)'],api.inputs)}</section>
<h2>${de?'Berechnete Ergebnisse':'Calculated results'}</h2><section>
${table(de?resultsDE:['Run','Line (J/mm)','Area (J/mm²)','Time (s)','Energy (J)','Feed (mg/mm)','Fed (mg)','Feed (mg/mm²)'],['run',...api.outputs])}</section>
${rows.some(r=>api.uncertaintyInputs.some(k=>r[k]!=null))?`<h2>${de?'Standardunsicherheiten':'Standard uncertainties'}</h2><section>
${table(de?['Versuch','u(P) W','u(v) mm/s','u(d) mm','u(Strecke) J/mm','u(Fläche) J/mm²']:['Run','u(P) W','u(v) mm/s','u(d) mm','u(line) J/mm','u(area) J/mm²'],['run',...api.uncertaintyInputs,...api.uncertaintyOutputs])}</section>
<p>${de?'Linearisierte Fortpflanzung unabhängiger Standardunsicherheiten. Relative Unsicherheit der Streckenenergie aus der Wurzel der Summe der Quadrate von u(P)/P und u(v)/v, bei der Flächenenergie zusätzlich u(d)/d. Fehlende Angaben bleiben unbekannt. Kein Erweiterungsfaktor.':'First-order propagation of independent standard uncertainties. Relative line uncertainty is the root sum of squares of u(P)/P and u(v)/v. Area also includes u(d)/d. Blank terms propagate as unknown. These are standard uncertainties, without a coverage multiplier.'}</p>`:''}
<h2>${de?'Methode und Grenzen':'Method and limits'}</h2><p>${de?'Eine Spur bei konstanter Geschwindigkeit. P ist die mittlere einfallende Leistung, v die Geschwindigkeit, d der Spotdurchmesser, L die Länge und F der Pulverstrom. Streckenenergie = P/v. Nominelle Flächenenergie = P/(vd). Zeit = L/v. Energie = PL/v. Pulver je Länge = 1000F/(60v). Für die Gesamtmasse mit L multiplizieren, für die Flächendichte durch d teilen. Beschleunigung, Vorlauf, Verluste, Überlappung und Einfangwirkungsgrad bleiben unberücksichtigt. Widerstände sind Messwerte. Striche kennzeichnen fehlende Angaben. Die CSV-Datei enthält die ungerundeten Werte.':'One constant-speed pass with average incident power P, speed v, spot diameter d, track length L and feed F. Line energy = P/v. Nominal area energy = P/(vd). Time = L/v. Energy = PL/v. Powder supplied per length = 1000F/(60v), multiplied by L for total mass and divided by d for areal feed. Excludes acceleration, pre-feed, losses, overlap and capture efficiency. Resistance is entered, never inferred. Dashes mark missing values. Use the CSV for full precision.'}</p>
<p>${de?'Nur zur Auswertung. Die Werte sind keine Betriebsgrenzwerte und erlauben keine Vorhersage des Materialverhaltens.':'For offline analysis only. These values do not establish operating limits or predict material outcomes.'}</p></body></html>`;
}
if(typeof module!=='undefined') module.exports=makeReport;
