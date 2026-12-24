'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/Engineering.html','utf8');
const core=html.match(/<script id="calculations">([\s\S]+?)<\/script>/)[1];
const {solve,tensile,metals,section,axial,shaft,column,plane}=
  vm.runInNewContext(core+'\n({solve,tensile,metals,section,axial,shaft,column,plane})');
function near(x,y,tol=1e-8){
  assert.ok(Math.abs(x-y)<=tol*Math.max(1,Math.abs(y)),x+' versus '+y);
}
const base={support:'cant',L:300,h:10,b:30,P:100,a:1,E:200,q:0,r:0},EI=200000*2500;
const rect=section(base);
for(const [support,a,factor,st,udl] of [['cant',1,3,60,1/8],['simple',.5,48,15,5/384],['fixed',.5,192,7.5,1/384]]){
  test(support+' · closed-form point, uniform and triangular loads',()=>{
    const z=solve({...base,support,a});
    near(z.stress,st);
    near(z.displacement.d,base.P*base.L**3/(EI*factor));
    near(z.displacement.t,a);
    near(z.left,support==='cant'?100:50);
    near(z.right,support==='cant'?0:50);
    const unif=solve({...base,support,P:0,q:1000});
    near(unif.displacement.d,udl*300**4/EI);
    near(unif.left,support==='cant'?300:150);
    near(unif.stress,support==='cant'?90:support==='simple'?22.5:15);
    const twice=solve({...base,support,a,h:20});
    near(twice.stress,st/4);
    near(twice.displacement.d,z.displacement.d/8);
    const al=solve({...base,support,a,E:70});
    near(al.stress,st);
    near(al.displacement.d,z.displacement.d*200/70);
    const ramp=solve({...base,support,P:0,r:1000});
    if(support==='cant')near(ramp.displacement.d,11*300**4/(120*EI));
    near(ramp.left,support==='cant'?150:support==='simple'?50:45);
    const blank=solve({...base,support,P:0});
    near(blank.stress,0);
    near(blank.displacement.d,0);
  });
  test(support+' · combined load equilibrium, superposition and extrema',()=>{
    for(const a of [0,.01,.17,.5,.75,.99,1]){
      const options={...base,support,P:80,a,q:200,r:150};
      const combined=solve(options),single=solve({...options,q:0,r:0}),dist=solve({...options,P:0});
      near(combined.left+combined.right,80+60+22.5);
      near(combined.at(0).d,0);
      if(support!=='cant')near(combined.at(1).d,0);
      if(support!=='simple')near(combined.at(0).slope,0);
      if(support==='fixed')near(combined.at(1).slope,0);
      near(-combined.at(0).M+combined.at(1).M+combined.right*.3,(80*a+30+15)*.3);
      near(combined.at(a,-1).V-combined.at(a,1).V,80);
      for(const t of [.1,.45,.87,1]){
        for(const k of ['M','d','V'])near(combined.at(t)[k],single.at(t)[k]+dist.at(t)[k]);
      }
      const grid=Array.from({length:2001},(_,i)=>combined.at(i/2000));
      near(Math.max(...grid.map(v=>Math.abs(v.d))),combined.displacement.d,1e-5);
      near(Math.max(...grid.map(v=>Math.abs(v.M))),Math.abs(combined.moment.M),1e-5);
    }
  });
}
test('Zero response when the only load lies directly over a support',()=>{
  for(const support of ['simple','fixed'])near(solve({...base,support}).stress,0);
  assert.throws(()=>solve({...base,E:0}));
  assert.throws(()=>solve({...base,a:2}));
});
test('Circular and hollow sections use the outermost fibre and actual material area',()=>{
  const solid=section({shape:'round',D:20});
  const tube=section({shape:'tube',D:20,di:10});
  near(solid.A,100*Math.PI);
  near(solid.I,2500*Math.PI);
  near(tube.I,15*solid.I/16);
  near(tube.A,75*Math.PI);
  near(solve({...base,shape:'tube',D:20,di:10}).stress,30000*10/tube.I);
});
test('I-section matches an independent sum of flanges and web',()=>{
  const s=section({shape:'ibeam',h:40,b:30,tf:5,tw:3});
  near(s.A,390);
  near(s.I,2*(30*125/12+150*17.5**2)+3*30**3/12);
  near(s.Iy,2*5*30**3/12+30*3**3/12);
});
test('Box and invalid section limits',()=>{
  const s=section({shape:'box',h:40,b:30,w:2});
  near(s.A,1200-936);
  near(s.I,(30*40**3-26*36**3)/12);
  assert.throws(()=>section({shape:'tube',D:20,di:20}));
  assert.throws(()=>section({shape:'ibeam',h:10,b:10,tf:5,tw:1}));
  assert.throws(()=>section({shape:'box',h:40,b:30,w:16}));
});
test('Axial tension and compression reverse sign',()=>{
  for(const sign of [-1,1]){
    const a=axial({F:15000*sign,E:200,L:500},rect);
    near(a.stress,sign*50);
    near(a.strain,sign*.00025);
    near(a.extension,sign*.125);
    near(a.k,120000);
  }
});
test('Signed twist and absolute shear for solid and hollow shafts',()=>{
  const x={T:50,L:500,G:80};
  const s=shaft(x,section({shape:'round',D:20}));
  near(s.tau,100/Math.PI);
  near(s.twist,25000000/(80000*5000*Math.PI));
  const hollow=shaft({...x,T:-50},section({shape:'tube',D:20,di:10}));
  near(hollow.tau,s.tau*16/15);
  near(hollow.twist,-s.twist*16/15);
  assert.throws(()=>shaft(x,rect));
});
test('Ideal column restraints, weaker axis and length scaling',()=>{
  const x={ends:'pinned',E:200,L:1200};
  const p=column(x,rect);
  near(p.I,2500);
  near(p.critical,Math.PI**2*EI/1200**2);
  near(column({...x,ends:'clamped'},rect).critical,4*p.critical);
  near(column({...x,ends:'free'},rect).critical,p.critical/4);
  near(column({...x,ends:'mixed'},rect).K,.69915566);
  near(column({...x,L:2400},section({b:10,h:30})).critical,p.critical/4);
});
test('In-plane stress invariants and rotation sign',()=>{
  const s={sx:80,sy:20,tau:40};
  const z=plane({...s,angle:0});
  near(z.major,100);near(z.minor,0);near(z.shear,40);
  near(plane({...s,angle:z.direction}).shear,0);
  const a=plane({...s,angle:45});
  near(a.normal,90);near(a.shear,-30);near(a.normal+a.other,100);
  near(a.normal*a.other-a.shear**2,0);
  near(plane({sx:0,sy:0,tau:40,angle:45}).normal,40);
  assert.equal(plane({sx:10,sy:10,tau:0,angle:20}).direction,null);
});
for(const m of metals)test(m.name[0]+' · model slope, yield, peak and fracture',()=>{
  near(tensile(m,0),0);near(tensile(m,.001),m.E*.01);
  near(tensile(m,m.Y/(10*m.E)),m.Y);
  near(tensile(m,m.peak),m.U);near(tensile(m,m.end),m.fracture);
  assert.throws(()=>tensile(m,m.end+1));
});
test('Out-of-order practice answers count only attempted questions',()=>{
  const questions=vm.runInNewContext(html.match(/const questions=(\[[\s\S]*?\n\]);/)[1]);
  assert.equal(questions.length,10);
  const progress=vm.runInNewContext(core+'\nquizProgress');
  const answers=[];
  answers[9]=1;
  assert.equal(progress(answers,questions).count,1);
  assert.equal(progress(answers,questions).score,1);
  answers[1]=0;
  assert.equal(progress(answers,questions).count,2);
  assert.equal(progress(answers,questions).score,1);
  assert.equal(progress([1,2,0,1,2,0,1,0,2,1],questions).score,10);
});
