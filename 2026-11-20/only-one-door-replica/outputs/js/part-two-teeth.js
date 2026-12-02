/* Thirteenth group: ordinary source play and measured visible tooth positions. */
(function(root){
  'use strict';
  function move(id,to,speed){return {type:'move',ids:[id],to,speed};}
  const one={
    id:'2-13-1',chapter:2,doorNo:13,stage:1,
    name:'分批越过移动地刺，借升起的方块跨过最后两刺',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,
    referenceSpikeSteps:true,
    referenceColors:{background:'#8e6551',solid:'#34013a'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'thirteenth-first-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:false,exactMotionVerified:false},
    reconstructionPending:'The source passage begins after retry at x72. Native full-route confirmation, exact triggers, physics/collision, dynamic pixel alignment, actor/door/HUD appearance and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:42,y:258},door:{x:894,y:252,w:36,h:36},
    platforms:[
      {id:'floor',x:0,y:288,w:960,h:252,kind:'floor'},
      {id:'rising-block',x:498,y:288,w:36,h:36,alive:false}
    ],
    spikes:[
      {id:'left-tooth',x:246,y:276,w:12,h:12,dir:'up'},
      {id:'center-tooth',x:258,y:276,w:12,h:12,dir:'up'},
      {id:'right-tooth',x:270,y:276,w:12,h:12,dir:'up'}
    ],
    saws:[],events:[
      {when:{x:132},actions:[move('left-tooth',174,225)]},
      {when:{x:258},actions:[move('right-tooth',342,225)]},
      {when:{x:342},actions:[move('center-tooth',546,300)]},
      {when:{x:456},actions:[move('right-tooth',558,360)]},
      {when:{x:480},actions:[move('left-tooth',558,360),
        {type:'show',ids:['rising-block']},
        {type:'move',ids:['rising-block'],axis:'y',to:252,speed:225}]},
      {when:{x:624},actions:[
        move('left-tooth',-36,450),move('center-tooth',-24,450),
        move('right-tooth',-12,450)]}
    ],
    route:[
      {run:'right',untilX:132},
      {run:'right',jump:true,untilX:216},{untilGround:true},{for:0.05},
      {run:'right',jump:true,untilX:288},{untilGround:true},{for:0.05},
      {run:'right',jump:true,untilX:366},{run:'right',untilGround:true},
      {jump:true,for:0.48},{for:0.22},
      {run:'right',untilX:444},{jump:true,for:0.48},{for:0.42},
      {run:'right',untilX:468},
      {run:'right',jump:true,untilX:504},{untilGroundId:'rising-block'},
      {for:0.12},{run:'right',jump:true,untilX:618},
      {run:'right',untilX:999}
    ],routeTimeout:20
  };
  const two={
    id:'2-13-2',chapter:2,doorNo:13,stage:2,
    name:'跨过升起的阶梯山，落稳再走，下山后跳过山脚地刺',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,referenceSpikeSteps:true,
    risingSolidSupport:true,
    referenceColors:{background:'#8e6551',solid:'#34013a'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'thirteenth-second-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'The source passage is recorded from retry through door contact and the successor. Floating teeth change vertical positions across recordings; their exact motion/trigger, rising speed, physics/collision, native full route, HUD and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:906,y:258},door:{x:66,y:252,w:36,h:36},
    platforms:[{id:'floor',x:0,y:288,w:960,h:252,kind:'floor'}],
    spikes:[{id:'peak-tooth',x:474,y:276,w:12,h:12,dir:'up'}],
    saws:[],events:[],routeTimeout:22,
    route:[
      {run:'left',dir:'left',untilX:540},
      {run:'left',jump:true,dir:'left',untilX:528},
      {untilGroundId:'mountain-5'},{for:1.2},
      {run:'left',jump:true,dir:'left',untilX:450},
      {untilGroundId:'mountain-3'},{for:0.12},
      {run:'left',dir:'left',untilX:336},
      {untilGroundId:'mountain-0'},{for:0.12},
      {run:'left',jump:true,dir:'left',untilX:246},
      {run:'left',dir:'left',untilX:0}
    ]
  };
  const riseActions=[{type:'move',ids:['peak-tooth'],axis:'y',to:54,speed:360}];
  for(let i=0;i<9;i++){
    const top=126+Math.abs(i-4)*36,id='mountain-'+i;
    two.platforms.push({id,x:318+i*36,y:top+162,w:36,h:288-top,alive:false});
    riseActions.push({type:'show',ids:[id]},
      {type:'move',ids:[id],axis:'y',to:top,speed:225});
  }
  for(let i=0;i<11;i++){
    if(i===5)continue;
    const id='floating-'+i;
    const top=54+Math.abs(i-5)*36;
    two.spikes.push({id,x:294+i*36,y:top+222,w:12,h:12,dir:'up',hidden:true});
    riseActions.push({type:'spikeUp',ids:[id]},
      {type:'move',ids:[id],axis:'y',to:top,speed:360});
  }
  for(const x of [282,642]){
    const id='toe-'+x;
    two.spikes.push({id,x,y:282,w:36,h:6,dir:'down',hidden:true,
      collisionBox:[2,1,32,5]});
    riseActions.push({type:'spikeUp',ids:[id]});
  }
  two.events.push({when:{xLt:540},actions:riseActions});
  // Recorded near-peak and downhill frames show these upward offsets.
  // Their precise activation and return phases remain reconstruction gaps.
  const liftTeeth=[];
  for(let i=0;i<11;i++)liftTeeth.push({type:'move',
    ids:[i===5?'peak-tooth':'floating-'+i],axis:'y',
    to:18+Math.abs(i-5)*36,speed:225});
  two.events.push({when:{afterEvent:0,elapsed:1.0},actions:liftTeeth});
  two.events.push({when:{xLt:486,afterEvent:1},actions:
    Array.from({length:5},(_,i)=>({type:'move',ids:['floating-'+i],axis:'y',
      to:-18+Math.abs(i-5)*36,speed:225}))});
  const three={
    id:'2-13-3',chapter:2,doorNo:13,stage:3,
    name:'引刺退到左端，收刺后折返，赶在后追地刺前进门',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,referenceSpikeSteps:true,
    referenceColors:{background:'#8e6551',solid:'#34013a'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'thirteenth-third-20261126-r1',
      geometry:'visible-floor-and-revealed-tiles',timing:'reconstructed',
      mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'R43 records spawn42 through door contact; R44 confirms the fourth room. Head bumps reveal36px ceiling tiles at y288, but the complete concealed layout, reveal condition and early-jump exceptions remain unverified. Trigger/retract timing, physics/collision, native full route, HUD and phone are still open.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:42,y:330},door:{x:894,y:324,w:36,h:36},
    platforms:[{id:'floor',x:0,y:360,w:960,h:36,kind:'floor'}],
    spikes:[
      {id:'incoming-tooth',x:474,y:348,w:12,h:12,dir:'up'},
      {id:'chasing-tooth',x:-12,y:348,w:12,h:12,dir:'up',hidden:true}
    ],
    saws:[],events:[
      {when:{x:318},actions:[move('incoming-tooth',150,112.5)]},
      {when:{entityAt:{id:'incoming-tooth',to:150}},actions:[
        {type:'spikeDown',ids:['incoming-tooth'],delay:0.12}]},
      {when:{afterEvent:1,elapsed:0.20},actions:[
        {type:'hide',ids:['incoming-tooth']}]},
      {when:{afterEvent:2,elapsed:1.60},actions:[
        {type:'spikeUp',ids:['chasing-tooth']},
        move('chasing-tooth',996,270)]}
    ],
    route:[
      {run:'right',untilX:390},
      {run:'left',dir:'left',untilX:54},
      {untilEvent:2},
      {run:'right',untilX:999}
    ],routeTimeout:18
  };
  // Only revealed cells have source evidence. Extending the concealed row
  // across the room is a provisional layout, explicitly kept out of exactness.
  for(let x=-6;x<960;x+=36)three.platforms.push({
    id:'concealed-ceiling-'+x,x,y:288,w:36,h:36,
    concealed:true,revealOnHead:true
  });
  const four={
    id:'2-13-4',chapter:2,doorNo:13,stage:4,
    name:'前三层折返，第四层走右侧真出口，跳过底层升块',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,risingSolidSupport:true,referenceSpikeSteps:true,
    referenceColors:{background:'#8e6551',solid:'#34013a'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'thirteenth-fourth-20261126-r1',
      geometry:'visible-corridors-and-dynamic-blocks',timing:'reconstructed',
      mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'R49 records the complete ordinary route; R50 confirms fifth-room entry. The fourth left gap has invisible support and the right exit opens. Saw trigger versus timer behavior, exact delays, ceiling teeth, reveal/rise motion, physics/collision, native full route, HUD and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:150,y:78},door:{x:66,y:396,w:36,h:36},
    platforms:[
      {id:'left-wall',x:0,y:0,w:30,h:540},
      {id:'right-wall',x:930,y:0,w:30,h:540},
      {id:'bottom-floor',x:0,y:432,w:960,h:108},
      {id:'fourth-fake-gap',x:246,y:324,w:36,h:36,concealed:true},
      {id:'bottom-rise-right',x:606,y:432,w:36,h:36,alive:false},
      {id:'bottom-rise-left',x:426,y:432,w:36,h:36,alive:false}
    ],
    spikes:[],saws:[],events:[
      {when:{x:450},actions:[{type:'show',ids:['corridor-saw-0']},
        move('corridor-saw-0',1014,450)]},
      {when:{afterEvent:0,elapsed:3.3},actions:[
        {type:'hide',ids:['corridor-saw-0']},
        {type:'show',ids:['corridor-saw-1']},move('corridor-saw-1',-54,450)]},
      {when:{afterEvent:1,elapsed:2.7},actions:[
        {type:'hide',ids:['corridor-saw-1']},
        {type:'show',ids:['corridor-saw-2']},move('corridor-saw-2',1014,450)]},
      {when:{afterEvent:2,elapsed:2.6},actions:[
        {type:'hide',ids:['corridor-saw-2']},
        {type:'show',ids:['corridor-saw-3']},move('corridor-saw-3',-54,675)]},
      {when:{afterEvent:3,elapsed:2.7},actions:[
        {type:'hide',ids:['corridor-saw-3']},
        {type:'show',ids:['corridor-saw-4']},move('corridor-saw-4',-54,225)]},
      {when:{y:288},actions:[
        {type:'platformResize',ids:['corridor-floor-3-right'],to:612,speed:3600}]},
      {when:{y:390,xLt:750},actions:[
        {type:'show',ids:['bottom-rise-right']},
        {type:'move',ids:['bottom-rise-right'],axis:'y',to:396,speed:180}]},
      {when:{y:390,xLt:540},actions:[
        {type:'show',ids:['bottom-rise-left']},
        {type:'move',ids:['bottom-rise-left'],axis:'y',to:396,speed:180}]},
      {when:{y:390,xLt:330},actions:[
        {type:'show',ids:['fourth-fake-gap'],reveal:true},
        {type:'move',ids:['fourth-fake-gap'],axis:'y',to:360,speed:180}]},
      {when:{yLt:75},actions:[{type:'spikeUp',ids:['top-jump-teeth']}]}
    ],
    route:[
      {run:'right',untilX:696},{holdX:696,untilY:{to:150}},
      {run:'left',dir:'left',untilX:255},{holdX:255,untilY:{to:222}},
      {run:'right',untilX:696},{holdX:696,untilY:{to:294}},
      {run:'right',untilX:909},{holdX:909,untilY:{to:402}},
      {run:'left',dir:'left',untilX:675},
      {run:'left',jump:true,dir:'left',untilX:585},
      {run:'left',dir:'left',untilX:495},
      {run:'left',jump:true,dir:'left',untilX:405},
      {run:'left',dir:'left',untilX:0}
    ],routeTimeout:25
  };
  [108,180,252,324].forEach((y,i)=>{
    const gap=i%2===0?678:246;
    four.platforms.push(
      {id:'corridor-floor-'+i+'-left',x:30,y,w:gap-30,h:36},
      {id:'corridor-floor-'+i+'-right',x:gap+36,y,w:930-gap-36,h:36});
  });
  [90,162,234,306,414].forEach((y,i)=>four.saws.push({
    id:'corridor-saw-'+i,x:i%2===0?-54:1014,y,r:42,alive:false,
    collisionScale:0.86
  }));
  // The final wheel enters from the right despite the alternating upper path.
  four.saws[4].x=1014;
  four.spikes.push({id:'top-jump-teeth',x:30,y:0,w:900,h:60,dir:'down',hidden:true});
  const five={
    id:'2-13-5',chapter:2,doorNo:13,stage:5,
    name:'五次传送，右跳引走悬空方块，反向慢走进左门',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,
    referenceColors:{background:'#8e6551',solid:'#34013a'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'thirteenth-fifth-20261126-r1',
      geometry:'visible-dashed-platforms-and-square-portals',timing:'reconstructed',
      mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'R69 records five ordinary teleports and returns to the purple map. R67/R68 distinguish the final reversed90px/s controls. Exact portal hitboxes/transit animation, wall/retreat/gap triggers, physics/collision, native full route, HUD and phone remain open.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:654,y:402},door:{x:66,y:72,w:36,h:36},
    platforms:[
      {id:'left-bottom-solid',x:0,y:432,w:102,h:108},
      {id:'right-bottom-solid',x:858,y:432,w:102,h:108},
      {id:'left-top-solid',x:0,y:108,w:102,h:36}
    ],
    spikes:[],saws:[],
    crushers:[{id:'moving-spike-wall',x:462,y:0,w:36,h:540,spiked:true,
      motion:{axis:'x',to:1014,speed:112.5,auto:true}}],
    referencePlatformPixels:{},referenceCrusherPixels:{'moving-spike-wall':[]},
    portals:[],events:[
      {when:{portal:{id:'right-middle-square',arrived:true},x:174,y:180,yLt:260},
        actions:[{type:'hide',ids:['middle-gap']}]},
      {when:{portal:{id:'left-middle-square',arrived:true},x:786,yLt:150},
        actions:[move('floating-square',732,675)]}
    ],
    route:[
      {run:'right',untilX:810},
      {run:'right',jumpFor:0.14,untilPortal:{id:'right-bottom-square',arrived:true}},
      {run:'left',dir:'left',untilX:132},
      {run:'left',jumpFor:0.14,untilPortal:{id:'left-bottom-square',arrived:true}},
      {run:'right',untilX:714},{run:'right',untilGround:true},
      {run:'right',jumpFor:0.14,untilPortal:{id:'right-middle-square',arrived:true}},
      {run:'right',untilX:174},{run:'right',untilGround:true},
      {run:'right',jumpFor:0.14,untilPortal:{id:'left-middle-square',arrived:true}},
      {holdX:762,untilGround:true},
      {run:'right',jumpFor:0.14,untilX:786},
      {holdX:726,untilPortal:{id:'floating-square',arrived:true}},
      {run:'right',dir:'left',untilX:0}
    ],routeTimeout:30
  };
  function square(id,x,y,to,wallTarget,extra){
    five.portals.push(Object.assign({id,x,y,r:18,square:true,topLeft:true,
      transitTime:0.75,to,actions:[move('moving-spike-wall',wallTarget,112.5)]},extra));
  }
  square('right-bottom-square',876,414,{x:294,y:366},-54);
  square('left-bottom-square',84,414,{x:582,y:78},1014);
  square('right-middle-square',768,306,{x:78,y:150},-54);
  square('left-middle-square',300,234,{x:762,y:42},1014);
  square('floating-square',804,198,{x:258,y:42},-54,{
    actions:[move('moving-spike-wall',-54,112.5),
      {type:'invert',on:true},{type:'physics',runSpeed:90}]
  });
  // These measured row runs preserve the rendered resampling of the source.
  const leftRuns=[[2,10],[14,9],[25,9],[39,8],[50,9],[61,9],[74,9],
    [86,9],[97,9],[110,10],[122,9],[133,9],[147,8],[158,9],[169,9],
    [182,9],[194,9],[205,9],[218,10],[230,8],[241,9]];
  const middleRuns=[[2,10],[14,9],[25,9],[38,10],[50,9],[61,9],[75,8],
    [86,9],[97,9],[110,9],[122,9],[133,9],[146,10],[158,9],[169,9],
    [183,8],[194,9],[205,9],[218,9],[230,9],[241,9]];
  const rightRuns=[[2,9],[13,10],[25,8],[38,9],[50,8],[60,10],[74,9],
    [85,9],[97,9],[110,9],[121,9],[133,8],[146,9],[157,9],[168,10],
    [182,9],[193,9],[205,9]];
  const bottomRuns=[[2,9],[13,9],[25,9],[38,9],[49,9],[61,8],[74,9],
    [85,9],[96,10],[110,9],[121,9],[133,9],[146,9],[157,9],[169,8],
    [182,9],[193,9],[204,10]];
  function dashed(id,x,y,w,runs,offset=0){
    five.platforms.push({id,x,y,w,h:5,oneWay:true});
    five.referencePlatformPixels[id]=runs.map(([a,b])=>{
      const l=Math.max(a,offset),r=Math.min(a+b,offset+w);
      return r>l?[l-offset,0,r-l,5]:null;
    }).filter(Boolean);
  }
  dashed('top-dashes',102,108,252,leftRuns);
  dashed('left-bottom-dashes',102,432,216,leftRuns);
  dashed('right-bottom-dashes',642,432,216,bottomRuns);
  dashed('right-middle-dashes',570,324,216,rightRuns);
  dashed('tiny-top-dashes',750,108,36,[[2,9],[13,9],[25,9]]);
  dashed('middle-left-dashes',66,252,144,middleRuns);
  dashed('middle-gap',210,252,36,middleRuns,144);
  dashed('middle-right-dashes',246,252,72,middleRuns,180);
  for(let y=0;y<540;y+=12)five.referenceCrusherPixels['moving-spike-wall'].push(
    [6,y,24,12],[0,y+3,36,3],[-3,y+6,42,3],[3,y+9,30,3]);
  function replace(levels){
    [one,two,three,four,five].forEach(level=>{
      const i=levels.findIndex(old=>old.id===level.id);
      if(i<0)throw Error('Missing thirteenth placeholder '+level.id);
      levels[i]=level;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoTeeth=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
