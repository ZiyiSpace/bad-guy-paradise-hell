/* Guide-derived geometry and slow falling. Original native equivalence pending. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./part-three-thirteenth-geometry.js'));
  else root.replacePartThreeThirteenth=factory(root.partThreeThirteenthGeometry);
})(globalThis,function(geometry){
  'use strict';
  function rect(id,x,y,w,h,extra){return Object.assign({id:id,x:x,y:y,w:w,h:h},extra||{});}
  function base(stage,name,fall){
    return {id:'3-13-'+stage,chapter:3,doorNo:13,stage:stage,name:name,
      inferred:true,theme:'poki-reference',retryOnInput:true,fullJump:true,
      ballisticJump:true,maxPhysicsStep:1/120,shapeAnimation:true,
      physics:{playerW:12,playerH:29,runSpeed:225,airSpeed:225,jumpSpeed:720,
        gravity:450,maxFall:fall,maxRise:900,acceleration:10800,friction:10800,airFriction:10800},
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#78657e',solid:'#571819'},
      referenceSpikeSteps:true,platforms:[],spikes:[],events:[],saws:[],
      routeTimeout:65,reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'visible-guide-registration',timing:'guide-measured',
        originalSolutionVerified:false,localSolutionVerified:false,exactFidelityVerified:false,
        pending:'Original input/trigger equivalence, precise jump acceleration and trap phases, physical phone.',
        evidence:'poki-live/third-thirteenth/player-track.json and stitched-geometry.json'
      }};
  }
  function walls(L,height){L.height=height;L.platforms.push(
    rect('left-wall',0,0,30,height),rect('right-wall',930,0,30,height));}
  function downScroll(L,max,focus){L.verticalScroll={focusY:focus||285,minOffset:-max,maxOffset:0,followRate:9};}
  function move(x){return{run:'right',untilX:x};}
  function back(x){return{run:'left',dir:'left',untilX:x};}
  function drop(x,to){return{brakeX:x,untilY:{to:to,falling:true,allowLanded:true}};}
  return function(levels){
    var first=base(1,'慢落漏斗、移缝刺廊与末段方台',81);
    first.physics.runSpeed=first.physics.airSpeed=450;
    walls(first,1404);downScroll(first,900);
    first.spawn={x:474,y:82};first.door={x:30,y:1206,w:36,h:36};
    first.platforms.push(rect('spawn',462,111,36,36));
    for(var i=0;i<6;i++){
      var w=66+i*36,y=111+i*36;
      first.platforms.push(rect('funnel-left-'+i,0,y,w,36),
        rect('funnel-right-'+i,960-w,y,w,36));
    }
    for(var j=0;j<3;j++){
      var width=210-j*36,fy=327+j*36;
      first.platforms.push(rect('exit-left-'+j,0,fy,width,36),
        rect('exit-right-'+j,960-width,fy,width,36));
    }
    first.platforms.push(rect('gap-left',0,429,426,36),
      rect('gap-right',534,429,426,36),
      rect('arch-top',138,576,684,36),rect('arch-left',138,612,36,108),
      rect('arch-right',786,612,36,504),
      rect('lower-top',30,819,648,36),rect('lower-arm',642,855,36,210),
      rect('jump-block',354,1152,36,36),rect('door-base',30,1242,36,36));
    first.spikes=[
      rect('gap-left-teeth',138,417,288,12,{dir:'up'}),
      rect('gap-right-teeth',534,417,288,12,{dir:'up'}),
      rect('arch-left-teeth',174,612,180,12,{dir:'down'}),
      rect('arch-right-teeth',498,612,180,12,{dir:'down'}),
      rect('arch-end-teeth',138,720,36,12,{dir:'down'})
    ];
    first.events=[
      {when:{x:620,y:240,yLt:400},actions:[
        {type:'platformResize',ids:['gap-left'],axis:'w',to:714,speed:720},
        {type:'move',ids:['gap-right','gap-right-teeth'],axis:'x',to:822,speed:720},
        {type:'platformResize',ids:['gap-right'],axis:'w',to:108,speed:720},
        {type:'platformResize',ids:['gap-left-teeth'],axis:'w',to:576,speed:720}]},
      {when:{groundId:'lower-top',x:630},actions:[
        {type:'platformResize',ids:['arch-top'],axis:'w',to:540,speed:720},
        {type:'hide',ids:['arch-right-teeth']}]}
    ];
    first.route=[move(668),drop(668,330),move(744),drop(744,470),back(36),drop(36,785),
      move(660),{holdX:660,untilEvent:1},move(732),drop(732,1020),
      back(366),{holdX:366,untilGroundId:'jump-block'},
      {holdX:366,jump:true,for:0.25},back(36),drop(36,1180)];

    var second=base(2,'慢落圆物阵与末端扩张',81);
    second.physics.runSpeed=second.physics.airSpeed=450;
    walls(second,1404);downScroll(second,864);
    second.spawn={x:474,y:82};second.door={x:894,y:1260,w:36,h:36};
    second.platforms.push(rect('spawn',462,111,36,36),rect('door-base',894,1296,36,36));
    for(var row=0;row<5;row++){
      for(var col=0;col<5;col++){
        var sx=(row%2?90:138)+col*192;
        if(sx>948)continue;
        second.saws.push({id:'row-'+row+'-'+col,x:sx,y:342+row*216,r:18,
          round:true,motion:{axis:'x',from:sx,to:sx-54,speed:18,pingpong:true,auto:true}});
      }
    }
    second.events=[{when:{y:1035},actions:[{type:'sawResize',
      ids:second.saws.map(function(s){return s.id;}),to:36,speed:90}]}];
    second.route=[move(594),drop(594,385),back(572),drop(572,620),
      move(594),drop(594,810),back(572),drop(572,1030),
      move(798),drop(798,1244),move(904)];

    var third=base(3,'超慢下落、左壁圆物梯与折返',27);
    walls(third,540);third.spawn={x:42,y:82};third.door={x:894,y:360,w:36,h:36};
    third.platforms.push(rect('spawn',30,111,36,36),
      rect('low-button',30,396,36,36,{alive:false}),rect('door-base',894,396,36,36));
    for(var n=0;n<5;n++)third.saws.push({id:'column-'+n,x:930,y:225+n*40,r:18,
      round:true,alive:false,motion:{axis:'x',from:930,to:84,speed:225,pingpong:true,endWait:0.7}});
    third.saws.push({id:'last-circle',x:552,y:378,r:18,round:true,alive:false});
    third.events=[
      {when:{time:7},actions:[{type:'show',ids:third.saws.slice(0,5).map(function(s){return s.id;})},
        {type:'move',ids:third.saws.slice(0,5).map(function(s){return s.id;}),axis:'x',to:84,speed:225,pingpong:true,endWait:0.7}]},
      {when:{y:338,xLt:66},actions:[{type:'show',ids:['low-button']}]},
      {when:{x:890,y:245},actions:[{type:'hide',ids:third.saws.slice(0,5).map(function(s){return s.id;})},
        {type:'show',ids:['last-circle']}]}
    ];
    third.route=[move(150),back(36),{holdX:36,untilGroundId:'low-button'},
      {holdX:36,jump:true,for:0.35},move(904),{holdX:904,untilGroundId:'door-base'}];

    var fourth=base(4,'快速下落的长阶梯刺道与门列',333);
    fourth.physics.runSpeed=fourth.physics.airSpeed=450;
    fourth.height=geometry.fourth.height;downScroll(fourth,3495,158);
    fourth.spawn={x:474,y:82};fourth.door={x:354,y:3852,w:36,h:36};
    // Raw visible body boundaries registered by unique corners and teeth.
    // Keep their measured vertical spacing instead of forcing every guide
    // step into a 36-pixel grid, which accumulates scrolling errors.
    var leftBounds=[[0,30],[215,66],[250,102],[285,138],[320,174],[356,210],[391,246],[427,282],[462,318],[497,354],[532,390],[567,426],[603,462],[638,498],[673,534],[709,570],[744,606],[781,570],[816,534],[851,498],[887,462],[922,426],[957,390],[992,354],[1028,318],[1063,282],[1098,246],[1133,210],[1169,174],[1204,138],[1239,102],[1275,66],[1310,30],[1556,66],[1590,102],[1626,138],[1661,174],[1697,210],[1732,246],[1767,282],[1803,318],[1838,354],[1873,390],[1909,426],[1944,462],[1979,498],[2015,534],[2050,570],[2085,606],[2120,642],[2155,678],[2404,642],[2440,606],[2475,570],[2510,534],[2546,498],[2581,462],[2616,426],[2651,390],[2686,354],[2721,318],[2757,282],[2792,246],[2827,210],[2861,246],[2897,282],[2932,318],[2967,354],[3002,390],[3038,426],[3073,462],[3108,498],[3145,462],[3180,426],[3215,390],[3251,354],[3286,318],[3321,282],[3356,246],[3392,210],[3426,246],[3461,282],[3496,318],[3532,354],[4035,354]];
    var rightBounds=[[0,930],[109,894],[145,858],[179,822],[215,786],[251,750],[285,714],[320,678],[356,642],[391,606],[428,642],[463,678],[498,714],[533,750],[569,786],[604,822],[640,858],[675,894],[850,858],[885,822],[921,786],[956,750],[991,714],[1026,678],[1062,642],[1097,606],[1132,570],[1167,534],[1203,498],[1238,462],[1273,426],[1309,390],[1344,354],[1379,318],[1415,282],[1451,318],[1486,354],[1521,390],[1557,426],[1592,462],[1627,498],[1663,534],[1698,570],[1733,606],[1768,642],[1804,678],[1839,714],[1874,750],[1910,786],[1945,822],[1981,858],[2016,894],[2051,930],[2262,786],[2298,930],[2403,894],[2438,858],[2473,822],[2509,786],[2544,750],[2579,714],[2614,678],[2649,642],[2685,606],[2720,570],[2755,534],[2791,498],[2826,462],[2862,498],[2898,534],[2933,570],[2969,606],[3004,642],[3039,678],[3075,714],[3109,750],[3143,714],[3179,678],[3214,642],[3249,606],[3285,570],[3320,534],[3355,498],[3390,462],[3427,498],[3463,534],[3498,570],[3533,606],[4035,606]];
    function measuredSide(bounds,left){
      for(var row=0;row<bounds.length-1;row++){
        var y=bounds[row][0],edge=bounds[row][1],h=bounds[row+1][0]-y;
        fourth.platforms.push(rect((left?'left':'right')+'-contour-'+row,
          left?0:edge,y,left?edge:960-edge,h));
        if(row>0){
          var previous=bounds[row-1][1],delta=left?edge-previous:previous-edge;
          // Every regular outward step has three visible teeth. The notch
          // is assembled separately because its ledges overlap in height.
          if(delta===36)fourth.spikes.push(rect((left?'left':'right')+'-contour-teeth-'+row,
            left?previous:edge,y-12,36,12,{dir:'up'}));
        }
      }
    }
    measuredSide(leftBounds,true);measuredSide(rightBounds,false);
    var notchWall=fourth.platforms.find(function(p){return p.x===786&&p.y===2262;});
    notchWall.x=894;notchWall.w=66;
    fourth.platforms.push(rect('spawn',462,111,36,36),
      rect('notch-top',678,2190,36,36),rect('notch-upper',678,2226,72,36),
      rect('notch-middle',678,2262,108,36),
      rect('notch-lower',678,2298,72,36),rect('notch-bottom',678,2334,36,35),
      rect('door-row-base',354,3888,252,36));
    fourth.spikes.push(rect('notch-top-teeth',678,2178,36,12,{dir:'up'}),
      rect('notch-upper-teeth',714,2214,36,12,{dir:'up'}),
      rect('notch-middle-teeth',750,2250,36,12,{dir:'up'}),
      rect('notch-wall-teeth',894,2250,36,12,{dir:'up'}));
    fourth.events=[{when:{y:1950},actions:[
      {type:'move',ids:['notch-top','notch-upper','notch-middle','notch-lower','notch-bottom','notch-top-teeth'],axis:'x',to:786,speed:450},
      {type:'move',ids:['notch-upper-teeth'],axis:'x',to:822,speed:450},
      {type:'move',ids:['notch-middle-teeth'],axis:'x',to:858,speed:450}
    ]}];
    fourth.reference.stairsEvidence='third-stairs-r20/independent-registration.json';
    fourth.reference.notchEvidence='third-notch-dense-r21/motion-observation.json';
    fourth.reference.pending+=' Full stair silhouettes and door row were corrected from adjacent guide pixels. The notch moves108px at450px/s; y1950 is a source-time-bound trigger candidate. Exact camera/input/trigger/collision equivalence remain unverified.';
    fourth.referenceDoorRow={x:354,y:3852,count:7,spacing:36};
    fourth.referenceDecoyDoors=[];
    for(var doorIndex=1;doorIndex<7;doorIndex++)fourth.referenceDecoyDoors.push(
      {x:354+doorIndex*36,y:3852,w:36,h:36});
    fourth.route=[{corridorFall:true,untilY:{to:3821}},back(366),drop(366,3836)];

    var fifth=base(5,'向上卷动的竖框、移缝与漏斗',450);
    fifth.physics.runSpeed=fifth.physics.airSpeed=450;
    fifth.gravity=-1;fifth.physics.maxRise=180;fifth.minY=geometry.fifth.minY;
    fifth.referenceInvertedDoors=true;
    fifth.height=540;fifth.verticalScroll={focusY:285,maxOffset:-fifth.minY,minOffset:0,followRate:9};
    fifth.spawn={x:474,y:396};
    fifth.platforms=geometry.fifth.bodies.map(function(a,i){
      return rect('frame-'+i,a[0],a[1],a[2],a[3]);
    }).filter(function(p){return p.y<150||p.x<31||p.x>929;});
    fifth.platforms.push(rect('spawn',462,432,36,36));
    fifth.door={x:462,y:geometry.fifth.minY+108,w:36,h:36};
    fifth.route=[move(912),{corridorRise:true,untilY:{to:fifth.door.y+60,compare:'lte',rising:true}},
      back(474),{holdX:474,untilY:{to:fifth.door.y,compare:'lte',rising:true}}];
    fifth.routePhaseTimeout=50;
    var nativeFiles=[
      'poki-third-thirteenth-1-native-1795836642622.json',
      'poki-third-thirteenth-2-native-1795836657358.json',
      'poki-third-thirteenth-3-native-1795836675407.json',
      'actor-native-1795907915431.json',
      'poki-third-thirteenth-5-native-1795836707008.json'
    ];
    fifth.reference.pending+=' The ascending input model remains inferred from guide pixels.';
    [first,second,third,fourth,fifth].forEach(function(l){
      l.reference.localSolutionVerified=true;
      l.reference.localNativeEvidence=nativeFiles[l.stage-1];
      l.reference.secondRoundEvidence=l===fourth?
        'third-stairs-heldout-r22/comparison.json':'poki-third-thirteenth-second-round.json';
      var i=levels.findIndex(function(old){return old.id===l.id;});
      if(i<0)throw Error('Missing room '+l.id);
      levels[i]=l;
    });
  };
});
