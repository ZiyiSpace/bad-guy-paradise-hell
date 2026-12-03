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
  // Dedicated bundled-runtime render snapshots for all five new rooms.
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
    for(const l of __OOD__.levels.filter(l=>l.hellBatch==='second-five'||l.hellBatch==='third-fourth-doors')){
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
      for(const s of rt.pickups){
        const originalHidden=s.hidden,originalY=s.y;s.hidden=false;if(s.y>360)s.y=300;
        const n=diff(rt,{x:s.x-5,y:s.y-5,w:s.w+10,h:s.h+10},()=>{s.hidden=true;return ()=>{s.hidden=false;};});
        s.hidden=originalHidden;s.y=originalY;if(n<5)throw Error('invisible pickup '+l.id+' '+s.id);results.push({room:l.id,kind:'pickup',id:s.id,pixels:n});
      }
    }
    return results;
  });
  assert.ok(visual.length>=36);await fs.writeFile(path.join(out,'original-doors-render-checks.json'),JSON.stringify(visual,null,2));
  for(const id of ['1-2-1','1-2-2','1-2-3','1-2-4','1-2-5','1-3-1','1-3-2','1-3-3','1-3-4','1-3-5','1-4-1','1-4-2','1-4-3','1-4-4','1-4-5']){
    await page.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
    await page.waitForFunction(id=>__OOD__.runtime.level.id===id,id);
    await page.screenshot({path:path.join(out,id+'-desktop.png')});
  }
  checks.push('original doors two through four canvas hazard pixel checks and snapshots');
  checks.push('desktop keyboard unchanged');await desktop.close();console.log(checks);await fs.writeFile(path.join(out,'results.json'),JSON.stringify(checks,null,2));
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
