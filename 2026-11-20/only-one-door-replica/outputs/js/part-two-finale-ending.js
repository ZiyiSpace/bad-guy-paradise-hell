(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./part-two-finale-ending-pixels.js'),require('./part-two-finale-pixels.js'),require('./part-two-finale-return-pixels.js'));
  else root.OODSecondFinaleEnding=factory(root.OODSecondFinaleEndingPixels,root.OODSecondFinalePixels,root.OODSecondFinaleReturnPixels);
})(typeof globalThis!=='undefined'?globalThis:this,function(pixels,actors,returnDoor){
  'use strict';
  // The single reference still contains the original actor at the spawn.
  // These small interior runs sit on sky; terrain and border runs stay intact.
  var scenery=Object.assign({},pixels,{layers:pixels.layers.map(function(layer){
    if(layer.color!=='#14072c')return layer;
    return {color:layer.color,bands:layer.bands.map(function(band){
      if(band[0]<330||band[1]>360)return band;
      return [band[0],band[1],band[2].filter(function(run){
        return !(run[0]>=38&&run[1]<=58);
      })];
    })};
  })});
  return {
    id:'2-finale-landscape',chapter:2,group:14,stage:5,name:'末门之后',
    width:960,height:540,theme:'poki-reference',secondFinaleEnding:true,
    referenceProgress:false,retryOnInput:true,shapeAnimation:true,fullJump:true,
    referenceColors:{background:pixels.sky,solid:'#14062d'},
    referenceActorPixels:actors.actors,spawn:{x:43,y:330},
    physics:{playerW:12,playerH:30,runSpeed:pixels.motion.initialSpeed,returnSpeed:180,
      minimumRunSpeed:11.25,
      jumpSpeed:420,gravity:1800,maxFall:450,acceleration:10800,friction:10800},
    door:{x:returnDoor.x,y:returnDoor.y,w:returnDoor.w,h:returnDoor.h,hidden:true},
    referenceDoorPixels:returnDoor.rects,
    platforms:[{id:'landscape-floor',x:0,y:360,w:960,h:180}],
    events:[{when:{x:returnDoor.revealX},actions:[{type:'doorShow'}]}],
    reference:{geometry:'displayed-video-palette-and-edge-contours',motion:'spatial-slowdown-hypothesis',
      originalInputEquivalenceVerified:false,returnTriggerVerified:false,
      returnEvidence:'source-ending-measurements-r49.json',
      returnFlow:'Rightward movement reveals Part 3; return left to enter it.'},
    endingPixels:scenery
  };
});
