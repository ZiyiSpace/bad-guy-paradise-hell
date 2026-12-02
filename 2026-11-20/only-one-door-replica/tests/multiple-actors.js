'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const fixture=()=>({
  id:'multiple-actor-contact-fixture',spawn:{x:78,y:43},
  actors:[0,1,2,3].map(i=>({x:78,y:43+i*108})),
  door:{x:858,y:252,w:36,h:36},doorActor:2,doorRequiresGround:true,fullJump:true,
  physics:{playerW:12,playerH:29,runSpeed:180,jumpSpeed:420,gravity:1800,
    maxFall:450,maxRise:450,acceleration:10800,friction:1080},
  platforms:[0,1,2,3].map(i=>({id:'lane-'+i,x:0,y:72+i*108,w:960,h:36})),
  saws:[{id:'clock-wheel',x:900,y:500,r:6,lethal:false,spinSpeed:2}],
  events:[]
});
const results=[];
for(const hz of [30,60,120]){
  const r=new Runtime(fixture()),dt=1/hz;
  for(let i=0;i<hz/2;i++)r.step(dt,{});
  assert.ok(r.players.every(p=>p.onGround));
  const before=r.players.map(p=>({x:p.x,y:p.y}));
  r.step(dt,{right:true,jump:true});
  assert.ok(r.players.every(p=>p.vy<0),'all four receive the same jump edge');
  const relative=r.players.map((p,i)=>({dx:p.x-before[i].x,dy:p.y-before[i].y,vy:p.vy}));
  relative.forEach(p=>{
    assert.ok(Math.abs(p.dx-relative[0].dx)<1e-9);
    assert.ok(Math.abs(p.dy-relative[0].dy)<1e-9);
    assert.equal(p.vy,relative[0].vy);
  });
  for(let i=0;i<hz;i++)r.step(dt,{right:true,jump:true});
  assert.ok(r.players.every(p=>p.onGround),'held jump does not retrigger only on later actors');
  assert.ok(Math.abs(r.time-(1.5+dt))<1e-9,'time advances once per world frame');
  assert.ok(Math.abs(r.saws[0].spin-2*r.time)<1e-9,'shared wheel advances once');
  assert.equal(r.player,r.players[0]);
  r.reset();
  const fresh=new Runtime(fixture());
  assert.deepEqual(r.players,fresh.players);
  assert.deepEqual(r.playerStates,fresh.playerStates);
  results.push({hz,synchronizedJump:true,worldClockOnce:true,sharedWheelOnce:true,reset:true});
}
const independent=fixture();
independent.platforms.push({id:'fourth-lane-block',x:150,y:324,w:36,h:72});
const blocked=new Runtime(independent);
for(let i=0;i<90;i++)blocked.step(1/60,{right:true});
assert.ok(blocked.players.slice(0,3).every(p=>p.x>300));
assert.ok(blocked.players[3].x+blocked.players[3].w<=150.000001,
  'fourth body collides independently with its own block');
const mirror=fixture();
mirror.actors[1].inputDirection=-1;
const mirrored=new Runtime(mirror);
for(let i=0;i<12;i++)mirrored.step(1/60,{right:true});
assert.ok(mirrored.players[0].x>78&&mirrored.players[1].x<78);
const pressed=fixture();
pressed.actors[1].inputDirection=-1;
pressed.events=[{when:{inputPressed:'left',xLt:70},actions:[]}];
const edge=new Runtime(pressed);
for(let i=0;i<12;i++)edge.step(1/60,{right:true});
assert.ok(!edge.events[0].fired,'entering a region while holding mirrored input is not a new press');
edge.step(1/60,{});
edge.step(1/60,{right:true});
assert.ok(edge.events[0].fired,'fresh mirrored press fires the shared event');
const fatal=fixture();
delete fatal.doorActor;
fatal.door={x:72,y:36,w:36,h:36};
fatal.saws.push({id:'second-body-hazard',x:84,y:166,r:18});
const doomed=new Runtime(fatal);
doomed.step(1/60,{});
assert.equal(doomed.status,'dead','later actor death takes precedence over primary actor at door');
assert.equal(doomed.deathActorIndex,1);
assert.equal(doomed.player,doomed.players[0]);
const secondaryGoal=fixture();
secondaryGoal.actors[2].x=870;
const won=new Runtime(secondaryGoal);
won.step(1/60,{});
assert.equal(won.status,'won','third actor enters the door while other lanes remain safe');
const trigger=fixture();
trigger.actors[3].x=150;
trigger.events=[{when:{x:140},actions:[{type:'move',ids:['lane-0'],axis:'x',to:72,speed:36}]}];
const event=new Runtime(trigger);
event.step(1/60,{});
assert.ok(event.events[0].fired,'later actor can trigger a shared trap');
assert.equal(event.pending.length,1,'shared trigger queues once');
event.step(1/60,{});
assert.ok(Math.abs(event.platforms[0].x-0.6)<1e-9,'shared moving trap advances once');
const report={results,secondRound:{independentCollision:true,mirroredDirection:true,
  mirroredInputEdge:true,anyActorDeathBeforeDoor:true,secondaryActorDoor:true,secondarySharedTrigger:true},
  scope:'Actual runtime fixtures validate shared world updates and independent physical bodies.',
  pending:'Native source tenth-room count, trap timing, death and completion rules.'};
const entry=fixture();
entry.actors[1]={x:510,y:151,entryPassThrough:['entry-wall']};
entry.platforms.push({id:'entry-wall',x:480,y:108,w:72,h:72});
const escaped=new Runtime(entry);
for(let i=0;i<24;i++)escaped.step(1/60,{right:true});
assert.ok(escaped.players[1].x>552);
assert.deepEqual(escaped.players[1].entryPassThrough,[]);
for(let i=0;i<24;i++)escaped.step(1/60,{left:true});
assert.ok(escaped.players[1].x>=552,'the entry wall blocks later re-entry');
assert.ok(escaped.solidPlatforms().some(p=>p.id==='entry-wall'),
  'rendered solid geometry remains present during opt-in entry');
escaped.reset();
assert.deepEqual(escaped.players[1].entryPassThrough,['entry-wall']);
report.secondRound.entryEscapeThenNormalCollision=true;
report.secondRound.entryReset=true;
const profiles=fixture();
profiles.platforms=[{id:'shared-floor',x:0,y:324,w:960,h:36}];
profiles.actors=[{x:78,y:295},{x:78,y:295,physics:{
  runSpeed:270,airSpeed:270,jumpSpeed:630,maxRise:675,maxFall:90}}];
profiles.events=[{when:{t:0.3},actions:[{type:'physics',gravity:900}]}];
profiles.door={x:940,y:288,w:12,h:36};
const different=new Runtime(profiles);
different.step(1/120,{});
for(let i=0;i<60;i++)different.step(1/120,{right:true,jump:true});
assert.ok(different.players[1].x-different.players[0].x>35);
assert.ok(different.players[1].y<different.players[0].y-35);
assert.equal(different.physics.runSpeed,180);
assert.equal(different.physics.gravity,900,'world physics actions remain shared');
assert.ok(different.players[1].vy<=90,'body fall cap applies independently');
different.players[1].physics.runSpeed=99;
assert.equal(profiles.actors[1].physics.runSpeed,270,'runtime cannot mutate level profile');
different.reset();
assert.equal(different.players[1].physics.runSpeed,270);
report.secondRound.independentSpeedJumpAndFall=true;
report.secondRound.sharedPhysicsActionAndProfileReset=true;
fs.writeFileSync(__dirname+'/multiple-actors-verification.json',JSON.stringify(report,null,2));
console.log(report);
