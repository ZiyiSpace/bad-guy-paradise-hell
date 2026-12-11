'use strict';
// Research-only microprototypes, never installed into the live LEVELS array.
// node scripts/research-v43-shape.cjs
const base='../2026-11-20/only-one-door-replica/';
const core=require(base+'outputs/js/core.js'),cond=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const floor=(id,x,w,y=360)=>({id,x,y,w,h:540-y,kind:'floor'}),roof=(id,x,w,y)=>({id,x,y:0,w,h:y});
const phy={playerW:12,playerH:29,runSpeed:400,airSpeed:400,jumpSpeed:750,gravity:3600,maxFall:1900,acceleration:10000,friction:10000,airFriction:10000};
const make=(id,p,e=[],s=[],x=100)=>({id,spawn:{x,y:331},door:{x:900,y:324,w:36,h:36,locked:false},doorRequiresGround:true,shapeAnimation:true,physics:{...phy},platforms:p,spikes:s,events:e});
const shape=(width,height,duration=.25)=>({type:'resize',width,height,duration}),evt=(x,actions)=>({when:{x},actions}),run=(x,dir='right')=>({run:dir,dir,untilX:x}),jump=()=>({run:'right',jump:true,untilGround:true}),rates=[30,60,120];
function replay(l,r,rate){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},overlaps=0,back=0,px=rt.player.x,maxH=rt.player.h,maxW=rt.player.w;
 for(let i=0;i<12*120&&rt.status==='playing';i++){
  if(i%(120/rate)===0){while(phase<r.length&&cond(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};}
  rt.step(1/120,keys);if(rt.overlapsSolid(rt.player))overlaps++;back=Math.max(back,px-rt.player.x);px=rt.player.x;maxH=Math.max(maxH,rt.player.h);maxW=Math.max(maxW,rt.player.w);
 }
 const result={status:rt.status,death:rt.deathCause,x:Math.round(rt.player.x),w:rt.player.w,h:rt.player.h,t:+rt.time.toFixed(2),overlaps,maxBackStep:+back.toFixed(1),maxH,maxW,events:rt.events.map(e=>e.fired)};
 rt.reset();result.reset={w:rt.player.w,h:rt.player.h,tween:!!rt.shapeTween,events:rt.events.map(e=>e.fired)};
 return result;
}
const play=(l,r)=>rates.map(h=>replay(l,r,h)),report={gap:[],clearance:[],growthInTunnel:[],prototypes:{}};
for(const w of [12,45,90])report.gap.push({w,results:play(make('probe',[floor('start',0,390),floor('end',450,510)],[evt(160,[shape(w,29)])]),[run(999)])});
for(const h of [15,29,65])report.clearance.push({h,results:play(make('probe',[floor('floor',0,960),roof('roof',320,200,340)],[evt(160,[shape(12,h)])]),[run(999)])});
report.growthInTunnel=play(make('probe',[floor('floor',0,960),roof('roof',260,300,340)],[evt(160,[shape(12,15)]),evt(380,[shape(12,65,.45)])]),[run(999)]);
const p41=make('probe41',[floor('start',0,560),floor('end',650,310),roof('roof',300,170,340)],[evt(160,[shape(12,15)]),evt(740,[shape(12,29)])]);
const r41=[run(520),jump(),run(999)];
report.prototypes.p41={reference:play(p41,r41),rush:play(p41,[run(999)]),noShape:play({...p41,events:[]},r41),positionSweep:rates.map(h=>[-10,0,10].map(d=>replay(p41,[run(520+d),jump(),run(999)],h)))};
report.prototypes.p42=[];
for(const duration of [1,1.2,1.4,1.6]){
 const p=make('probe42',[floor('floor',0,960)],[evt(210,[shape(12,100,duration)]),evt(610,[shape(12,29,.25)])],[{id:'roof-spike',x:300,y:265,w:240,h:20,dir:'down',hidden:false}]);
 report.prototypes.p42.push({duration,reference:play(p,[run(999)]),longWait:play(p,[run(275),{for:.3},run(999)]),shortWait:play(p,[run(275),{for:.08},run(999)])});
}
const p43=make('probe43',[floor('start',0,390),floor('end',450,510),roof('roof',290,250,315)],[{when:{xLt:145},actions:[shape(90,29)]},{when:{afterEvent:0,x:690},actions:[shape(12,29)]}],[],210);
const r43=[run(120,'left'),{for:.3},run(999)];
report.prototypes.p43={reference:play(p43,r43),rush:play(p43,[run(999)]),wrongJump:play(p43,[run(335),jump(),run(999)]),mixed:rates.map(h=>[-10,0,10].flatMap(x=>[-.08,0,.08].map(d=>replay(p43,[run(120+x,'left'),{for:.3+d},run(999)],h))))};
const p44=make('probe44',[floor('floor',0,960),roof('roof',500,170,340)],[{when:{x:300,xLt:410,inputPressed:'jump',groundId:'floor'},actions:[shape(12,15,.2)]},{when:{x:740},actions:[shape(12,29)]}],[],210);
const r44=[run(345),jump(),run(999)];
report.prototypes.p44={reference:play(p44,r44),rush:play(p44,[run(999)]),wrongJump:play(p44,[run(260),jump(),run(999)]),recovery:play(p44,[run(470),run(350,'left'),{for:.12},{jump:true,untilGround:true},run(999)]),positionSweep:rates.map(h=>[-10,0,10].map(d=>replay(p44,[run(345+d),jump(),run(999)],h)))};
console.log(JSON.stringify(report,null,2));
