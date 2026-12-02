// Run with ego-browser nodejs < scripts/verify-v2-browser.mjs while npm start serves port 18880.
// Uses a dedicated localhost origin. Scores are directed to an offline local endpoint.
const fs = await import('node:fs/promises');
const task = await taskSpace('坏蛋乐园 V2 开发验收');
const page = task.page('p1');
const out = '/tmp/bad-guy-v2-evidence';
await fs.mkdir(out, {recursive:true});
await page.cdp('Page.addScriptToEvaluateOnNewDocument', {source: 'window.OOD_SHARED_ENDPOINT = "http://127.0.0.1:18880/offline";'});
const checks = [];
async function check(name, fn) {
  const ok = await page.evaluate(fn);
  checks.push({name, passed:!!ok});
  if (!ok) throw Error(name);
}
async function shot(name, width, height) {
  const img = await page.cdp('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width,height,scale:1}});
  await fs.writeFile(out+'/'+name+'.png',Buffer.from(img.data,'base64'));
}
await page.cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:1});
await page.cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
await page.goto('http://127.0.0.1:18880/');
await check('portrait home does not start runtime',()=>__OOD__.runtime===null&&document.querySelector('#rotate-screen').classList.contains('hidden'));
await shot('home-portrait',390,844);
console.log(await page.snapshot());
await page.click('#v2-content .v2-primary');
await check('portrait play waits for rotation',()=>__OOD__.state.paused&&!document.querySelector('#rotate-screen').classList.contains('hidden'));
await page.cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,mobile:true,deviceScaleFactor:1});
await page.waitForFunction(()=>!__OOD__.state.paused);
await shot('sample-mobile',844,390);
const points = await page.evaluate(()=>Object.fromEntries(['left','right','jump'].map(k=>{const r=document.querySelector('[data-key='+k+']').getBoundingClientRect();return [k,{x:r.x+r.width/2,y:r.y+r.height/2}]})));
await page.cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...points.right,id:1},{...points.jump,id:2}]});
await check('two real touch contacts',()=>__OOD__.state.input.right&&__OOD__.state.input.jump);
await page.cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...points.left,id:1},{...points.jump,id:2}]});
await check('slide changes direction with jump held',()=>__OOD__.state.input.left&&!__OOD__.state.input.right&&__OOD__.state.input.jump);
await page.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await check('release clears inputs',()=>!Object.values(__OOD__.state.input).some(Boolean));
await page.click('#btn-mobile-menu');
await check('pause',()=>__OOD__.state.paused&&document.body.dataset.screen==='pause');
await page.click('#v2-back');
await check('home remains paused',()=>__OOD__.state.paused&&document.body.dataset.screen==='home');
await page.reload();
await check('returning player gets continue',()=>document.querySelector('.v2-primary').textContent.includes('继续游戏'));
console.log(await page.snapshot());
await page.click('text=探索章节');
await shot('chapters-mobile',844,390);
await page.click('.chapter-1');
await page.click('button[aria-label="关卡 1-1-1"]');
// Exercise rendering across existing mechanics through the debug entry point.
for (const id of ['1-2-1','1-12-1','1-13-1','2-7-3']) {
  await page.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
  await page.waitForFunction(()=>document.querySelector('canvas').width===844);
  await shot('sample-'+id,844,390);
}
await page.cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
await page.cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:900,mobile:false,deviceScaleFactor:1});
await page.reload();
await shot('home-pc',1440,900);
await page.click('.v2-primary');
await page.keyboard.down('ArrowRight');
await page.waitForFunction(()=>__OOD__.runtime.player.x>160);
await page.keyboard.up('ArrowRight');
await page.keyboard.press('Escape');
await check('PC escape pauses',()=>document.body.dataset.screen==='pause'&&__OOD__.state.paused);
await page.click('text=继续游戏');
await shot('play-pc',1440,900);
await fs.writeFile(out+'/browser-checks.json',JSON.stringify(checks,null,2));
console.log(checks);
