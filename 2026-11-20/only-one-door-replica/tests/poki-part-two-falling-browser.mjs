const fs = await import('node:fs/promises'), t = await taskSpace(4), p = t.page('p5');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const helpers = { input: await load('route-input'), condition: await load('route-condition') };
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled', { cacheDisabled: true });
await p.reload();
await p.waitForFunction(() => window.__OOD__?.levels.find(l => l.id === '2-6-2')?.fallingBodies, undefined, { timeout: 10000 });
const mode = process.argv.includes('--negative') ? 'negative' : process.argv.includes('--continuous') ? 'continuous' : 'main';
const third = process.argv.includes('--third');
const fourth = process.argv.includes('--fourth');
const fifth = process.argv.includes('--fifth');
const prefix = fifth ? 'falling-fifth' : fourth ? 'falling-fourth' : third ? 'falling-third' : 'falling';
const successor = fifth ? '2-7-1' : fourth ? '2-6-5' : third ? '2-6-4' : '2-6-3';
const cases = fifth ? mode === 'negative' ? [['2-6-5','fifth-straight'],['2-6-5','fifth-idle'],
  ['2-6-5','fifth-third-center'],['2-6-5','fifth-fourth-untriggered'],
  ['2-6-5','fifth-fourth-center'],['2-6-5','fifth-final-direct'],['2-6-5','fifth-final-left']] :
  mode === 'continuous' ? [['2-6-1','continuous']] : [['2-6-5','main']] :
  fourth ? mode === 'negative' ? [['2-6-4','fourth-straight'],['2-6-4','fourth-idle'],
  ['2-6-4','fourth-wrong-direction'],['2-6-4','fourth-early-cross'],
  ['2-6-4','fourth-no-boost'],['2-6-4','fourth-no-jump']] :
  mode === 'continuous' ? [['2-6-1','continuous']] : [['2-6-4','main']] :
  third ? mode === 'negative' ? [['2-6-3','third-straight'],['2-6-3','third-idle'],
  ['2-6-3','third-false-gap'],['2-6-3','third-early-cross'],['2-6-3','third-no-jump']] :
  mode === 'continuous' ? [['2-6-1','continuous']] : [['2-6-3','main']] :
  mode === 'negative' ? [['2-6-1','straight'],['2-6-1','idle'],['2-6-2','direct-stair'],
  ['2-6-2','early-pit'],['2-6-2','last-no-retreat']] : mode === 'continuous' ?
  [['2-6-1','continuous']] : [['2-6-1','main'],['2-6-2','main']];
const results = [], resets = [];
for (const [id, variant] of cases) {
  await p.evaluate(id => {
    for (const code of ['ArrowLeft','ArrowRight','KeyW']) document.dispatchEvent(new KeyboardEvent('keyup', { code }));
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id));
  }, id);
  await p.evaluate(({ helpers, variant, successor }) => {
    const routeInput = (0,eval)('(' + helpers.input + ')'), done = (0,eval)('(' + helpers.condition + ')');
    const log = window.fallingPlay = { variant, stages: [], images: {} };
    const release = () => { for (const code of ['ArrowLeft','ArrowRight','KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup', { code })); };
    let attached;
    function watch() {
      const r = __OOD__.runtime;
      if (variant === 'continuous' && r.level.id === successor) {
        release(); log.successor = r.level.id; log.end = 'won';
        requestAnimationFrame(() => { log.images.successor = document.querySelector('canvas').toDataURL('image/png'); log.finished = true; });
        return;
      }
      if (r !== attached) {
        attached = r;
        const original = r.step, held = {}, route = structuredClone(r.level.route);
        if (variant === 'straight') route.splice(0,route.length,{run:'right',untilX:999});
        if (variant === 'idle') route.splice(0,route.length,{run:'right',untilX:276},{for:5.8});
        if (variant === 'direct-stair') route.splice(0,route.length,{run:'left',dir:'left',untilX:807},
          {run:'left',jump:true,for:0.5},{for:0.6});
        if (variant === 'early-pit') route[8] = {for:0.02};
        if (variant === 'last-no-retreat') route.splice(22,route.length-22,{run:'left',dir:'left',untilX:186},{for:5});
        if (variant === 'third-straight') route.splice(0,route.length,{run:'right',untilX:999});
        if (variant === 'third-idle') route.splice(0,route.length,{run:'right',untilX:90},{for:6});
        if (variant === 'third-false-gap') route.splice(3,route.length-3,{run:'right',untilX:534},{for:4});
        if (variant === 'third-early-cross') route.splice(2,route.length-2,{run:'right',untilX:534},{for:4});
        if (variant === 'third-no-jump') route[11] = {run:'right',for:0.6};
        if (variant === 'fourth-straight') route.splice(0,route.length,{run:'left',dir:'left',untilX:-99});
        if (variant === 'fourth-idle') route.splice(0,route.length,{run:'left',dir:'left',untilX:800},{for:8});
        if (variant === 'fourth-wrong-direction') route.splice(3,route.length-3,{run:'left',untilX:999});
        if (variant === 'fourth-early-cross') route[9] = {for:0};
        if (variant === 'fourth-no-boost') route.splice(10,route.length-10,
          {run:'left',untilX:576},{untilEvent:4},{for:4});
        if (variant === 'fourth-no-jump') route[15] = {run:'left',dir:'left',untilX:36};
        if (variant === 'fifth-straight') route.splice(0,route.length,{run:'left',dir:'left',untilX:-99});
        if (variant === 'fifth-idle') route.splice(0,route.length,{for:6});
        if (variant === 'fifth-third-center') route.splice(10,route.length-10,
          {run:'left',dir:'left',untilX:480},{for:6});
        if (variant === 'fifth-fourth-untriggered') route.splice(15,route.length-15,
          {run:'right',untilX:378},{for:6});
        if (variant === 'fifth-fourth-center') route.splice(16,route.length-16,{for:6});
        if (variant === 'fifth-final-direct') route.splice(21,route.length-21,
          {run:'left',dir:'left',untilX:180},{for:6});
        if (variant === 'fifth-final-left') route.splice(21,route.length-21,
          {run:'left',dir:'left',untilX:360},{for:6});
        const stage = { id:r.level.id,phase:0,elapsed:0,frames:[],route };
        log.stages.push(stage);
        const capture = name => {
          if (log.images[r.level.id + '-' + name]) return;
          requestAnimationFrame(() => { log.images[r.level.id + '-' + name] = document.querySelector('canvas').toDataURL('image/png'); });
        };
        capture('initial');
        r.step = function(dt,input) {
          const phase = route[stage.phase] || route.at(-1);
          const desired = r.status === 'playing' ? routeInput(r,phase,stage.elapsed) : {};
          for (const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})) {
            if (!!held[name] !== !!desired[name] || desired[name] && !input[name]) {
              document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', {code,cancelable:true}));
              held[name] = desired[name];
            }
          }
          original.call(r,dt,input);
          if (r.fallingBodies.some(b=>b.id==='first-foot'&&b.state==='falling'&&b.y>=150&&b.y<180))
            capture('falling-outline');
          if (r.fallingBodies.some(b=>b.id==='wave-1-0'&&b.state==='falling'&&b.y>=258&&b.y<264))
            capture('first-row-low');
          if (r.fallingBodies.some(b=>b.id==='wave-2-5'&&b.state==='falling'&&b.y>=252&&b.y<264))
            capture('shifted-second-row');
          if (r.fallingBodies.some(b=>b.id==='wave-4-10'&&b.state==='rolling'&&b.x>=720&&b.x<738))
            capture('roller-approach');
          if (!r.shards.length && r.fallingBodies.some(b=>b.id==='wave-4-10'&&b.state==='rolling'&&b.x>=400&&b.x<570))
            capture('roller-clear');
          if (r.fallingBodies.some(b=>b.id==='button-rain-1-0'&&b.state==='falling'&&b.y>=300&&b.y<306))
            capture('button-first-rain-low');
          if (r.level.id==='2-6-4' && !r.findById('restore-button').hidden && !r.findById('restore-button').fired)
            capture('second-button-raised');
          if (r.level.id==='2-6-4' && r.findById('restore-button').fired)
            capture('second-button-pressed');
          if (r.level.id==='2-6-4' && r.findById('exit-wall').y===360)
            capture('exit-wall-raised');
          if (r.level.id==='2-6-4' && r.events[4].fired && !r.shards.length)
            capture('diagonal-front');
          if (r.level.id==='2-6-5') {
            const bands = r.platforms.filter(q=>q.id.startsWith('band-'));
            for (const [row,x,w] of [[0,426,108],[1,462,108],[2,390,108],[2,318,108],[3,318,108],[4,516,144]]) {
              const b = bands[row];
              if (Math.abs(b.x-x)<0.01 && Math.abs(b.w-w)<0.01)
                capture('cover-' + row + '-' + x);
            }
            for (let row=0;row<4;row++) {
              if (r.events[row*3+2].fired && bands[row].w===0 && !r.shards.length)
                capture('corridor-' + row + '-cleared');
            }
            if (r.door.x===102 && bands[4].w===0 && !r.shards.length) capture('final-cleared');
          }
          stage.frames.push({time:r.time,phase:stage.phase,status:r.status,player:{...r.player},input:{...input},
            bodies:r.fallingBodies.map(b=>({id:b.id,x:b.x,y:b.y,state:b.state,dx:b.dx,dy:b.dy})),
            shards:r.shards.length,events:r.events.map(e=>e.fired),invert:r.invert,runSpeed:r.physics.runSpeed,
            sensors:r.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden,enabled:s.enabled})),
            platforms:r.platforms.filter(q=>['rising-refuge','exit-wall','left-retreat-wall'].includes(q.id)||q.id.startsWith('band-'))
              .map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h})),door:{x:r.door.x,y:r.door.y}});
          stage.elapsed += dt;
          if (done(r,phase,stage.elapsed)) { capture('phase-' + stage.phase); stage.phase++; stage.elapsed = 0; }
          const limit = ['idle','third-idle','fourth-idle','fifth-idle'].includes(variant) ? 8 :
            variant==='fifth-fourth-untriggered' ? 26 : variant === 'direct-stair' ? 1.7 : 40;
          if (r.status !== 'playing' || r.time > limit) {
            stage.end = r.status; stage.cause = r.deathCause; capture('end'); r.step = original; release();
            if (variant !== 'continuous' || r.status !== 'won') {
              log.end = r.status;
              requestAnimationFrame(()=>{log.finished=true;});
            }
          }
        };
      }
      if (!log.finished) requestAnimationFrame(watch);
    }
    watch();
  }, {helpers,variant,successor});
  await p.waitForFunction(()=>fallingPlay.finished,undefined,{timeout:mode==='continuous'?140000:50000});
  const result = await p.evaluate(()=>structuredClone(fallingPlay));
  for (const [name,png] of Object.entries(result.images)) {
    const file = name + '-' + prefix + '-browser-' + variant + '.png';
    await fs.writeFile(root + '/tests/' + file,Buffer.from(png.split(',')[1],'base64')); result.images[name]=file;
  }
  results.push(result);
  await fs.writeFile(root + '/tests/poki-part-two-' + prefix + '-browser-' + mode + '.json',
    JSON.stringify({method:'Document keyboard events in the running browser animation loop; no manual physics stepping.',ready_for_1_to_1:false,results},null,2));
  const stage = result.stages.at(-1), last = stage.frames.at(-1);
  console.log({id,variant,end:result.end,cause:stage.cause,time:last.time,phase:stage.phase,x:last.player.x,y:last.player.y});
  if (variant==='main' && result.end!=='won') throw Error('Browser main route failed');
  if (variant==='continuous' && (result.successor!==successor||result.stages.length!==(fifth?5:fourth?4:third?3:2)||result.stages.some(s=>s.end!=='won')))
    throw Error('Automatic two-stage chain failed');
  if (['idle','third-idle','fourth-idle','fifth-idle'].includes(variant) && (result.end!=='playing'||last.events.some(Boolean)||last.bodies.some(b=>b.state!=='waiting')))
    throw Error('Position trigger fired while stationary below source threshold');
  if (variant==='direct-stair' && (result.end!=='playing'||last.player.x<750||last.player.y!==330))
    throw Error('Ordinary jump must fail the 72px staircase');
  if (['straight','early-pit','last-no-retreat','third-straight','third-false-gap','third-early-cross','third-no-jump',
      'fourth-straight','fourth-wrong-direction','fourth-early-cross','fourth-no-boost','fourth-no-jump',
      'fifth-straight','fifth-third-center','fifth-fourth-center','fifth-final-direct','fifth-final-left'].includes(variant) && result.end!=='dead')
    throw Error('Source counterexample failed');
  if (variant==='fifth-fourth-untriggered' && (result.end!=='playing'||last.events[9]||
      last.bodies.some(b=>b.id==='tracking-3'&&b.state!=='waiting'))) throw Error('Fourth refuge must require advancing before retreating');
  if (variant==='main') {
    await p.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
  }
  if (variant!=='continuous') {
    const reset = await p.evaluate(()=>{
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
      document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
      const r=__OOD__.runtime;
      return {id:r.level.id,time:r.time,player:[r.player.x,r.player.y],events:r.events.map(e=>e.fired),
        bodies:r.fallingBodies.map(b=>[b.id,b.x,b.y,b.state,b.alive]),shards:r.shards.length,
        spawn:[r.level.spawn.x,r.level.spawn.y],invert:r.invert,runSpeed:r.physics.runSpeed,
        sensors:r.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden,enabled:s.enabled})),
        wall:r.findById('exit-wall')?.y,
        platforms:r.platforms.map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h})),
        initialPlatforms:r.level.platforms.map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h})),
        door:[r.door.x,r.door.y],initialDoor:[r.level.door.x,r.level.door.y]};
    });
    if (reset.time!==0||reset.shards||reset.events.some(Boolean)||reset.bodies.some(b=>b[3]!=='waiting'||b[4])||
      JSON.stringify(reset.player)!==JSON.stringify(reset.spawn)) throw Error('R failed to restore falling room');
    if (id==='2-6-4' && (reset.invert||reset.runSpeed!==190||reset.wall!==396||
      reset.sensors.some(s=>s.fired)||!reset.sensors[1].hidden||reset.sensors[1].enabled))
      throw Error('R failed to restore buttons, direction, speed or exit wall');
    if (id==='2-6-5' && (JSON.stringify(reset.platforms)!==JSON.stringify(reset.initialPlatforms)||
      JSON.stringify(reset.door)!==JSON.stringify(reset.initialDoor))) throw Error('R failed to restore bands, side walls and retreating door');
    resets.push({...reset,variant});
    await fs.writeFile(root+'/tests/poki-part-two-'+prefix+'-retry-'+mode+'.json',JSON.stringify(resets,null,2));
  }
}
console.log({passed:true,mode,cases:results.length,resets:resets.length});
