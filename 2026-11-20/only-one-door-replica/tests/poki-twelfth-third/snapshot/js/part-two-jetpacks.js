/* Twelfth group: sustained thrust, sequence buttons and visible trap geometry. */
(function(root){
  'use strict';
  function rect(id,x,y,w,h){return{id:id,x:x,y:y,w:w,h:h};}
  var one={
    id:'2-12-1',chapter:2,doorNo:12,stage:1,
    name:'按住上键飞行，依次碰按钮，立刻避开顶刺',
    theme:'poki-reference',inferred:true,retryOnInput:true,jetpack:true,
    doorRequiresGround:false,
    referenceColors:{background:'#c85e41',solid:'#4e0d69'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'twelfth-first-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'Exact thrust/air brake, approach triggers and delays, moving-door timing, smoke/actor/HUD and phone remain unverified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:225,gravity:900,
      maxRise:225,maxFall:225,acceleration:10800,friction:10800,airFriction:360},
    spawn:{x:81,y:294},
    door:{x:924,y:288,w:36,h:36,hidden:true,
      motion:{from:924,to:858,speed:90}},
    platforms:[rect('roof',0,0,960,72),rect('left-wall',0,324,102,216),
      rect('right-wall',858,324,102,216)],
    spikes:[{id:'fourth-teeth',x:462,y:72,w:36,h:12,dir:'down',hidden:true}],
    sensors:[],events:[],route:[],routeTimeout:40
  };
  function button(id,x,y,w,h,face,hitBox,actions,hidden){
    return{id:id,x:x,y:y,w:w,h:h,face:face,kind:'button',hitBox:hitBox,
      actions:actions,hidden:!!hidden};
  }
  one.sensors=[
    button('ceiling-first',720,72,24,12,'down',{x:708,y:69,w:48,h:18},
      [{type:'show',ids:['left-button'],delay:0.12}],false),
    button('left-button',102,366,15,24,'right',{x:102,y:348,w:42,h:54},
      [{type:'show',ids:['right-button'],delay:0.12}],true),
    button('right-button',843,366,15,24,'left',{x:822,y:348,w:36,h:54},
      [{type:'show',ids:['ceiling-fourth'],delay:0.12}],true),
    button('ceiling-fourth',468,72,24,12,'down',{x:462,y:69,w:108,h:18},
      [{type:'hide',ids:['ceiling-fourth']},
        {type:'spikeUp',ids:['fourth-teeth'],delay:0.16},
        {type:'show',ids:['ceiling-fifth'],delay:0.7}],true),
    button('ceiling-fifth',216,72,24,12,'down',{x:204,y:69,w:48,h:18},
      [{type:'doorShow',delay:0.75},
        {type:'doorMove',to:858,speed:90,delay:0.75}],true)
  ];
  one.referenceSensorPixels={
    'ceiling-first':{raised:[[0,0,24,3],[3,3,18,9]],pressed:[[0,0,24,3]]},
    'left-button':{raised:[[0,0,3,24],[3,3,12,18]],pressed:[[0,0,6,24]]},
    'right-button':{raised:[[12,0,3,24],[0,3,12,18]],pressed:[[9,0,6,24]]},
    'ceiling-fourth':{raised:[[0,0,24,3],[3,3,18,9]],pressed:[[0,0,24,3]]},
    'ceiling-fifth':{raised:[[0,0,24,3],[3,3,18,9]],pressed:[[0,0,24,3]]}
  };
  one.route=[
    {brakeX:726,jump:true,untilSensor:'ceiling-first'},
    {brakeX:120,jump:true,untilStopX:120},
    {brakeX:108,untilSensor:'left-button'},
    {brakeX:834,jetY:150,untilStopX:834},
    {brakeX:834,untilSensor:'right-button'},
    {brakeX:480,jump:true,untilSensor:'ceiling-fourth'},
    {brakeX:228,for:0.65},
    {brakeX:228,jump:true,untilSensor:'ceiling-fifth'},
    {brakeX:228,jetY:180,for:1.6},
    {brakeX:870,jetY:282,untilX:999}
  ];
  var two={
    id:'2-12-2',chapter:2,doorNo:12,stage:2,
    name:'绕过伸长的柱子，依次按按钮，留意最后一次换边',
    theme:'poki-reference',inferred:true,retryOnInput:true,jetpack:true,
    doorRequiresGround:false,
    referenceColors:{background:'#c85e41',solid:'#4e0d69'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'twelfth-second-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'Exact column speed, button/relocation triggers, gate geometry, collisions, smoke/HUD and phone remain unverified.',
    physics:Object.assign({},one.physics),
    spawn:{x:81,y:150},door:{x:894,y:144,w:36,h:36},
    platforms:[rect('spawn-island',66,180,36,36),rect('column',462,0,36,108),
      rect('floor',0,432,960,108),rect('cage-top',822,108,138,36),
      rect('cage-bottom',822,180,138,36),rect('cage-right',930,144,30,36)],
    spikes:[{id:'floor-teeth',x:0,y:420,w:960,h:12,dir:'up'}],
    sensors:[],events:[],route:[],routeTimeout:40,
    referenceSensorPixels:{}
  };
  [[822,9],[837,9],[855,6],[870,9],[885,9]].forEach(function(bar,i){
    two.platforms.push(rect('gate-'+(5-i),bar[0],144,bar[1],36));
  });
  function columnButton(n,side,hidden){
    var left=side==='left',id='column-'+side+'-'+n;
    var sensor=button(id,left?447:498,108-18-(n-1)*36-12,15,24,
      left?'right':'left',null,
      [{type:'hide',ids:['gate-'+n]}].concat(n<5?
        [{type:'show',ids:['column-'+(left?'right':'left')+'-'+(n+1)],delay:0.12}]:[]),hidden);
    sensor.attachTo='column';sensor.attachBottom=true;
    sensor.offsetX=left?-15:36;sensor.offsetY=-30-(n-1)*36;
    two.referenceSensorPixels[id]=left?
      {raised:[[12,0,3,24],[3,3,12,18]],pressed:[[9,0,6,24]]}:
      {raised:[[0,0,3,24],[0,3,12,18]],pressed:[[0,0,6,24]]};
    return sensor;
  }
  two.sensors=[columnButton(1,'left',true),columnButton(2,'right',true),
    columnButton(3,'left',true),columnButton(4,'right',true),
    columnButton(5,'left',true),columnButton(5,'right',true)];
  two.events=[
    {when:{input:true},actions:[{type:'hide',ids:['spawn-island']},
      {type:'platformResize',ids:['column'],axis:'h',to:396,speed:24},
      {type:'show',ids:['column-left-1'],delay:0.12}]},
    {when:{sensor:'column-right-4',belowEntity:'column',xLt:486},
      actions:[{type:'hide',ids:['column-left-5']},
        {type:'show',ids:['column-right-5']}]}
  ];
  two.route=[
    {brakeX:447,jetSensor:'column-left-1',untilSensor:'column-left-1'},
    {brakeX:435,untilBelowPlatform:'column'},
    {brakeX:516,jump:true,untilX:504},
    {brakeX:501,jetSensor:'column-right-2',untilSensor:'column-right-2'},
    {brakeX:516,untilBelowPlatform:'column'},
    {brakeX:435,jump:true,untilX:444,dir:'left'},
    {brakeX:447,jetSensor:'column-left-3',untilSensor:'column-left-3'},
    {brakeX:435,untilBelowPlatform:'column'},
    {brakeX:516,jump:true,untilX:504},
    {brakeX:501,jetSensor:'column-right-4',untilSensor:'column-right-4'},
    {brakeX:516,untilBelowPlatform:'column'},
    {brakeX:435,jump:true,untilEvent:1},
    {brakeX:516,jump:true,untilX:504},
    {brakeX:501,jetSensor:'column-right-5',untilSensor:'column-right-5'},
    {brakeX:897,jetY:150,untilX:999}
  ];
  var three={
    id:'2-12-3',chapter:2,doorNo:12,stage:3,
    name:'绕到右侧触发移门，飞回左侧避开巡回大锯',
    theme:'poki-reference',inferred:true,retryOnInput:true,jetpack:true,
    doorRequiresGround:false,
    referenceColors:{background:'#c85e41',solid:'#4e0d69'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'twelfth-third-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'Exact door trigger and wipe, saw growth/path/speeds/waits, thrust/collisions, actor/HUD and phone remain unverified.',
    physics:Object.assign({},one.physics),
    spawn:{x:402,y:366},door:{id:'door',x:534,y:360,w:36,h:36},
    platforms:[rect('roof',0,0,960,36),rect('T-top',138,180,684,144),
      rect('T-stem',426,324,108,216),rect('left-ledge',390,396,36,36),
      rect('right-ledge',534,396,36,36)],
    spikes:[{id:'T-teeth',x:138,y:168,w:684,h:12,dir:'up'}],
    saws:[{id:'patrol-saw',x:570,y:396,r:45,alive:false}],
    sensors:[],events:[],route:[],routeTimeout:45
  };
  three.events=[
    {when:{x:720,y:354},actions:[{type:'doorMove',to:390,speed:360},
      {type:'show',ids:['patrol-saw'],delay:1.25},
      {type:'sawResize',ids:['patrol-saw'],to:90,speed:90,delay:1.25},
      {type:'move',ids:['patrol-saw'],to:912,speed:360,delay:1.25}]},
    {when:{afterEvent:0,entityAt:{id:'patrol-saw',to:912}},
      actions:[{type:'move',ids:['patrol-saw'],axis:'y',to:108,speed:225,delay:1.4}]},
    {when:{afterEvent:1,entityAt:{id:'patrol-saw',axis:'y',to:108}},
      actions:[{type:'move',ids:['patrol-saw'],axis:'x',to:78,speed:360,delay:2.5}]},
    {when:{afterEvent:2,entityAt:{id:'patrol-saw',to:78}},
      actions:[{type:'move',ids:['patrol-saw'],axis:'y',to:396,speed:225}]}
  ];
  three.route=[
    {brakeX:108,jetBrakeY:330,untilStopX:108},
    {brakeX:108,jump:true,untilY:{to:108,compare:'lte'}},
    {brakeX:840,jetBrakeY:108,untilStopX:840},
    {brakeX:840,jetBrakeY:360,untilEvent:0},
    {brakeX:840,jetBrakeY:360,untilEntity:{id:'door',to:390,compare:'lte'}},
    {brakeX:840,jump:true,untilY:{to:108,compare:'lte'}},
    {brakeX:108,jetBrakeY:108,untilStopX:108},
    {brakeX:108,jetBrakeY:360,untilY:{to:336,compare:'gte'}},
    {brakeX:405,jetBrakeY:366,untilX:999}
  ];
  function replace(levels){
    levels[levels.findIndex(l=>l.id===one.id)]=one;
    levels[levels.findIndex(l=>l.id===two.id)]=two;
    levels[levels.findIndex(l=>l.id===three.id)]=three;
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoJetpacks=replace;
})(globalThis);
