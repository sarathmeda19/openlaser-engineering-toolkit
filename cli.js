#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const api=require('./src/engine.js');
const report=require('./src/report.js');
const [file,format='csv',...extra]=process.argv.slice(2);
if(!file||file==='--help'||!['csv','json','html'].includes(format)||extra.length){
  console.error('Usage: node cli.js FILE.csv [csv|json|html] > output');
  process.exitCode=file==='--help'?0:2;
} else {
  try {
    if(fs.statSync(file).size>2000000) throw Error('Input exceeds 2 MB.');
    const rows=api.readCSV(fs.readFileSync(file,'utf8'));
    process.stdout.write(format==='html'?report(rows,file.split(/[\\/]/).pop(),api):
      format==='json'?JSON.stringify({summary:api.resistanceStats(rows),groups:[...api.heatmap(rows).cells.values()],runs:rows},null,2)+'\n':api.csv(rows));
  } catch(e) {console.error(e.message); process.exitCode=1;}
}
