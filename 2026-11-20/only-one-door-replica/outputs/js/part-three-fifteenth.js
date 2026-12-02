/* Visible guide reconstruction; unknown source controls and triggers stay explicitly inferred. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(
    require('./part-three-fifteenth-geometry.js'),require('./part-three-fourteenth-geometry.js'));
  else root.replacePartThreeFifteenth=factory(root.partThreeFifteenthGeometry,root.partThreeFourteenthGeometry);
})(globalThis,function(geometry,previous){
  'use strict';
  function rect(id,x,y,w,h,extra){return Object.assign({id:id,x:x,y:y,w:w,h:h},extra||{});}
  function base(stage,name){
    return {id:'3-15-'+stage,chapter:3,doorNo:15,stage:stage,name:name,
      theme:'poki-reference',inferred:true,retryOnInput:true,jetpack:true,
      shapeAnimation:true,fullJump:true,maxPhysicsStep:1/120,
      physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:196,
        gravity:9000,maxFall:196,maxRise:196,acceleration:10800,friction:10800,airFriction:10800},
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#695956',solid:'#440b09'},referenceSpikeSteps:true,
      platforms:[],spikes:[],saws:[],events:[],routeTimeout:100,routePhaseTimeout:35,
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'measured-visible-guide',timing:'guide-estimated',mechanicVerified:false,
        originalSolutionVerified:false,localSolutionVerified:false,exactFidelityVerified:false,
        evidence:'poki-live/third-fifteenth/player-track.json and measured-geometry.json',
        pending:'Native source control, invisible maze geometry, trigger calibration, actor size and speed changes, blade phases and physical phone.'}};
  }
  function jet(x,y,condition){return Object.assign({brakeX:x,jetBrakeY:y},condition||{untilStopX:x});}
  function walls(L,x,y,w,h){
    L.platforms.push(rect('room-left',0,0,x,540),rect('room-right',x+w,0,960-x-w,540),
      rect('room-roof',x,0,w,y),rect('room-floor',x,y+h,w,540-y-h));
  }
  return function(levels){
    var first=base(1,'窄房倒挂、移动刺和往返换门');
    walls(first,174,147,612,141);
    first.spawn={x:244,y:259};first.door={x:714,y:252,w:36,h:36};
    first.platforms=first.platforms.filter(function(p){return p.id!=='room-floor';});
    first.platforms.push(rect('left-floor',174,288,288,252),rect('right-floor',498,288,288,252),
      rect('pit-cover',462,288,36,252),
      rect('moving-button',218,276,18,12,{motion:{axis:'x',from:218,to:678,speed:120,pingpong:true}}));
    first.spikes=[rect('travelling-teeth',606,276,36,12,{dir:'up',hidden:true,
      motion:{axis:'x',from:606,to:750,speed:144,pingpong:true}})];
    first.events=[
      {when:{x:400},actions:[{type:'hide',ids:['pit-cover']},
        {type:'spikeUp',ids:['travelling-teeth']},
        {type:'move',ids:['travelling-teeth'],to:750,speed:144,pingpong:true},
        {type:'move',ids:['moving-button'],to:678,speed:120,pingpong:true}]},
      {when:{time:8},actions:[{type:'spikeDown',ids:['travelling-teeth']}]},
      {when:{time:12},actions:[{type:'doorMove',to:750,speed:180}]},
      {when:{time:13},actions:[{type:'doorMove',to:174,speed:500}]},
      {when:{time:15},actions:[{type:'doorMove',to:618,speed:180}]}
    ];
    first.route=[jet(436,259),jet(620,147,{for:14.5}),
      {holdX:620,jetBrakeY:259,for:5}];

    var second=base(2,'换位出口、移动地刺和三根长刺柱');
    walls(second,174,147,612,141);
    second.spawn={x:252,y:259};second.door={x:714,y:252,w:36,h:36};
    second.spikes=[rect('right-wall-teeth',774,147,12,141,{dir:'left',hidden:true}),
      rect('fixed-left-teeth',282,276,36,12,{dir:'up',hidden:true}),
      rect('moving-floor-teeth',354,276,36,12,{dir:'up',hidden:true}),
      rect('last-left-teeth',174,276,36,12,{dir:'up',hidden:true})];
    [0,1,2].forEach(function(i){
      second.spikes.push(rect('long-tooth-'+i,360+i*12,200,4,88,{dir:'up',hidden:true}));
    });
    second.platforms.push(rect('tooth-base',354,235,36,53,{alive:false}));
    second.events=[
      {when:{time:1},actions:[{type:'spikeUp',ids:['right-wall-teeth']},
        {type:'doorResize',x:318}]},
      {when:{time:3},actions:[{type:'spikeUp',ids:['fixed-left-teeth','moving-floor-teeth']}]},
      {when:{time:4},actions:[{type:'doorMove',to:714,speed:900},
        {type:'show',ids:['tooth-base']},
        {type:'spikeUp',ids:['long-tooth-0','long-tooth-1','long-tooth-2']}]},
      {when:{time:5},actions:[
        {type:'move',ids:['tooth-base','long-tooth-0','long-tooth-1','long-tooth-2'],to:714,speed:360},
        {type:'spikeDown',ids:['moving-floor-teeth']}]},
      {when:{time:6},actions:[{type:'doorMove',to:174,speed:1800}]},
      {when:{time:9},actions:[{type:'doorMove',to:246,speed:180},
        {type:'spikeUp',ids:['last-left-teeth']}]}
    ];
    // Separate x coordinates retain the three narrow rods during their shared translation.
    second.events[4].actions=[
      {type:'move',ids:['tooth-base'],to:714,speed:360},
      {type:'move',ids:['long-tooth-0'],to:720,speed:360},
      {type:'move',ids:['long-tooth-1'],to:732,speed:360},
      {type:'move',ids:['long-tooth-2'],to:744,speed:360},
      {type:'spikeDown',ids:['moving-floor-teeth']}];
    second.route=[jet(440,155,{for:9.5}),jet(248,190),
      {holdX:248,jetBrakeY:259,for:4}];

    var third=base(3,'看不见的地板、上行通道和中层出口');
    third.spawn={x:112,y:235};third.door={x:714,y:252,w:36,h:36};
    third.physics.maxFall=third.physics.maxRise=71;
    third.platforms=[
      rect('hidden-lower-floor',0,428,606,112,{concealed:true}),
      rect('hidden-center-wall',606,147,36,393,{concealed:true}),
      rect('hidden-left-roof',486,0,120,118,{concealed:true}),
      rect('hidden-upper-roof',606,0,180,83,{concealed:true}),
      rect('hidden-door-floor',642,288,318,252,{concealed:true}),
      rect('hidden-left-boundary',-36,0,36,540,{concealed:true}),
      rect('hidden-right-boundary',960,0,36,540,{concealed:true})];
    third.reference.geometry='Visible actor plateaus; concealed wall extents inferred, pending source interaction.';
    third.route=[jet(594,399),{holdX:594,jump:true,for:4.2},
      jet(780,118),{holdX:780,jump:true,for:0.7},
      {holdX:780,jetBrakeY:259,for:3.2},jet(714,259)];

    var fourth=base(4,'长条变形、细线避刃和微型阶梯通道');
    delete fourth.motionBody;
    fourth.doorScalesHitbox=true;
    walls(fourth,174,147,612,141);
    fourth.spawn={x:436,y:259};fourth.door={x:714,y:252,w:36,h:36,locked:true};
    fourth.platforms.push(rect('wide-left-ledge',174,253,36,35,{alive:false}),
      rect('lower-floor',174,324,612,216,{alive:false}),
      rect('closing-wall',426,77,288,211,{alive:false}));
    var stair=geometry.stair;
    stair.bodies.forEach(function(a,i){
      fourth.platforms.push(rect('tiny-stair-'+i,stair.origin[0]+a[0],stair.origin[1]+a[1],a[2],a[3],{alive:false}));
    });
    fourth.spikes=[rect('ceiling-left-teeth',174,77,108,12,{dir:'down',hidden:true}),
      rect('ceiling-right-teeth',318,77,468,12,{dir:'down',hidden:true}),
      rect('wide-bottom-teeth',174,312,540,12,{dir:'up',hidden:true})];
    [174,210,246,282,354,390,426].forEach(function(x,i){
      fourth.saws.push({id:'descending-disc-'+i,x:x,y:77,r:18,round:true,alive:false,
        motion:{axis:'y',from:77,to:288,speed:144,pingpong:true}});
    });
    [0,1,2,3,4].forEach(function(i){
      fourth.saws.push({id:'bottom-blade-'+i,x:194+i*88,y:270,r:70,alive:false,
        bladeContours:geometry.spider.contours,bladeVertices:geometry.spider.contours[0],
        spinSpeed:2+i*0.3,collisionScale:1});
    });
    fourth.events=[
      {when:{time:1},actions:[{type:'platformResize',ids:['room-roof'],axis:'h',to:77,speed:180},
        {type:'spikeUp',ids:['ceiling-left-teeth','ceiling-right-teeth']}]},
      {when:{time:2},actions:[{type:'resize',width:12,height:200,duration:1.1}]},
      {when:{time:4},actions:[{type:'resize',width:12,height:29,duration:0.2}]},
      {when:{time:6},actions:[{type:'resize',width:216,height:29,duration:0.6},
        {type:'show',ids:['wide-left-ledge','lower-floor']},{type:'hide',ids:['room-floor']},
        {type:'spikeUp',ids:['wide-bottom-teeth']}]},
      {when:{time:7},actions:[{type:'resize',width:108,height:29,duration:0.5}]},
      {when:{time:9},actions:[{type:'resize',width:12,height:29,duration:0.3},
        {type:'show',ids:['room-floor']},{type:'hide',ids:['wide-left-ledge','lower-floor']},
        {type:'spikeDown',ids:['wide-bottom-teeth']}]},
      {when:{time:12},actions:[{type:'resize',width:1,height:29,duration:0.3},
        {type:'doorHide'}]},
      {when:{time:13},actions:[{type:'show',ids:['closing-wall']},
        {type:'show',ids:fourth.saws.filter(function(s){return s.round;}).map(function(s){return s.id;})},
        {type:'move',ids:fourth.saws.filter(function(s){return s.round;}).map(function(s){return s.id;}),axis:'y',to:288,speed:144,pingpong:true}]},
      {when:{time:18},actions:[{type:'hide',ids:['closing-wall'].concat(fourth.saws.filter(function(s){return s.round;}).map(function(s){return s.id;}))},
        {type:'show',ids:fourth.platforms.filter(function(p){return p.id.startsWith('tiny-stair-');}).map(function(p){return p.id;})},
        {type:'resize',width:1,height:3,duration:0.3},
        {type:'physics',runSpeed:36,airSpeed:36,maxFall:36,maxRise:36,gravity:1800},
        {type:'doorResize',width:8,height:8,x:730,y:280},{type:'doorShow'},{type:'doorUnlock'}]},
      {when:{time:19},actions:[{type:'show',ids:['bottom-blade-0']}]},
      {when:{time:21},actions:[{type:'show',ids:['bottom-blade-1','bottom-blade-2']}]},
      {when:{time:23},actions:[{type:'show',ids:['bottom-blade-3','bottom-blade-4']}]}
    ];
    function fine(x,y,condition){
      return Object.assign({brakeX:x,jetBrakeY:y,brakeTolerance:0.3,jetTolerance:0.2},
        condition||{untilStopX:x,stopTolerance:1.2});
    }
    fourth.route=[jet(296,259,{for:4.3}),jet(320,200,{for:4.8}),
      jet(328,259,{for:9.3}),fine(328,160,{for:3.6}),fine(784,160),
      fine(784,218,{for:1.9}),fine(716,218),fine(716,277,{for:1.9}),fine(732,277),
      fine(732,282,{for:3})];

    var fifth=base(5,'上升门阵、横飞袋形物和往返落脚门');
    fifth.spawn={x:814,y:60};fifth.door={x:30,y:395,w:36,h:36};
    fifth.physics.maxFall=27;
    fifth.platforms=[rect('left-wall',0,0,30,540),rect('right-wall',930,0,30,540),
      rect('upper-right-ledge',894,77,36,36),
      rect('door-column',30,431,36,109)];
    var contour=geometry.fallingDoor.contours;
    for(var i=0;i<15;i++)fifth.saws.push({id:'rising-door-'+i,x:372+i*36,y:557,r:20,
      bladeVertices:contour[0],bladeContours:contour,collisionScale:1,spinSpeed:0,
      motion:{axis:'y',from:557,to:-45,speed:124,auto:true,delay:1}});
    [0,1].forEach(function(i){
      fifth.saws.push({id:'loose-bag-'+i,x:i?49:828,y:i?322:121,r:20,alive:false,
        bladeVertices:contour[0],bladeContours:contour,collisionScale:1,
        initialSpin:i?-.4:Math.PI/2,spinSpeed:0.1,
        motion:{axis:'x',from:i?49:828,to:i?430:180,speed:i?120:220},
        bounce:{axis:'y',from:i?322:121,to:394,speed:i?24:110,auto:false}});
    });
    fifth.events=[
      {when:{time:4},actions:fifth.saws.slice(0,15).map(function(s,i){
        return {type:'move',ids:[s.id],axis:'x',to:82+i*36,speed:600,parallel:true};})},
      {when:{time:6},actions:fifth.saws.slice(0,15).map(function(s,i){
        return {type:'move',ids:[s.id],axis:'x',to:372+i*36,speed:600,parallel:true};})},
      {when:{time:5},actions:[{type:'show',ids:['loose-bag-0']},
        {type:'move',ids:['loose-bag-0'],to:180,speed:220},{type:'bounceStart',ids:['loose-bag-0']}]},
      {when:{time:6},actions:[{type:'show',ids:['loose-bag-1']},
        {type:'move',ids:['loose-bag-1'],to:430,speed:120},{type:'bounceStart',ids:['loose-bag-1']}]},
      {when:{time:10},actions:[{type:'doorMove',to:174,speed:360},
        {type:'move',ids:['door-column'],to:174,speed:360}]},
      {when:{time:11},actions:[{type:'doorMove',to:714,speed:1800},
        {type:'move',ids:['door-column'],to:714,speed:1800}]},
      {when:{time:12},actions:[{type:'doorMove',to:138,speed:1800},
        {type:'move',ids:['door-column'],to:138,speed:1800}]}
    ];
    fifth.route=[{brakeX:36,untilStopX:36},{holdX:36,for:5.5},
      {brakeX:142,untilStopX:142},{holdX:142,for:5}];
    var nativeFiles=[
      'poki-third-fifteenth-1-native-1795839729842.json',
      'poki-third-fifteenth-2-native-1795839741397.json',
      'poki-third-fifteenth-3-native-1795839753534.json',
      'poki-third-fifteenth-4-native-1795840044811.json',
      'poki-third-fifteenth-5-native-1795839806633.json'
    ];
    [first,second,third,fourth,fifth].forEach(function(l){
      l.reference.localSolutionVerified=true;
      l.reference.localNativeEvidence=nativeFiles[l.stage-1];
      l.reference.secondRoundEvidence='poki-third-fifteenth-second-round.json';
      var index=levels.findIndex(function(old){return old.id===l.id;});
      if(index<0)throw Error('Missing fifteenth room '+l.id);
      levels[index]=l;
    });
  };
});
