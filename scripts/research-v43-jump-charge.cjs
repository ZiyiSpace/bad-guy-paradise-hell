'use strict';
// Research-only: load an isolated patched copy, never modify the production engine.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const base=path.resolve(__dirname,'../2026-11-20/only-one-door-replica/');
const file=path.join(base,'outputs/js/core.js'),m=new Module(file,module);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));
const old=fs.readFileSync(file,'utf8'),anchor="      case 'forcedRun':";if(old.split(anchor).length!==2)throw Error('research patch anchor changed');
m._compile(old.replace(anchor,"      case 'jumpCharge':\n        if(this.level.jumpChargeMax!==undefined && this.jumpsRemaining!==null){\n          this.jumpsRemaining=clamp(this.jumpsRemaining+(a.delta||0),0,this.level.jumpChargeMax);\n          if(a.refreshAir)this.airJumpsUsed=0;\n        }\n        break;\n      case 'forcedRun':"),file);
const core=m.exports,condition=require(path.join(base,'tests/route-condition.js')),input=require(path.join(base,'tests/route-input.js'));

const clone=x=>JSON.parse(JSON.stringify(x));
const floor=(id,x,w)=>({id,x,y:360,w,h:180}),run=(x,d='right')=>({run:d,dir:d,untilX:x}),jump=(d='right')=>({run:d,dir:d,jump:true,untilGround:true}),charge=(id,x,y,w,h,delta,refreshAir=false)=>({id,x,y,w,h,kind:'jumpCharge',hideOnUse:true,actions:[{type:'jumpCharge',delta,refreshAir}]});
function room(id,p,s,r,budget=1,air=0,max=budget){return {id,spawn:{x:100,y:331},door:{x:924,y:324,w:36,h:36},doorRequiresGround:true,physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,jumpSpeed:750,gravity:3600,maxFall:1900,acceleration:10000,friction:10000,airFriction:10000},fullJump:true,jumpBudget:budget,jumpChargeMax:max,airJumps:air,platforms:p,sensors:s,route:r};}
function replay(l,r=l.route,rate=60,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},last=rt.jumpsRemaining,charges=[],overlap=0;
 for(let f=0;f<120*8&&rt.status==='playing';f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  rt.step(1/120,keys);if(rt.jumpsRemaining!==last){charges.push([Math.round(rt.player.x),Math.round(rt.player.y),last,rt.jumpsRemaining]);last=rt.jumpsRemaining;}
  if(rt.overlapsSolid(rt.player))overlap++;
 }
 const result={status:rt.status,cause:rt.deathCause,x:Math.round(rt.player.x),y:Math.round(rt.player.y),time:+rt.time.toFixed(3),charges,sensors:rt.sensors.map(s=>s.fired),remaining:rt.jumpsRemaining,overlap};
 rt.reset();result.reset={remaining:rt.jumpsRemaining,airUsed:rt.airJumpsUsed,sensors:rt.sensors.map(s=>s.fired)};
 return result;
}
const rooms=[
 room('56',[floor('start',0,340),floor('mid',450,210),floor('end',770,190)],[charge('refill',520,331,40,29,1)],[run(300),jump(),run(620),jump(),run(999)]),
 room('57',[floor('start',0,650),floor('end',760,200)],[charge('fake',300,338,40,22,-1),charge('real',355,245,48,45,1)],[run(245),jump(),run(610),jump(),run(999)]),
 room('58',[floor('start',0,340),floor('end',740,220)],[charge('air',545,155,60,155,1,true)],[run(300),{run:'right',jump:true,untilX:380},run(430),{run:'right',jump:true,untilX:500},{run:'right',untilSensor:'air'},{run:'right',jump:true,untilGround:true},run(999)],2,1,2)
];
const report={};
for(const l of rooms){
 const dims=l.id==='58'?[0,2,3]:[0,2],stats={rates:[],negative:[],blindSuccess:0};report[l.id]=stats;
 for(const rate of [30,60,120]){
  let total=0,n=0,failures=[];
  function visit(i,r){if(i===dims.length){total++;const v=replay(l,r,rate);if(v.status==='won'&&v.remaining===0&&v.overlap===0&&v.sensors.at(-1)&&!(l.id==='57'&&v.sensors[0]))n++;else if(failures.length<3)failures.push({positions:dims.map(j=>r[j].untilX),result:v});return;}for(const d of [-10,0,10]){let c=clone(r);c[dims[i]].untilX+=d;visit(i+1,c);}}
  visit(0,l.route);const ref=replay(l,l.route,rate);
  if(ref.status!=='won'||ref.remaining!==0||ref.overlap!==0||ref.reset.remaining!==l.jumpBudget||ref.reset.airUsed!==0||ref.reset.sensors.some(Boolean))throw Error(l.id+' reference/reset');
  stats.rates.push({rate,n,total,reference:ref,failures});
  const none=clone(l);none.sensors=none.sensors.map(s=>({...s,actions:[]}));
  const noCharge=replay(none,l.route,rate),rush=replay(l,[run(999)],rate);
  if(noCharge.status==='won'||rush.status==='won')throw Error(l.id+' missing necessity');
  stats.negative.push({rate,noCharge,rush});
  if(l.id==='58'){const noAir=clone(l);noAir.sensors[0].actions[0].refreshAir=false;const v=replay(noAir,l.route,rate);if(v.status==='won')throw Error('air refresh not necessary');stats.negative.at(-1).noAir=v;}
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const v=replay(l,l.route,60,f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(v.status==='won')stats.blindSuccess++;}
}
const cap=core.createRuntime(rooms[0]);cap.runAction({type:'jumpCharge',delta:99});if(cap.jumpsRemaining!==1)throw Error('cap');cap.runAction({type:'jumpCharge',delta:-99});if(cap.jumpsRemaining!==0)throw Error('floor');
const inert=core.createRuntime({...rooms[0],jumpChargeMax:undefined});inert.runAction({type:'jumpCharge',delta:1,refreshAir:true});if(inert.jumpsRemaining!==1)throw Error('opt-in');
console.log(JSON.stringify(report,null,2));
