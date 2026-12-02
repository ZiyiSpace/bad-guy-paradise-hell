/* Visible guide reconstruction. Original native trigger equivalence is pending. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.replacePartThreeTwelfth = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var physics={playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:565,
    gravity:1800,maxFall:450,maxRise:620,acceleration:10800,friction:1080,airFriction:1080};
  function base(stage,name) {
    return {id:'3-12-'+stage,chapter:3,doorNo:12,stage:stage,name:name,
      inferred:true,theme:'poki-reference',retryOnInput:true,fullJump:true,
      maxPhysicsStep:1/120,
      shapeAnimation:true,ballisticJump:true,physics:Object.assign({},physics),
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#706f7a',solid:'#672222'},
      referenceSpikeSteps:true,platforms:[],spikes:[],events:[],reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:false,localSolutionVerified:false,exactFidelityVerified:false,
        pending:'Original native trigger checks, block contact and jump rules, exact motion phase, and physical phone.'
      }};
  }
  function rect(id,x,y,w,h,extra) {
    return Object.assign({id:id,x:x,y:y,w:w,h:h},extra||{});
  }
  function block(id,x,y,extra) {
    return rect(id,x,y,36,36,Object.assign({kind:'companion',pushable:true,
      carryX:false,pushFriction:1800},extra||{}));
  }
  function grow(id,width,height) {
    return [{type:'platformResize',ids:[id],axis:'w',to:width,speed:144,centered:true},
      {type:'platformResize',ids:[id],axis:'h',to:height,speed:144,endAnchored:true}];
  }
  function button(L,id,x,y,actions) {
    L.platforms.push(rect(id,x,y-6,18,6));
    L.events.push({when:{groundId:id},actions:
      [{type:'hide',ids:[id]}].concat(actions)});
  }
  return function (levels) {
    var first=base(1,'借移动方块爬上折返通道，再躲开满地尖刺');
    first.spawn={x:450,y:331};
    first.platforms=[
      rect('ceiling-left',0,0,462,108),rect('ceiling-right',498,0,462,108),
      rect('ceiling-hatch',462,0,36,108),
      rect('left-wall',0,108,30,432),rect('right-wall',930,108,30,432),
      rect('upper-right-mass',786,108,144,144),
      rect('upper-floor',138,216,792,36),rect('left-step',30,252,72,288),
      rect('middle-floor',102,288,756,36),rect('lower-left',102,324,108,216),
      rect('floor',210,360,720,180),
      block('lower-block',684,324,{companion:{active:true,drift:-144,bounds:[210,930]}}),
      block('upper-block',462,36,{solid:false,pushGravity:0,
        companion:{active:false,drift:-144,bounds:[138,786],ghostAbove:108}})
    ];
    first.door={id:'door',x:750,y:180,w:36,h:36};
    first.spikes=[
      {id:'middle-teeth',x:102,y:276,w:756,h:12,hidden:true},
      {id:'lower-teeth',x:246,y:348,w:684,h:12,hidden:true}
    ];
    button(first,'left-button',36,252,[
      {type:'hide',ids:['ceiling-hatch','lower-block']},
      {type:'spikeUp',ids:['middle-teeth','lower-teeth']},
      {type:'show',ids:['upper-block']},
      {type:'move',ids:['upper-block'],axis:'y',to:180,speed:360}
    ]);
    first.events.push({when:{entityAt:{id:'upper-block',axis:'y',to:180,compare:'gte'}},
      actions:[{type:'companionActivate',ids:['upper-block']}]});
    first.route=[
      {untilGround:true},{run:'right',untilX:870},
      {run:'right',jump:true,for:0.2},{followPlatform:'lower-block',untilGroundId:'lower-block'},
      {for:0.05},{run:'left',jump:true,for:0.08},
      {run:'left',untilGroundId:'middle-floor'},
      {run:'left',dir:'left',untilX:114},{run:'left',jump:true,for:0.06},
      {run:'left',untilSensor:'unused'}
    ];
    first.route.pop();
    first.route.push({holdX:42,untilEvent:0},{run:'right',jump:true,for:0.48},
      {run:'right',untilRelative:{id:'upper-block',to:-48,compare:'gte'}},
      {run:'right',jump:true,for:0.48},{run:'right',untilX:750});
    first.reference.evidence='Guide937..951: winding passages at floor360/288/252/216. Lower companion carries the entry climb; the left button exposes a ceiling shaft, drops the upper companion and raises teeth across both return passages. Door750/Y180. Block drift/contact rule remains provisional.';

    var second=base(2,'踩三层按钮，打开门前栅栏');
    second.spawn={x:624,y:367};
    second.platforms=[
      rect('left-wall',0,0,138,540),rect('right-wall',822,0,138,540),
      rect('floor',138,396,684,36),rect('under-floor-left',0,432,138,108),
      rect('upper-step',642,108,180,36),
      rect('middle-step',642,180,180,36),rect('lower-step',642,252,180,36),
      rect('lower-cap',642,288,72,36),
      rect('gate-one',669,324,18,72),rect('gate-two',696,324,18,72),
      rect('gate-three',696,288,18,36),
      block('companion',552,360,{companion:{active:true,drift:-54,bounds:[156,660]}})
    ];
    [354,324,288,252,216,180,144,108].forEach(function(y,i) {
      second.platforms.push(rect('rung-'+i,606,y,36,4,{kind:'ladder',oneWay:true}));
    });
    second.door={id:'door',x:750,y:360,w:36,h:36,locked:true};
    button(second,'lower-button',798,252,[{type:'hide',ids:['gate-one']}]);
    button(second,'middle-button',798,180,[{type:'hide',ids:['gate-two']}]);
    button(second,'upper-button',798,108,[{type:'hide',ids:['gate-three','lower-cap']},
      {type:'doorUnlock'}]);
    second.route=[{untilGround:true},
      {holdX:618,hop:true,untilY:{to:223,compare:'lte'}},
      {run:'right',hop:true,untilEvent:0},
      {run:'left',dir:'left',untilX:618},
      {holdX:618,hop:true,untilY:{to:151,compare:'lte'}},
      {run:'right',hop:true,untilEvent:1},
      {run:'left',dir:'left',untilX:618},
      {holdX:618,hop:true,untilY:{to:79,compare:'lte'}},
      {run:'right',hop:true,untilEvent:2}];
    second.route.push({run:'left',dir:'left',untilX:582},
      {holdX:582,untilY:{to:330,compare:'gte',falling:true}},
      {run:'right',untilX:762});
    second.reference.evidence='Guide954..981: floor396; three shelves at252/180/108, dotted rungs at606 and three buttons near798. Visible gate columns disappear in stages. Companion drifts left; observed rightward contact motion differs from free drift. Exact contact and rung reveal rules pending original native checks.';

    var third=base(3,'连续下落方块上方抢跑到门');
    // Resting face draw-only contour. Selected from33 native guide faces,
    // checked against264 SHA-disjoint historical samples. Runtime boxes,
    // falling rules, collapse triggers and routes retain their prior values.
    third.referenceCompanionPixels={default:[
      [2,5,32,11],[2,16,5,2],[11,16,7,2],[22,16,12,2],
      [2,18,32,14],[4,32,27,1],[5,33,26,1],[6,34,6,1],
      [22,34,7,2],[6,35,5,1]
    ]};
    third.spawn={x:138,y:115};
    third.platforms=[
      rect('left-wall',0,0,66,540),rect('right-wall',894,0,66,540),
      rect('left-shelf',66,144,108,36),rect('right-shelf',786,144,108,36)
    ];
    // Draw-only openings. Late guide frames expose the lower edge at252
    // after the support recedes; collision openings remain unverified.
    third.referencePlatformPixels={
      'left-wall':[[0,0,66,180],[0,252,66,288]],
      'right-wall':[[0,0,66,180],[0,252,66,288]]
    };
    third.reference.nativeR91Evidence={
      visibleWallOpening:[180,252],
      method:'Raw guide pixels, separate fixed-shelf registration, full Canvas and wall-layer comparison.',
      collisionOpeningVerified:false,movementClockVerified:false
    };
    for(var k=0;k<14;k++) {
      third.platforms.push(rect('floor-'+k,k*72,216,72,36));
      third.platforms.push(block('row-'+k,k*72,180,{pushable:false,carryX:false}));
      third.events.push({when:{x:k*72+220},actions:[
        {type:'hide',ids:['floor-'+k]},
        {type:'move',ids:['row-'+k],axis:'y',to:620,speed:180}
      ]});
    }
    third.door={id:'door',x:786,y:108,w:36,h:36};
    third.route=[{untilGround:true},{run:'right',untilX:156},
      {run:'right',jump:true,for:0.08},{run:'right',hop:true,untilX:744},
      {run:'right',jump:true,for:0.48},{run:'right',untilX:798}];
    third.reference.evidence='Guide985..990: start shelf144, row of36px square bodies spaced72 at180, horizontal support216. Support recedes behind the actor and bodies descend in succession. Door shelf786/Y144. Collapse distance and falling acceleration are provisional.';

    var fourth=base(4,'来回踩按钮，让伙伴长大后抵达高处');
    fourth.routeTimeout=40; // Retained native route: 30.267s.
    fourth.spawn={x:354,y:403};
    fourth.risingSolidSupport=true;
    fourth.platforms=[
      rect('left-wall',0,0,210,540),rect('right-wall',930,0,30,540),
      rect('ceiling',210,0,720,36),
      rect('right-mass',750,144,180,396),
      rect('floor',318,432,324,36),rect('lower-left',210,396,108,144),
      rect('lower-right',642,360,108,180),
      rect('left-low',210,288,108,36),rect('left-middle',210,216,108,36),
      rect('left-high',210,144,108,36),
      rect('right-low',642,288,108,36),rect('right-middle',642,216,108,36),
      rect('right-high',642,108,288,36),
      block('growing-companion',414,396,{companion:{active:true,drift:54,pingpong:true,
        bounds:[318,642]},carryX:false})
    ];
    fourth.door={id:'door',x:894,y:72,w:36,h:36,locked:true};
    fourth.spikes=[
      {id:'floor-teeth',x:318,y:420,w:324,h:12,hidden:true},
      {id:'ceiling-teeth',x:210,y:36,w:720,h:12,dir:'down',hidden:true}
    ];
    var sides=[['right-first',684,360,86,78],['left-first',252,288,116,108],
      ['right-second',684,288,149,137],['left-second',252,216,187,175],
      ['right-third',684,216,227,212],['left-third',252,144,266,249]];
    sides.forEach(function(s,n) {
      var actions=grow('growing-companion',s[3],s[4]);
      if(n===0)actions.push({type:'spikeUp',ids:['floor-teeth']});
      var side=s[0].startsWith('left')?'left':'right';
      var ledgeId='extension-'+n;
      fourth.platforms.push(rect(ledgeId,side==='left'?318:606,s[2],36,4,
        {kind:'ladder',oneWay:true,alive:false,solid:false}));
      actions.push({type:'show',ids:[ledgeId]});
      button(fourth,s[0],s[1],s[2],actions);
    });
    button(fourth,'final-button',684,108,[
      {type:'spikeUp',ids:['ceiling-teeth']},{type:'doorUnlock'},
      {type:'resize',width:24,height:48,duration:0.5}
    ]);
    fourth.route=[{untilGround:true},
      {followPlatform:'growing-companion',jump:true,untilGroundId:'growing-companion'},
      {followPlatform:'growing-companion',untilEntity:{id:'growing-companion',to:576,compare:'gte'}},
      {holdX:690,hop:true,noHopOnGround:'right-first',untilEvent:0}];
    var buttonFloors=['lower-right','left-low','right-low','left-middle','right-middle','left-high'];
    for(var n=1;n<7;n++) {
      fourth.route.push({holdX:n%2?690:258,untilGroundId:buttonFloors[n-1]},
        {run:n%2?'left':'right',untilX:n%2?630:318,dir:n%2?'left':'right'},
        {run:n%2?'left':'right',jump:true,for:0.06},
        {followPlatform:'growing-companion',untilGroundId:'growing-companion'},
        {followPlatform:'growing-companion',followPlatformEdge:n%2?'left':'right',
          untilPlatformEdge:{id:'growing-companion',edge:n%2?'left':'right',
            maxX:n%2?320:undefined,minX:n%2?undefined:642-sides[n-1][3]-2}});
      if(n%2||n===6)fourth.route.push(
        {holdX:n%2?330:618,jump:true,untilY:{to:(n===6?108:sides[n][2])-31,compare:'lte'}});
      fourth.route.push({holdX:n%2?258:690,hop:true,
        noHopOnGround:n<6?sides[n][0]:'final-button',untilEvent:n});
    }
    fourth.route.push({run:'right',untilX:900});
    fourth.reference.evidence='Guide993..1018: six alternating shelf buttons grow the square companion in steps; dotted shelf extensions appear, floor spikes rise, final upper button grows the actor and exposes ceiling teeth. Square sizes/centering/follow rules and exact button collision are provisional.';

    var fifth=base(5,'三层方块折返，跳上底层升起的横板');
    fifth.routeTimeout=50; // Retained native route: 36.042s.
    fifth.spawn={x:714,y:82};
    fifth.platforms=[
      rect('left-wall',0,0,30,540),rect('right-wall',930,0,30,540),
      rect('top-roof',570,39,360,36),rect('top-floor',102,111,828,36),
      rect('middle-floor',30,252,828,36),rect('floor',30,396,900,144),
      block('top-companion',210,75,{pushable:false,
        motion:{axis:'x',to:966,speed:108,auto:true}}),
      block('middle-companion',822,216,{companion:{active:false,drift:-108,
        jumpOnInput:true,bounds:[-72,858]}}),
      block('slow-companion',138,360,{companion:{active:false,drift:54,bounds:[30,930]}}),
      block('fast-companion',966,360,{alive:false,solid:false,
        companion:{active:false,drift:-108,bounds:[30,966]}}),
      rect('rising-bar',138,396,720,9,{alive:false,solid:false,oneWay:true,kind:'ladder'})
    ];
    fifth.door={id:'door',x:66,y:360,w:36,h:36};
    fifth.events=[
      {when:{y:216},actions:[{type:'companionActivate',ids:['middle-companion']}]},
      {when:{entityAt:{id:'middle-companion',to:30,compare:'lte'}},
        actions:[{type:'hide',ids:['middle-companion']}]},
      {when:{afterEvent:0,y:360},actions:[{type:'companionActivate',ids:['slow-companion']}]},
      {when:{afterEvent:2,xLt:360},actions:[
        {type:'show',ids:['fast-companion','rising-bar']},
        {type:'companionActivate',ids:['fast-companion']},
        {type:'move',ids:['rising-bar'],axis:'y',to:348,speed:54}]},
      {when:{afterEvent:3,x:900},actions:[{type:'hide',ids:['fast-companion']}]}
    ];
    fifth.route=[
      {untilGround:true},{run:'left',dir:'left',untilX:54},
      {holdX:54,untilGroundId:'middle-floor'},
      {holdX:54,hop:true,untilEvent:1},{run:'right',untilX:894},
      {holdX:894,untilGroundId:'floor'},
      {run:'left',dir:'left',untilX:378},{run:'left',jump:true,for:0.48},
      {run:'left',dir:'left',untilX:180},
      {run:'right',untilRelative:{id:'slow-companion',to:-36,compare:'gte'}},
      {run:'right',jump:true,for:0.48},{run:'right',untilX:900},
      {run:'left',jump:true,for:0.48},{run:'left',dir:'left',untilX:114},
      {run:'left',untilX:78,dir:'left'}
    ];
    fifth.reference.evidence='Guide1021..1047 and visible-block-positions.json: top body advances108px/s; middle retreats108px/s with hops; slow bottom body advances54px/s. A second bottom body enters from the right when actor returns toward the left; thin bar138..858 rises toward348. Original jump linkage and exact spawn trigger pending.';
    var nativeFiles=[
      'poki-third-twelfth-1-native-1795832594858.json',
      'poki-third-twelfth-2-native-1795832604701.json',
      'poki-third-twelfth-3-native-1795831978686.json',
      'poki-third-twelfth-4-native-1795832634977.json',
      'poki-third-twelfth-5-native-1795832041590.json'
    ];
    [first,second,third,fourth,fifth].forEach(function(level) {
      level.reference.localSolutionVerified=true;
      level.reference.localNativeEvidence=nativeFiles[level.stage-1];
      level.reference.secondRoundEvidence='poki-third-twelfth-second-round.json';
      var index=levels.findIndex(function(l){return l.id===level.id;});
      if(index<0)throw Error('Missing generated room '+level.id);
      levels[index]=level;
    });
  };
});
