// node scripts/verify-v32-hd.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.join(__dirname,'../2026-11-20/only-one-door-replica/outputs/js');
const read=n=>fs.readFileSync(path.join(base,n),'utf8');
const extract=(s,label)=>s.split('  // BEGIN '+label+'\n')[1].split('  // END '+label)[0];
const drawSrc=extract(read('render.js'),'HD PRESENTATION');
const density=Function(extract(read('clockwork-art.js'),'CACHE DENSITY')+'\nreturn cacheDensity;')();
const fit=Function(extract(read('game.js'),'VIEW FIT')+'\nreturn {fit:fitView,ratio:renderRatio};')();
let count=0;
for(const [w,h] of [[568,230],[844,390],[932,430],[1280,720],[1920,1080],[3840,2160]])for(const dpr of [1,2,3])for(const mobile of [true,false]){
 const r=fit.ratio(w,h,dpr,mobile),W=Math.round(w*r),H=Math.round(h*r),v=fit.fit(W,H,r,0,false,0,null,!mobile);
 let calls=[],rendered=0;const c=new Proxy({createLinearGradient(){return {addColorStop(){}}}},{get(t,k){if(k in t)return t[k];return (...a)=>calls.push([k,...a]);}});
 const drawHD=Function('draw',drawSrc+'\nreturn drawHD;')((ctx,rt,t,opts)=>{assert.equal(ctx,c);assert.equal(opts.shakeX,0);rendered++;});
 drawHD(c,{},0,v,W,H);assert.equal(rendered,1);assert.deepEqual(calls.find(a=>a[0]==='scale'),['scale',v.scale,v.scale]);assert.ok(calls.some(a=>a[0]==='clip'));assert.equal(calls.at(-1)[0],'restore');assert.ok(!calls.some(a=>a[0]==='drawImage'));
 for(const [mw,mh,budget] of [[1056,636,1800000],[960,540,1500000],[3000,900,1500000],[12,29,1500000]]){const q=density(v.scale,mw,mh,budget);assert.ok(q<=2&&q>0&&mw*mh*q*q<=budget+.001);count++;}
}
assert.ok(!read('game.js').includes('sceneCanvas'));assert.ok(read('game.js').includes('RENDER.drawHD(displayContext'));
console.log('HD presentation and cache budgets: '+count+' numeric checks passed; browser and full level regression separate.');
