/* Source counterexamples distinguish pushing from an automatic sliding platform. */
const assert = require('node:assert/strict');
const levels = require('../outputs/js/levels');
const core = require('../outputs/js/core');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '2-2-1'), dt = 1/120;
function run(mode) {
  const r = core.createRuntime(level);
  let phase=0, elapsed=0, jumped=false, jumpLeft=0, mounted=false;
  for (let i=0;i<1800 && r.status==='playing';i++) {
    let input = inputFor(r, level.route[phase] || level.route.at(-1), elapsed);
    if (mode==='walk') input={right:true};
    if (mode==='early-mount') {
      if (!jumped && r.player.x>=258) { jumped=true; jumpLeft=.12; }
      input={right:true,jump:jumpLeft>0}; jumpLeft-=dt;
    }
    if (mode==='pause') input={right:r.player.x<273};
    r.step(dt,input); mounted ||= r.player.groundId==='column-slab-0';
    elapsed+=dt;
    if (mode==='main' && done(r,level.route[phase],elapsed)) { phase++;elapsed=0; }
  }
  return {r,mounted};
}
const main=run('main').r;
assert.equal(main.status,'won');
assert.deepEqual(main.platforms.filter(p=>p.pushable).map(p=>[p.x,p.y]),[[354,252],[678,252]]);
assert.deepEqual(main.platforms.filter(p=>p.id.startsWith('column-cap')).map(p=>[p.x,p.y]),[[138,180],[534,180]]);
const blind=run('walk').r;
assert.equal(blind.deathCause,'spike');
const mounted=run('early-mount');
assert.equal(mounted.r.deathCause,'spike');
assert.ok(mounted.mounted);
assert.ok(Math.abs(mounted.r.findById('column-slab-0').x-300)<6);
assert.equal(mounted.r.findById('column-slab-0').y,216);
const pause=run('pause').r, slab=pause.findById('column-slab-0'), before=slab.x;
assert.equal(pause.status,'playing');
assert.ok(Math.abs(slab.x-288)<6);
for(let i=0;i<120;i++)pause.step(dt,{});
assert.equal(slab.x,before,'released side contact must not keep driving the box');
const reset=core.createRuntime(level);
assert.deepEqual(reset.platforms.filter(p=>p.pushable).map(p=>[p.x,p.y,p.pushVx,p.pushVy]),
  [[138,216,0,0],[534,216,0,0]]);
console.log(JSON.stringify({id:'2-2-1',checks:6,main:'won',wrong_routes:2,
  source_early_mount_slab_x:300,local_early_mount_slab_x:mounted.r.findById('column-slab-0').x,
  source_pause_slab_x:288,local_pause_slab_x:slab.x,ready_for_1_to_1:false},null,2));
