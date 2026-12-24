'use strict';
const {readFileSync,writeFileSync}=require('node:fs');
const read=path=>readFileSync(path,'utf8');
const script=['src/engine.js','src/report.js','src/locale.js','src/workbench.js'].map(read).join('\n');
const html=read('src/index.html')
  .replace('/* style */',()=>read('src/style.css'))
  .replace('/* scripts */',()=>script.replace("'__EXAMPLE_CSV__'",()=>JSON.stringify(read('examples/synthetic.csv'))))
  .replace('<!-- license -->',()=>'<!--\n'+read('LICENSE')+'-->');
writeFileSync('OpenLaser.html',html);
