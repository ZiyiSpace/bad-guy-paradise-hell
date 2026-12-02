/* Eleventh group: measured visible corridors and alternating spike banks. */
(function(root){
  'use strict';
  function rect(id,x,y,w,h){return{id:id,x:x,y:y,w:w,h:h};}
  function run(x){return{run:'right',untilX:x};}
  function back(x){return{run:'left',dir:'left',untilX:x};}
  function at(x,id){return{holdX:x,untilGroundId:id,untilGroundAtX:x};}
  function hop(x,id){return Object.assign(at(x,id),{jumpFor:0.17});}
  var one={
    id:'2-11-1',chapter:2,doorNo:11,stage:1,
    name:'在交替地刺之间逐跳落脚，折返下层门',
    theme:'poki-reference',inferred:true,retryOnInput:true,fullJump:true,
    referenceSpikeSteps:true,doorRequiresGround:true,
    referenceColors:{background:'#b05c60',solid:'#3b1674'},
    reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      reconstructionRevision:'eleventh-20261126-r1',geometry:'frozen-visible-pixels',
      timing:'reconstructed',mechanicVerified:true,originalSolutionVerified:true,
      originalSolutionRecordingComplete:true,exactMotionVerified:false},
    reconstructionPending:'Spike phase/reset semantics, exact physics, native actor/door/HUD and phone are not verified.',
    physics:{playerW:12,playerH:30,runSpeed:180,jumpSpeed:420,gravity:1800,
      maxRise:1600,maxFall:450,acceleration:10800,friction:10800},
    spawn:{x:222,y:114},door:{x:210,y:360,w:36,h:36},
    platforms:[rect('left-wall',0,0,174,540),rect('right-wall',786,0,174,540),
      rect('roof',174,0,612,108),rect('spawn-ledge',210,144,576,36),
      rect('upper-end-roof',246,108,540,36),rect('middle',174,252,576,36),
      rect('bottom',174,396,612,144)],
    spikes:[],events:[],saws:[],route:[],routeTimeout:35
  };
  function teeth(id,x,floor,alternate){
    one.spikes.push({id:id,x:x,y:floor-12,w:36,h:12,dir:'up',hidden:alternate,
      blink:{on:1.08,off:1.32,phase:alternate?1.2:0,fade:0.12}});
  }
  [390,678].forEach((x,i)=>teeth('upper-a-'+i,x,252,false));
  [246,534].forEach((x,i)=>teeth('upper-b-'+i,x,252,true));
  [390,534].forEach((x,i)=>teeth('lower-a-'+i,x,396,false));
  [318,462,606].forEach((x,i)=>teeth('lower-b-'+i,x,396,true));
  one.route=[back(177),{holdX:177,for:0.65},
    run(222),hop(303,'middle'),{for:0.15},
    run(366),hop(447,'middle'),{for:0.15},
    run(510),hop(591,'middle'),{for:0.15},
    run(654),hop(735,'middle'),{for:0.15},
    run(762),at(762,'bottom'),back(660),{for:0.15}];
  [588,516,444,372,300].forEach(x=>{
    one.route.push(hop(x,'bottom'),{for:0.15});
  });
  one.route.push(back(-99));
  function replace(levels){
    [one].forEach(level=>{
      const i=levels.findIndex(old=>old.id===level.id);
      if(i<0)throw Error('Missing eleventh placeholder '+level.id);
      levels[i]=level;
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replace;
  else root.replacePartTwoCorridors=replace;
})(typeof globalThis!=='undefined'?globalThis:this);
