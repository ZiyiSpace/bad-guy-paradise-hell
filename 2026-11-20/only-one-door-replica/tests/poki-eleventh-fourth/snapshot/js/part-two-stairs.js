/* Ninth group reconstructed from five source-passed visible routes. */
(function(root) {
  'use strict';
  var masks = typeof module === 'object' && module.exports ?
    require('./part-two-stair-pixels') : root.partTwoStairPixels;
  function block(id,x,y,w,h,extra) {
    return Object.assign({id:id,x:x,y:y,w:w,h:h},extra);
  }
  function base(stage,name,spawn,door) {
    return {id:'2-9-'+stage,chapter:2,doorNo:9,stage:stage,name:name,
      theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
      doorRequiresGround:false,referenceColors:{background:'#c8835d',solid:'#22329f'},
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        reconstructionRevision:'ninth-20261126-r6',
        geometry:'frozen-visible-pixels',timing:'reconstructed',mechanicVerified:true,
        originalSolutionVerified:true,originalSolutionRecordingComplete:stage!==3,
        exactMotionVerified:false},
      reconstructionPending:'Source passage observed; exact collision, trap timing, native dynamic RGB, HUD, door/actor and phone remain unverified.',
      physics:{playerW:18,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
        maxFall:450,maxRise:1600,acceleration:10800,friction:10800},
      spawn:spawn,door:door,platforms:[],referencePlatformPixels:{},
      sensors:[],spikes:[],crushers:[],events:[],route:[],routeTimeout:65};
  }
  function rows(l) {
    masks[l.stage].rows.forEach(function(row,i) {
      var a=row.bounds,id='stair-'+i;
      l.platforms.push(block(id,a[0],a[1],a[2],a[3],{oneWay:true}));
      l.referencePlatformPixels[id]=row.pixels;
    });
  }
  function at(x) {return {holdX:x,untilGroundAtX:x};}
  function hop(x,id) {return Object.assign({holdX:x,jumpFor:0.16},
    id?{untilGroundId:id}:{untilGroundAtX:x});}
  function run(x) {return {run:'right',untilX:x};}
  function back(x) {return {run:'left',dir:'left',untilX:x};}
  function pause() {return {for:0.035};}
  function repeatHop(l,x,count,shaft) {
    for(var i=0;i<count;i++)l.route.push(
      hop(x,shaft===undefined?null:'stair-'+(shaft*9+8-i)),pause());
  }
  var one=base(1,'右阶登顶，跳开顶缝后低位回左门',
    {x:870,y:330},{x:66,y:324,w:36,h:36});
  one.platforms=[
    block('floor-left',0,360,198,72),block('floor-right',750,360,210,72),
    block('wall-left',0,72,138,216),block('wall-right',822,72,138,216),
    block('roof-left',246,72,234,36),block('roof-right',480,72,234,36)
  ];
  rows(one);
  // The lowest left dashed row visibly remains but failed the tested landing.
  one.platforms.find(function(p){return p.id==='stair-6';}).solid=false;
  one.referenceDecorations=masks[1].rows[6].pixels.map(function(p){
    return {x:210+p[0],y:288+p[1],w:p[2],h:p[3]};
  });
  one.events=[{when:{xLt:528,yLt:60},actions:[
    {type:'platformResize',ids:['roof-left'],to:216,speed:90},
    {type:'position',ids:['roof-right'],x:498},
    {type:'platformResize',ids:['roof-right'],to:216,speed:90}]},
    {when:{xLt:240,y:75},actions:[
      {type:'show',ids:['left-chaser']}]}];
  one.crushers=[block('left-chaser',138,72,12,216,{alive:false})];
  one.referenceCrusherPixels={'left-chaser':masks[1]['left-teeth']};
  one.route.push(at(816));
  [780,714,780,714,780,714].forEach(function(x){one.route.push(hop(x),pause());});
  one.route.push(at(738),hop(780),pause(),hop(714),pause(),at(516),
    {run:'left',dir:'left',jumpFor:0.16,untilX:432},at(216));
  [174,246,174,246,174].forEach(function(x){one.route.push(at(x));});
  one.route.push({holdX:216,untilY:{to:234,compare:'gte'}},
    {holdX:174,untilGround:true},back(-99));

  var two=base(2,'三次爬井，顶上跳过第二低刺井',
    {x:78,y:402},{x:858,y:396,w:36,h:36});
  two.platforms=[block('floor',30,432,900,108),block('wall-left',0,0,66,396),
    block('wall-right',858,0,102,360),block('lower-left',0,396,30,144),
    block('lower-right',930,360,30,180)];
  [102,210,318,426,534,642,750].forEach(function(x,i){
    two.platforms.push(block('column-'+i,x,108,72,288));
  });
  rows(two);
  two.spikes=[{id:'top-teeth',x:210,y:96,w:72,h:12,hidden:true},
    {id:'right-teeth',x:642,y:96,w:72,h:12,hidden:true},
    {id:'floor-tooth',x:114,y:420,w:12,h:12,hidden:true}];
  two.referenceSpikePixels={'top-teeth':masks[2]['top-teeth'],
    'right-teeth':masks[2]['right-teeth'],'floor-tooth':masks[2]['floor-tooth']};
  two.events=[
    {when:{yLt:110},actions:[{type:'spikeUp',ids:['floor-tooth']}]},
    {when:{x:174,y:150},actions:[
      {type:'position',ids:['floor-tooth'],x:330},{type:'spikeUp',ids:['top-teeth']}]},
    {when:{x:354,yLt:110},actions:[{type:'position',ids:['floor-tooth'],x:402}]},
    {when:{x:606,y:150},actions:[{type:'spikeUp',ids:['right-teeth']}]}
  ];
  repeatHop(two,78,9,0);
  two.route.push({holdX:186,untilGroundId:'floor'},at(294));
  repeatHop(two,294,9,1);
  two.route.push(at(366),hop(444),pause(),at(510),
    {holdX:618,untilGroundId:'floor'},at(726));
  repeatHop(two,726,9,3);
  two.route.push({holdX:834,untilY:{to:366,compare:'gte'}},run(999));

  var three=base(3,'下台接住移动顶台，再晚跳过长缝',
    {x:42,y:258},{x:894,y:252,w:36,h:36});
  three.platforms=[block('spawn-base',30,288,36,36),
    block('door-base',894,288,36,36)];
  rows(three);
  three.referenceDecorations=masks[3].basin.pixels.map(function(p){
    return {x:p[0],y:288+p[1],w:p[2],h:p[3]};
  });
  three.crushers=[block('basin-hazard',66,360,894,180)];
  three.referenceCrusherPixels={'basin-hazard':[]};
  three.events=[{when:{x:300,yLt:120},actions:[
    {type:'move',ids:['stair-6'],to:462,speed:450}]}];
  if(masks[3].shifted)three.referencePlatformPixels['stair-6']={
    initial:masks[3].rows[6].pixels,shifted:masks[3].shifted.pixels,shiftAtX:462};
  three.route=[at(54),hop(162),pause(),hop(162),pause(),hop(162),pause(),
    hop(126),pause(),hop(186),pause(),hop(234),pause(),at(258),
    hop(366,'stair-7'),pause(),at(408),hop(444),pause(),hop(486),pause(),
    at(510),hop(594),pause(),at(714),run(738),
    {run:'right',jumpFor:0.16,untilX:999}];

  var four=base(4,'避开压墙，追搬回中央的门',
    {x:42,y:366},{x:894,y:360,w:36,h:36});
  four.platforms=[block('spawn-base',30,396,36,36),block('middle-base',426,396,108,36),
    block('door-base',894,396,36,36),block('center-wall',462,0,36,324),
    block('left-bar',210,108,216,36),block('right-bar',678,108,216,36),
    block('return-block',750,108,36,36)];
  rows(four);
  four.crushers=[block('left-wall',-438,0,438,432,{alive:false}),
    block('right-wall',960,0,438,432,{alive:false})];
  four.referenceCrusherPixels={'left-wall':masks[4]['left-wall'],
    'right-wall':masks[4]['left-wall'].map(function(p){
      return [438-p[0]-p[2],p[1],p[2],p[3]];
    })};
  four.events=[
    {when:{groundId:'stair-0'},actions:[{type:'show',ids:['left-wall']},
      {type:'move',ids:['left-wall'],to:0,speed:67.5}]},
    {when:{x:834,yLt:120},actions:[{type:'doorMove',to:462,speed:360},
      {type:'move',ids:['door-base'],to:462,speed:360},
      {type:'move',ids:['return-block'],axis:'y',to:72,speed:180}]},
    {when:{xLt:678,afterEvent:1,y:108},actions:[
      {type:'show',ids:['right-wall']},{type:'move',ids:['right-wall'],to:522,speed:67.5}]}
  ];
  four.route=[at(54)];
  repeatHop(four,126,8);
  four.route.push(at(150),hop(234),pause(),
    {holdX:450,untilY:{to:324,compare:'gte'}},at(516),at(522));
  repeatHop(four,594,8);
  four.route.push(at(618),hop(702),pause(),run(843),back(798),
    {run:'left',dir:'left',jumpFor:0.16,untilX:732},
    {holdX:516,untilY:{to:324,compare:'gte'}},at(480));

  var five=base(5,'横穿中央，右阶登顶后越过出锯',
    {x:474,y:366},{x:462,y:72,w:36,h:36});
  five.platforms=[block('door-base',462,108,36,36),block('spawn-base',462,396,36,36),
    block('left-base',354,360,36,36),block('right-base',570,360,36,36),
    block('middle-block',426,252,108,36)];
  rows(five);
  [8,9].forEach(function(i){
    five.platforms.find(function(p){return p.id==='stair-'+i;}).solid=false;
  });
  five.referenceDecorations=[8,9].flatMap(function(i){
    var a=masks[5].rows[i];return a.pixels.map(function(p){
      return {x:a.bounds[0]+p[0],y:a.bounds[1]+p[1],w:p[2],h:p[3]};
    });
  });
  five.saws=[{id:'door-saw',x:522,y:126,r:18,round:true,alive:false,
    motion:{to:960,speed:360}}];
  five.events=[{when:{xLt:537,yLt:120,afterEvent:1},actions:[
    {type:'show',ids:['door-saw']},{type:'move',ids:['door-saw'],to:960,speed:360}]},
    {when:{x:570,yLt:155},actions:[]}];
  five.route=[hop(444),pause(),hop(378),pause(),hop(378),pause(),hop(378),pause(),
    hop(450),pause(),at(510),hop(594),pause(),hop(654),pause(),hop(654),pause(),
    at(630),hop(594),pause(),at(564),hop(516),pause(),hop(486),at(474)];
  var all=[one,two,three,four,five];
  function replace(levels) {
    all.forEach(function(level){
      var i=levels.findIndex(function(old){return old.id===level.id;});
      if(i<0)throw Error('Missing ninth placeholder '+level.id);
      levels[i]=level;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoStairs=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
