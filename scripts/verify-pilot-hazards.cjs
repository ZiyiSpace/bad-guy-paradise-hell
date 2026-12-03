'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/',levels=require(base+'outputs/js/levels.js').filter(l=>l.hellOriginal&&l.doorNo===1),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const src=fs.readFileSync(path.join(__dirname,base,'outputs/js/pilot-hd.js'),'utf8');
const helper=src.split('// BEGIN PILOT HAZARDS\n')[1].split('// END PILOT HAZARDS')[0];
const paint=Function(helper+'\nreturn drawPilotHazards;')(),root={};Function('globalThis',src)(root);
assert.ok(src.includes('worldTransform(c,view);drawPilotHazards(c,rt);'));
let frames=0,spikes=0,saws=0,hidden=0;
function check(rt){
 assert.ok(root.OODHD.eligible(rt));const before=JSON.stringify([rt.spikes,rt.saws]);
 let fills=0,depth=0,trans=[],paths=[],p=[];
 const c={save(){depth++},restore(){depth--},beginPath(){p=[]},moveTo(x,y){p.push([x,y])},lineTo(x,y){p.push([x,y])},closePath(){},fill(){fills++;paths.push(p.slice())},stroke(){},translate(x,y){trans.push([x,y])},rotate(){},arc(){}};
 paint(c,rt);
 const visible=rt.spikes.filter(s=>s.visible!==false&&s.rise>.01),active=rt.saws.filter(s=>s.alive&&s.r>0);
 assert.equal(depth,0);assert.equal(JSON.stringify([rt.spikes,rt.saws]),before);assert.ok(fills>=visible.length+active.length);
 if(!visible.length&&!active.length)assert.equal(fills,0);
 for(const s of visible){const h=s.h*s.rise,b=s.dir==='down'?s.y-s.h+h:s.y+s.h,t=b+(s.dir==='down'?h:-h);assert.ok(paths.some(p=>p.length===3&&p[0][0]===s.x&&p[0][1]===b&&p[1][1]===t));}
 for(const s of active)assert.ok(trans.some(p=>p[0]===s.x&&p[1]===s.y));
 frames++;spikes+=visible.length;saws+=active.length;hidden+=rt.spikes.length-visible.length+rt.saws.length-active.length;
}
function replay(l,route){const rt=core.createRuntime(l);let phase=0,started=0;check(rt);
 for(let i=0;i<24*120;i++){while(phase<route.length&&condition(rt,route[phase],rt.time-started+1e-9)){phase++;started=rt.time;}rt.step(1/120,phase<route.length?input(rt,route[phase],rt.time-started):{});check(rt);if(rt.status!=='playing')break;}return rt;}
assert.equal(levels.length,5);
for(const lv of levels){assert.equal(replay(lv,lv.route).status,'won');assert.equal(replay(lv,[{run:'right',untilX:999}]).status,'dead');}
assert.equal(replay(levels[1],[{run:'right',untilX:250},{run:'right',jump:true,untilGround:true}]).deathCause,'spike');
assert.equal(replay(levels[3],[{run:'right',untilX:250},{for:2}]).deathCause,'saw');
assert.ok(frames&&spikes&&saws&&hidden);
console.log('Pilot hazard render checks: '+JSON.stringify({frames,spikes,saws,hidden}));
