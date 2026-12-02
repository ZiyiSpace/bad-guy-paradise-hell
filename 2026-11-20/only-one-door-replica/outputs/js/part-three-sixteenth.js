/* Final five mainline rooms. Geometry comes from retained visible guide frames.
 * Unobserved input rules and trigger thresholds are explicitly inferred. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.replacePartThreeSixteenth=factory();
})(globalThis,function(){
  'use strict';
  function rect(id,x,y,w,h,extra){return Object.assign({id:id,x:x,y:y,w:w,h:h},extra||{});}
  function base(stage,name){
    return {id:'3-16-'+stage,chapter:3,doorNo:16,stage:stage,name:name,
      theme:'poki-reference',inferred:true,retryOnInput:true,shapeAnimation:true,
      fullJump:true,autoJump:true,maxPhysicsStep:1/120,
      physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:738,
        gravity:1800,maxFall:450,maxRise:900,acceleration:10800,friction:1080,airFriction:1080},
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#67595a',solid:'#2b0502'},
      platforms:[],spikes:[],events:[],routeTimeout:100,routePhaseTimeout:25,
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'visible-guide-measured',timing:'inferred',
        originalSolutionVerified:false,localSolutionVerified:false,exactFidelityVerified:false,
        evidence:'poki-live/third-sixteenth/detail-log.json, player-track.json, geometry-track.json',
        pending:'Original native input, jump impulse, trigger bounds, moving frames and physical phone.'}};
  }
  function move(x,extra){
    var p=Object.assign({brakeX:x},extra||{});
    if(p.untilGroundId){
      p.untilLanding={id:p.untilGroundId,x:x,tolerance:7};
      delete p.untilGroundId;
    }
    if(!extra||!Object.keys(extra).some(function(k){return k==='for'||k.startsWith('until');}))
      p.untilStopX=x;
    return p;
  }
  function hatch(L,id,x,y,w,extra){
    L.platforms.push(rect(id,x,y,w||36,4,Object.assign({oneWay:true,kind:'hatch'},extra||{})));
  }
  return function(levels){
    var a=base(1,'三层折返通道、开缝横梁与最后的屋顶');
    a.spawn={x:824,y:403};a.door={x:894,y:76,w:36,h:36};
    a.platforms=[
      rect('left-wall',0,0,30,540),rect('right-wall',930,0,30,540),
      rect('low-step-0',0,288,66,252),rect('low-step-1',0,324,102,216),
      rect('low-floor',0,360,678,180),rect('low-floor-step',678,396,36,144),
      rect('bottom',714,432,216,108),
      rect('middle-board',102,252,720,36),rect('middle-tip',750,216,72,36),
      rect('upper-board-left',102,147,246,36),rect('upper-board-middle',348,147,72,36),
      rect('upper-board-gap',420,147,72,36),rect('upper-board-right',492,147,258,36),
      rect('upper-right-step',822,112,108,36),
      rect('left-high-step',0,76,66,72),rect('left-top-step',0,112,102,36),
      rect('roof-left',102,40,36,36),rect('roof-main',138,40,648,72),
      rect('roof-gap',786,40,72,72),rect('door-floor',858,112,72,36)
    ];
    a.events=[
      {when:{x:800,yLt:252},actions:[{type:'platformResize',ids:['middle-tip'],axis:'w',to:36,speed:180}]},
      {when:{groundId:'upper-board-right',xLt:600},actions:[{type:'platformResize',ids:['upper-board-right'],axis:'w',to:132,speed:360}]},
      {when:{groundId:'upper-board-left',xLt:330},actions:[{type:'hide',ids:['upper-board-middle']}]},
      {when:{xLt:90,yLt:110},actions:[{type:'show',ids:['upper-board-middle']},
        {type:'platformResize',ids:['upper-board-right'],axis:'w',to:258,speed:720}]},
      {when:{x:700,yLt:40},actions:[{type:'hide',ids:['roof-gap']}]}
    ];
    a.route=[move(42,{hop:true,untilGroundId:'low-step-0'}),
      move(798,{hop:true,untilGroundId:'middle-tip'}),
      {holdX:754,untilGroundAtX:754},
      move(738,{hop:true,untilGroundId:'upper-board-right'}),
      move(80,{hop:true,untilGroundId:'left-top-step'}),
      move(42,{hop:true,untilGroundId:'left-high-step'}),
      move(108,{hop:true,untilGroundId:'roof-left'}),
      move(780,{hop:true}),move(882),move(908)];

    var b=base(2,'长横板滚动升降、两端薄梯与缩放墙柱');
    b.minY=-432;b.height=540;
    b.verticalScroll={focusY:260,minOffset:0,maxOffset:360,followRate:3.6};
    b.spawn={x:430,y:403};b.door={x:678,y:-324,w:36,h:36};
    b.platforms=[
      rect('left-wall',0,-432,30,972),rect('right-wall',930,-432,30,972),
      rect('floor',138,432,792,108),rect('left-floor-step-0',0,324,66,216),
      rect('left-floor-step-1',0,360,102,180),rect('left-floor-step-2',0,396,138,144),
      rect('first-board',102,288,792,36),
      rect('second-board',138,0,720,36,{alive:false}),
      rect('second-right-step',858,-36,36,72,{alive:false}),
      rect('third-board-left',138,-108,324,36,{alive:false}),
      rect('third-board-gap',462,-108,36,36,{alive:false}),
      rect('third-board-right',498,-108,360,36,{alive:false}),
      rect('top-board',138,-288,792,72,{alive:false}),
      rect('second-pillar',666,36,36,72,{alive:false}),
      rect('third-pillar',498,-180,36,72,{alive:false}),
      rect('top-pillar',570,-360,36,72,{alive:false})
    ];
    [396,360,324,288].forEach(function(y,i){hatch(b,'right-ladder-'+i,894,y);});
    [-180,-216,-252,-288].forEach(function(y,i){hatch(b,'left-ladder-'+i,102,y,36,{alive:false});});
    b.events=[
      {when:{groundId:'first-board'},actions:[{type:'move',ids:['first-board'],axis:'y',to:144,speed:72},
        {type:'show',ids:['second-board','second-right-step']}]},
      {when:{groundId:'second-board'},actions:[{type:'move',ids:['first-board'],axis:'y',to:432,speed:144},
        {type:'show',ids:['third-board-left','third-board-gap','third-board-right','top-board',
          'left-ladder-0','left-ladder-1','left-ladder-2','left-ladder-3']}]},
      {when:{x:640,yLt:0},actions:[{type:'show',ids:['second-pillar']}]},
      {when:{x:780,yLt:-36},actions:[{type:'hide',ids:['second-pillar']}]},
      {when:{xLt:570,yLt:-108},actions:[{type:'show',ids:['third-pillar']}]},
      {when:{xLt:440,yLt:-108},actions:[
        {type:'hide',ids:['third-board-gap']}]},
      {when:{xLt:300,yLt:-108},actions:[{type:'hide',ids:['third-pillar']},
        {type:'show',ids:['third-board-gap']}]},
      {when:{x:490,yLt:-288},actions:[{type:'show',ids:['top-pillar']},
        {type:'move',ids:['top-pillar'],axis:'y',to:-432,speed:180}]}
    ];
    b.route=[move(906,{hop:true,untilGroundId:'right-ladder-3'}),
      move(876,{hop:true,untilGroundId:'first-board'}),
      {holdX:876,untilEntity:{id:'first-board',axis:'y',to:144,compare:'lte'}},
      move(114),
      {brakeX:114,hop:true,untilY:{to:-22,compare:'lte',rising:true}},
      move(136,{untilGroundId:'second-board'}),
      move(878,{hop:true,untilGroundId:'second-right-step'}),
      move(832,{hop:true,untilGroundId:'third-board-right'}),
      move(160,{hop:true,untilGroundId:'third-board-left'}),
      move(112,{hop:true,untilGroundId:'left-ladder-0'}),
      move(112,{hop:true,untilGroundId:'left-ladder-3'}),
      move(158,{hop:true,untilGroundId:'top-board'}),move(688,{hop:true})];

    var c=base(3,'窄井双列方台、弹出的横撑与高处出口');
    c.minY=-720;c.height=540;
    c.verticalScroll={focusY:260,minOffset:0,maxOffset:672,followRate:3.6};
    c.spawn={x:440,y:403};c.door={x:462,y:-600,w:36,h:36};
    c.platforms=[rect('left-wall',0,-720,282,1260),rect('right-wall',678,-720,282,1260),
      rect('floor',282,432,396,108),
      rect('lower-right-square',498,324,36,36,{oneWay:true}),
      rect('lower-left-square',390,216,36,36,{oneWay:true}),
      rect('middle-left-square',426,-72,36,36,{oneWay:true}),
      rect('middle-right-square',570,-108,36,36,{oneWay:true}),
      rect('right-wall-square',642,0,36,36,{oneWay:true}),
      rect('left-wall-square',282,-144,36,36,{oneWay:true}),
      rect('upper-left-square',390,-324,36,36,{oneWay:true}),
      rect('upper-right-square',534,-324,36,36,{oneWay:true}),
      rect('upper-right-wall-square',642,-360,36,36,{oneWay:true}),
      rect('door-base',462,-564,72,36),rect('door-side',498,-720,36,156)];
    [282,390,498,606].forEach(function(x,i){hatch(c,'lower-hatch-'+i,x,108);});
    hatch(c,'left-wall-hatch',282,-288);
    hatch(c,'upper-left-hatch',354,-504);
    hatch(c,'upper-right-hatch',570,-504);
    hatch(c,'center-hatch',426,-396,72,{alive:false});
    c.events=[
      {when:{groundId:'upper-right-wall-square'},actions:[{type:'show',ids:['center-hatch']}]}
    ];
    c.route=[
      move(510,{hop:true,untilGroundId:'lower-right-square'}),
      move(398,{hop:true,untilGroundId:'lower-left-square'}),
      move(514,{hop:true,untilGroundId:'lower-hatch-2'}),
      move(618,{hop:true,untilGroundId:'lower-hatch-3'}),
      move(650,{hop:true,untilGroundId:'right-wall-square'}),
      move(580,{hop:true,untilGroundId:'middle-right-square'}),
      move(434,{hop:true,untilGroundId:'middle-left-square'}),
      move(294,{hop:true,untilGroundId:'left-wall-square'}),
      move(294,{hop:true,untilGroundId:'left-wall-hatch'}),
      move(404,{hop:true,untilGroundId:'upper-left-square'}),
      move(652,{hop:true,untilGroundId:'upper-right-wall-square'}),
      move(588,{hop:true,untilGroundId:'upper-right-hatch'}),
      move(446,{untilGroundId:'center-hatch'}),
      move(366,{hop:true,untilGroundId:'upper-left-hatch'}),
      move(474,{hop:true})
    ];
    var d=base(4,'双柱落井、往返传送与收拢墙梯');
    d.height=1080;d.minY=-108;
    d.verticalScroll={focusY:260,minOffset:-540,maxOffset:60,followRate:3.6};
    d.spawn={x:472,y:350};d.door={x:462,y:90,w:36,h:36};
    d.platforms=[
      rect('floor',0,972,960,108),
      rect('left-pillar-upper',354,54,72,72),
      rect('left-pillar-door-side',354,126,108,180),
      rect('left-pillar-lower',354,342,108,594),
      rect('left-pillar-gap',354,306,108,36),
      rect('left-crown',354,18,36,36),
      rect('right-pillar-upper',534,54,72,144),
      rect('right-pillar-door-side',498,198,108,108),
      rect('right-pillar-lower',498,342,108,594),
      rect('right-pillar-gap',498,306,108,36),
      rect('right-crown',570,18,36,36),
      rect('door-bridge',426,126,108,36),
      rect('lower-door-bridge',462,342,36,36,{alive:false}),
      rect('wall-growth-low',318,648,36,108,{alive:false}),
      rect('wall-growth-high',282,432,72,72,{alive:false})
    ];
    for(var di=0;di<26;di++)hatch(d,'left-ladder-'+di,318,918-di*36);
    for(var dj=0;dj<17;dj++)hatch(d,'right-ladder-'+dj,606,918-dj*36);
    [306,270,234].forEach(function(y,i){hatch(d,'right-high-ladder-'+i,606,y,36,{alive:false});});
    hatch(d,'floor-hatch',246,968);
    // Door bridge and opened seam differ by five 36px tiles in retained
    // 1504/1506 frames. This is a world-space edge, not a camera offset.
    hatch(d,'crossing-hatch',318,342,324,{alive:false});
    var transfers=[
      {x:336,y:900,to:{x:624,y:792}},
      {x:624,y:684,to:{x:336,y:720}},
      {x:336,y:612,to:{x:624,y:648}},
      {x:624,y:540,to:{x:336,y:558}},
      {x:336,y:396,to:{x:624,y:468}},
      {x:624,y:360,to:{x:336,y:396}},
      {x:336,y:288,to:{x:618,y:313}}
    ];
    d.portals=transfers.map(function(p,i){
      return {id:'transfer-'+i,x:p.x,y:p.y,r:22,square:true,oneUse:true,
        hidden:i>0,hideOnUse:true,transitTime:0.3,to:p.to,
        topLeft:i===6,
        actions:i+1<transfers.length?[{type:'show',ids:['transfer-'+(i+1)]}]:[]};
    });
    d.events=[
      {when:{portal:{id:'transfer-3',arrived:true}},actions:[
        {type:'show',ids:['wall-growth-low']},
        {type:'hide',ids:['wall-growth-low'],delay:0.9},
        {type:'show',ids:['wall-growth-high'],delay:0.9},
        {type:'hide',ids:['wall-growth-high'],delay:1.8}]},
      {when:{portal:{id:'transfer-6',arrived:true}},actions:[
        {type:'hide',ids:['left-pillar-gap','right-pillar-gap']},
        {type:'show',ids:['crossing-hatch','lower-door-bridge',
          'right-high-ladder-0','right-high-ladder-1','right-high-ladder-2']}]},
      {when:{xLt:350,yLt:252},actions:[
        {type:'show',ids:['left-pillar-gap','right-pillar-gap']},
        {type:'hide',ids:['crossing-hatch','lower-door-bridge']}]}
    ];
    d.route=[{untilGroundId:'floor'},move(330),
      move(330,{hop:true,untilPortal:{id:'transfer-0',arrived:true}}),
      {brakeX:618,for:0.36},
      move(618,{hop:true,untilPortal:{id:'transfer-1',arrived:true}}),
      {brakeX:330,for:0.36},
      move(330,{hop:true,untilPortal:{id:'transfer-2',arrived:true}}),
      {brakeX:618,for:0.36},
      move(618,{hop:true,untilPortal:{id:'transfer-3',arrived:true}}),
      {brakeX:330,for:2},
      move(330,{hop:true,untilPortal:{id:'transfer-4',arrived:true}}),
      {brakeX:618,for:0.36},
      move(618,{hop:true,untilPortal:{id:'transfer-5',arrived:true}}),
      {brakeX:330,for:0.36},
      move(330,{hop:true,untilPortal:{id:'transfer-6',arrived:true}}),
      {brakeX:618,for:0.36},
      {brakeX:618,untilGroundAtX:618},
      {brakeX:330,untilGroundAtX:330},
      move(330,{hop:true,untilGroundId:'left-ladder-25'}),
      move(370,{hop:true,untilGroundId:'left-crown'}),move(474)];

    var e=base(5,'终层长梯、伸缩高柱、错位方台与折返门廊');
    e.minY=-3708;e.height=540;e.routeTimeout=180;e.routePhaseTimeout=28;
    e.verticalScroll={focusY:260,minOffset:0,maxOffset:3528,followRate:3.6};
    e.spawn={x:294,y:367};e.door={x:894,y:-3468,w:36,h:36};
    e.platforms=[
      rect('left-wall',0,-3708,66,4248),rect('right-wall',930,-3708,30,4248),
      rect('floor',24,432,906,108),rect('spawn-step',246,396,72,36),
      rect('first-left-low',210,108,72,72),rect('first-left-high',210,72,36,36),
      rect('first-board',282,36,648,36,{oneWay:true}),
      rect('shaft-left',174,-324,396,324),rect('shaft-right',606,-324,324,324),
      rect('mountain-right-foundation',606,-360,324,36),
      rect('left-side-pad',138,-396,36,36,{oneWay:true}),
      rect('column-0',426,-828,36,216),rect('column-0-cap',390,-648,36,36),
      rect('column-1',570,-900,36,288),rect('column-1-toe',534,-648,36,36),
      rect('column-2',714,-972,36,360),rect('column-2-toe',678,-648,36,36),
      rect('column-3',858,-1044,36,432),rect('column-3-toe',822,-648,36,36),
      rect('column-high-pad',786,-1116,36,36,{oneWay:true}),
      rect('column-exit-pad',714,-1224,36,36,{oneWay:true}),
      rect('little-left-high',102,-1440,36,36,{oneWay:true}),
      rect('long-board-low',174,-1584,648,36),
      rect('long-board-left',210,-1620,288,36),
      rect('long-board-gap',498,-1620,36,36),
      rect('long-board-right',534,-1620,288,36),
      rect('board-left-column',318,-1692,36,72,{alive:false}),
      rect('board-right-column',786,-1692,36,72,{alive:false}),
      rect('face-floor',210,-2052,720,36),
      rect('face-floor-left-step',246,-2088,36,36),
      rect('first-face-roof',66,-2232,756,108),
      rect('first-face-roof-tip',822,-2196,36,36),
      rect('first-face-roof-tooth',750,-2124,36,36),
      rect('middle-high-floor',66,-2268,756,36),
      rect('middle-high-tip',822,-2232,36,36),
      rect('upper-mountain-core',246,-2592,360,180),
      rect('upper-right-foundation',714,-2592,216,180),
      rect('fold-board',66,-3276,216,36),
      rect('fold-left-turn',352,-3312,72,72),
      rect('fold-turn-step',316,-3240,108,36),
      rect('fold-bottom-step',246,-3204,178,36),
      rect('final-hall-low',174,-3360,756,36,{oneWay:true}),
      rect('final-hall-middle',138,-3396,792,36,{oneWay:true}),
      rect('final-hall-left',102,-3432,432,36,{oneWay:true}),
      rect('final-hall-gap',534,-3432,36,36,{oneWay:true}),
      rect('final-hall-right',570,-3432,360,36,{oneWay:true}),
      rect('final-popper',450,-3540,36,108,{alive:false})
    ];
    function addE(id,x,y,w,h,extra){e.platforms.push(rect(id,x,y,w,h,extra));}
    function landE(id,x,y,extra){addE(id,x,y,36,36,Object.assign({oneWay:true},extra||{}));}
    for(var si=0;si<5;si++)addE('first-stair-'+si,354+si*108,360-si*36,si===4?108:72,36+si*36);
    addE('first-stair-cap',858,180,36,36);
    [318,462,606,750].forEach(function(x,i){addE('first-row-'+i,x,144,72,36,{oneWay:true});});
    for(var li=0;li<10;li++)hatch(e,'center-ladder-'+li,570,-li*36);
    for(var mi=0;mi<5;mi++)addE('mountain-'+mi,210+mi*36,-360-mi*36,324-mi*72,36);
    for(var ui=0;ui<5;ui++)addE('upper-left-stair-'+ui,174+ui*36,-540-ui*36,72,36);
    for(var hi=0;hi<5;hi++)hatch(e,'mountain-left-ladder-'+hi,138,-396-hi*36);
    [210,354,498,642].forEach(function(x,i){landE('little-row-'+i,x,-1332);});
    [66,102,138,174,210].forEach(function(x,i){landE('board-left-stair-'+i,x,-1656-i*36);});
    for(var ri=0;ri<6;ri++)hatch(e,'board-right-ladder-'+ri,822,-1656-ri*36);
    [72,216,360,504,648,792].forEach(function(x,i){
      addE('moving-row-'+i,x,-1836,72,36,{oneWay:true,
        motion:{axis:'x',from:72,to:936,speed:54,loop:true}});
    });
    for(var fi=0;fi<6;fi++)landE('face-left-stair-'+fi,66+fi*36,-1872-fi*36);
    for(var fr=0;fr<5;fr++)landE('face-right-stair-'+fr,858,-2088-fr*36);
    hatch(e,'high-left-hatch',66,-2304);
    for(var hl=0;hl<4;hl++)hatch(e,'high-left-ladder-'+hl,66,-2304-hl*36);
    for(var ms=0;ms<5;ms++)addE('upper-mountain-stair-'+ms,102+ms*36,-2448-ms*36,504-ms*36,36);
    for(var rs=0;rs<5;rs++)addE('upper-right-stair-'+rs,750+rs*36,-2628-rs*36,180-rs*36,36);
    for(var zr=0;zr<6;zr++)hatch(e,'zigzag-right-ladder-'+zr,894,-2664-zr*36);
    [[822,-2808],[750,-2844],[678,-2880],[606,-2844],[534,-2880],
      [462,-2916],[390,-2880],[318,-2916],[246,-2952],[174,-2988],[102,-3024]]
      .forEach(function(p,i){landE('zigzag-'+i,p[0],p[1]);});
    for(var fs=0;fs<7;fs++)landE('fold-stair-'+fs,102+fs*36,-3060-fs*36);
    for(var fl=0;fl<5;fl++)landE('fold-left-stair-'+fl,66+fl*36,-3312-fl*36);
    e.sensors=[
      {id:'face-block-0',kind:'face-block',x:570,y:-2088,w:36,h:36,
        hitBox:{x:570,y:-2088,w:36,h:36},actions:[
          {type:'move',ids:['face-block-0'],axis:'x',to:840,speed:90}]}
    ];
    e.events=[
      // Distinct shaft tops separate camera movement from these 36px lifts.
      // Landing activates each lift; the native trigger bounds remain inferred.
      {when:{groundId:'column-0-cap'},actions:[
        {type:'move',ids:['column-0-cap'],axis:'y',to:-828,speed:225},
        {type:'move',ids:['column-0-cap'],axis:'y',to:-648,speed:450,delay:3}]},
      {when:{groundId:'column-1-toe'},actions:[
        {type:'move',ids:['column-1-toe'],axis:'y',to:-900,speed:225},
        {type:'move',ids:['column-1-toe'],axis:'y',to:-648,speed:450,delay:3}]},
      {when:{groundId:'column-2-toe'},actions:[
        {type:'move',ids:['column-2-toe'],axis:'y',to:-972,speed:225},
        {type:'move',ids:['column-2-toe'],axis:'y',to:-648,speed:450,delay:3}]},
      {when:{groundId:'column-3-toe'},actions:[
        {type:'move',ids:['column-3-toe'],axis:'y',to:-1044,speed:225},
        {type:'move',ids:['column-3-toe'],axis:'y',to:-648,speed:450,delay:3}]},
      {when:{groundId:'little-row-3'},actions:[
        {type:'hide',ids:['column-high-pad'],delay:0.6}]},
      {when:{groundId:'long-board-left'},actions:[{type:'show',ids:['board-left-column']},
        {type:'move',ids:['moving-row-0','moving-row-1','moving-row-2',
          'moving-row-3','moving-row-4','moving-row-5']}]},
      {when:{x:670,yLt:-1620},actions:[
        {type:'show',ids:['board-right-column']},
        {type:'hide',ids:['long-board-gap']}]},
      {when:{groundId:'board-right-ladder-5'},actions:[
        {type:'hide',ids:['board-right-column']}]},
      {when:{groundId:'face-right-stair-2'},actions:[
        {type:'platformResize',ids:['first-face-roof'],axis:'w',to:648,speed:144}]},
      {when:{groundId:'final-hall-left',x:370},actions:[
        {type:'show',ids:['final-popper']},
        {type:'move',ids:['final-popper'],axis:'y',to:-3648,speed:180}]},
      {when:{groundId:'final-hall-right',x:720},actions:[
        {type:'hide',ids:['final-hall-gap']}]}
    ];
    e.route=[move(366,{hop:true,untilGroundId:'first-stair-0'}),
      move(474,{hop:true,untilGroundId:'first-stair-1'}),
      move(582,{hop:true,untilGroundId:'first-stair-2'}),
      move(618,{hop:true,untilGroundId:'first-row-2'}),
      move(764,{hop:true,untilGroundId:'first-board'}),
      move(302),
      move(576,{hop:true,untilGroundId:'center-ladder-9'}),
      move(366,{hop:true,untilGroundId:'mountain-4'}),
      move(222,{untilGroundId:'mountain-0'}),
      move(146,{hop:true,untilGroundId:'mountain-left-ladder-4'}),
      move(222,{hop:true,untilGroundId:'upper-left-stair-1'}),
      move(330,{hop:true,untilGroundId:'upper-left-stair-4'}),
      {brakeX:402,hop:true,untilGroundId:'column-0-cap'},
      {brakeX:402,untilEntity:{id:'column-0-cap',axis:'y',to:-828,compare:'lte'}},
      {brakeX:546,hop:true,untilGroundId:'column-1-toe'},
      {brakeX:546,untilEntity:{id:'column-1-toe',axis:'y',to:-900,compare:'lte'}},
      {brakeX:690,hop:true,untilGroundId:'column-2-toe'},
      {brakeX:690,untilEntity:{id:'column-2-toe',axis:'y',to:-972,compare:'lte'}},
      {brakeX:834,hop:true,untilGroundId:'column-3-toe'},
      {brakeX:834,untilEntity:{id:'column-3-toe',axis:'y',to:-1044,compare:'lte'}},
      move(800,{hop:true,untilGroundId:'column-high-pad'}),
      move(726,{hop:true,untilGroundId:'column-exit-pad'}),
      move(654,{hop:true,untilGroundId:'little-row-3'}),
      move(510,{hop:true,untilGroundId:'little-row-2'}),
      move(366,{hop:true,untilGroundId:'little-row-1'}),
      move(222,{hop:true,untilGroundId:'little-row-0'}),
      move(114,{hop:true,untilGroundId:'little-left-high'}),
      move(222,{hop:true,untilGroundId:'long-board-left'}),
      move(800,{hop:true,untilGroundId:'board-right-column'}),
      move(832,{hop:true,untilGroundId:'board-right-ladder-5'}),
      {brakeX:882,untilGroundPrefix:'moving-row-'},
      move(78,{hop:true,untilGroundId:'face-left-stair-0'}),
      move(150,{hop:true,untilGroundId:'face-left-stair-2'}),
      move(186,{hop:true,untilGroundId:'face-left-stair-3'}),
      {brakeX:186,hop:true,untilY:{to:-2082,compare:'lte',rising:true}},
      move(222,{untilGroundId:'face-floor'}),
      move(302,{hop:true}),
      move(870,{hop:true,untilGroundId:'face-right-stair-4'}),
      move(804,{hop:true,untilGroundId:'middle-high-floor'}),
      move(78,{hop:true,untilGroundId:'high-left-ladder-3'}),
      move(150,{hop:true,untilGroundId:'upper-mountain-stair-1'}),
      move(258,{hop:true,untilGroundId:'upper-mountain-core'}),
      move(570),move(732,{hop:true,untilGroundId:'upper-right-foundation'}),
      move(906,{hop:true,untilGroundId:'zigzag-right-ladder-5'}),
      move(834,{hop:true,untilGroundId:'zigzag-0'}),
      move(762,{hop:true,untilGroundId:'zigzag-1'}),
      move(690,{hop:true,untilGroundId:'zigzag-2'}),
      move(618,{hop:true,untilGroundId:'zigzag-3'}),
      move(546,{hop:true,untilGroundId:'zigzag-4'}),
      move(474,{hop:true,untilGroundId:'zigzag-5'}),
      move(402,{hop:true,untilGroundId:'zigzag-6'}),
      move(330,{hop:true,untilGroundId:'zigzag-7'}),
      move(258,{hop:true,untilGroundId:'zigzag-8'}),
      move(186,{hop:true,untilGroundId:'zigzag-9'}),
      move(114,{hop:true,untilGroundId:'fold-stair-0'}),
      move(330,{hop:true,untilGroundId:'fold-stair-6'}),
      move(222,{hop:true,untilGroundId:'fold-left-stair-4'}),
      move(270,{untilGroundId:'final-hall-left'}),
      move(908,{hop:true})];
    var ending=base(5,'草地收拢与 To Be Continued');
    ending.id='3-mainline-ending';ending.mainlineEnding=true;
    ending.height=1800;ending.spawn={x:474,y:295};
    ending.door={x:0,y:0,w:36,h:36,hidden:true};
    ending.verticalScroll={focusY:260,minOffset:-36,maxOffset:-36,initialOffset:-36,followRate:3};
    ending.platforms=[
      rect('land-left',0,324,462,1476),
      rect('land-right',498,324,462,1476),
      rect('grass-lift',462,324,36,54),
      rect('closing-left',-436,360,462,1800,{solid:false}),
      rect('closing-right',934,360,462,1800,{solid:false})
    ];
    ending.events=[
      {when:{time:0},actions:[{type:'move',ids:['grass-lift'],axis:'y',to:576,speed:1800}]},
      {when:{time:1},actions:[{type:'move',ids:['grass-lift'],axis:'y',to:324,speed:108}]},
      // Visible guide edge samples: first rise, then lateral closing.
      {when:{time:5.7},actions:[
        {type:'move',ids:['closing-left','closing-right'],axis:'y',to:298,speed:620}]},
      {when:{time:5.8},actions:[
        {type:'move',ids:['closing-left','closing-right'],axis:'y',to:247,speed:510}]},
      {when:{time:5.9},actions:[
        {type:'move',ids:['closing-left','closing-right'],axis:'y',to:169,speed:780}]},
      {when:{time:6},actions:[
        {type:'move',ids:['closing-left','closing-right'],axis:'y',to:91,speed:780}]},
      {when:{time:6.1},actions:[
        {type:'move',ids:['closing-left','closing-right'],axis:'y',to:36,speed:550}]},
      {when:{time:7.7},actions:[
        {type:'move',ids:['closing-left'],axis:'x',to:0,speed:114},
        {type:'move',ids:['closing-right'],axis:'x',to:498,speed:114}]},
      {when:{time:12.75},actions:[
        {type:'move',ids:['grass-lift'],axis:'y',to:1404,speed:90}]},
      {when:{time:14.7},actions:[
        {type:'move',ids:['closing-left'],axis:'x',to:18,speed:30},
        {type:'move',ids:['closing-right'],axis:'x',to:480,speed:30}]},
      {when:{time:17},actions:[{type:'finishCutscene'}]}
    ];
    ending.route=[{brakeX:474,for:18}];
    e.postFinale=ending;
    // The native verifier must stop on a stationary landing before issuing
    // the next jump; this changes the observed input route, not the level.
    e.route.forEach(function(phase){
      if(phase.untilLanding && !phase.untilLanding.id.startsWith('moving-row-'))
        phase.untilLanding.stop=true;
      if(phase.untilLanding && ['little-row-2','little-row-1','board-right-ladder-5'].includes(phase.untilLanding.id))
        phase.brakeHoldStep=0.033;
    });
    d.reference.localSolutionVerified=true;
    e.reference.localSolutionVerified=true;
    ending.reference.localSolutionVerified=true;
    d.reference.evidence+='; continuous-3-16-4-1795859871388:13.417s,28 trusted key events';
    e.reference.evidence+='; continuous-3-16-5-1795859942726:70.258s,424 trusted key events';
    e.reference.evidence+='; calibrated route continuous-3-16-5-1795871466768:70.417s,405 trusted key events, automatic transition to calibrated ending';
    ending.reference.evidence='Visible guide frames 1608.2–1629 measured for grass, fixed camera, vertical then horizontal closing edges, lift, eye fade and caption. Scenery contours and separate cloud velocities measured from1608.5–1614; held-out background frames1611.5/1613.5/1616.8/1617.5 compared. Current native replay: continuous-3-16-5-1795873142985:72.550s,554 trusted keys; automatic ending continuous-3-mainline-ending-1795873161073:17.017s,0 keys.';
    ending.reference.pending+=' Occluded cloud contours, terrain fill, complete actor animation and original whole-frame equivalence remain unverified.';
    ending.reference.timing='guide-frame-calibrated; opening impulse remains inferred';
    d.reference.pending+=' Portal thresholds, late wall timing and ladder reveal positions are reconstructed; original equivalence has not been established.';
    e.reference.pending+=' Floating-platform pass-through and changing upper geometry remain inferred; initial static pixel comparison does not verify the full scrolling route.';
    [a,b,c,d,e].forEach(function(l){
      var index=levels.findIndex(function(old){return old.id===l.id;});
      if(index<0)throw Error('Missing final room '+l.id);
      levels[index]=l;
    });
  };
});
