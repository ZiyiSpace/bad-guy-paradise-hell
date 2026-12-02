/* Visible guide reconstruction. Controls and trap phases are inferred until native source verification. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./part-three-fourteenth-geometry.js'));
  else root.replacePartThreeFourteenth=factory(root.partThreeFourteenthGeometry);
})(globalThis,function(geometry){
  'use strict';
  function rect(id,x,y,w,h,extra){return Object.assign({id:id,x:x,y:y,w:w,h:h},extra||{});}
  function base(stage,name){
    return {id:'3-14-'+stage,chapter:3,doorNo:14,stage:stage,name:name,
      theme:'poki-reference',inferred:true,retryOnInput:true,jetpack:true,
      fullJump:true,shapeAnimation:true,maxPhysicsStep:1/120,
      physics:{playerW:12,playerH:29,runSpeed:153,airSpeed:153,jumpSpeed:196,
        gravity:9000,maxFall:196,maxRise:196,acceleration:10800,friction:10800,airFriction:10800},
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#745a65',solid:'#4e100c'},referenceSpikeSteps:true,
      platforms:[],spikes:[],saws:[],events:[],routeTimeout:65,routePhaseTimeout:35,
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'measured-visible-guide',timing:'guide-estimated',mechanicVerified:false,
        originalSolutionVerified:false,localSolutionVerified:false,exactFidelityVerified:false,
        evidence:'poki-live/third-fourteenth/player-track.json and measured-geometry.json',
        pending:'Original native input, exact trigger and motion phases, rotating actor control, collision contours and physical phone.'}};
  }
  function jet(x,y,condition){
    return Object.assign({brakeX:x,jetBrakeY:y},condition||{untilStopX:x});
  }
  function walls(L,x,y,w,h){
    L.platforms.push(rect('room-left',0,0,x,540),rect('room-right',x+w,0,960-x-w,540),
      rect('room-roof',x,0,w,y),rect('room-floor',x,y+h,w,540-y-h));
  }
  return function(levels){
    var first=base(1,'两侧刺墙、往返立台与迟现出口');
    walls(first,66,41,828,390);
    first.spawn={x:474,y:205};first.door={x:786,y:253,w:36,h:36,hidden:true};
    first.platforms.push(rect('left-pillar',102,130,36,144,{
      motion:{axis:'y',from:130,to:287,speed:72,pingpong:true,auto:true}}),
      rect('right-pillar',822,200,36,144,{
        motion:{axis:'y',from:200,to:41,speed:72,pingpong:true,auto:true}}));
    first.spikes.push(rect('left-teeth',66,41,12,390,{dir:'right'}),
      rect('right-teeth',882,41,12,390,{dir:'left'}),
      rect('pillar-teeth',138,253,12,36,{dir:'right',hidden:true}));
    first.events=[
      {when:{time:19},actions:[
        {type:'move',ids:['left-pillar','right-pillar'],axis:'y',to:253,speed:180},
        {type:'platformResize',ids:['left-pillar','right-pillar'],axis:'h',to:108,speed:360},
        {type:'spikeUp',ids:['pillar-teeth']},{type:'doorShow'}]}
    ];
    first.route=[jet(474,200,{for:19.5}),jet(792,248),
      {holdX:792,jetBrakeY:258,for:4}];

    var second=base(2,'八边形轨道、星形物变刃与斜向出口');
    second.jetpack=false;second.referenceOrbitRotation=true;second.referenceDoorRotation=-Math.PI/4;
    second.playerOrbit={x:480,y:270,radius:180,angle:Math.PI,angularSpeed:-1.54,
      moveSpeed:0,freezeOnJump:true,hideMarker:true,active:true};
    second.spawn={x:294,y:258};second.door={x:615,y:161,w:36,h:36,hidden:true};
    walls(second,246,41,468,461);
    // Staircase bands preserve the source octagon's diagonal boundaries.
    for(var row=0;row<48;row++){
      var width=144-row*3,y=41+row*3;
      second.platforms.push(rect('corner-tl-'+row,246,y,width,3),
        rect('corner-tr-'+row,714-width,y,width,3),
        rect('corner-bl-'+row,246,502-(row+1)*3,width,3),
        rect('corner-br-'+row,714-width,502-(row+1)*3,width,3));
    }
    [0,1].forEach(function(i){
      second.saws.push({id:'inner-star-'+i,x:480+(i?1:-1)*60,y:270,r:i?12:18,star:true,
        collisionScale:0.82,orbit:{x:480,y:270,radius:i?72:108,phase:i?0:Math.PI,speed:-1.54}});
    });
    var blades=geometry.curvedBlade.contours;
    for(var b=0;b<4;b++)second.saws.push({id:'curved-blade-'+b,x:480,y:270,r:43,
      alive:false,bladeVertices:blades[0],bladeContours:blades,collisionScale:1,
      spinSpeed:1.7,orbit:{x:480,y:270,radius:0,phase:b*Math.PI/2,speed:0}});
    second.events=[
      {when:{time:4},actions:[{type:'sawResize',ids:['inner-star-0'],to:24,speed:24}]},
      {when:{time:8},actions:[{type:'hide',ids:['inner-star-0','inner-star-1']},
        {type:'show',ids:['curved-blade-0','curved-blade-1']},
        {type:'orbitRadius',ids:['curved-blade-0','curved-blade-1'],to:108,speed:90}]},
      {when:{time:10.5},actions:[{type:'show',ids:['curved-blade-2','curved-blade-3']},
        {type:'orbitRadius',ids:['curved-blade-0'],to:198,speed:216},
        {type:'orbitRadius',ids:['curved-blade-1'],to:196,speed:216},
        {type:'orbitRadius',ids:['curved-blade-2'],to:162,speed:216},
        {type:'orbitRadius',ids:['curved-blade-3'],to:193,speed:216}]},
      {when:{time:13.5},actions:[{type:'doorShow'}]}
    ];
    second.route=[{for:8.5},{untilPlayerOrbit:{angle:-0.57,tolerance:0.045}},
      {jump:true,for:12}];

    var third=base(3,'空房中的移动星阵、扩张与迟现门');
    walls(third,174,77,612,390);
    third.physics.runSpeed=third.physics.airSpeed=90;third.physics.gravity=100;
    third.physics.maxFall=third.physics.maxRise=90;third.referenceVelocityRotation=true;
    third.spawn={x:538,y:348};third.door={x:714,y:101,w:36,h:36,hidden:true};
    [[534,241,-1,-1],[675,389,-1,1],[681,129,1,1],[750,113,-1,1],[210,389,1,-1]]
      .forEach(function(a,i){
        third.saws.push({id:'star-'+i,x:a[0],y:a[1],r:18,star:true,spinSpeed:0.8,
          motion:{axis:'x',from:192,to:768,speed:45+i*6,pingpong:true,auto:true,
            direction:a[2]},
          bounce:{axis:'y',from:95,to:449,speed:48+i*3,pingpong:true,auto:true,direction:a[3]}});
      });
    third.events=[
      {when:{time:3},actions:[{type:'sawResize',ids:['star-0'],to:42,speed:18}]},
      {when:{time:6},actions:[{type:'sawResize',ids:['star-1'],to:36,speed:12}]},
      {when:{time:8},actions:[{type:'sawResize',ids:['star-0'],to:54,speed:12}]},
      {when:{time:10.5},actions:[{type:'doorShow'}]}
    ];
    third.route=[jet(640,390,{for:10.5}),jet(714,101),{holdX:724,jump:true,for:10}];

    var fourth=base(4,'倾斜角色、折叠迷宫与末端刺道');
    fourth.physics.runSpeed=fourth.physics.airSpeed=90;
    fourth.physics.gravity=1800;fourth.physics.maxFall=fourth.physics.maxRise=120;
    fourth.referenceVelocityRotation=true;fourth.spawn={x:48,y:350};
    fourth.referenceSolidPixelGrid=true;
    fourth.door={x:858,y:359.5,w:36,h:36};
    fourth.platforms=geometry['1240'].bodies.map(function(a,i){
      return rect('maze-'+i,a[0],a[1],a[2],a[3]);
    });
    var cap=fourth.platforms.find(function(p){return p.x===642&&p.w===318;});
    cap.w=144;
    fourth.platforms.push(rect('roof-fold',786,cap.y,72,cap.h),
      rect('right-cap',858,cap.y,102,cap.h));
    fourth.spikes=geometry['1240'].teeth.map(function(t,i){
      return rect('maze-teeth-'+i,t.x,t.y,t.w,t.h,{collisionPixels:t.pixels});
    });
    fourth.referenceSpikePixels={};
    geometry['1240'].teeth.forEach(function(t,i){fourth.referenceSpikePixels['maze-teeth-'+i]=t.pixels;});
    fourth.spikes.push(rect('pocket-left-teeth',750,149,12,178,{dir:'right',hidden:true}),
      rect('pocket-right-teeth',882,149,12,178,{dir:'left',hidden:true}));
    var lower=fourth.platforms.find(function(p){return p.x===282&&p.w===144;});
    var middle=fourth.platforms.find(function(p){return p.x===282&&p.w===72;});
    var foot=fourth.platforms.find(function(p){return p.x===210&&p.w===144;});
    fourth.events=[
      {when:{x:450,yLt:260},actions:[
        {type:'hide',ids:['roof-fold']},
        {type:'platformResize',ids:[lower.id],axis:'w',to:180,speed:72},
        {type:'platformResize',ids:[middle.id],axis:'w',to:36,speed:72},
        {type:'platformResize',ids:[foot.id],axis:'w',to:108,speed:72}]},
      {when:{x:825,y:149},actions:[
        {type:'spikeUp',ids:['pocket-left-teeth','pocket-right-teeth']}]}
    ];
    fourth.route=[jet(180,190),jet(335,190),jet(490,190),jet(490,65,{for:1.5}),
      jet(820,65),jet(820,180,{for:1.1}),jet(870,200),
      jet(870,365,{for:2}),{holdX:870,jetBrakeY:365,for:3}];

    var fifth=base(5,'移动底台、三排消失砖与上方倒门');
    walls(fifth,210,41,540,390);
    fifth.spawn={x:474,y:331};fifth.door={x:462,y:41,w:36,h:36};
    fifth.referenceInvertedDoors=true;
    fifth.platforms.push(rect('moving-pad',497,360,108,36,
      {motion:{axis:'x',from:497,to:234,speed:90,pingpong:true,auto:true}}));
    fifth.spikes=[rect('bottom-teeth',210,419,540,12,{dir:'up'})];
    [7,5,3].forEach(function(count,row){
      var width=540/count;
      for(var col=0;col<count;col++){
        var id='brick-'+row+'-'+col;
        fifth.platforms.push(rect(id,210+col*width+1.5,77+row*36+1.5,width-3,33));
        fifth.events.push({when:{time:[8,3.5,0.5][row]+(count-1-col)*0.65},
          actions:[{type:'hide',ids:[id]}]});
      }
    });
    fifth.events.push({when:{time:4},actions:[
      {type:'platformResize',ids:['moving-pad'],axis:'w',to:72,speed:72}]});
    fifth.route=[jet(474,260,{for:12.5}),{holdX:474,jump:true,for:5}];
    var nativeFiles=[
      'poki-third-fourteenth-1-native-1795837817502.json',
      'poki-third-fourteenth-2-native-1795838093918.json',
      'poki-third-fourteenth-3-native-1795837844739.json',
      'poki-third-fourteenth-4-native-1795838267197.json',
      'poki-third-fourteenth-5-native-1795837871324.json'
    ];
    [first,second,third,fourth,fifth].forEach(function(l){
      l.reference.localSolutionVerified=true;
      l.reference.localNativeEvidence=nativeFiles[l.stage-1];
      l.reference.secondRoundEvidence='poki-third-fourteenth-second-round.json';
      var index=levels.findIndex(function(old){return old.id===l.id;});
      if(index<0)throw Error('Missing fourteenth room '+l.id);
      levels[index]=l;
    });
  };
});
