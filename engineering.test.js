'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/Engineering.html','utf8');
const core=html.match(/<script id="calculations">([\s\S]+?)<\/script>/)[1];
const {beam,fit,stack,thermal,parse}=vm.runInNewContext(core+'\nengineering');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10*Math.max(1,Math.abs(y)),x+' versus '+y);
const beamCase={mode:'cantilever',L:300,F:100,b:30,h:10,E:200};
const limits={D:25,hl:0,hu:21,sl:-20,su:-7};
const chain={a:50,b:30,c:19.8,ta:.1,tb:.05,tc:.03,opB:'-1',opC:'-1'};
const wall={A:1,t1:80,t2:20,h1:10,h2:20,d1:100,k1:.5,d2:20,k2:.04};
test('Cantilever in N and mm converts E from GPa',()=>{
  const r=beam(beamCase);
  near(r.I,2500);near(r.stress,60);near(r.displacement,1.8);near(r.M,30000);near(r.reaction,100);
});
test('Center load divides the support forces equally',()=>{
  const r=beam({...beamCase,mode:'simple'});
  near(r.stress,15);near(r.displacement,.1125);near(r.reaction,50);near(r.M,7500);
});
test('Twice the height gives eight times the stiffness and a quarter of the stress',()=>{
  const r=beam({...beamCase,h:20});
  near(r.stiffness,8*beam(beamCase).stiffness);near(r.stress,15);
});
test('Unloaded beam retains finite stiffness',()=>{
  const r=beam({...beamCase,F:0});
  near(r.displacement,0);near(r.stiffness,100/1.8);
});
test('Hole and shaft include micrometre offsets and extreme combinations',()=>{
  const r=fit(limits);
  assert.equal(r.type,'clearance');near(r.min,7);near(r.max,41);near(r.hole[1],25.021);near(r.shaft[0],24.98);
});
test('Interference and transition fits preserve the sign',()=>{
  assert.equal(fit({...limits,sl:22,su:30}).type,'interference');
  assert.equal(fit({...limits,sl:10,su:30}).type,'transition');
});
test('Zero endpoints and exact equality have distinct labels',()=>{
  assert.equal(fit({...limits,su:0}).type,'clearance');
  assert.equal(fit({...limits,sl:21,su:30}).type,'interference');
  assert.equal(fit({...limits,hu:0,sl:0,su:0}).type,'line');
});
test('Reversed or impossible limits are rejected',()=>{
  assert.throws(()=>fit({...limits,hl:22}),/order/);
  assert.throws(()=>fit({...limits,su:-21}),/order/);
  assert.throws(()=>fit({...limits,sl:-25000}),/size/);
});
test('Worst case spans the smallest and largest possible gaps',()=>{
  const r=stack(chain);
  near(r.nominal,.2);near(r.min,.02);near(r.max,.38);near(r.half,.18);
});
test('Changing the direction changes the center but leaves the spread intact',()=>{
  const r=stack({...chain,opC:'1'});
  near(r.nominal,39.8);near(r.half,.18);
});
test('Exact contact remains zero and overlap stays negative',()=>{
  assert.equal(stack({...chain,c:19.82}).min,0);
  near(stack({...chain,c:19.85}).min,-.03);
  assert.throws(()=>stack({...chain,ta:55}),/size/);
});
test('Wall sums films and both layers and balances heat at the interface',()=>{
  const r=thermal(wall);
  near(r.R,.85);near(r.Q,60/.85);near(r.left,80-r.Q/10);
  near((r.left-r.joint)/.2,r.Q);near((r.joint-r.right)/.5,r.Q);near((r.right-20)*20,r.Q);
});
test('Doubling area doubles heat flow and leaves flux unchanged',()=>{
  const r=thermal({...wall,A:2});near(r.Q,2*thermal(wall).Q);near(r.flux,thermal(wall).flux);
});
test('Reversed temperatures produce negative flow',()=>{
  const r=thermal({...wall,t1:20,t2:80});near(r.Q,-60/.85);assert.ok(r.left<r.joint && r.joint<r.right);
});
test('No second layer and no temperature difference',()=>{
  const r=thermal({...wall,d2:0});near(r.R,.35);near(r.joint,r.right);
  const iso=thermal({...wall,t1:20});near(iso.Q,0);near(iso.joint,20);
});
test('Bounded decimal input accepts either separator and rejects partial values',()=>{
  near(parse('0,05'),.05);near(parse('-273.15',-273.15,true),-273.15);
  for(const s of ['0','-1','1e3','1.2.3','', '0.0000001','Infinity','100000001'])assert.ok(Number.isNaN(parse(s)));
});
test('Each tool has a direct link and both inline scripts compile',()=>{
  for(const key of ['mechanics','thermal','tolerance']) assert.ok(html.includes('href="#'+key+'"'));
  for(const [,js] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(js);
});
