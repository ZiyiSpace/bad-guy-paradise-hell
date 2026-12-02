/* Eleventh group: measured visible corridors and alternating spike banks. */
(function(root){
  'use strict';
  function rect(id,x,y,w,h){return{id:id,x:x,y:y,w:w,h:h};}
  function run(x){return{run:'right',untilX:x};}
  function back(x){return{run:'left',dir:'left',untilX:x};}
  function at(x,id){return{holdX:x,untilGroundId:id,untilGroundAtX:x};}
  function hop(x,id){return Object.assign(at(x,id),{jumpFor:0.17});}
  var one={
    id:'2-11-1',chapter:2,doorNo:11,stage:1,
    name:'在交替地刺之间逐跳落脚，折返下层门',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    referenceSpikeSteps:true,doorRequiresGround:true,
    referenceColors:{background:'#b05c60',solid:'#3b1674'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'eleventh-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'Spike phase/reset semantics, exact physics, native actor/door/HUD and phone are not verified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:222,y:114},door:{x:210,y:360,w:36,h:36},
    platforms:[rect('left-wall',0,0,174,540),rect('right-wall',786,0,174,540),
      rect('roof',174,0,612,108),rect('spawn-ledge',210,144,576,36),
      rect('upper-end-roof',246,108,540,36),rect('middle',174,252,576,36),
      rect('bottom',174,396,612,144)],
    spikes:[],events:[],saws:[],route:[],routeTimeout:35
  };
  function teeth(id,x,floor,alternate){
    one.spikes.push({id:id,x:x,y:floor-12,w:36,h:12,dir:'up',hidden:alternate,
      blink:{on:1.08,off:1.32,phase:alternate?1.2:0,fade:0.12}});
  }
  [390,678].forEach((x,i)=>teeth('upper-a-'+i,x,252,false));
  [246,534].forEach((x,i)=>teeth('upper-b-'+i,x,252,true));
  [390,534].forEach((x,i)=>teeth('lower-a-'+i,x,396,false));
  [318,462,606].forEach((x,i)=>teeth('lower-b-'+i,x,396,true));
  one.route=[back(177),{holdX:177,for:0.65},
    run(222),hop(303,'middle'),{for:0.15},
    run(366),hop(447,'middle'),{for:0.15},
    run(510),hop(591,'middle'),{for:0.15},
    run(654),hop(735,'middle'),{for:0.15},
    run(762),at(762,'bottom'),back(660),{for:0.15}];
  [588,516,444,372,300].forEach(x=>{
    one.route.push(hop(x,'bottom'),{for:0.15});
  });
  one.route.push(back(-99));
  var two={
    id:'2-11-2',chapter:2,doorNo:11,stage:2,
    name:'趁加速跨刺，跳过往返锯，再越过底层长缺口',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,
    referenceColors:{background:'#b05c60',solid:'#3b1674'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'eleventh-second-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'Speed-cycle reset phase, exact physics/collision, saw reveal timing, native actor/door/HUD and phone are not verified.',
    physics:{playerW:12,playerH:30,runSpeed:75,jumpSpeed:390,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    physicsCycle:{steps:[
      {duration:1.2,values:{runSpeed:75}},
      {duration:1.2,values:{runSpeed:450}}
    ]},
    spawn:{x:81,y:78},door:{x:66,y:396,w:36,h:36},
    platforms:[
      rect('upper-left',0,108,822,36),rect('upper-right',894,108,66,36),
      rect('middle-left',0,216,66,36),rect('middle-right',138,216,822,36),
      rect('third-left',0,324,570,36),rect('third-moving',570,324,252,36),
      rect('third-right',894,324,66,36),
      rect('bottom-left',0,432,462,36),rect('bottom-right',606,432,354,36)
    ],
    spikes:[{id:'upper-teeth',x:678,y:96,w:36,h:12,dir:'up'}],
    saws:[{id:'middle-saw',x:390,y:216,r:18,round:true,alive:false,
      motion:{from:390,to:606,speed:250,pingpong:true}}],
    events:[
      {when:{x:810,yLt:150},actions:[
        {type:'show',ids:['middle-saw']},
        {type:'move',ids:['middle-saw'],from:390,to:606,speed:250,pingpong:true}
      ]},
      {when:{x:444,y:290,yLt:320},actions:[
        {type:'platformResize',ids:['third-left'],to:534,speed:225},
        {type:'move',ids:['third-moving'],to:606,speed:225},
        {type:'platformResize',ids:['third-moving'],to:216,speed:225}
      ]}
    ],
    route:[
      run(540),
      {holdX:540,untilPhysics:{key:'runSpeed',value:75}},
      {holdX:540,untilPhysics:{key:'runSpeed',value:450}},
      hop(750,'upper-left'),run(852),at(852,'middle-right'),
      {run:'left',dir:'left',dodgeSaws:177,untilX:102},
      at(102,'third-left'),run(852),at(852,'bottom-right'),
      {holdX:660,untilPhysics:{key:'runSpeed',value:75}},
      {holdX:660,untilPhysics:{key:'runSpeed',value:450}},
      back(630),hop(414,'bottom-left'),back(-99)
    ],
    routeTimeout:45
  };
  var three={
    id:'2-11-3',chapter:2,doorNo:11,stage:3,
    name:'趁桥面伸出横穿，等台阶归位，再跳穿顶台登门',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:false,
    referenceColors:{background:'#b05c60',solid:'#3b1674'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'eleventh-third-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:false,exactMotionVerified:false},
    reconstructionPending:'Source passed in two recorded segments. Bridge reset phase, moving-step activation/phase, exact physics/collision, native actor/door/HUD and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:200,jumpSpeed:390,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:42,y:366},door:{x:894,y:144,w:36,h:36},
    platforms:[
      rect('bottom-start',0,396,66,36),
      rect('bottom-1',102,396,36,36),rect('bottom-2',174,396,36,36),
      rect('bottom-end',246,396,36,36),rect('first-step',282,360,36,36),
      rect('lower-bar',66,324,180,36),
      rect('middle-start',318,324,36,36),rect('middle-1',390,324,36,36),
      rect('middle-2',462,324,36,36),rect('middle-end',534,324,36,36),
      rect('middle-bar',354,252,180,36),
      Object.assign(rect('moving-step',570,288,36,36),{
        motion:{from:570,to:606,speed:225,pingpong:true,endWait:1.04}}),
      rect('top-start',606,252,36,36),rect('top-1',678,252,36,36),
      rect('raised-step',750,252,36,36),rect('top-end',822,252,36,36),
      Object.assign(rect('top-bar',606,180,216,36),{oneWay:true}),
      rect('last-step',858,216,36,36),rect('door-base',894,180,66,36)
    ],
    spikes:[],saws:[],
    events:[
      {when:{x:546,y:290,yLt:320},actions:[
        {type:'move',ids:['moving-step'],from:570,to:606,speed:225,pingpong:true}]},
      {when:{x:720,yLt:240},actions:[
        {type:'move',ids:['raised-step'],axis:'y',to:216,speed:225},
        {type:'platformResize',ids:['raised-step'],axis:'h',to:72,speed:225}]}
    ],
    route:[],routeTimeout:55
  };
  [[396,[66,138,210]],[324,[354,426,498]],[252,[642,714,786]]].forEach(([floor,xs])=>{
    xs.forEach((x,i)=>three.platforms.push(Object.assign(rect('bridge-'+floor+'-'+i,x,floor,0,36),{
      motion:{axis:'w',from:0,to:36,speed:225,auto:true,pingpong:true,endWait:1.04}
    })));
  });
  function bridgeWait(floor){
    return [{untilEntity:{id:'bridge-'+floor+'-0',axis:'w',to:0}},
      {untilEntity:{id:'bridge-'+floor+'-0',axis:'w',to:36}}];
  }
  three.route=[
    ...bridgeWait(396),run(258),hop(300,'first-step'),{for:0.06},
    hop(336,'middle-start'),...bridgeWait(324),run(546),
    {holdX:552,untilEntity:{id:'moving-step',axis:'x',to:606}},
    {holdX:552,untilEntity:{id:'moving-step',axis:'x',to:570}},
    hop(588,'moving-step'),{for:0.06},hop(624,'top-start'),
    at(702,'top-1'),...bridgeWait(252),run(732),
    hop(768,'raised-step'),{for:0.06},hop(792,'top-bar'),
    run(816),hop(876,'last-step'),{for:0.06},
    {run:'right',jumpFor:0.17,untilX:999}
  ];
  var four={
    id:'2-11-4',chapter:2,doorNo:11,stage:4,
    name:'等整排收刺，追随滑台；越过陷阱台登上新台阶',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,
    referenceColors:{background:'#b05c60',solid:'#3b1674'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'eleventh-fourth-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:false,exactMotionVerified:false},
    reconstructionPending:'Source passage spans multiple recordings; exact trigger/reset phase, collision, actor/door/HUD appearance and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:390,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:906,y:114},door:{x:894,y:288,w:36,h:36},
    platforms:[
      rect('upper-base-left',0,180,66,36),rect('upper-base-right',102,180,858,36),
      rect('upper-left',0,144,66,36),rect('upper-end',102,144,180,36),
      rect('sliding-pillar',390,144,36,36),rect('upper-middle',534,144,36,36),
      rect('upper-first',678,144,36,36),rect('upper-spawn',822,144,138,36),
      rect('bottom-base',0,360,960,36),rect('bottom-start',0,324,174,36),
      rect('bottom-first',318,324,36,36),rect('trap-pillar',498,324,36,36),
      rect('bottom-last',678,324,36,36),rect('door-base',822,324,138,36),
      Object.assign(rect('new-step',588,360,36,36),{alive:false})
    ],
    spikes:[],saws:[],events:[
      {when:{xLt:480,yLt:180},actions:[
        {type:'move',ids:['sliding-pillar'],to:354,speed:225}]},
      {when:{x:480,y:300,yLt:360},actions:[
        {type:'hide',ids:['bottom-bank-1']},
        {type:'show',ids:['pillar-teeth','new-step']},
        {type:'move',ids:['new-step'],axis:'y',to:324,speed:225}]}
    ],
    route:[],routeTimeout:60
  };
  function bank(id,x,w,floor,enabled){
    four.spikes.push({id,x,y:floor-12,w,h:12,dir:'up',enabled:enabled!==false,
      hidden:true,blink:{on:1.08,off:1.32,phase:1.2,fade:0.12}});
  }
  [[282,108],[426,108],[570,108],[714,108]].forEach(([x,w],i)=>bank('upper-bank-'+i,x,w,180));
  [[174,144],[354,144],[534,144],[714,108]].forEach(([x,w],i)=>bank('bottom-bank-'+i,x,w,360));
  bank('pillar-teeth',498,36,324,false);
  function bankWait(id,x){
    return [{holdX:x,untilEntity:{id,axis:'rise',to:1}},
      {holdX:x,untilEntity:{id,axis:'rise',to:0}}];
  }
  four.route=[
    back(834),at(834,'upper-spawn'),...bankWait('upper-bank-3',834),
    back(750),hop(696,'upper-first'),...bankWait('upper-bank-2',696),
    back(606),hop(552,'upper-middle'),...bankWait('upper-bank-1',552),
    back(426),hop(372,'sliding-pillar'),...bankWait('upper-bank-0',372),
    back(300),hop(252,'upper-end'),back(81),at(81,'bottom-start'),
    run(156),at(156,'bottom-start'),...bankWait('bottom-bank-0',156),
    run(282),hop(336,'bottom-first'),...bankWait('bottom-bank-1',336),
    run(480),at(480,'bottom-base'),...bankWait('bottom-bank-2',480),
    hop(552,'bottom-base'),{for:0.05},hop(606,'new-step'),
    ...bankWait('bottom-bank-2',606),run(654),at(654,'bottom-base'),
    hop(696,'bottom-last'),...bankWait('bottom-bank-3',696),
    run(786),hop(840,'door-base'),run(999)
  ];
  var five={
    id:'2-11-5',chapter:2,doorNo:11,stage:5,
    name:'留意周期反向，逐跳越过七个短缺口',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    doorRequiresGround:true,
    referenceColors:{background:'#b05c60',solid:'#3b1674'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'eleventh-fifth-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'The source route passed with native keys and a completion map. Exact inversion period/reset phase, physics/collision, actor/door/HUD appearance and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:390,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    invertCycle:{normal:1.2,inverted:1.2},
    spawn:{x:42,y:258},door:{x:858,y:252,w:36,h:36},
    platforms:[rect('start',0,288,138,72),
      rect('island-1',174,288,72,72),rect('island-2',282,288,72,72),
      rect('island-3',390,288,72,72),rect('island-4',498,288,72,72),
      rect('island-5',606,288,72,72),rect('island-6',714,288,72,72),
      rect('door-base',822,288,138,72)],
    spikes:[],saws:[],events:[],route:[],routeTimeout:20
  };
  [114,222,330,438,546,654,762].forEach((x,i)=>{
    five.route.push(Object.assign(run(x),{observeInvert:true}),
      Object.assign(hop(i===6?840:210+i*108,i===6?'door-base':'island-'+(i+1)),
        {observeInvert:true}),{for:0.08});
  });
  five.route.push(Object.assign(run(999),{observeInvert:true}));
  function replace(levels){
    [one,two,three,four,five].forEach(level=>{
      const i=levels.findIndex(old=>old.id===level.id);
      if(i<0)throw Error('Missing eleventh placeholder '+level.id);
      levels[i]=level;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoCorridors=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
