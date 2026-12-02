/* Continuous guide observations; native source verification remains pending. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.replacePartThreeEleventh = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function travel(x, speed, delay) {
    return {axis:'x',to:-144,speed:speed,auto:true,delay:delay||0};
  }
  function blade(radius) {
    // One swept blade traced from guide921.2; its eightfold symmetry was
    // compared with six and ten blades using only visible, unoccluded pixels.
    var sector=[[-0.15,-0.83333],[-0.16667,-0.76667],[-0.2,-0.73333],
      [-0.21667,-0.63333],[-0.25,-0.58333],[-0.23333,-0.56667],
      [-0.26667,-0.51667],[-0.25,-0.46667],[-0.28333,-0.38333],
      [-0.21667,-0.28333],[-0.25,-0.18333],[-0.3,-0.21667],
      [-0.33333,-0.21667],[-0.38333,-0.26667],[-0.43333,-0.28333],
      [-0.45,-0.26667],[-0.56667,-0.4],[-0.56667,-0.43333],
      [-0.65,-0.53333],[-0.63333,-0.55],[-0.66667,-0.56667]];
    var vertices=[];
    for(var i=0;i<8;i++) {
      var angle=-i*Math.PI/4,c=Math.cos(angle),s=Math.sin(angle);
      sector.forEach(function(v){vertices.push([(v[0]*c-v[1]*s)*radius,
        (v[0]*s+v[1]*c)*radius]);});
    }
    return vertices;
  }
  var physics={playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:420,
    gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:1080,airFriction:1080};
  var colors={background:'#6e817f',solid:'#722931'};
  function common(stage, name) {
    return {id:'3-11-'+stage,chapter:3,doorNo:11,stage:stage,name:name,
      inferred:true,theme:'poki-reference',retryOnInput:true,fullJump:true,shapeAnimation:true,
      motionBody:{w:20,h:24,y:-2,retainInAir:true},physics:physics,
      referenceColors:colors,referenceSpikeSteps:true,referenceGravitySprite:true,
      reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:false,localSolutionVerified:false,exactFidelityVerified:false,
        pending:'Native source input and trigger rules, exact motion timing, blade outline, colors and physical phone.'
      }};
  }
  return function (levels) {
    var first=common(1,'原地连续避让，抬高方块下穿后跳进移动门');
    first.spawn={x:189,y:223};
    first.platforms=[
      {id:'floor',x:0,y:252,w:960,h:36},
      {id:'door-base',x:1062,y:252,w:36,h:36,carryX:false,alive:false,solid:false}
    ];
    first.door={id:'door',x:1062,y:216,w:36,h:36,
      motion:travel(1062,360,15.015)};
    first.crushers=[0,1,2].map(function(i) {
      return {id:'block-'+i,x:1062+i*720,y:216,w:36,h:36,
        motion:travel(1062+i*720,360)};
    });
    first.spikes=[
      {id:'three-teeth',x:1062,y:240,w:36,h:12,motion:travel(1062,480,6.215)},
      {id:'single-0',x:1062,y:240,w:12,h:12,motion:travel(1062,540,10.65)},
      {id:'single-1',x:1062,y:240,w:12,h:12,motion:travel(1062,540,12.48)}
    ];
    first.saws=[
      {id:'left-rotor',x:0,y:252,r:96,collisionScale:1,spinSpeed:2,
        bladeVertices:blade(96)},
      {id:'small-wheel',x:1062,y:252,r:18,round:true,
        motion:travel(1062,270,7.36)}
    ];
    first.events=[
      {when:{entityAt:{id:'block-2',compare:'lte',to:450}},actions:[
        {type:'move',ids:['block-2'],axis:'y',to:180,speed:360,parallel:true}]},
      {when:{entityAt:{id:'door',compare:'lte',to:450}},actions:[
        {type:'show',ids:['door-base']},
        {type:'position',ids:['door-base'],x:450,y:216},
        {type:'move',ids:['door-base'],axis:'x',to:-144,speed:360},
        {type:'position',ids:['door'],y:180}]}
    ];
    first.reference.evidence='Guide814..832: actor stays at189/Y223; beam252..288; floor blocks700 at815/817,365 at816,349 at818; third block349/Y180 at820.821..822 three floor teeth686 then206;823..825 small wheel620,372,82.826/828 single teeth334/244.830 door707/Y216;831 door367/Y180 with36px pedestal. No input overlay is available; timing and collision are candidates until original native play.';
    first.reference.localSolutionVerified=true;
    first.reference.localNativeEvidence='poki-third-eleventh-first-native-1795830612358.json:17.425s,13 trusted key events,current curved blade,final jump and both trap changes observed.';
    first.route=[
      {untilGround:true},
      {untilEntity:{id:'block-0',to:258,compare:'lte'}},{jump:true,for:0.54},
      {untilEntity:{id:'block-1',to:258,compare:'lte'}},{jump:true,for:0.54},
      {untilEntity:{id:'three-teeth',to:315,compare:'lte'}},{jump:true,for:0.54},
      {untilEntity:{id:'small-wheel',to:276,compare:'lte'}},{jump:true,for:0.6},
      {untilEntity:{id:'single-0',to:315,compare:'lte'}},{jump:true,for:0.54},
      {untilEntity:{id:'single-1',to:315,compare:'lte'}},{jump:true,for:0.54},
      {untilEntity:{id:'door',to:294,compare:'lte'}},{jump:true,for:1}
    ];
    var index=levels.findIndex(function(l){return l.id===first.id;});
    if(index<0)throw Error('Missing generated eleventh first room');
    levels[index]=first;

    var second=common(2,'交替翻转重力，穿过最后双夹块再进顶门');
    second.spawn={x:180,y:295};
    second.gravityFlip={};
    second.doorRequiresGround=true;
    second.platforms=[
      {id:'ceiling',x:0,y:0,w:960,h:180},
      {id:'floor',x:0,y:324,w:960,h:216}
    ];
    second.crushers=[];
    for(var i=0;i<12;i++) {
      var height=i>=6?72:36;
      var top=i%2===0?324-height:180;
      if(i===11)top=252;
      second.crushers.push({id:'alternating-'+i,x:1062+i*568,y:top,w:36,h:height,
        motion:travel(1062+i*568,568)});
    }
    second.crushers.push(
      {id:'final-pair-bottom',x:1062,y:288,w:36,h:36,motion:travel(1062,568,14)},
      {id:'final-pair-top',x:1062,y:180,w:36,h:36,motion:travel(1062,568,14)}
    );
    second.door={id:'door',x:1062,y:288,w:36,h:36,motion:travel(1062,568,16.2)};
    second.saws=[
      {id:'left-rotor',x:-288,y:252,r:360,collisionScale:1,spinSpeed:2,
        bladeVertices:blade(360)},
      {id:'door-wheel',x:450,y:324,r:48,collisionScale:1,spinSpeed:2,
        bladeVertices:blade(48),alive:false}
    ];
    second.events=[
      {when:{entityAt:{id:'alternating-11',to:450,compare:'lte'}},actions:[
        {type:'move',ids:['alternating-11'],axis:'y',to:180,speed:720,parallel:true}]},
      {when:{entityAt:{id:'door',to:450,compare:'lte'}},actions:[
        {type:'position',ids:['door'],y:180},
        {type:'show',ids:['door-wheel']},
        {type:'move',ids:['door-wheel'],axis:'x',to:-144,speed:568}]}
    ];
    second.reference.evidence='Guide835..853: floor324, ceiling180; actor295 on floor,183 upside down on ceiling.836 floor block687,837119 and ceiling678; alternation every second at about568px/s.842/843 blocks increase to72px.847 two lower blocks,848 nearer block rises.851 aligned floor/ceiling36px pair128 and actor near84/Y251.852 door724/Y288;853 door220/Y180 and48px wheel at floor324. Input boundaries and last pair timing remain guide candidates.';
    second.reference.localSolutionVerified=true;
    second.reference.localNativeEvidence='poki-third-eleventh-second-native-1795830630547.json:17.917s,28 trusted key events,current curved blade and inverted sprite,13 gravity flips and ceiling door contact.';
    second.route=[{untilGround:true}];
    for(var j=0;j<12;j++) {
      second.route.push(
        {untilEntity:{id:'alternating-'+j,to:405,compare:'lte'}},
        {jump:true,for:0.05},
        {untilGroundId:j%2===0?'ceiling':'floor'}
      );
    }
    second.route.push(
      {run:'left',dir:'left',untilX:100},
      {for:0.25},
      {holdX:84,untilEntity:{id:'final-pair-bottom',to:216,compare:'lte'}},
      {jump:true,for:0.05},
      {untilGroundId:'ceiling'},
      {for:6}
    );
    var secondIndex=levels.findIndex(function(l){return l.id===second.id;});
    if(secondIndex<0)throw Error('Missing generated eleventh second room');
    levels[secondIndex]=second;

    var third=common(3,'窄廊中央避让增长尖刺，换门后按下右端按钮');
    third.spawn={x:294,y:187};
    third.platforms=[
      {id:'left-wall',x:0,y:0,w:246,h:540},
      {id:'right-wall',x:714,y:0,w:246,h:540},
      {id:'ceiling',x:246,y:0,w:468,h:180},
      {id:'floor',x:246,y:216,w:468,h:324}
    ];
    third.door={id:'door',x:678,y:180,w:36,h:36};
    third.spikes=[
      {id:'first-right-teeth',x:570,y:204,w:108,h:12,hidden:true},
      {id:'wave-left',x:246,y:204,w:36,h:12,hidden:true},
      {id:'wave-right',x:642,y:204,w:36,h:12,hidden:true},
      {id:'return-left',x:282,y:204,w:144,h:12,hidden:true}
    ];
    third.saws=[{id:'return-wheel',x:750,y:216,r:30,round:true,alive:false}];
    third.sensors=[{id:'right-button',x:686,y:204,w:24,h:12,kind:'button',
      face:'up',once:true,hideOnUse:true,actions:[
        {type:'spikeDown',ids:['return-left']},
        {type:'show',ids:['return-wheel']},
        {type:'move',ids:['return-wheel'],axis:'x',to:246,speed:180}
      ]}];
    third.events=[
      {when:{x:522},actions:[{type:'spikeUp',ids:['first-right-teeth']}]},
      {when:{afterEvent:0,elapsed:1.5},actions:[
        {type:'spikeDown',ids:['first-right-teeth']},
        {type:'spikeUp',ids:['wave-left','wave-right']}]}
    ];
    for(var wave=2;wave<=5;wave++)third.events.push({
      when:{afterEvent:1,elapsed:wave-1},actions:[
        {type:'position',ids:['wave-right'],x:678-36*wave},
        {type:'platformResize',ids:['wave-left','wave-right'],axis:'w',to:36*wave,speed:360}
      ]});
    third.events.push(
      {when:{afterEvent:1,elapsed:5},actions:[
        {type:'spikeDown',ids:['wave-left','wave-right']}]},
      {when:{afterEvent:6,x:636},actions:[
        {type:'position',ids:['door'],x:246}
      ]},
      {when:{afterEvent:7,elapsed:0.5,beforeSensor:'right-button'},actions:[
        {type:'spikeUp',ids:['return-left']}]}
    );
    third.reference.evidence='Guide858..876: slit246..714, ceiling180 and floor216.860 right teeth570..678.862 left36/right36;864 left108/right108;866 left180/right180 leaves426..498 safe.868 teeth retract and actor610;870 door moves from678 to246.872 left teeth282..426 and right button686..710.874 button cleared and saw behind actor598;875..876 saw moves left while actor reaches left door. Trigger positions and elapsed times are candidates, not original native proof.';
    third.reference.localSolutionVerified=true;
    third.reference.localNativeEvidence='poki-third-eleventh-third-native-1795829948643.json:11.783s,139 trusted key events,corrected180px growing waves,door change,button and return chase included.';
    third.route=[
      {untilGround:true},{run:'right',untilX:516},
      {run:'left',dir:'left',untilX:465},
      {holdX:450,untilEvent:6},
      {run:'right',untilX:642},
      {holdX:642,untilEvent:8},
      {run:'right',untilSensor:'right-button'},
      {run:'left',dir:'left',untilX:246}
    ];
    var thirdIndex=levels.findIndex(function(l){return l.id===third.id;});
    if(thirdIndex<0)throw Error('Missing generated eleventh third room');
    levels[thirdIndex]=third;

    var fourth=common(4,'穿梁翻面避让换位尖刺，避开双轮后追左移门');
    fourth.spawn={x:774,y:187};
    fourth.gravityFlip={crossSurface:'beam',crossDuration:0.16};
    fourth.referencePlayerOccluders=['beam'];
    fourth.doorRequiresGround=true;
    fourth.platforms=[
      {id:'left-wall',x:0,y:0,w:138,h:540},
      {id:'right-wall',x:822,y:0,w:138,h:540},
      {id:'beam',x:138,y:216,w:684,h:36}
    ];
    fourth.door={id:'door',x:642,y:180,w:36,h:36,hidden:true};
    fourth.spikes=[
      {id:'initial-top',x:474,y:204,w:12,h:12},
      {id:'left-top',x:294,y:204,w:12,h:12,hidden:true},
      {id:'right-top',x:654,y:204,w:12,h:12,hidden:true},
      {id:'middle-bottom',x:474,y:252,w:12,h:12,dir:'down',hidden:true},
      {id:'left-bottom',x:282,y:252,w:36,h:12,dir:'down',hidden:true}
    ];
    fourth.saws=[
      {id:'upper-wheel',x:840,y:216,r:18,round:true,alive:false,collisionScale:1},
      {id:'lower-wheel',x:840,y:252,r:18,round:true,alive:false,collisionScale:1}
    ];
    fourth.events=[
      {when:{xLt:186},actions:[
        {type:'spikeDown',ids:['initial-top']},
        {type:'spikeUp',ids:['left-top','right-top','middle-bottom']}]},
      {when:{afterEvent:0,x:786},actions:[
        {type:'position',ids:['left-top'],x:282},
        {type:'position',ids:['right-top'],x:642},
        {type:'position',ids:['middle-bottom'],x:462},
        {type:'platformResize',ids:['left-top','right-top','middle-bottom'],axis:'w',to:36,speed:360}]},
      {when:{afterEvent:1,xLt:426},actions:[
        {type:'spikeDown',ids:['left-top']},
        {type:'spikeUp',ids:['left-bottom']}]},
      {when:{afterEvent:2,xLt:186},actions:[
        {type:'spikeDown',ids:['left-bottom','middle-bottom','right-top']},
        {type:'show',ids:['upper-wheel']},
        {type:'move',ids:['upper-wheel'],axis:'x',to:100,speed:135}]},
      {when:{afterEvent:3,entityAt:{id:'upper-wheel',to:660,compare:'lte'}},actions:[
        {type:'move',ids:['upper-wheel'],axis:'x',to:100,speed:360},
        {type:'show',ids:['lower-wheel']},
        {type:'move',ids:['lower-wheel'],axis:'x',to:100,speed:360}]},
      {when:{afterEvent:4,x:786},actions:[
        {type:'show',ids:['door']},
        {type:'move',ids:['door'],axis:'x',to:138,speed:135}]}
    ];
    fourth.reference.evidence='Visible guide880..897: walls138/822;36px beam216..252; initial tooth474. Left turn changes to top294/654 and bottom474; right turn grows groups282..318/642..678/462..498. On return left top moves below. Next left turn retracts teeth and starts upper wheel at135px/s; near660 it accelerates to360px/s, lower wheel follows from right. Door appears after right turn and translates left135px/s. Crossings include a rendered occlusion interval and horizontal movement; duration and trigger rules remain candidates.';
    fourth.reference.localSolutionVerified=true;
    fourth.reference.localNativeEvidence='poki-third-eleventh-fourth-native-1795830547059.json:16.583s,29 trusted key events,10 continuous crossings,current downward stepped teeth and two-wheel chase.';
    fourth.route=[
      {untilGround:true},{run:'left',dir:'left',untilX:552},
      {run:'left',jump:true,for:0.05},{run:'left',dir:'left',untilX:174},
      {run:'right',untilX:438},{run:'right',jump:true,for:0.05},
      {run:'right',untilX:528},{run:'right',jump:true,for:0.05},
      {run:'right',untilX:786},
      {run:'left',dir:'left',untilX:600},{run:'left',jump:true,for:0.05},
      {run:'left',dir:'left',untilX:408},{run:'left',jump:true,for:0.05},
      {run:'left',dir:'left',untilX:348},{run:'left',jump:true,for:0.05},
      {run:'left',dir:'left',untilX:174},
      {run:'right',untilX:450},{run:'right',jump:true,for:0.05},
      {run:'right',untilX:516},{run:'right',jump:true,for:0.05},
      {run:'right',untilX:606},{run:'right',jump:true,for:0.05},
      {run:'right',untilX:786},
      {run:'left',dir:'left',untilX:590},{run:'left',jump:true,for:0.05},
      {run:'left',dir:'left',untilX:138}
    ];
    var fourthIndex=levels.findIndex(function(l){return l.id===fourth.id;});
    if(fourthIndex<0)throw Error('Missing generated eleventh fourth room');
    levels[fourthIndex]=fourth;

    var fifth=common(5,'折返切换整组机关，借弹簧越旋刃后跳进门');
    fifth.spawn={x:180,y:223};
    fifth.motionBody={w:20,h:24,y:0,retainInAir:true};
    fifth.referenceGroundMotionOffsetY=-2;
    fifth.physics=Object.assign({},physics,{jumpSpeed:390,maxRise:900});
    fifth.ballisticJump=true;
    fifth.referenceSpringTopOffset=-5;
    // Verifier observation limit; retained native route takes 25.608s.
    fifth.routeTimeout=35;
    fifth.doorRequiresGround=true;
    fifth.platforms=[
      {id:'left-wall',x:0,y:0,w:138,h:540},
      {id:'right-wall',x:822,y:0,w:138,h:540},
      {id:'floor',x:138,y:252,w:684,h:288},
      {id:'left-block',x:390,y:216,w:36,h:36,alive:false,solid:false},
      {id:'middle-block',x:462,y:216,w:36,h:36,alive:false,solid:false},
      {id:'right-block',x:534,y:216,w:36,h:36,alive:false,solid:false}
    ];
    fifth.door={id:'door',x:714,y:216,w:36,h:36,hidden:true};
    fifth.spikes=[
      {id:'initial-centre',x:474,y:240,w:12,h:12},
      {id:'first-left',x:366,y:240,w:12,h:12,hidden:true},
      {id:'first-right',x:582,y:240,w:12,h:12,hidden:true},
      {id:'second-left',x:294,y:240,w:12,h:12,hidden:true},
      {id:'second-right',x:654,y:240,w:12,h:12,hidden:true},
      {id:'block-gap-left',x:426,y:240,w:36,h:12,hidden:true},
      {id:'block-gap-right',x:498,y:240,w:36,h:12,hidden:true},
      {id:'door-teeth',x:750,y:240,w:72,h:12,hidden:true}
    ];
    fifth.saws=[
      {id:'left-wheel',x:336,y:252,r:18,round:true,collisionScale:1,alive:false},
      {id:'middle-wheel',x:480,y:252,r:18,round:true,collisionScale:1,alive:false},
      {id:'right-wheel',x:624,y:252,r:18,round:true,collisionScale:1,alive:false},
      {id:'spring-rotor',x:372,y:252,r:60,bladeVertices:blade(60),
        collisionScale:1,spinSpeed:2,alive:false}
    ];
    fifth.pads=[
      {id:'blade-spring',x:426,y:252,w:36,h:6,barW:36,spring:true,
        compressionTime:0.04,power:680,alive:false,solid:false},
      {id:'door-spring',x:642,y:252,w:36,h:6,barW:36,spring:true,
        compressionTime:0.04,power:680,alive:false,solid:false}
    ];
    fifth.events=[
      {when:{x:810},actions:[
        {type:'spikeDown',ids:['initial-centre']},
        {type:'spikeUp',ids:['first-left','first-right']}]},
      {when:{afterEvent:0,xLt:600},actions:[
        {type:'move',ids:['first-left'],axis:'x',to:330,speed:18}]},
      {when:{afterEvent:1,xLt:156},actions:[
        {type:'spikeDown',ids:['first-left','first-right']},
        {type:'spikeUp',ids:['second-left','second-right']}]},
      {when:{afterEvent:2,x:408},actions:[
        {type:'move',ids:['second-right'],axis:'x',to:330,speed:288}]},
      {when:{afterEvent:3,x:810},actions:[
        {type:'spikeDown',ids:['second-left','second-right']},
        {type:'show',ids:['left-wheel','middle-wheel','right-wheel']}]},
      {when:{afterEvent:4,xLt:606},actions:[
        {type:'move',ids:['middle-wheel'],axis:'y',to:198,speed:270}]},
      {when:{afterEvent:5,xLt:156},actions:[
        {type:'hide',ids:['left-wheel','middle-wheel','right-wheel']},
        {type:'show',ids:['left-block','middle-block','right-block']},
        {type:'spikeUp',ids:['block-gap-left','block-gap-right']}]},
      {when:{afterEvent:6,x:810},actions:[
        {type:'hide',ids:['left-block','middle-block','right-block']},
        {type:'spikeDown',ids:['block-gap-left','block-gap-right']},
        {type:'show',ids:['spring-rotor','blade-spring']}]},
      {when:{afterEvent:7,xLt:156},actions:[
        {type:'hide',ids:['spring-rotor','blade-spring']},
        {type:'show',ids:['door','door-spring']}]},
      {when:{afterEvent:8,x:600},actions:[
        {type:'spikeUp',ids:['door-teeth']}]}
    ];
    fifth.reference.evidence='Visible guide901..926: floor252,walls138/822. Initial tooth474. First right turn replaces it with teeth366/582; first-left then creeps to330. Left turn shows294/654; right tooth moves to330 after actor passes~400 at288px/s. Next right turn shows18px wheels336/480/624; middle rises to198 while actor passes below. Left turn changes to36px blocks390/462/534 and teeth426..462/498..534. Right turn replaces these with eight-blade rotor372/Y252 and spring426..462. Actor makes a normal~40px hop then spring jump reaches~94/Y at921.2. Final left turn shows door714 and spring642; right teeth750..822 rise. Native source trigger rules and exact phases remain unverified.';
    fifth.reference.localSolutionVerified=true;
    fifth.reference.localNativeEvidence='poki-third-eleventh-fifth-native-1795830849505.json:25.608s,49 trusted key events,three platform landings,spring-assisted rotor crossing and final door. Native original equivalence of alternate spring entries is unverified.';
    fifth.route=[
      {untilGround:true},{run:'right',untilX:426},{run:'right',jump:true,for:0.48},
      {run:'right',untilX:810},
      {run:'left',dir:'left',untilX:642},{run:'left',jump:true,for:0.48},
      {run:'left',dir:'left',untilX:402},{run:'left',jump:true,for:0.48},
      {run:'left',dir:'left',untilX:150},
      {run:'right',untilX:246},{run:'right',jump:true,for:0.48},
      {run:'right',untilRelative:{id:'second-right',to:-108,compare:'gte'}},
      {run:'right',jump:true,for:0.48},{run:'right',untilX:810},
      {run:'left',dir:'left',untilX:666},{run:'left',jump:true,for:0.48},
      {run:'left',dir:'left',untilX:378},{run:'left',jump:true,for:0.48},
      {run:'left',dir:'left',untilX:150},
      {run:'right',untilX:354},{run:'right',jump:true,untilX:408},
      {holdX:408,untilGroundId:'left-block'},
      {run:'right',jump:true,untilX:480},{holdX:480,untilGroundId:'middle-block'},
      {run:'right',jump:true,untilX:552},{holdX:552,untilGroundId:'right-block'},
      {run:'right',untilX:810},
      {run:'left',dir:'left',untilX:516},{run:'left',jump:true,for:0.35},
      {run:'left',untilBounce:{id:'blade-spring',count:1}},
      {run:'left',dir:'left',untilX:150},
      {run:'right',untilX:612},{run:'right',jump:true,for:0.48},
      {run:'right',untilX:714}
    ];
    var fifthIndex=levels.findIndex(function(l){return l.id===fifth.id;});
    if(fifthIndex<0)throw Error('Missing generated eleventh fifth room');
    levels[fifthIndex]=fifth;
  };
});
