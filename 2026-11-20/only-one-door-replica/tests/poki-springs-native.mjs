const p = (await taskSpace(6)).page('p5'), fs = await import('node:fs/promises');
await p.cdp('Page.bringToFront');
await p.evaluate(() => {
  __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '1-7-1'));
  window.nativeSpring = __OOD__.runtime;
});
const codes = {left: ['ArrowLeft',37], right: ['ArrowRight',39], jump: ['ArrowUp',38]};
const held = new Set();
const key = async (name, down) => {
  const [code,vk] = codes[name]; down ? held.add(name) : held.delete(name);
  await p.keyboard[down ? 'down' : 'up'](code);
};
const focusRecoveries = [];
const waitFor = async condition => {
  const limit = Date.now() + 6000;
  while (Date.now() < limit) {
    const observation = await p.evaluate(async ({condition, names}) => {
      const check = (0, eval)('(' + condition + ')');
      const begin = performance.now();
      while (performance.now() - begin < 4500) {
        if (check() || nativeSpring.status !== 'playing') return {done: true};
        const lost = names.filter(name => !__OOD__.state.input[name]);
        if (lost.length) return {lost, x: nativeSpring.player.x};
        await new Promise(r => requestAnimationFrame(r));
      }
      return {timeout: true, x: nativeSpring.player.x};
    }, {condition: condition.toString(), names: [...held]});
    if (observation.done) return;
    if (observation.lost) {
      focusRecoveries.push(observation);
      for (const name of observation.lost) await key(name, true);
    } else throw Error('Native spring condition timed out: ' + JSON.stringify(observation));
  }
  throw Error('Native input could not retain focus');
};
try {
  await key('left', true);
  await waitFor(() => nativeSpring.player.x <= 38);
  await key('left', false);
  await waitFor(() => nativeSpring.player.y >= 390);
  await key('right', true);
  await waitFor(() => nativeSpring.player.x >= 635);
  await key('right', false);
  await waitFor(() => nativeSpring.player.onGround);
  await p.screenshot({path: '/tmp/poki-replica-springs-native-before-last.png'});
  await key('jump', true); await key('right', true);
  await waitFor(() => nativeSpring.player.x >= 740);
  await key('jump', false);
  await waitFor(() => nativeSpring.status !== 'playing');
  const result = await p.evaluate(() => ({id: nativeSpring.level.id, status: nativeSpring.status,
    player: {...nativeSpring.player}, cause: nativeSpring.deathCause,
    wrappedStep: Object.hasOwn(nativeSpring, 'step'),
    completed: !!__OOD__.save.completed[nativeSpring.level.id],
    bounces: nativeSpring.pads.map(p => ({id: p.id, count: p.bounceCount}))}));
  await p.screenshot({path: '/tmp/poki-replica-springs-native-door.png'});
  await fs.writeFile('/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-springs-native.json',
    JSON.stringify({result, focusRecoveries,
      method: 'Native ArrowLeft/ArrowRight/ArrowUp through browser keyboard API; unmodified runtime and application loop; keys reissued only after observed input loss'}, null, 2) + '\n');
  console.log(result);
  if (result.status !== 'won' || result.wrappedStep) throw Error('Native spring verification failed');
} finally {
  for (const name of [...held]) await key(name, false);
}
