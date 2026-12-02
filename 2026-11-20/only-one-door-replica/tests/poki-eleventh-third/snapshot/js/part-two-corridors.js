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
  function replace(levels){
    [one,two,three].forEach(level=>{
      const i=levels.findIndex(old=>old.id===level.id);
      if(i<0)throw Error('Missing eleventh placeholder '+level.id);
      levels[i]=level;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoCorridors=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
