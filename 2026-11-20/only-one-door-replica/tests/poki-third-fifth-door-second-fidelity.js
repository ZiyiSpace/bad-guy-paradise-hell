const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-5-2');
function play(candidate = level, hz = 60, limit = 12) {
  const r = new Runtime(candidate), trace = [], columns = [];
  let phase = 0, elapsed = 0, bank = 0;
  while (r.time < limit && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = candidate.route[phase] || {};
      r.step(1 / 120,inputFor(r,part,elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      const column = r.findById('exit-column');
      columns.push({time:r.time,x:column.x,y:column.y,h:column.h});
      if (done(r,part,elapsed + 1e-9)) {
        trace.push({phase,time:r.time,x:r.player.x,y:r.player.y,
          bump:r.findById('moving-bump-0').x,column:{x:column.x,y:column.y},status:r.status});
        phase++; elapsed = 0;
      }
    }
  }
  return {r,phase,trace,columns};
}
if (require.main === module) {
  const results = [];
  for (const hz of [30,60,120]) {
    const {r,phase,trace,columns} = play(level,hz);
    assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
    assert.equal(Math.min(...columns.map(c => c.y)),234,'exit column rises 54 pixels');
    assert.equal(r.findById('exit-column').x,822,'exit column moves left');
    assert.equal(r.findById('exit-column').y,288,'exit column returns inside the floor');
    assert.ok(columns.every(c => Math.abs(c.y+c.h-324)<1e-6),'growing column keeps its bottom fixed');
    const time=r.time; r.reset(); const fresh=new Runtime(level);
    for (const key of ['platforms','events','pending','player','door'])
      assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const walk=structuredClone(level); walk.route=[{run:'right',untilX:906}];
  assert.equal(play(walk).r.deathCause,'fall','floor gaps require jumping');
  const wait=structuredClone(level); wait.route=level.route.slice(0,4).concat([
    {run:'right',untilX:246},{for:5}]);
  const pushed=play(wait,60,3);
  assert.equal(pushed.r.deathCause,'fall','leftward bump pushes an idle actor into the gap');
  const still=structuredClone(wait);
  still.events.forEach(e => e.actions=e.actions.filter(a => a.type!=='move'||a.axis!=='x'));
  assert.equal(play(still,60,3).r.status,'playing','stationary bumps leave the same standing actor safe');
  function risingContact(candidate) {
    const r=new Runtime(candidate);
    Object.assign(r.player,{x:623,y:259,vx:0,vy:0,onGround:true,groundId:'floor-3'});
    r.events.forEach(e => {e.fired=true;e.firedAt=r.time;});
    r.runAction({type:'position',ids:['moving-bump-2'],x:606});
    r.runAction({type:'move',ids:['moving-bump-2'],axis:'y',to:252,speed:450});
    r.runAction({type:'platformResize',ids:['moving-bump-2'],axis:'h',to:72,speed:450});
    r.step(1/120,{});
    return r;
  }
  const caught=risingContact(level);
  assert.equal(caught.player.x,623,'the growing bump lifts the feet without ejecting the actor sideways');
  assert.equal(caught.player.y,caught.findById('moving-bump-2').y-29);
  const side=structuredClone(level);side.risingSolidSupport=false;
  assert.notEqual(risingContact(side).player.x,623,'ordinary side resolution reproduces the wrong ejection');
  assert.equal(levels.filter(l => l.id===level.id).length,1);
  console.log(JSON.stringify({results,negatives:['walking into gap','standing in front of shifting bump'],
    comparison:'idle actor falls with the moving bump and survives with stationary bumps',
    referenceComplete:false},null,2));
}
module.exports={play,level};
