const fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const options = JSON.parse(await fs.readFile('/tmp/poki-phone-options.json', 'utf8').catch(() => '{"mode":"baseline"}'));
const p = (await taskSpace(17)).page('p5');
await p.cdp('Page.bringToFront');
await p.cdp('Emulation.setDeviceMetricsOverride', {
  width: options.width || 844, height: options.height || 390, deviceScaleFactor: 1, mobile: true
});
await p.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
const held = new Map(), audit = [], results = [];
const ev = async expression => {
  const r = await p.cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
};
const read = label => ev(`(()=>{const rt=__OOD__.runtime;return {
  label:${JSON.stringify(label)},id:rt.level.id,status:rt.status,statusT:rt.statusT,
  player:{x:rt.player.x,y:rt.player.y,onGround:rt.player.onGround},
  input:{...__OOD__.state.input},active:[...document.querySelectorAll('.touch-btn.active')].map(b=>b.dataset.key)
}})()`);
const wait = async (condition, label, deadline = 7000) => {
  const result = await ev(`(async()=>{const start=performance.now();while(performance.now()-start<${deadline}){
    await new Promise(requestAnimationFrame);if(${condition})return true;}return false})()`);
  const state = await read(label);
  results.push({ reached: result, ...state });
  if (!result) throw Error('Phone condition failed: ' + label + ' ' + JSON.stringify(state));
};
const touch = async (id, key, down) => {
  const released = held.get(id);
  if (down) {
    const box = await ev(`document.querySelector('.touch-btn[data-key=${key}]').getBoundingClientRect().toJSON()`);
    if (!box.width || !box.height) throw Error('Touch control hidden: ' + key);
    held.set(id, { id, x: box.x + box.width / 2, y: box.y + box.height / 2, radiusX: 5, radiusY: 5, force: 1 });
  } else held.delete(id);
  await p.cdp('Input.dispatchTouchEvent', {
    type: down ? 'touchStart' : 'touchEnd',
    touchPoints: down ? [...held.values()] : held.size && released ? [released] : []
  });
};
await ev(`(()=>{
  window.__phoneAudit=[];
  window.__phoneListener=e=>__phoneAudit.push({type:e.type,pointerId:e.pointerId,trusted:e.isTrusted,target:e.target.dataset.key||e.target.id});
  for(const type of ['pointerdown','pointerup','pointercancel'])document.addEventListener(type,__phoneListener,true);
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='1-1-1'));
})()`);
try {
  await wait('__OOD__.runtime.player.onGround', 'ready');
  await touch(1, 'right', true);
  await wait('__OOD__.runtime.status==="dead"', 'direct walk dies');
  await touch(1, 'right', false);
  await wait('__OOD__.runtime.statusT>=0.7', 'retry delay');
  await touch(2, 'jump', true);
  await ev('(async()=>{for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)})()');
  const retry = await read('touch retry');
  results.push(retry);
  await touch(2, 'jump', false);
  if (options.mode === 'verify') {
    if (retry.status !== 'playing' || retry.player.x !== 150) throw Error('Touch did not restart the dead room');
    await wait('__OOD__.runtime.player.onGround', 'ready after retry');
    await touch(3, 'right', true);
    await wait('__OOD__.runtime.player.x>=610', 'approach pit');
    await touch(4, 'jump', true);
    await wait('__OOD__.runtime.player.x>=660', 'cross pit with two fingers');
    const simultaneous = await read('two fingers held');
    results.push(simultaneous);
    if (!simultaneous.input.right || !simultaneous.input.jump) throw Error('Two-finger input missing');
    await touch(4, 'jump', false);
    const single = await read('jump finger released');
    results.push(single);
    if (!single.input.right || single.input.jump) throw Error('Releasing jump changed the direction finger');
    await wait('__OOD__.runtime.player.x>=712', 'stop at the door');
    await touch(3, 'right', false);
    await wait('__OOD__.runtime.status==="won"', 'native touch wins first room');
    await wait('__OOD__.runtime.level.id==="1-1-2"', 'ordinary next-room transition', 4000);
    const released = await read('all fingers released');
    results.push(released);
    if (Object.values(released.input).some(Boolean) || released.active.length) throw Error('Stuck touch after transition');
    await touch(5, 'right', true);
    await touch(6, 'right', true);
    await touch(6, 'right', false);
    const remaining = await read('one of two direction fingers released');
    results.push(remaining);
    if (!remaining.input.right) throw Error('Same-button second finger released the first');
    await p.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await p.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    const mixed = await read('keyboard released while touch held');
    results.push(mixed);
    if (!mixed.input.right) throw Error('Keyboard release cancelled touch');
    await p.cdp('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    held.clear();
    const cancelled = await read('touch cancelled');
    results.push(cancelled);
    if (Object.values(cancelled.input).some(Boolean) || cancelled.active.length) throw Error('Touch cancellation left input held');
  }
  const layout = await ev(`(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();
    return {viewport:[innerWidth,innerHeight],canvas:rect('#game'),stage:rect('#stage'),
      buttons:['left','right','jump'].map(key=>({key,...rect('.touch-btn[data-key='+key+']')})),
      overflow:document.documentElement.scrollWidth-innerWidth};})()`);
  results.push({ layout });
  if (Math.abs(layout.canvas.width / layout.canvas.height - 16 / 9) > 0.001 || layout.overflow > 0) {
    throw Error('Mobile canvas proportions or viewport overflow');
  }
  for (const button of layout.buttons) {
    if (button.width < 58 || button.height < 58) throw Error('Thumb control too small');
    if (button.right > layout.canvas.left && button.left < layout.canvas.right &&
        button.bottom > layout.canvas.top && button.top < layout.canvas.bottom) throw Error('Thumb control covers the game');
  }
  const shot = await p.cdp('Page.captureScreenshot', { format: 'png' });
  const prefix = 'phone-native-' + options.mode + '-' + layout.viewport.join('x') + '-' + Date.now();
  await fs.writeFile(root + 'tests/' + prefix + '.png', Buffer.from(shot.data, 'base64'));
  audit.push(...await ev('__phoneAudit'));
  const output = root + 'tests/' + prefix + '.json';
  await fs.writeFile(output, JSON.stringify({ results, audit }, null, 2));
  console.log({ output, results, auditTrusted: audit.filter(e => e.trusted).length, auditTotal: audit.length });
} catch (error) {
  const output = root + 'tests/phone-native-failed-' + Date.now() + '.json';
  await fs.writeFile(output, JSON.stringify({ error: String(error), results, state: await read('failed'), audit: await ev('__phoneAudit') }, null, 2));
  console.log({ output });
  throw error;
} finally {
  if (held.size) await p.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await ev(`for(const type of ['pointerdown','pointerup','pointercancel'])document.removeEventListener(type,__phoneListener,true)`);
}
