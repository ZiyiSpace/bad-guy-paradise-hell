const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const base=await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8');
const injected=base.replaceAll('3-8-final','3-9-5')
  .replaceAll('poki-third-finale-native-route-','poki-third-ninth-fifth-occlusion-native-')
  .replaceAll('Native finale route did not win','Native ninth fifth route did not win')
  .replace('const log=__nativeFinale,r=__OOD__.runtime;',`
    const log=__nativeFinale,r=__OOD__.runtime;
    log.occlusions=log.occlusions||[];
    const v=r.visualBody();
    if(r.status==='playing'&&r.player.vy<0&&v.x<462&&v.x+v.w>426&&
        v.y<288&&v.y+v.h>252&&log.occlusions.length<6){
      const current=document.createElement('canvas'),before=document.createElement('canvas');
      current.width=before.width=960;current.height=before.height=540;
      OODRender.draw(current.getContext('2d'),r,r.time,{shakeX:0,shakeY:0});
      const baseline=Object.create(r);
      baseline.level={...r.level,referencePlayerOccluders:[]};
      OODRender.draw(before.getContext('2d'),baseline,r.time,{shakeX:0,shakeY:0});
      const count=canvas=>{
        const d=canvas.getContext('2d').getImageData(426,252,36,36).data;
        let black=0;for(let i=0;i<d.length;i+=4)
          if(d[i]<25&&d[i+1]<25&&d[i+2]<25)black++;
        return black;
      };
      log.occlusions.push({time:r.time,physical:{...r.player},visual:v,
        beforeBlack:count(before),afterBlack:count(current),
        displayBlack:count(document.querySelector('canvas')),
        beforePng:before.toDataURL('image/png'),afterPng:current.toDataURL('image/png')});
    }
  `)
  .replace('...last,trace:__nativeFinale.trace,',
    '...last,occlusions:__nativeFinale.occlusions,trace:__nativeFinale.trace,')
  .replace('const stamp=Date.now();',`
    const stamp=Date.now();
    for(const [i,item]of result.occlusions.entries()){
      for(const variant of ['before','after']){
        const name='ninth5-occlusion-'+stamp+'-'+i+'-'+variant+'.png';
        await fs.writeFile(root+'tests/'+name,Buffer.from(item[variant+'Png'].split(',')[1],'base64'));
        item[variant+'Image']=name;delete item[variant+'Png'];
      }
    }
    if(!result.occlusions.length||!result.occlusions.some(o=>o.beforeBlack>0)||
        result.occlusions.some(o=>o.afterBlack!==0||o.displayBlack!==0))
      throw Error('Actor occlusion comparison did not pass: '+JSON.stringify(result.occlusions));
    console.log({occlusions:result.occlusions.map(o=>({time:o.time,beforeBlack:o.beforeBlack,
      afterBlack:o.afterBlack,displayBlack:o.displayBlack}))});
  `);
await new Function('taskSpace','return (async()=>{'+injected+'})()')(taskSpace);
