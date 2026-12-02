/* Run: node scripts/verify-v2-view-fit.cjs. Pure view-fit math; no browser or physics claim. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'../2026-11-20/only-one-door-replica/outputs/js/game.js');
const source=fs.readFileSync(file,'utf8').split('  // BEGIN VIEW FIT\n')[1].split('  // END VIEW FIT')[0];
const fit=Function(source+'\nreturn fitView;')();
let checks=0;
for(const [w,h] of [[568,230],[568,320],[844,390],[932,430],[1440,900],[390,844]]) for(const ratio of [1,2]) for(const size of [56,64,88]) for(const close of [false,true]) for(const playerX of [0,150,480,724,960]){
  const v=fit(w*ratio,h*ratio,ratio,size,close,playerX,null);
  assert.ok(Object.values(v).every(Number.isFinite));
  assert.ok(v.left>=-1e-6&&v.top>=-1e-6&&v.left+v.viewWidth<=960.000001&&v.top+v.viewHeight<=540.000001);
  assert.ok(v.x>=-1e-6&&v.y>=-1e-6&&v.x+v.drawWidth<=w*ratio+.000001&&v.y+v.drawHeight<=h*ratio+.000001);
  assert.ok(Math.abs(v.drawWidth/v.viewWidth-v.drawHeight/v.viewHeight)<1e-8);
  if(!close)assert.deepEqual([v.left,v.top,v.viewWidth,v.viewHeight],[0,0,960,540]);
  checks++;
}
console.log('View fit: '+checks+' numeric combinations passed. Browser and device checks are separate.');
