/* Part II seventh door: five source-passed rooms, reconstructed timing. */
(function (root) {
  'use strict';
  var pixels = typeof module === 'object' && module.exports ?
    require('./part-two-projectile-pixels.js') : root.partTwoProjectilePixels;
  function block(id, x, y, w, h, extra) {
    return Object.assign({ id: id, x: x, y: y, w: w, h: h }, extra);
  }
  function left(x, jump) { return { run: 'left', dir: 'left', untilX: x, jump: !!jump }; }
  function right(x, jump) { return { run: 'right', untilX: x, jump: !!jump }; }
  function fire(shot, delay) { return { type: 'projectileFire', shot: shot, delay: delay || 0 }; }
  function damage(id, amount) { return { type: 'projectileDamage', id: id, amount: amount }; }
  function shot(x, y, vx, target, amount) {
    return { x: x, y: y, vx: vx, target: target,
      onImpact: target ? [damage(target, amount)] : [] };
  }
  function button(id, x, y, actions, repeat) {
    return { id: id, x: x, y: y - 12, w: 24, h: 12, kind: 'button', face: 'up',
      hitBox: { x: x, y: y - 1, w: 24, h: 2 }, actions: actions,
      once: !repeat, resetOnLeave: !!repeat };
  }
  function decorations(stage, keys) {
    return keys.flatMap(function (key) {
      var mask = pixels[stage][key];
      return mask.pixels.map(function (p) {
        return { x: mask.bounds[0] + p[0], y: mask.bounds[1] + p[1], w: p[2], h: p[3] };
      });
    });
  }
  function base(stage, name, spawn, door) {
    return { id: '2-7-' + stage, chapter: 2, doorNo: 7, stage: stage, name: name,
      theme: 'poki-reference', inferred: true, retryOnInput: true, routeTimeout: 55,
      doorRequiresGround: true,
      referenceColors: { background: '#dbc36c', solid: '#115790' },
      reference: { url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-25',
        geometry: 'frozen-visible-pixels', timing: 'reconstructed', mechanicVerified: true,
        originalSolutionVerified: true, originalSolutionRecordingComplete: true,
        exactMotionVerified: false },
      reconstructionPending: 'Projectile firing and steering, collision masks, full source chain, HUD and phone comparison remain.',
      physics: { playerW: 12, playerH: 30, runSpeed: 180, jumpSpeed: 420,
        gravity: 1800, maxFall: 1100, acceleration: 10000, friction: 10000 },
      spawn: spawn, door: door };
  }
  var one = base(1, '双层炮口、按钮三发拆墙', { x: 42, y: 222 },
    { x: 894, y: 324, w: 36, h: 36 });
  one.physics.jumpSpeed = 390;
  one.platforms = [block('upper-left',0,252,714,36), block('upper-right',750,252,210,36),
    block('lower-floor',0,360,960,36), block('exit-upper-wall',786,288,36,33),
    block('exit-lower-wall',786,327,36,33),
    block('refuge',174,216,72,6,{ oneWay: true, kind: 'invisible' })];
  one.referenceDecorations = decorations(1,['upper-gun','refuge']).concat(
    [{ x:870,y:249,w:12,h:3 }]);
  one.projectileEmitters = [{ id:'upper',start:1.2,period:1.5,count:2,shot:shot(858,222,-180) }];
  one.events = [{ when:{ x:595,yLt:252 },actions:[
    fire(shot(858,222,-180)),fire(shot(858,222,-180),0.4),fire(shot(858,222,-180),0.8)] }];
  one.sensors = [button('lower-button',396,360,[
    fire(shot(66,330,180,'exit-lower-wall'),0.8),
    fire(shot(66,330,180,'exit-lower-wall'),1.2),
    fire(shot(66,330,180,'exit-lower-wall'),1.6)])];
  one.route = [right(156),right(204,true),{untilGroundId:'refuge'},{for:0.6},
    {run:'right',untilX:595,dodgeShots:85},left(276),left(210,true),
    {untilGroundId:'refuge'},{for:6},right(720),{untilGround:true},
    left(453),left(405,true),{untilGround:true},{for:0.5},right(765),
    {untilShot:{behind:105,y:330}},left(705,true),right(999,true)];

  var two = base(2, '按钮逐段拆墙，出口再生后退过弹', { x:762,y:186 },
    {x:858,y:288,w:36,h:36});
  two.platforms = [block('floor',0,324,960,216),block('upper-roof',534,216,426,36),
    block('upper-hang',534,252,144,36),block('exit-wall',678,252,144,72),
    block('right-wall',930,252,30,72)];
  two.referenceDecorations = decorations(2,['lower-gun']);
  two.sensors = [button('wall-button',252,324,[fire(shot(66,294,216,'exit-wall',36),0.08)],true)];
  two.events = [{when:{x:672,entityAt:{id:'exit-wall',axis:'w',to:0}},actions:[
    {type:'position',ids:['exit-wall'],x:786},
    {type:'platformResize',ids:['exit-wall'],to:36,speed:10000,centered:false},
    {type:'show',ids:['exit-wall']},fire(shot(66,294,216,'exit-wall',36),0.05)]}];
  two.route = [left(498),{untilGround:true},left(309),left(264,true),{untilGround:true}];
  for(var n=0;n<4;n++){
    two.route.push({untilShot:{behind:105,y:294}},left(189,true),{for:3.6});
    if(n<3)two.route.push(right(264,true),{untilGround:true});
  }
  two.route.push(right(207),right(330,true),right(678),left(486),
    {untilShot:{behind:105,y:294}},left(420,true),right(999,true));

  var three = base(3, '换位缺口、假落口与换边门', {x:726,y:42},
    {id:'exit',x:894,y:324,w:36,h:36});
  three.platforms = [72,144,216,288,360].map(function(y,i){return block('band-'+i,0,y,960,36);});
  three.pits = [[210,72],[714,144],[210,216],[210,288]].map(function(p,i){
    return {id:'gap-'+i,x:p[0],y:p[1],w:36,bottom:p[1]+36};});
  three.referenceDecorations = decorations(3,['gun-1','gun-2','gun-3','gun-4']).concat([
    {x:210,y:288,w:36,h:36},{x:714,y:288,w:36,h:36,color:'#dbc36c'}]);
  three.projectileEmitters = [42,114,186,258].map(function(y,i){
    return {id:'lane-'+i,start:1.2,period:3,count:2,shot:shot(i%2?66:894,y,i%2?330:-330)};});
  three.events = [
    {when:{xLt:489,y:180,yLt:216},actions:[
      {type:'pitMorph',ids:['gap-2'],left:714,right:750,bottom:252,speed:1000000},
      {type:'projectileEmitter',ids:['lane-0'],restart:true,wait:1,
        values:{count:100},clear:true},
      {type:'projectileEmitter',ids:['lane-1'],restart:true,wait:1,
        values:{shot:shot(894,114,-330),count:100}},
      {type:'projectileEmitter',ids:['lane-2'],restart:true,wait:1,
        values:{shot:shot(66,186,330),count:100}},
      {type:'projectileEmitter',ids:['lane-3'],restart:true,wait:1,
        values:{shot:shot(894,258,-330),count:100}}]},
    {when:{x:432,y:324},actions:[
      {type:'position',ids:['exit'],x:30},
      fire(shot(858,330,-180),0.1)]}
  ];
  three.route = [left(222),{untilGround:true},right(720),
    {untilGround:true},{for:1.2},left(483),right(684),{for:0.75},
    right(723),{untilGround:true},left(222),
    {untilGround:true},right(447),left(-99)];

  var four = base(4, '右侧弹板与追踪弹，上行连续短跳', {x:330,y:366},
    {x:102,y:72,w:36,h:36});
  four.platforms = [block('left-upper-wall',0,0,66,360),
    block('left-lower-wall',0,360,30,36),block('right-wall',894,0,66,396),
    block('floor',0,396,960,36),block('upper-main',66,324,684,36),
    block('left-door-floor',66,108,108,36),block('far-right-step',858,288,36,36)];
  var ledges = [[318,72,108],[426,108,72],[606,108,180],[174,144,72],[390,144,72],
    [570,144,36],[642,144,216],[210,180,72],[354,180,72],[714,180,108],
    [354,216,72],[642,216,108],[390,252,144]];
  ledges.forEach(function(p,i){four.platforms.push(block('ledge-'+i,p[0],p[1],p[2],6,
    {oneWay:true,kind:'invisible'}));});
  four.referenceDecorations = decorations(4,[72,108,144,180,216,252].map(function(y){return 'dash-'+y;}));
  four.platforms.push(block('lower-visual-wall',714,360,36,36,{solid:false}));
  four.referenceDecorations.push({x:714,y:360,w:36,h:36,
    visibleWhen:{entity:'lower-visual-wall',axis:'alpha',min:0.1}});
  four.launchPads = [{id:'right-low',x:786,y:396,w:36,power:700},
    {id:'right-high',x:858,y:288,w:36,power:740},{id:'main-launch',x:678,y:324,w:36,power:700}];
  four.sensors = [button('early-button',252,396,[fire({
    x:66,y:366,vx:450,homing:{delay:1.55,speed:120,turn:5}},0.1)])];
  four.events = [{when:{x:660},actions:[
    {type:'hide',ids:['lower-visual-wall']},
    fire({x:66,y:366,vx:450,homing:{delay:1.55,speed:120,turn:5}},2)]}];
  four.route = [{run:'right',untilBounce:{id:'right-high',count:1}},
    {holdX:876,untilY:{to:171,compare:'lte'}},left(750),
    {holdX:750,untilGroundId:'ledge-6'},
    {run:'left',dir:'left',untilX:660,jumpFor:0.18},
    {untilGroundId:'ledge-2'},{for:0.45},left(618),
    {run:'left',dir:'left',untilX:477,jumpFor:0.18},{untilGroundId:'ledge-12'},
    left(405),{jumpFor:0.18,for:0.58},{jumpFor:0.18,for:0.58},{jumpFor:0.18,for:0.58},
    {run:'right',untilX:435,jumpFor:0.18},{untilGroundId:'ledge-1'},
    {run:'left',dir:'left',untilX:360,jumpFor:0.18},{untilGroundId:'ledge-0'},
    left(327),{run:'left',dir:'left',untilX:225,jumpFor:0.18},{untilGroundId:'ledge-3'},
    left(183),{run:'left',dir:'left',untilX:120,jumpFor:0.18},{untilGround:true}];

  var five = base(5, '左右左三次按钮，低位避弹与中央高门', {x:366,y:402},
    {x:462,y:72,w:36,h:36});
  five.platforms = [block('floor',30,432,900,72),
    block('door-left-wall',453,0,9,180),block('door-right-wall',498,0,9,180),
    block('door-block',462,108,36,36),block('left-gun-floor',0,144,66,36)];
  five.referenceDecorations = decorations(5,['upper-gun']);
  var pads = [[66,432],[246,432],[462,432],[678,432],[858,432],[174,360],[750,360],
    [354,324],[570,324],[66,252],[246,252],[678,252],[858,252],[390,180],[534,180]];
  five.launchPads = pads.map(function(p,i){
    if(p[1]<432)five.platforms.push(block('pad-support-'+i,p[0],p[1],36,6,
      {oneWay:true,kind:'invisible'}));
    return {id:'launch-'+i,x:p[0],y:p[1],w:36,power:700};});
  five.sensors = [button('left-button',180,432,[{type:'projectileSequence',id:'left-button'}],true),
    button('right-button',756,432,[{type:'projectileSequence',id:'right-button'}],true)];
  five.sensors[1].hidden = true; five.sensors[1].enabled = false;
  five.projectileSequence = {ids:['left-button','right-button','left-button'],
    wallIds:['door-left-wall','door-right-wall'],bottoms:[180,144,108,0],
    actions:[[fire({x:66,y:114,vx:120,homing:{delay:0,speed:120,turn:2}}),
      {type:'show',ids:['right-button']},{type:'hide',ids:['left-button']}],
      [{type:'hide',ids:['right-button']},{type:'show',ids:['left-button']}],
      [{type:'hide',ids:['left-button']}]]};
  five.route = [left(225),{holdX:222,untilGround:true},left(192),right(804),
    {holdX:810,untilGround:true},left(765),left(633),{holdX:630,untilGround:true},
    left(519),{run:'left',dir:'left',untilX:225,jumpFor:0.18},
    {holdX:222,untilGround:true},left(192),right(477),{holdX:474,untilGround:true}];
  five.reconstructionPending += ' Fifth original exit is recorded across two continued captures.';
  var all = [one,two,three,four,five];
  all.forEach(function(l){
    l.referenceSensorPixels = {};
    (l.sensors||[]).forEach(function(s){l.referenceSensorPixels[s.id]={
      raised:[[0,9,24,3],[3,0,18,9]],pressed:[[0,9,24,3]]};});
  });
  four.referenceSensorPixels['early-button'].raised = pixels[4].button.pixels.map(function(p){
    return [p[0],p[1]-3,p[2],p[3]];});
  [four,five].forEach(function(l){l.launchPads.forEach(function(p,i){
    p.pixels = pixels[l.stage]['launch-pads'][i];});});
  function append(levels){all.forEach(function(l){levels.push(l);});}
  if(typeof module==='object'&&module.exports)module.exports=append;
  else root.appendPartTwoProjectiles=append;
})(typeof globalThis!=='undefined'?globalThis:this);
