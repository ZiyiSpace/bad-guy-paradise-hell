// Browser regression using actual Chromium touch events against the built static site.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.env.HELL_RELEASE||'dist'),out=path.resolve(process.env.HELL_EVIDENCE||'thumb-evidence');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json'};
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!p.startsWith(root+path.sep))throw Error('path');const bytes=await fs.readFile(p);res.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream','cache-control':'no-store'});res.end(bytes);}catch(e){res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 let browser;const checks=[];
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const geometry=page=>page.evaluate(()=>{const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,cx:r.x+r.width/2,cy:r.y+r.height/2};};return {W:innerWidth,H:innerHeight,left:rect('[data-key=left]'),right:rect('[data-key=right]'),jump:rect('[data-key=jump]'),pad:rect('.touch-pad'),prefs:OODMobile.getTouchLayout()};});
  function layoutOK(g){
    assert.ok(Math.abs(g.left.right-g.right.x)<1,'contiguous rocker');
    assert.ok(g.left.w>=48&&g.jump.w>g.left.w,'large targets');
    assert.ok(g.H-g.left.bottom>=g.H*.05-1&&g.H-g.jump.bottom>=g.H*.05-1,'bottom lift');
    assert.ok(g.pad.x>=12&&g.W-g.jump.right>=12,'edge clearance');
    assert.ok(g.pad.right<g.jump.x,'left/right separation');
    const expected=Math.min(g.prefs.size,Math.max(48,g.H*.28),Math.max(48,g.W*.13));assert.ok(Math.abs(g.left.w-expected)<1.5,'responsive size');
  }
  async function state(page,left,right,jump){await page.waitForFunction(([l,r,j])=>{const s=__OOD__.state.input;return s.left===l&&s.right===r&&s.jump===j;},[left,right,jump],{timeout:2000});}
  for(const [width,height] of [[568,230],[844,390],[932,430],[1024,768]]){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);await page.waitForFunction(()=>!!window.__OOD__&&document.documentElement.classList.contains('touch-device'));
   await page.locator('.home-play').click();await page.waitForFunction(()=>document.body.dataset.screen==='playing'&&!__OOD__.state.paused);
   const g=await geometry(page);layoutOK(g);assert.deepEqual(g.prefs,{size:72,inset:6,lift:11});
   await page.screenshot({path:path.join(out,'default-'+width+'x'+height+'.png')});
   if(width===844){
    const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    const pos=(r,id)=>({x:r.cx,y:r.cy,id});const jump=pos(g.jump,2),right=pos(g.right,1);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right,jump]});await state(page,false,true,true);
    const press=await geometry(page);assert.ok(Math.abs(press.right.w-g.right.w)<.1&&Math.abs(press.jump.w-g.jump.w)<.1,'stable targets during press');
    const mid=(g.pad.x+g.pad.right)/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:mid,y:g.pad.cy,id:1},jump]});await state(page,false,true,true);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:mid-12,y:g.pad.cy,id:1},jump]});await state(page,true,false,true);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:g.left.cx,y:g.pad.y-10,id:1},jump]});await state(page,true,false,true);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:g.left.cx,y:g.pad.y-40,id:1},jump]});await state(page,false,false,true);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[right,jump]});await state(page,false,true,true);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await state(page,false,false,false);
    await page.locator('#btn-mobile-menu').click();await page.waitForFunction(()=>document.body.dataset.screen==='pause');
    await page.locator('#v2-settings').click();await page.waitForFunction(()=>document.body.dataset.screen==='settings');
    for(const [key,value] of [['size',88],['inset',9],['lift',15]])await page.locator('[data-touch-pref='+key+']').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));},value);
    assert.deepEqual(await page.evaluate(()=>OODMobile.getTouchLayout()),{size:88,inset:9,lift:15});
    await page.screenshot({path:path.join(out,'settings.png')});
    await page.locator('#v2-back').click();await page.waitForFunction(()=>document.body.dataset.screen==='pause');
    await page.locator('#v2-content button').filter({hasText:'继续游戏'}).click();await page.waitForFunction(()=>document.body.dataset.screen==='playing'&&!__OOD__.state.paused);
    const custom=await geometry(page);layoutOK(custom);assert.ok(custom.left.w>g.left.w&&custom.left.x>g.left.x&&custom.H-custom.left.bottom>g.H-g.left.bottom,'all three settings affect layout');
    await page.screenshot({path:path.join(out,'custom-844x390.png')});
    await page.reload();await page.waitForFunction(()=>!!window.__OOD__);assert.deepEqual(await page.evaluate(()=>OODMobile.getTouchLayout()),{size:88,inset:9,lift:15});
    await page.locator('#v2-settings').click();await page.getByRole('button',{name:'恢复推荐布局'}).click();assert.deepEqual(await page.evaluate(()=>OODMobile.getTouchLayout()),{size:72,inset:6,lift:11});
    checks.push('real multitouch, seam, drift, leave/re-enter, release, custom size/inset/lift, persistence and reset');
   }
   assert.deepEqual(errors,[]);checks.push(width+'x'+height+' layout');await context.close();
  }
  const desktop=await browser.newContext({viewport:{width:1280,height:720},hasTouch:false,isMobile:false});const page=await desktop.newPage();await page.goto(url);await page.waitForFunction(()=>!!window.__OOD__);await page.locator('.home-play').click();await page.waitForFunction(()=>document.body.dataset.screen==='playing');
  assert.equal(await page.locator('#touch').evaluate(el=>getComputedStyle(el).display),'none');
  await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>__OOD__.state.input.right);await page.keyboard.up('ArrowRight');await page.waitForFunction(()=>!__OOD__.state.input.right);
  // Exact hazard inventory from source, independent of the bundled browser runtime.
  const sourceLevels=require('../2026-11-20/only-one-door-replica/outputs/js/levels.js');
  const expected=sourceLevels.filter(l=>l.hellOriginal&&l.doorNo>=2).flatMap(l=>[['spikes','spike'],['saws','gear'],['pickups','pickup'],['portals','portal']].flatMap(([key,kind])=>(l[key]||[]).map(e=>l.id+'|'+kind+'|'+e.id))).sort();
  assert.deepEqual(sourceLevels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo>=2&&l.doorNo<=16).map(l=>l.id),Array.from({length:75},(_,i)=>'1-'+(2+Math.floor(i/5))+'-'+(i%5+1)));
  // Dedicated bundled-runtime render snapshots for all original rooms after door one.
  const visual=await page.evaluate(()=>{
    const results=[];
    const c=document.createElement('canvas');c.width=960;c.height=540;const ctx=c.getContext('2d',{willReadFrequently:true});
    const view={x:0,y:0,drawWidth:960,drawHeight:540,scale:1,left:0,top:0,viewWidth:960,viewHeight:540};
    function draw(rt){OODRender.drawHD(ctx,rt,rt.time,view,960,540);}
    function diff(rt,box,toggle){
      const x=Math.max(0,Math.floor(box.x)),y=Math.max(0,Math.floor(box.y)),w=Math.min(960-x,Math.ceil(box.w)),h=Math.min(540-y,Math.ceil(box.h));
      if(w<=0||h<=0)throw Error('bad region');draw(rt);const a=ctx.getImageData(x,y,w,h).data;
      const restore=toggle();draw(rt);const b=ctx.getImageData(x,y,w,h).data;restore();let n=0;
      for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>30)n++;
      return n;
    }
    for(const l of __OOD__.levels.filter(l=>l.hellOriginal&&l.doorNo>=2)){
      const rt=OODCore.createRuntime(l);
      if(OODHD.eligible(rt))throw Error('Unexpected opening renderer '+l.id);
      for(const s of rt.spikes){
        const previous=s.rise;s.rise=1;
        const n=diff(rt,{x:s.x,y:s.y-2,w:s.w,h:s.h+4},()=>{s.rise=0;return ()=>{s.rise=1;};});
        s.rise=previous;if(n<5)throw Error('invisible spike '+l.id+' '+s.id);results.push({room:l.id,kind:'spike',id:s.id,pixels:n});
      }
      for(const s of rt.saws){
        const alive=s.alive,oldY=s.y;s.alive=true;if(s.y+s.r>360)s.y=300;
        const n=diff(rt,{x:s.x-s.r,y:s.y-s.r,w:s.r*2,h:s.r*2},()=>{s.alive=false;return ()=>{s.alive=true;};});
        s.alive=alive;s.y=oldY;if(n<5)throw Error('invisible gear '+l.id+' '+s.id);results.push({room:l.id,kind:'gear',id:s.id,pixels:n});
      }
      for(const p of rt.portals){
        const old=p.hidden;p.hidden=false;
        const n=diff(rt,{x:p.x-p.r-4,y:p.y-p.r-4,w:2*p.r+8,h:2*p.r+8},()=>{p.hidden=true;return ()=>{p.hidden=false;};});
        p.hidden=old;if(n<5)throw Error('invisible portal '+l.id+' '+p.id);results.push({room:l.id,kind:'portal',id:p.id,pixels:n});
      }
      for(const s of rt.pickups){
        const originalHidden=s.hidden,originalY=s.y;s.hidden=false;if(s.y>360)s.y=300;
        const n=diff(rt,{x:s.x-5,y:s.y-5,w:s.w+10,h:s.h+10},()=>{s.hidden=true;return ()=>{s.hidden=false;};});
        s.hidden=originalHidden;s.y=originalY;if(n<5)throw Error('invisible pickup '+l.id+' '+s.id);results.push({room:l.id,kind:'pickup',id:s.id,pixels:n});
      }
    }
    return results;
  });
  assert.deepEqual(visual.map(e=>e.room+'|'+e.kind+'|'+e.id).sort(),expected,'all authored hazards must be tested, without a fixed hazard quota');
  await fs.writeFile(path.join(out,'original-doors-render-checks.json'),JSON.stringify(visual,null,2));
  // Real bundled runtime transitions, sampled without mutating level configuration.
  const conditionSource=await fs.readFile(require.resolve('../2026-11-20/only-one-door-replica/tests/route-condition.js'),'utf8');
  const inputSource=await fs.readFile(require.resolve('../2026-11-20/only-one-door-replica/tests/route-input.js'),'utf8');
  const transitionEvidence=await page.evaluate(({conditionSource,inputSource})=>{
    const load=source=>{const m={exports:{}};new Function('module',source)(m);return m.exports;};
    const condition=load(conditionSource),input=load(inputSource);
    const c=document.createElement('canvas');c.width=960;c.height=540;const ctx=c.getContext('2d',{willReadFrequently:true});
    const view={x:0,y:0,drawWidth:960,drawHeight:540,scale:1,left:0,top:0,viewWidth:960,viewHeight:540};
    const draw=rt=>OODRender.drawHD(ctx,rt,rt.time,view,960,540);
    function diff(rt,box,toggle){
      const x=Math.max(0,Math.floor(box.x)),y=Math.max(0,Math.floor(box.y)),w=Math.min(960-x,Math.ceil(box.w)),h=Math.min(540-y,Math.ceil(box.h));
      if(w<=0||h<=0)throw Error('empty transition region');
      draw(rt);const a=ctx.getImageData(x,y,w,h).data;const restore=toggle();
      draw(rt);const b=ctx.getImageData(x,y,w,h).data;restore();let n=0;
      for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>30)n++;
      return n;
    }
    const results=[];
    for(const id of ['1-1-5','1-2-2','1-2-4','1-2-5','1-3-1','1-3-2','1-3-4','1-3-5','1-4-2','1-4-3','1-4-4','1-4-5','1-5-1','1-5-2','1-5-3','1-5-4','1-5-5','1-6-1','1-6-2','1-6-3','1-6-4','1-6-5','1-7-1','1-7-2','1-7-3','1-7-4','1-7-5','1-8-1','1-8-2','1-8-3','1-8-4','1-8-5','1-9-1','1-9-2','1-9-3','1-9-4','1-9-5','1-10-1','1-10-2','1-10-3','1-10-4','1-10-5','1-11-1','1-11-2','1-11-3','1-11-4','1-11-5','1-12-1','1-12-2','1-12-3','1-12-4','1-12-5','1-13-1','1-13-2','1-13-3','1-13-4','1-13-5','1-14-1','1-14-2','1-14-3','1-14-4','1-14-5','1-15-1','1-15-2','1-15-3','1-15-4','1-15-5','1-16-1','1-16-2','1-16-3','1-16-4','1-16-5']){
      const l=__OOD__.levels.find(l=>l.id===id),rt=OODCore.createRuntime(l),captured=new Set();let phase=0,start=0,keys={};
      function capture(label){
        if(captured.has(label))return;captured.add(label);draw(rt);
        results.push({room:id,label,time:rt.time,image:c.toDataURL('image/png').split(',')[1]});
      }
      function platformPixel(id,label){
        const p=rt.findById(id);if(!p||!p.alive||p.concealed)throw Error('missing '+label);
        const n=diff(rt,p,()=>{p.concealed=true;return ()=>{p.concealed=false;};});
        if(n<5)throw Error('invisible '+label);
        capture(label);
      }
      function fxPixel(label,box,min){
        if(captured.has(label))return;
        const saved=rt.mechanismFX;
        const n=diff(rt,box,()=>{rt.mechanismFX=null;return ()=>{rt.mechanismFX=saved;};});
        if(n<min)throw Error('invisible effect '+id+' '+label+' '+n);
        capture(label);
      }
      capture('initial');
      if(rt.timeRail){
        const saved=rt.timeRail,configs=l.timeRails||[l.timeRail];
        if(id==='1-16-5'&&l.postFinale?.id!=='post-finale')throw Error('chapter finale metadata missing');
        configs.forEach((cfg,i)=>{
          const toggle=()=>{rt.timeRail=null;return ()=>{rt.timeRail=saved;};};
          const n=diff(rt,{x:20+i*166,y:20,w:156,h:36},toggle);
          if(n<50)throw Error('time HUD invisible '+id+' '+i);
          const p=rt.findById(cfg.surface);
          const strip=diff(rt,{x:cfg.range[0],y:p.y-35,w:cfg.range[1]-cfg.range[0],h:35},toggle);
          if(strip<30)throw Error('time rail markings invisible '+id+' '+i);
        });
      }
      if(rt.phaseState){
        const p=rt.phaseState,original=p.current;
        const hud=diff(rt,{x:20,y:20,w:112,h:30},()=>{rt.phaseState=null;return ()=>{rt.phaseState=p;};});
        if(hud<50)throw Error('phase HUD invisible '+id);
        for(const e of rt.platforms.concat(rt.spikes).filter(e=>e.phaseGroup)){
          const box={x:e.x,y:e.y,w:e.w,h:e.h};
          const pixels=diff(rt,box,()=>{
            if(!rt.applyJumpPhase(original==='A'?'B':'A'))throw Error('initial phase probe blocked '+id);
            return ()=>{rt.applyJumpPhase(original);p.switches=0;};
          });
          if(pixels<12)throw Error('phase appearance indistinguishable '+id+' '+e.id);
          if(e.phaseGroup!==original){
            const outline=diff(rt,box,()=>{rt.phaseState=null;return ()=>{rt.phaseState=p;};});
            if(outline<8)throw Error('inactive phase outline invisible '+id+' '+e.id);
          }
        }
      }
      if(l.hellBatch==='fourteenth-door-prototype'){
        const box=rt.wrap.x?{x:950,y:295,w:10,h:65}:{x:720,y:531,w:160,h:9};
        const n=diff(rt,box,()=>{const old=l.hellBatch;l.hellBatch='test-no-seam';return ()=>{l.hellBatch=old;};});
        if(n<12)throw Error('invisible topology seam '+id+' '+n);
      }
      if(id==='1-2-2'){
        const n=diff(rt,{x:26,y:46,w:142,h:34},()=>{const saved=rt.jumpsRemaining;rt.jumpsRemaining=null;return ()=>{rt.jumpsRemaining=saved;};});
        if(n<30)throw Error('jump budget indicator invisible');
      }
      if(id==='1-4-2')fxPixel('key-engraving',{x:340,y:332,w:20,h:20},3);
      if(id==='1-6-3')fxPixel('lift-rails',{x:310,y:275,w:120,h:165},30);
      for(let f=0;f<8*120;f++){
        if(f%2===0){while(phase<l.route.length&&condition(rt,l.route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<l.route.length?input(rt,l.route[phase],rt.time-start):{};}
        rt.step(1/120,keys);
        if(rt.timeRail){
          const configs=l.timeRails||[l.timeRail];
          configs.forEach((cfg,i)=>{
            const t=rt.timeRails[i];
            for(const [eid,track] of Object.entries(cfg.tracks)){
              const e=rt.findById(eid);
              for(const axis of ['x','y'])if(track[axis]&&Math.abs(e[axis]-(track[axis][0]+(track[axis][1]-track[axis][0])*t.value))>1e-7)throw Error('timeline object state mismatch '+id+' '+eid);
            }
            if(t.forward+t.backward>.05)capture('clock-'+(i+1)+'-moving');
          });
          const first=configs[0],a=rt.timeRails[0];
          if(rt.player.x>first.range[1]+25&&a.forward+a.backward>.05)capture('clock-1-preserved');
          if(configs.length===2&&rt.timeRails[1].value>=.95)capture('clock-2-forward');
          if(id==='1-16-5'&&rt.player.groundId==='return-upper')capture('upper-return');
        }
        if(rt.phaseState){
          for(const e of rt.platforms.filter(e=>e.phaseGroup)){
            const active=e.phaseGroup===rt.phaseState.current;
            if(e.solid!==active||e.alpha!==(active?1:0)||rt.solidPlatforms().some(q=>q.id===e.id)!==active)throw Error('phase platform disagreement '+id+' '+e.id);
          }
          for(const e of rt.spikes.filter(e=>e.phaseGroup)){
            const active=e.phaseGroup===rt.phaseState.current;
            if(e.enabled!==active||e.rise!==(active?1:0))throw Error('phase hazard disagreement '+id+' '+e.id);
          }
          if(rt.phaseState.switches>0)capture('switch-'+rt.phaseState.switches+'-'+rt.phaseState.current);
        }
        if(l.hellBatch==='fourteenth-door-prototype'){
          if(rt.wrapCounts.x>=1)capture('horizontal-crossing');
          if(rt.wrapCounts.y>=1)capture('vertical-crossing');
          if(rt.wrap.contextChanged&&!captured.has('context-change')){
            const p=rt.findById('inner');
            const n=diff(rt,{x:p.x,y:p.y,w:p.w,h:15},()=>{rt.wrap.contextChanged=false;return ()=>{rt.wrap.contextChanged=true;};});
            if(n<12)throw Error('invisible contextual seam feedback '+id+' '+n);
            capture('context-change');
          }
          if(rt.wrapCounts.x>=2)capture('directed-crossing');
        }
        if(l.hellBatch==='thirteenth-door'){
          if(id==='1-13-1'&&rt.player.x>365&&!rt.findById('fake-save').fired)capture('save-avoided');
          if(id==='1-13-2'&&rt.player.x>450&&!rt.events[0].fired)capture('instruction-ignored');
          if(id==='1-13-3'&&rt.events[0].fired&&!rt.events[1].fired)capture('fake-result');
          if(id==='1-13-3'&&rt.findById('bridge').alive&&!captured.has('revealed-bridge'))platformPixel('bridge','revealed-bridge');
          if(id==='1-13-4'&&rt.events[0].fired&&!rt.events[1].fired)capture('false-instruction');
          if(id==='1-13-4'&&rt.events[1].fired&&rt.findById('bank').rise<.02)capture('instruction-cancelled');
          if(id==='1-13-5'&&rt.events[0].fired&&!rt.events[1].fired)capture('fake-result');
          if(id==='1-13-5'&&rt.player.groundId==='panel'&&rt.findById('panel').y<260&&!captured.has('panel-riding'))platformPixel('panel','panel-riding');
          if(id==='1-13-5'&&!rt.door.locked)capture('system-restored');
        }
        if(l.hellBatch==='twelfth-door'){
          if(id==='1-12-1'&&rt.jumpsRemaining===1&&!captured.has('first-spent')){
            const n=diff(rt,{x:26,y:46,w:142,h:34},()=>{const old=rt.jumpsRemaining;rt.jumpsRemaining=2;return ()=>{rt.jumpsRemaining=old;};});
            if(n<5)throw Error('charge HUD invisible');capture('first-spent');
          }
          if(id==='1-12-1'&&rt.jumpsRemaining===0)capture('second-spent');
          if(id==='1-12-2'&&rt.jumpsRemaining===0&&!rt.findById('cell').used)capture('empty-in-air');
          if(id==='1-12-2'&&rt.findById('cell').used&&rt.jumpsRemaining===1&&!rt.player.onGround)capture('air-refill');
          if(id==='1-12-3'&&rt.player.groundId==='middle'&&rt.jumpsRemaining===0&&!rt.findById('cell').hidden)capture('landed-empty');
          if(id==='1-12-3'&&rt.findById('cell').used&&rt.jumpsRemaining===1)capture('recharged');
          if(id==='1-12-4'&&rt.findById('refund-bridge').alive&&!captured.has('refund-bridge'))platformPixel('refund-bridge','refund-bridge');
          if(id==='1-12-4'&&rt.findById('refund').used&&rt.jumpsRemaining===2)capture('refund-collected');
          if(id==='1-12-5'&&rt.findById('air').used&&rt.jumpsRemaining===2&&!rt.player.onGround)capture('air-refill');
          if(id==='1-12-5'&&rt.findById('return').used&&rt.findById('bridge').alive&&!captured.has('return-bridge'))platformPixel('bridge','return-bridge');
          if(id==='1-12-5'&&!rt.door.locked&&rt.jumpsRemaining===0)capture('last-spent');
        }
        if(l.hellBatch==='eleventh-door'){
          if(rt.wallState.count===1)capture('first-kick');
          if(id==='1-11-2'&&!rt.findById('fake').alive)capture('false-wall');
          if(id==='1-11-3'&&rt.wallState.slideTime>1&&rt.wallContact()&&!captured.has('wall-slide')){
            const n=diff(rt,{x:430,y:0,w:30,h:470},()=>{const ids=l.hellWallJump.ids;l.hellWallJump.ids=[];return ()=>{l.hellWallJump.ids=ids;};});
            if(n<5)throw Error('wall grip markings invisible');capture('wall-slide');
          }
          if((id==='1-11-4'||id==='1-11-5')&&rt.wallState.count===2)capture('second-kick');
          if(id==='1-11-5'&&rt.findById('return-bridge').alive&&!captured.has('return-bridge'))platformPixel('return-bridge','return-bridge');
        }
        if(l.hellBatch==='tenth-door'){
          if(id==='1-10-1'&&rt.players.every(p=>p.vy<-100))capture('shared-jump');
          if(id==='1-10-2'&&rt.findById('mirror-plate').fired&&!rt.door.locked)capture('mirror-unlocked');
          if(id==='1-10-3'&&rt.players[0].x>925&&rt.players[1].x<880)capture('waiting-for-shadow');
          if((id==='1-10-4'||id==='1-10-5')&&!rt.findById('echo-plate').fired&&rt.player.x>475&&Math.abs(rt.player.vx)<10&&Math.abs(rt.players[1].vx)>100)capture('delayed-input');
          if((id==='1-10-4'||id==='1-10-5')&&rt.findById('echo-plate').fired&&rt.findById('bridge').alive&&!captured.has('echo-bridge'))platformPixel('bridge','echo-bridge');
          if(id==='1-10-5'&&rt.findById('return-plate').fired&&!rt.door.locked)capture('return-unlocked');
        }
        if(l.hellBatch==='ninth-door'){
          if(id==='1-9-1'&&rt.player.h<=15.01&&rt.player.x>300&&!captured.has('short-body')){
            const n=diff(rt,{x:26,y:46,w:212,h:42},()=>{const h=rt.player.h;rt.player.h=29;return ()=>{rt.player.h=h;};});
            if(n<5)throw Error('shape readout not visible');capture('short-body');
          }
          if(id==='1-9-1'&&rt.events[1].fired&&rt.pits.find(p=>p.id==='gap').bottom>500)capture('gap-open');
          if(id==='1-9-2'&&rt.player.h>55&&rt.shapeTween)capture('growing');
          if(id==='1-9-3'&&rt.player.w>=119.99&&rt.player.x>310)capture('wide-crossing');
          if(id==='1-9-3'&&rt.player.groundId==='lower')capture('lower-route');
          if(id==='1-9-4'&&rt.events[1].fired&&rt.player.h<=15.01)capture('correct-jump');
          if(id==='1-9-5'&&rt.player.w>=89.99&&rt.player.x>310)capture('wide-crossing');
          if(id==='1-9-5'&&rt.events[3].fired&&!rt.events[4].fired&&rt.player.h>55)capture('upper-growth');
          if(id==='1-9-5'&&rt.events[5].fired&&rt.findById('bridge').alive&&!captured.has('return-bridge'))platformPixel('bridge','return-bridge');
          if(id==='1-9-5'&&rt.findById('back').uses===1&&!rt.portalTransit&&!rt.door.locked)capture('return-short');
        }
        if(l.hellBatch==='eighth-door'&&!rt.portalTransit){
          if(id==='1-8-1'&&rt.findById('entry').uses===1)capture('arrived');
          if(id==='1-8-2'&&rt.findById('real').uses===1)capture('real-arrived');
          if(id==='1-8-3'&&rt.findById('repeat').uses===1)capture('first-destination');
          if(id==='1-8-3'&&rt.findById('repeat').uses===2)capture('second-destination');
          if(id==='1-8-4'&&rt.findById('drop').uses===1&&rt.findById('catch').uses===0&&!rt.player.onGround)capture('air-arrival');
          if(id==='1-8-4'&&rt.findById('catch').enabled&&!rt.findById('catch').hidden&&!rt.findById('catch').uses)capture('catch-revealed');
          if(id==='1-8-4'&&rt.findById('catch').uses===1)capture('catch-arrived');
          if(id==='1-8-5'&&rt.findById('entry').uses===1&&rt.findById('second').uses===0)capture('first-station');
          if(id==='1-8-5'&&rt.findById('second').uses===1&&rt.findById('return').uses===0)capture('second-station');
          if(id==='1-8-5'&&rt.findById('return').uses===1)capture('third-station');
          if(id==='1-8-5'&&rt.events[3].fired&&!rt.door.locked)capture('shelf-unlocked');
        }
        if(l.hellBatch==='seventh-door'&&rt.pads.some(p=>p.bounceCount>0)&&rt.player.vy<-500)capture('spring-launch');
        if(id==='1-7-4'&&rt.findById('air-key').used)capture('air-key');
        if(id==='1-7-5'&&rt.findById('second').bounceCount>0)capture('second-launch');
        if(id==='1-7-5'&&rt.events[2].fired&&rt.door.y>320)capture('exit-dropped');
        if(id==='1-1-5'&&rt.events[3].fired&&rt.door.x<=86&&rt.door.locked)capture('false-exit-return');
        if(id==='1-1-5'&&rt.events[5].fired&&!rt.door.locked)capture('true-exit-unlocked');
        if(id==='1-2-4'&&rt.player.x>=260&&rt.player.x<=290&&rt.player.onGround)capture('safe-spikes-crossed');
        if(id==='1-4-4'&&rt.findById('falling').used&&!rt.door.locked&&rt.findById('bank').rise<=.01)capture('real-reward');
        if(id==='1-5-1'&&rt.invert&&!captured.has('inverted-input')){
          const n=diff(rt,{x:26,y:46,w:198,h:34},()=>{rt.invert=false;return ()=>{rt.invert=true;};});
          if(n<20)throw Error('inversion indicator invisible');capture('inverted-input');
        }
        if(id==='1-5-1'&&rt.events[2].fired&&!rt.invert)capture('input-restored');
        if(id==='1-6-1'&&rt.events[0].fired&&!rt.findById('moving-a').motion.active)capture('first-docked');
        if(id==='1-6-1'&&rt.events[1].fired&&!rt.findById('moving-b').motion.active&&!rt.door.locked)capture('second-docked');
        if(id==='1-2-5'&&rt.events[0].fired&&rt.findById('bank').rise<=.01&&!rt.door.locked)capture('linked-bank-cleared');
        if(id==='1-3-1'&&rt.events[0].fired&&rt.findById('step-b').y>=304)capture('terrain-exchanged');
        if(id==='1-3-4'&&!captured.has('time-frozen')&&rt.currentInput.right&&rt.player.x>280&&rt.findById('clock-a').y<=160){
          const n=diff(rt,{x:26,y:46,w:208,h:34},()=>{const saved=rt.currentInput;rt.currentInput={};return ()=>{rt.currentInput=saved;};});
          if(n<20)throw Error('time rule status invisible');capture('time-frozen');
        }
        if(id==='1-3-4'&&!captured.has('time-running')&&!rt.currentInput.right&&rt.player.x>500&&rt.findById('clock-b').y>180)capture('time-running');
        if(id==='1-4-3'&&rt.findById('purchase').used&&!rt.findById('refund').hidden&&rt.pits.find(p=>p.id==='price').bottom>500)capture('price-paid');
        if(id==='1-4-3'&&rt.findById('refund').used&&!rt.door.locked&&rt.pits.find(p=>p.id==='price').bottom<=360.01)capture('price-refunded');
        if(id==='1-2-2'&&rt.jumpsRemaining===0&&!captured.has('jump-spent')){
          const n=diff(rt,{x:130,y:49,w:30,h:30},()=>{rt.jumpsRemaining=1;return ()=>{rt.jumpsRemaining=0;};});
          if(n<5)throw Error('jump budget not updated');
          capture('jump-spent');
        }
        if(id==='1-3-2'&&rt.events[1].fired&&rt.findById('crumb-1').falling&&rt.findById('crumb-2').alive&&!captured.has('new-path'))platformPixel('crumb-2','new-path');
        if(id==='1-6-2'&&rt.events[0].fired&&!rt.events[1].fired&&rt.findById('runner').x<390)capture('summoned');
        if(id==='1-6-2'&&rt.events[2].fired&&!rt.door.locked&&rt.findById('runner').x>=518)capture('transport-arrived');
        if(id==='1-6-4'&&rt.events[0].fired&&!rt.events[1].fired&&rt.findById('bridge').x>=710)capture('bridge-away');
        if(id==='1-6-4'&&rt.events[1].fired&&rt.findById('bridge').x<=532)capture('bridge-returned');
        if(id==='1-3-5'&&rt.mechanismFX.impactAt!==undefined&&rt.time-rt.mechanismFX.impactAt>.04)fxPixel('gear-impact',{x:535,y:300,w:80,h:60},20);
        if(id==='1-3-5'&&rt.events[2].fired&&rt.findById('gate').y<=-98)capture('gate-open');
        if(id==='1-5-2'&&rt.mechanismFX.chargeAt!==undefined&&rt.player.groundId==='power')fxPixel('charged',{x:355,y:350,w:190,h:35},30);
        if(id==='1-5-2'&&rt.mechanismFX.launchAt!==undefined&&rt.time-rt.mechanismFX.launchAt>.09&&!rt.player.onGround)fxPixel('launch-trail',{x:rt.player.x-45,y:rt.player.y,w:95,h:70},5);
        if(id==='1-6-3'&&rt.mechanismFX.liftArriveAt!==undefined)fxPixel('lift-arrive',{x:310,y:395,w:120,h:50},20);
        if(id==='1-6-3'&&rt.mechanismFX.upperArriveAt!==undefined)fxPixel('upper-arrive',{x:520,y:195,w:140,h:50},20);
        if(id==='1-4-5'&&rt.events[1].fired&&!rt.events[3].fired)capture('coin-flees');
        if(id==='1-4-5'&&rt.events[3].fired&&rt.findById('last').y>=241&&!rt.findById('last').used)capture('coin-returns');
        if(id==='1-4-5'&&rt.events[2].fired&&rt.findById('vault').y<=-98)capture('vault-open');
        if(id==='1-5-2'&&rt.physics.jumpSpeed===1450&&rt.player.y<170)capture('super-jump');
        if(id==='1-5-3'&&!captured.has('neutral-progress')&&rt.events[1].idleSince!==undefined&&!rt.events[1].fired&&rt.time-rt.events[1].idleSince>=0.18){
          const event=rt.events[1],saved=event.idleSince;
          const n=diff(rt,{x:236,y:291,w:112,h:8},()=>{event.idleSince=undefined;return ()=>{event.idleSince=saved;};});
          if(n<20)throw Error('neutral progress not visible');
          capture('neutral-progress');
        }
        // Events queue actions; observe the committed bridge state on the next tick.
        if(id==='1-5-4'&&rt.events[1].fired&&rt.findById('bridge').alive&&rt.findById('bridge').solid&&!rt.findById('bridge').concealed&&!rt.door.locked&&!captured.has('bridge-revealed'))platformPixel('bridge','bridge-revealed');
        if(id==='1-5-5'&&rt.gravityDir===-1&&rt.player.groundId==='ceiling')capture('inverted');
        if(id==='1-5-5'&&rt.events[3].fired&&rt.player.groundId==='island')capture('island');
        if(id==='1-6-5'&&rt.events[1].fired&&!rt.events[3].fired&&rt.findById('first').x>=458)capture('ferry-awaits');
        if(id==='1-6-5'&&rt.events[3].fired&&rt.findById('second').x<=657)capture('bridge-reordered');
        if(rt.status!=='playing')break;
      }
      if(rt.status!=='won')throw Error('bundled transition replay '+id+' '+rt.status);
      if(captured.size!==({'1-1-5':3,'1-3-4':3,'1-3-5':3,'1-4-2':2,'1-4-3':3,'1-4-5':4,'1-5-1':3,'1-5-2':4,'1-5-5':3,'1-6-1':3,'1-6-2':3,'1-6-3':4,'1-6-4':3,'1-6-5':3,'1-7-4':3,'1-7-5':4,'1-8-3':3,'1-8-4':4,'1-8-5':5,'1-9-1':3,'1-9-3':3,'1-9-5':5,'1-10-4':3,'1-10-5':4,'1-11-2':3,'1-11-3':3,'1-11-4':3,'1-11-5':4,'1-12-1':3,'1-12-2':3,'1-12-3':3,'1-12-4':3,'1-12-5':4,'1-13-3':3,'1-13-4':3,'1-13-5':4,'1-14-3':3,'1-14-4':4,'1-14-5':4,'1-15-2':3,'1-15-3':3,'1-15-4':3,'1-15-5':4,'1-16-1':3,'1-16-2':3,'1-16-3':3,'1-16-4':5,'1-16-5':6}[id]||2))throw Error('missing transition capture '+id);
    }
    return results;
  },{conditionSource,inputSource});
  assert.equal(transitionEvidence.length,212);
  for(const e of transitionEvidence)await fs.writeFile(path.join(out,e.room+'-'+e.label+'.png'),Buffer.from(e.image,'base64'));
  await fs.writeFile(path.join(out,'transition-checks.json'),JSON.stringify(transitionEvidence.map(({image,...e})=>e),null,2));
  checks.push('exact hazard inventory, seventy-two rooms with actual mechanism transitions and feedback and revealed bridge pixel check');
  for(const id of await page.evaluate(()=>__OOD__.levels.filter(l=>l.hellOriginal&&l.doorNo>=2).map(l=>l.id))){
    await page.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
    await page.waitForFunction(id=>__OOD__.runtime.level.id===id,id);
    await page.screenshot({path:path.join(out,id+'-desktop.png')});
  }
  // Exercise the actual application progression after a real final-room win.
  // Deterministic route replay advances the live runtime, not a detached copy;
  // the app's normal animation loop handles completion, unlock and handoff.
  const finale=await page.evaluate(({conditionSource,inputSource})=>{
    const load=src=>{const m={exports:{}};new Function('module',src)(m);return m.exports;};
    const condition=load(conditionSource),input=load(inputSource);
    const index=__OOD__.levels.findIndex(l=>l.id==='1-16-5');
    __OOD__.startLevel(index);
    const rt=__OOD__.runtime,l=rt.level;let phase=0,start=0,keys={};
    for(let f=0;f<120*12&&rt.status==='playing';f++){
      if(f%2===0){while(phase<l.route.length&&condition(rt,l.route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<l.route.length?input(rt,l.route[phase],rt.time-start):{};}
      rt.step(1/120,keys);
    }
    return {status:rt.status,index,next:__OOD__.levels[index+1]?.id};
  },{conditionSource,inputSource});
  assert.equal(finale.status,'won');assert.equal(finale.next,'2-1-1');
  await page.waitForFunction(()=>__OOD__.state.postFinale&&__OOD__.runtime.level.id==='post-finale',{},{timeout:15000});
  assert.ok(await page.evaluate(()=>__OOD__.save.completed['1-16-5']));
  assert.ok(await page.evaluate(()=>__OOD__.save.unlocked)>=finale.index+1);
  await page.screenshot({path:path.join(out,'chapter-one-post-finale.png')});
  const epilogue=await page.evaluate(()=>{
    const rt=__OOD__.runtime,portal=rt.findById('landscape-rejection');
    for(let f=0;f<120*8&&rt.status==='playing'&&portal.uses===0;f++)rt.step(1/120,{right:true});
    for(let f=0;f<120*3&&rt.status==='playing'&&(rt.portalTransit||!rt.player.onGround);f++)rt.step(1/120,{});
    for(let f=0;f<120*8&&rt.status==='playing';f++)rt.step(1/120,{left:true});
    return {status:rt.status,uses:portal.uses,doorHidden:rt.door.hidden};
  });
  assert.equal(epilogue.uses,1);assert.equal(epilogue.doorHidden,false);assert.equal(epilogue.status,'won');
  await page.waitForFunction(()=>__OOD__.state.paused&&!document.querySelector('#menu').classList.contains('hidden'),{},{timeout:15000});
  const next=page.locator('.level-btn').filter({hasText:/^2-1-1$/});
  assert.equal(await next.count(),1);assert.ok(await next.isEnabled());
  await page.screenshot({path:path.join(out,'chapter-two-unlocked-menu.png')});
  await next.click();await page.waitForFunction(()=>!__OOD__.state.postFinale&&__OOD__.runtime.level.id==='2-1-1'&&!__OOD__.state.paused);
  await page.screenshot({path:path.join(out,'chapter-two-entry.png')});
  checks.push('actual room 80 victory, epilogue portal, chapter two unlock and selectable entry');
  checks.push('all original doors after opening canvas hazard pixel checks and snapshots');
  checks.push('desktop keyboard unchanged');await desktop.close();console.log(checks);await fs.writeFile(path.join(out,'results.json'),JSON.stringify(checks,null,2));
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
