/* Five source-passed bounce rooms. Timing and collision remain reconstructed. */
(function (root) {
  'use strict';
  var pixels = typeof module === 'object' && module.exports ?
    require('./part-two-bounce-pixels.js') : root.partTwoBouncePixels;
  function block(id, x, y, w, h, extra) {
    return Object.assign({id:id, x:x, y:y, w:w, h:h},extra);
  }
  function right(x) { return {run:'right',untilX:x}; }
  function left(x) { return {run:'left',dir:'left',untilX:x}; }
  function height(h) { return {type:'automaticBounce',height:h}; }
  function sensor(id, x, y, face, actions) {
    return {id:id,x:x-18,y:y,w:36,h:15,kind:'button',face:face,hideOnUse:true,
      hitBox:{x:x-15,y:face==='up'?y+10:y,w:30,h:face==='up'?6:16},actions:actions};
  }
  function base(stage, name, spawn, door, bounceHeight) {
    return {id:'2-8-'+stage,chapter:2,doorNo:8,stage:stage,name:name,
      theme:'poki-reference',inferred:true,retryOnInput:true,manualJumpDisabled:true,
      doorRequiresGround:false,automaticBounce:{height:bounceHeight,delay:0.04},
      referenceColors:{background:'#e4ab48',solid:'#284b8c'},
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-25',
        geometry:'frozen-visible-pixels',timing:'reconstructed',mechanicVerified:true,
        originalSolutionVerified:true,originalSolutionRecordingComplete:stage===3,
        exactMotionVerified:false},
      reconstructionPending:'Automatic bounce delays and collision windows, source single captures for first two, dynamic native pixels, HUD and phone remain unverified.',
      physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:360,gravity:1800,
        maxRise:1600,maxFall:450,acceleration:1080,friction:1080},
      spawn:spawn,door:door,routeTimeout:55};
  }
  var one=base(1,'低位穿三柱，末柱撞顶收坑',{x:78,y:330},
    {x:858,y:324,w:36,h:36},156);
  one.doorRequiresGround=true;
  one.platforms=[block('floor',0,360,960,180)];
  [210,390,570,750].forEach(function(x,i){one.platforms.push(block('column-'+i,x,0,36,180));});
  one.referenceDecorations=[];
  one.spikes=[];one.referenceSpikePixels={};
  one.events=[];
  [210,390,570].forEach(function(x,i){
    var mask=pixels[1]['tip-'+i];
    one.referenceDecorations.push.apply(one.referenceDecorations,mask.pixels.map(function(p){
      return {x:mask.bounds[0]+p[0],y:mask.bounds[1]+p[1],w:p[2],h:p[3],
        visibleWhen:{entity:'tooth-'+i,axis:'rise',max:0.01}};}));
    one.spikes.push({id:'tooth-'+i,x:x,y:180,w:36,h:12,dir:'down',hidden:true});
    one.referenceSpikePixels['tooth-'+i]=pixels[1]['tooth-'+i].pixels;
    one.events.push({when:{x:x-30},actions:[{type:'spikeUp',ids:['tooth-'+i]}]});
  });
  one.pits=[{id:'last-pit',x:678,y:360,w:0,open:false}];
  one.events.push({when:{x:717},actions:[{type:'pitMorph',ids:['last-pit'],
    left:678,right:822,speed:450,depthSpeed:10000}]});
  one.sensors=[sensor('last-tip',768,180,'down',[
    {type:'pitMorph',ids:['last-pit'],left:678,right:678,speed:900,depthSpeed:10000}])];
  one.referenceSensorPixels={'last-tip':{raised:pixels[1]['tip-3'].pixels,pressed:[]}};
  one.route=[];
  [174,354,534,690].forEach(function(x,i){
    one.route.push(right(x),{untilY:{to:i===3?324:222,compare:'gte',falling:true}},
      right([258,438,618,798][i]));
  });
  one.route.push(right(999));

  var two=base(2,'右左右左右撞顶，逐次升到中央门',{x:474,y:438},
    {x:462,y:30,w:36,h:42},36);
  two.platforms=[block('floor',138,468,792,72),block('left-wall',0,0,138,540),
    block('right-wall',930,0,30,540)];
  [[138,108,324],[246,180,180],[426,108,36],[534,180,108],[714,180,252],[894,36,396]]
    .forEach(function(a,i){two.platforms.push(block('roof-'+i,a[0],0,a[1],a[2]));});
  two.sensors=[];two.referenceSensorPixels={};two.route=[];
  [[912,396],[192,324],[804,252],[336,180],[624,108]].forEach(function(a,i){
    var id='raise-'+i;
    two.sensors.push(sensor(id,a[0],a[1],'down',[height(108+i*72)]));
    two.referenceSensorPixels[id]={raised:pixels[2][id].pixels,pressed:[]};
    two.route.push({holdX:a[0]-6,untilSensor:id});
  });
  two.route.push({holdX:474,for:15});

  var three=base(3,'七触点降弹高，折返中央恢复弹跳',{x:945,y:366},
    {x:30,y:360,w:36,h:36},348);
  three.doorRequiresGround=true;
  three.platforms=[block('floor',0,396,960,144)];
  [[0,174,252],[174,108,216],[282,108,180],[390,108,144],[498,108,108],
    [606,108,72],[714,108,36]].forEach(function(a,i){
      three.platforms.push(block('roof-'+i,a[0],0,a[1],a[2]));});
  three.spikes=[];three.referenceSpikePixels={};
  [0,174,282,390,498,606,714,822].forEach(function(x,i){
    var mask=pixels[3]['teeth-'+i],id='teeth-'+i;
    three.spikes.push({id:id,x:x,y:mask.bounds[1],w:mask.bounds[2],h:12,dir:'down'});
    three.referenceSpikePixels[id]=mask.pixels;
  });
  three.crushers=[block('moving-low',78,384,12,12,{alive:false,motion:{to:960,speed:90}})];
  three.referenceCrusherPixels={'moving-low':[[3,0,6,6],[0,6,12,6]]};
  three.referenceDecorations=[];
  three.sensors=[];three.referenceSensorPixels={};three.route=[];
  [840,732,624,516,408,300,192].forEach(function(x,i){
    var id='lower-'+i,actions=[height(i===6?0:312-i*36)];
    if(i===6)actions.push({type:'show',ids:['restore']},{type:'show',ids:['moving-low']},
      {type:'move',ids:['moving-low'],to:960,speed:90});
    three.sensors.push(sensor(id,x,381,'up',actions));
    three.referenceSensorPixels[id]={raised:pixels[3][id].pixels,pressed:[]};
    three.route.push({holdX:x-6,untilSensor:id});
  });
  three.sensors.push(Object.assign(sensor('restore',588,381,'up',[height(36)]),
    {hidden:true,enabled:false}));
  three.referenceSensorPixels.restore={raised:pixels[3]['lower-0'].pixels,pressed:[]};
  three.route.push({holdX:582,untilSensor:'restore'},left(-99));
  var four=base(4,'小跳下行，右移长排后折返左缝',{x:474,y:78},
    {x:462,y:396,w:36,h:36},36);
  four.reference.originalSolutionRecordingComplete=true;
  four.automaticBounce.delay=0.7;
  four.platforms=[block('left-wall',0,0,246,540),block('right-wall',714,0,246,540),
    block('door-base',462,432,36,108)];
  four.referencePlatformPixels={};
  var rowRanges={
    108:[[246,282],[354,606],[678,714]],144:[[246,390],[570,714]],
    180:[[282,570]],216:[246,318,390,462,534,606,678].map(function(x){return [x,x+36];}),
    252:[[282,714]],288:[318,426,534,642].map(function(x){return [x,x+36];}),
    324:[[246,678]],396:[[246,318],[354,426],[534,606],[642,714]]
  };
  Object.keys(rowRanges).forEach(function(y){
    rowRanges[y].forEach(function(range,i){
      var id='row-'+y+'-'+i,x=range[0],w=range[1]-x;
      four.platforms.push(block(id,x,Number(y),w,6));
      four.referencePlatformPixels[id]=pixels[4]['row-'+y].pixels.filter(function(p){
        return p[0]>=x-246&&p[0]+p[2]<=x-246+w;
      }).map(function(p){return [p[0]+246-x,p[1],p[2],p[3]];});
    });
  });
  four.referencePlatformPixels['row-324-0']={
    initial:four.referencePlatformPixels['row-324-0'],
    shifted:pixels[4]['row-324-shifted'].pixels,shiftAtX:282};
  four.crushers=[{id:'ceiling',x:246,y:-612,w:468,h:540,
    motion:{axis:'y',to:0,speed:18,auto:true}}];
  four.referenceCrusherPixels={ceiling:[[0,0,468,531]].concat(
    pixels[4]['crusher-tip'].pixels.map(function(p){return [p[0],p[1]+531,p[2],p[3]];}))};
  four.events=[{when:{x:602,y:250,yLt:300},actions:[
    {type:'move',ids:['row-324-0'],to:282,speed:90}]}];
  four.sensors=[];
  four.route=[
    {holdX:615,untilY:{to:108,compare:'gte',falling:true,xRange:[606,627]}},
    {holdX:528,untilY:{to:144,compare:'gte'}},
    {holdX:615,untilY:{to:174,compare:'gte',xRange:[582,627]}},
    {holdX:582,untilY:{to:219,compare:'gte'}},
    {holdX:300,untilY:{to:219,compare:'gte',falling:true,xRange:[285,309]}},
    {holdX:255,untilY:{to:282,compare:'gte'}},
    {holdX:615,untilY:{to:294,compare:'gte',falling:true,xRange:[603,627]}},
    {holdX:300,untilY:{to:294,compare:'gte',falling:true,xRange:[285,309]}},
    {holdX:255,untilY:{to:330,compare:'gte'}},
    {holdX:300,untilY:{to:345,compare:'lte',rising:true,xRange:[288,312]}},
    {holdX:393,untilY:{to:354,compare:'gte',xRange:[384,408]}},
    {holdX:402,untilY:{to:345,compare:'lte',rising:true,xRange:[393,414]}},
    {holdX:474,for:5}
  ];
  four.reconstructionPending='Source continuous passage and successor confirmed; native dynamic pixels, exact delay, collision, HUD and phone remain unverified.';

  var five=base(5,'撞低顶短跳，第三跳连跨双坑',{x:42,y:402},
    {x:858,y:396,w:36,h:36},36);
  delete five.automaticBounce;
  five.manualJumpDisabled=false;
  five.fullJump=true;
  five.killAbove=0;
  five.doorRequiresGround=true;
  five.reference.originalSolutionRecordingComplete=true;
  five.physics.jumpSpeed=1200;
  five.platforms=[block('floor',0,432,960,108),block('left-wall',0,0,30,540),
    block('right-wall',930,0,30,540)];
  [[102,174],[246,318],[354,390],[462,498],[570,642],[678,750],[786,858]]
    .forEach(function(a,i){five.platforms.push(block('ceiling-'+i,a[0],72,a[1]-a[0],36,
      i===3?{solid:false}:{}));});
  five.pits=[138,246,354,570,678,786].map(function(x,i){
    return {id:'pit-'+i,x:x,y:432,w:36,open:true};
  }).concat([{id:'central-pit',x:462,y:432,w:0,open:false}]);
  five.events=[
    {when:{x:300},actions:[{type:'move',ids:['ceiling-2'],to:318,speed:90}]},
    {when:{x:468,y:360},actions:[{type:'pitMorph',ids:['central-pit'],
      left:462,right:498,speed:108,depthSpeed:10000}]}
  ];
  five.sensors=[];
  five.referenceDecorations=[{x:462,y:72,w:36,h:36}];
  five.route=[];
  [[120,126,210],[228,270,318],[306,342,516],[552,594,642],[660,702,750],[768,810,864]]
    .forEach(function(a){
      five.route.push({holdX:a[0],untilGroundAtX:a[0]},
        {holdX:a[1],jumpFor:0.04,untilY:{to:114,compare:'lte',falling:true}},
        {holdX:a[2],untilGround:true});
    });
  five.route.push(right(999));
  five.reconstructionPending='Manual jump and shifted third ceiling have source passage evidence; central pass-through, exact trigger/collision, native pixels, HUD and phone remain unverified.';
  var all=[one,two,three,four,five];
  function replace(levels) {
    all.forEach(function(l){
      var index=levels.findIndex(function(old){return old.id===l.id;});
      if(index<0)throw Error('Missing bounce placeholder '+l.id);
      levels[index]=l;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoBounces=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
