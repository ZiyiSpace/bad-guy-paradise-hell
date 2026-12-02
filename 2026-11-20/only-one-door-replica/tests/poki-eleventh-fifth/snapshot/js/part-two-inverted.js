/* Tenth group: geometry and routes measured from the frozen visible recordings.
 * Trigger windows and physical parameters remain reconstructed, not exact. */
(function(root) {
  'use strict';
  function rect(id,x,y,w,h,extra) {
    return Object.assign({id:id,x:x,y:y,w:w,h:h},extra);
  }
  function base(stage,name,x,y,doorX,doorY) {
    return {
      id:'2-10-'+stage,chapter:2,doorNo:10,stage:stage,name:name,
      theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
      gravity:-1,doorRequiresGround:false,referenceInvertedDoors:true,
      referenceColors:{background:'#a96540',solid:'#3a0c95'},
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        reconstructionRevision:'tenth-20261126-r1',geometry:'frozen-visible-pixels',
        timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
        originalSolutionRecordingComplete:stage<=3,exactMotionVerified:false},
      reconstructionPending:'Exact physics, trigger windows, native dynamic RGB, HUD and phone are not verified; source rooms 4 and 5 have segmented recordings.',
      physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,
        gravity:1800,maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
      spawn:{x:x,y:y},door:{x:doorX,y:doorY,w:36,h:36},
      platforms:[],spikes:[],saws:[],events:[],portals:[],route:[],routeTimeout:60
    };
  }
  function run(x) {return {run:'right',untilX:x};}
  function back(x) {return {run:'left',dir:'left',untilX:x};}
  function at(x,id) {return Object.assign({holdX:x},id?{untilGroundId:id}:{untilGroundAtX:x});}
  function hop(x,id) {return Object.assign(at(x,id),{jumpFor:0.16});}
  function pause(t) {return {for:t===undefined?0.05:t};}
  function move(id,x,speed,extra) {
    return Object.assign({type:'move',ids:[id],to:x,speed:speed},extra);
  }
  function reveal(id) {return {type:'show',ids:[id]};}
  function teeth(id,x,y) {return {id:id,x:x,y:y,w:36,h:12,dir:'down',hidden:true};}
  function open(id,x,w) {return {id:id,x:x,y:216,w:w,open:false};}

  var one=base(1,'倒挂跨缝，追门后反向跨过新缝',81,324,858,324);
  one.platforms=[rect('ceiling',0,216,960,108)];
  one.pits=[open('first',210,36),open('middle',498,72),open('return',642,36)];
  function gap(id) {return {type:'pitMorph',ids:[id],bottom:324,depthSpeed:100000};}
  one.events=[
    {when:{x:186},actions:[gap('first')]},
    {when:{x:474},actions:[gap('middle')]},
    {when:{x:780},actions:[{type:'doorMove',to:930,speed:450}]},
    {when:{afterEvent:2,elapsed:0.3},actions:[
      {type:'position',ids:['exit'],x:30},gap('return')]},
    {when:{afterEvent:3,xLt:360},actions:[
      {type:'pitMorph',ids:['first'],left:174,right:210,bottom:324,speed:450}]}
  ];
  one.door.id='exit';
  one.route=[run(201),{run:'right',jumpFor:0.16,for:0.47},run(483),
    {run:'right',jumpFor:0.16,for:0.48},run(783),pause(0.35),
    back(687),{run:'left',dir:'left',jumpFor:0.16,for:0.47},
    back(576),{run:'left',dir:'left',jumpFor:0.16,for:0.48},
    back(216),{run:'left',dir:'left',jumpFor:0.16,for:0.47},back(-99)];

  var two=base(2,'倒挂折返三层走廊，逐跳越过新增顶刺',330,360,642,108);
  two.platforms=[rect('left-wall',0,0,282,540),rect('right-wall',714,0,246,540),
    rect('roof',282,0,432,108),rect('middle',390,216,324,36),
    rect('lower',282,324,324,36),rect('bottom',282,468,432,72)];
  two.spikes=[teeth('lower-teeth',354,360),teeth('middle-teeth',570,252),
    teeth('upper-teeth',426,108),teeth('upper-second',498,108),
    teeth('upper-third',570,108)];
  two.events=[
    {when:{input:true},actions:[{type:'spikeUp',ids:['lower-teeth','middle-teeth','upper-teeth']}]},
    {when:{xLt:460,yLt:255,afterEvent:0},actions:[
      move('middle-teeth',390,180),{type:'spikeUp',ids:['upper-second','upper-third']}]}
  ];
  two.route=[{run:'right',jumpFor:0.16,for:0.46},run(627),at(636,'middle'),
    back(621),{run:'left',dir:'left',jumpFor:0.16,for:0.48},back(354),
    at(342,'roof'),run(402),hop(474,'roof'),pause(0.15),
    hop(546,'roof'),pause(0.15),hop(624,'roof'),pause(0.15),run(999)];

  var three=base(3,'倒挂逐阶下降，跨锯后绕回上层门',42,108,642,108);
  three.platforms=[rect('left-roof',0,0,318,108),rect('right-roof',642,0,318,108),
    rect('step-0',66,108,36,36),rect('step-1',102,144,36,36),
    rect('step-2',138,180,36,36),rect('long-bar',174,180,684,72)];
  three.saws=[
    {id:'runner',x:858,y:252,r:18,round:true,
      motion:{from:198,to:198,speed:180,pingpong:true,auto:true}},
    {id:'lower-saw',x:480,y:510,r:72,round:true,alive:false},
    {id:'roof-saw',x:480,y:-90,r:36,round:true,alive:false}
  ];
  // Ping-pong returns to the right bar end.
  three.saws[0].motion.from=858;
  [90,126,162,198].forEach(function(x,i){
    var id='step-saw-'+i;
    three.saws.push({id:id,x:66+36*i,y:126+36*i,r:18,round:true,alive:false,
      motion:{to:-36,speed:180}});
    three.events.push({when:{x:x+24},actions:[reveal(id),move(id,-36,180)]});
  });
  three.events.push({when:{x:390,y:240},actions:[
    reveal('lower-saw'),move('lower-saw',396,120,{axis:'y'}),
    reveal('roof-saw'),move('roof-saw',108,90,{axis:'y'})]});
  three.route=[pause(1.6),hop(90,'step-0'),pause(0.035),hop(126,'step-1'),
    pause(0.035),hop(162,'step-2'),pause(0.035),hop(198,'long-bar'),pause(0.035),
    {run:'right',dodgeSaws:84,untilX:876},at(882,'right-roof'),back(0)];

  var four=base(4,'慢走追门，避开交替高速锯和末次短跳',765,252,642,252);
  four.physics.runSpeed=45;
  four.platforms=[rect('bar',0,216,960,36),rect('left-wall',0,252,30,36),
    rect('right-wall',930,252,30,36)];
  [0,1,2,3].forEach(function(i){
    var id='fast-'+i,left=i%2===0;
    four.saws.push({id:id,x:left?12:948,y:252,r:18,round:true,alive:false});
    four.events.push({when:{xLt:[720,612,504,360][i],
      afterEvent:i?i-1:undefined},actions:[
      {type:'doorMove',to:[534,426,282,246][i],speed:450},
      reveal(id),move(id,left?978:-18,450)]});
  });
  // The last observed arc is 18–21 pixels rather than the earlier ~48.
  // Its cause is unknown; this event is an explicit reconstruction assumption.
  four.events[3].actions.push({type:'physics',jumpSpeed:280});
  four.route=[{run:'left',dir:'left',dodgeSaws:130,untilX:336},
    {holdX:336,dodgeSaws:66,untilEntity:{id:'fast-3',to:252,compare:'lte'}},
    back(0)];
  four.route[2].dodgeSaws=66;

  var five=base(5,'追移动顶梁，三次传送后进入左移门',81,324,894,108);
  five.platforms=[rect('spawn',0,36,102,288),rect('roof-0',246,0,36,108),
    rect('roof-1',462,0,36,108),rect('roof-2',678,0,36,108),
    rect('roof-3',894,0,66,108),rect('lower-0',282,288,72,36),
    rect('lower-1',534,288,72,36),rect('lower-2',786,288,72,36)];
  [156,372,768].forEach(function(x,i){
    five.portals.push({id:'warp-'+i,x:x,y:90,r:18,square:true,hidden:true,
      oneUse:true,hideOnUse:true,transitTime:0.75,topLeft:true,
      to:{x:[312,564,816][i],y:324}});
  });
  five.portals.push({id:'third-left',x:624,y:90,r:18,square:true,
    hidden:true,enabled:false,to:{x:816,y:324}});
  five.events=[
    {when:{x:120},actions:[move('roof-0',210,180)]},
    {when:{groundId:'roof-0'},actions:[{type:'show',ids:['warp-0']}]},
    {when:{portal:{id:'warp-0',arrived:true}},actions:[move('roof-1',426,180)]},
    {when:{afterEvent:2,elapsed:0.3},actions:[move('roof-1',462,180)]},
    {when:{groundId:'roof-1',afterEvent:3,elapsed:0.3},actions:[{type:'show',ids:['warp-1']}]},
    {when:{groundId:'roof-2'},actions:[{type:'portalConfigure',ids:['third-left'],hidden:false}]},
    {when:{afterEvent:5,elapsed:0.9},actions:[{type:'show',ids:['warp-2']}]},
    {when:{x:870,portal:{id:'warp-2',arrived:true}},actions:[
      move('roof-3',822,180),{type:'doorMove',to:822,speed:180}]}
  ];
  five.route=[{run:'right',jumpFor:0.16,untilX:228},at(228,'roof-0'),pause(0.5),
    {holdX:150,jumpFor:0.16,untilPortal:{id:'warp-0',arrived:true}},
    {run:'right',jumpFor:0.16,untilX:480},at(480,'roof-1'),pause(0.5),
    {holdX:366,jumpFor:0.16,untilPortal:{id:'warp-1',arrived:true}},
    {run:'right',jumpFor:0.16,untilX:696},at(696,'roof-2'),pause(1.1),
    {holdX:762,jumpFor:0.16,untilPortal:{id:'warp-2',arrived:true}},
    {run:'right',jumpFor:0.16,untilX:900},{followDoor:true,untilGround:true}];

  var all=[one,two,three,four,five];
  function replace(levels) {
    all.forEach(function(level) {
      var i=levels.findIndex(function(old){return old.id===level.id;});
      if(i<0)throw Error('Missing tenth placeholder '+level.id);
      levels[i]=level;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoInverted=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
