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
  function replace(levels){
    levels[levels.findIndex(l=>l.id===one.id)]=one;
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoJetpacks=replace;
})(globalThis);
