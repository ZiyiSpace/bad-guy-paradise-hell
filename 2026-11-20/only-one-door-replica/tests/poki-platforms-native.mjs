const p = (await taskSpace(6)).page('p5');
const fs = await import('node:fs/promises');
await p.cdp('Page.bringToFront');
await p.evaluate(() => {
  __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '1-6-1'));
  window.nativeCarrier = __OOD__.runtime;
});
const key = type => p.cdp('Input.dispatchKeyEvent', {type, code:'ArrowRight',key:'ArrowRight',
  windowsVirtualKeyCode:39,nativeVirtualKeyCode:39});
try {
  await key('keyDown');
  await p.waitForFunction(() => nativeCarrier.player.x >= 196, undefined, {timeout:5000});
  await key('keyUp');
  await p.waitForFunction(() => nativeCarrier.findById('tongue').x === 750 || nativeCarrier.status !== 'playing', undefined, {timeout:15000});
  const carried = await p.evaluate(() => ({player:{...nativeCarrier.player}, tongue:{...nativeCarrier.findById('tongue')},
    status:nativeCarrier.status, wrappedStep:Object.hasOwn(nativeCarrier, 'step')}));
  await p.screenshot({path:'/tmp/poki-replica-platforms-native-carried.png'});
  await key('keyDown');
  await p.waitForFunction(() => nativeCarrier.status !== 'playing', undefined, {timeout:5000});
  const result = await p.evaluate(() => ({id:nativeCarrier.level.id,status:nativeCarrier.status,
    completed:!!__OOD__.save.completed[nativeCarrier.level.id], player:{...nativeCarrier.player}}));
  await p.screenshot({path:'/tmp/poki-replica-platforms-native-door.png'});
  await fs.writeFile('/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-platforms-native.json',
    JSON.stringify({carried,result,method:'Native ArrowRight via browser keyboard, unmodified application runtime step and actual animation loop'},null,2)+'\n');
  console.log({status:result.status,carriedX:carried.player.x,wrappedStep:carried.wrappedStep});
  if(result.status !== 'won' || carried.wrappedStep) throw Error('Native carrier verification failed');
} finally {
  await key('keyUp');
}
