const t = await taskSpace(11), p = t.page('p2'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const source = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const code = { condition: await source('route-condition'), input: await source('route-input') };
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
await p.evaluate(() => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '1-10-5')));
await p.evaluate(async code => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const done = (0, eval)('(' + code.condition + ')'), inputFor = (0, eval)('(' + code.input + ')');
  const r = __OOD__.runtime, step = r.step, held = {};
  const log = window.doorFifthCheck = { id: r.level.id, phase: 0, elapsed: 0, frames: [], images: {} };
  const capture = name => { log.images[name] = document.querySelector('canvas').toDataURL('image/png'); };
  capture('start');
  r.step = function(dt, input) {
    const phase = r.level.route[log.phase], playing = r.status === 'playing';
    const desired = playing && phase ? inputFor(r, phase, log.elapsed) : {};
    for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW' })) {
      if (!!held[name] !== !!desired[name] || (desired[name] && !input[name])) {
        document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
        held[name] = desired[name];
      }
    }
    step.call(r, dt, input);
    if (r.door.x < 605 && r.door.y < 295 && !log.images.jump) requestAnimationFrame(() => capture('jump'));
    if (r.door.x < 530 && r.door.y === 324 && !log.images.cleared) requestAnimationFrame(() => capture('cleared'));
    log.frames.push({ time: r.time, phase: log.phase, input: { ...input },
      player: { ...r.player }, door: { x: r.door.x, y: r.door.y }, actor: { ...r.controlledDoor } });
    if (playing && phase) {
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
    }
    if (r.status !== 'playing') log.end = r.status;
  };
}, code);
await p.waitForFunction(() => window.doorFifthCheck.end, undefined, { timeout: 12000 });
const result = await p.evaluate(() => ({ ...doorFifthCheck, cause: __OOD__.runtime.deathCause,
  completed: !!__OOD__.save.completed[doorFifthCheck.id],
  png: document.querySelector('canvas').toDataURL('image/png') }));
await fs.writeFile(root + '/tests/1-10-5-door-end.png', Buffer.from(result.png.split(',')[1], 'base64'));
delete result.png;
for (const [name, png] of Object.entries(result.images)) {
  await fs.writeFile(root + '/tests/1-10-5-door-' + name + '.png', Buffer.from(png.split(',')[1], 'base64'));
  result.images[name] = '1-10-5-door-' + name + '.png';
}
await fs.writeFile(root + '/tests/poki-doors-fifth-browser.json', JSON.stringify({ result,
  method: 'Visible Chromium loop and DOM direction/jump keys; controlled door physics; no manual stepping',
  ready_for_1_to_1: false }, null, 2));
if (result.end !== 'won' || !result.completed ||
    result.frames.some(f => f.player.x !== 150 || f.player.y !== 331) ||
    !result.images.jump || !result.images.cleared)
  throw Error('Controlled door route failed: ' + JSON.stringify({ end: result.end, cause: result.cause, phase: result.phase }));
console.log({ id: result.id, end: result.end, completed: result.completed, stationaryPlayer: true, images: result.images });
