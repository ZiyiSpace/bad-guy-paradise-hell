/* Second finale: continuous entrance plus measured saw, bridge and dot sections.
 * Source input equivalence and collision boundaries still need independent checks. */
(function(root){
  'use strict';
  function replacePartTwoFinale(levels){
    const index=levels.findIndex(l=>l.id==='2-14-final');
    if(index<0)throw Error('Second finale missing');
    const previous=levels[index];
    const sawIds=[1425,1785,2118,1587,1947].map(x=>'arena-saw-'+x);
    const bridgeCells=Array.from({length:7},(_,i)=>
      i===0?'moving-island':i===6?'long-moving-bridge':'bridge-cell-'+i);
    // The visible source requires two returns across the arena: 1, 3, 2, 4.
    const arenaButtons=[1416,1920,1632,2136];
    const waitForArenaRise=(x,holdX)=>[
      {holdX,untilEntity:{id:'arena-saw-'+x,axis:'y',to:340,compare:'gte'}},
      {holdX,untilEntity:{id:'arena-saw-'+x,axis:'y',to:250,compare:'lte'}}
    ];
    const dotRows=[
      [90,[5124,5556]],
      [126,[5160,5196,5232,5268,5304,5376,5412,5448,5484,5520]],
      [162,[5196,5232,5268,5412,5448,5484]],
      [198,[5232,5268,5412,5448]],
      [234,[5088,5592]],[270,[5124,5556]],
      [306,[5124,5160,5196,5232,5448,5484,5520,5556]],
      [342,[5160,5196,5232,5268,5304,5340,5376,5412,5448,5484,5520]],
      [378,[5232,5268,5304,5340,5376,5412,5448]]
    ];
    const pixels=typeof module==='object'&&module.exports ?
      require('./part-two-finale-pixels.js') : root.OODSecondFinalePixels;
    const measuredAir=levels.find(l=>l.referenceActorPixels&&
      l.referenceActorPixels.airLeft).referenceActorPixels;
    const movingHazard=pixels.trajectory;
    levels[index]=Object.assign({},previous,{
      name:'连续末门：推块暗梯、反弹锯轮、移动桥与飞行笑脸',
      width:5820,horizontalScroll:{focusX:480},
      theme:'poki-reference',fullJump:true,shapeAnimation:true,retryOnInput:true,
      referenceProgress:false,
      referenceActorPixels:{...pixels.actors,...pixels.nativeFlightActors},
      referenceAirActorPixels:{
        left:{...measuredAir.airLeft,topOffset:0},
        right:{...measuredAir.airRight,topOffset:0}
      },
      referenceSmoothRoundSaws:sawIds,
      referenceRoundSawPixelSize:32,
      postFinale:typeof module==='object'&&module.exports ?
        require('./part-two-finale-ending.js') : root.OODSecondFinaleEnding,
      referenceJetpackExhaust:true,
      doorRequiresGround:true,doorRequiresPickups:true,
      referenceColors:{background:'#963e4a',solid:'#14062d'},
      // Native PNG comparisons r62/r63 select these wider sprite bands.
      // Offsets use the pickup center; collision boxes remain 12x12.
      referencePickupPixels:{
        dot:[[-5,-7,10,3],[-7,-4,14,8],[-5,4,10,3]]
      },
      referenceDoorPixels:[
        [4.5,0,27,4.5,'#14062d'],
        [2.25,2.25,31.5,4.5,'#14062d'],
        [0,4.5,36,31.5,'#14062d'],
        [6.75,4.5,22.5,4.5,'#c8c8c8'],
        [4.5,6.75,27,29.25,'#c8c8c8']
      ],
      referencePlatformPixels:{
        'raised-square':pixels.raisedSquare,
        'stair-top':[[14,0,9,5],[25,0,9,5],[37,0,8,5],[50,0,9,5],
          [61,0,9,5],[72,0,10,5],[86,0,9,5],[97,0,9,5],[109,0,9,5]],
        ...Object.fromEntries([4,5,4,5,5,4].map((h,i)=>[
          'stair-'+i,[[2,0,9,h],[13,0,9,h],[25,0,9,h]]]))
      },
      referenceSensorPixels:{
        'roof-switch':{raised:[[0,-2,2,2],[0,0,11,2],[0,2,14,14],
          [0,16,11,2],[0,18,2,2]],pressed:[]},
        'floor-button':{raised:[[2,0,14,2],[0,2,18,9],[-2,11,22,2]],
          pressed:[]},
        'low-gravity-switch':{
          raised:[[-3,0,24,2],[-1,2,20,2],[0,4,18,10],[2,14,14,2],[6,16,6,1]],
          pressed:[[-3,0,24,2]]},
        'low-gravity-return-switch':{
          raised:[[0,0,18,8],[1,8,16,1],[2,9,14,1],[3,10,12,1],[7,11,4,1]],
          pressed:[]},
        'low-gravity-exit-switch':{
          raised:[[0,0,18,8],[2,8,14,2],[3,10,12,1],[4,11,10,1]],
          pressed:[]},
        ...Object.fromEntries(arenaButtons.map(x=>['arena-button-'+x,{
          raised:[[2,0,14,2],[0,2,18,9],[-2,11,22,2]],
          pressed:[[0,9,18,2],[-2,11,22,2]]
        }]))
      },
      referenceSpikePixels:pixels.ceilingTeeth,
      reference:{url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        reconstructionRevision:'second-finale-continuous-20261129-r63',
        geometry:'continuous-screen-measured',timing:'segmented-frame-measured',
        entranceSolutionVerified:true,originalSolutionVerified:true,exactPhysicsVerified:false,
        originalSolutionRecording:'r52-source-full-finale-and-map-return.json',
        entranceRecording:'poki2-final-continuous-saw-run-r96.json'},
      reconstructionPending:'Ordinary trusted source input has now completed the entrance,1/3/2/4 arena,2964 ->2712 ->3216 ceiling chain,seven bridges,all ordinary smiley dots,white door,landscape,Part3 reveal and left return to the map. The r52 source record includes pauses and guarded sampling recovery,not an uninterrupted timed playthrough. Visible source portal measurements support a252..288 top and an18x72 entry column removed after ordinary dots; exact pickup and removal timing remain open. Native compositor captures support normalized pursuit and actor heading. The late third-tunnel foot arc uses a reconstructed120Hz impulse; earlier gravity restoration and another source take remain open. Two bridge takes place onset near3719.4,selecting3720 over3756/3702. Fast tail departure was observed near4459.5 at4.04s versus6.99s in the stopping take; a reconstructed4458 trigger supplements the7s timer. A new fast source take,pursuit spawn,solid contacts,third entrance timing,flight residuals,return-stem trigger validation,long-term bounce decay,collision and death-shake boundaries,actor/HUD animation,full original equivalence and physical phone validation remain open.',
      physics:{playerW:12,playerH:30,airborneBodyHeight:24,runSpeed:180,jumpSpeed:420,gravity:1800,
        maxRise:1600,maxFall:450,acceleration:10800,friction:1500,
        airFriction:10800},
      spawn:{x:222,y:366},door:{id:'exit',x:5754,y:324,w:36,h:36},
      platforms:[
        {id:'left-upper',x:0,y:0,w:138,h:288},
        {id:'left-inner',x:0,y:288,w:30,h:144},
        {id:'left-lower',x:0,y:432,w:138,h:108},
        {id:'entry-beam',x:30,y:396,w:756,h:36},
        {id:'push-bump',x:102,y:360,w:46,h:36,pushable:true,pushFriction:450,pushMaxX:342},
        {id:'square',x:390,y:324,w:36,h:36},
        {id:'roof-switch-column',x:570,y:0,w:36,h:144},
        {id:'right-shaft',x:786,y:0,w:72,h:360},
        ...[360,324,288,252,216,180].map((y,i)=>({
          id:'stair-'+i,x:750,y,w:36,h:5,kind:'hatch',oneWay:true})),
        {id:'stair-top',x:666,y:144,w:120,h:5,kind:'hatch',oneWay:true},
        {id:'right-tail',x:678,y:396,w:108,h:36,alive:false,solid:false},
        {id:'exit-support',x:858,y:396,w:72,h:36},
        {id:'jump-bridge',x:912,y:396,w:108,h:9,alive:false,solid:false},
        {id:'next-floor',x:1002,y:396,w:1512,h:36},
        {id:'next-foundation',x:1038,y:432,w:1476,h:108},
        {id:'tunnel-roof',x:1038,y:0,w:288,h:324},
        {id:'tunnel-blocker',x:1038,y:324,w:36,h:72},
        {id:'second-tunnel-roof',x:2226,y:0,w:288,h:324},
        {id:'second-tunnel-entry-blocker',x:2226,y:324,w:36,h:72},
        {id:'second-tunnel-stem',x:2334,y:324,w:36,h:72,alive:false,solid:false},
        {id:'low-gravity-roof',x:2514,y:0,w:1188,h:72},
        {id:'low-gravity-floor',x:2514,y:396,w:1188,h:72},
        {id:'raised-square',x:2874,y:396,w:36,h:36},
        {id:'third-tunnel-roof',x:3414,y:72,w:288,h:252},
        {id:'third-tunnel-entry-blocker',x:3414,y:324,w:36,h:72},
        {id:'third-tunnel-stem',x:3522,y:324,w:36,h:72,alive:false,solid:false},
        {id:'third-foundation',x:3414,y:468,w:288,h:72},
        // Native Right-only input crosses the newly opened first gap.
        // A reconstructed1px descending top step preserves solid undersides;
        // source underside behavior is not independently certified.
        ...bridgeCells.map((id,i)=>({
          id,x:3702+108*i,y:396,w:108,h:36,topContactStep:1
        })),
        // Two ordinary source takes lose support when this tail retreats.
        // It moves independently instead of carrying the actor across the gap.
        {id:'bridge-tail',x:4458,y:396,w:144,h:36,carryX:false},
        {id:'flight-tunnel-roof',x:4602,y:0,w:360,h:288},
        {id:'flight-tunnel-floor',x:4602,y:396,w:360,h:144},
        {id:'flight-tunnel-step',x:4746,y:360,w:216,h:36},
        {id:'flight-tunnel-stem',x:4854,y:288,w:36,h:72,alive:false,solid:false},
        {id:'face-roof',x:4962,y:0,w:756,h:36},
        {id:'exit-upper',x:5718,y:0,w:102,h:288},
        {id:'exit-arch-top',x:5682,y:252,w:138,h:36},
        {id:'exit-pickup-gate',x:5682,y:288,w:18,h:72},
        {id:'exit-arch-bottom',x:5682,y:360,w:138,h:36},
        {id:'exit-base',x:5718,y:396,w:102,h:144},
      ],
      pits:[
        {id:'arena-pit-left',x:1506,y:396,w:36,open:false},
        {id:'arena-pit-right',x:2010,y:396,w:36,open:false},
        {id:'low-gravity-pit-left',x:2694,y:396,w:72},
        {id:'low-gravity-pit-right',x:3162,y:396,w:72}
      ],
      sensors:[
        {id:'floor-button',x:399,y:383,w:18,h:13,face:'up',
          actions:[{type:'hide',ids:['entry-beam']}]},
        {id:'roof-switch',x:606,y:117,w:13,h:18,hideOnUse:true,
          actions:[
            {type:'platformResize',ids:['entry-beam'],to:570,speed:3600},
            {type:'show',ids:['right-tail']},
            {type:'platformResize',ids:['right-tail'],to:180,speed:900}
          ]}
        ,...arenaButtons.map((x,i)=>({
          id:'arena-button-'+x,x:x-9,y:383,w:18,h:13,face:'up',hidden:true,
          enabled:false,
          actions:i<arenaButtons.length-1 ?
            [{type:'show',ids:['arena-button-'+arenaButtons[i+1]]}] : [
              {type:'move',ids:['second-tunnel-entry-blocker'],axis:'y',to:252,speed:450},
              {type:'sawResize',ids:sawIds,to:0,speed:36},
              {type:'hide',ids:sawIds,delay:1}
            ]
        })),
        {id:'low-gravity-switch',x:2955,y:72,w:18,h:16,face:'down',
          actions:[
            {type:'move',ids:['raised-square'],axis:'y',to:360,speed:180},
            {type:'show',ids:['rotating-hazard'],delay:.45},
            {type:'show',ids:['low-gravity-return-switch']}
          ]},
        {id:'low-gravity-return-switch',x:2703,y:72,w:18,h:12,face:'down',
          hidden:true,enabled:false,hideOnUse:true,
          actions:[{type:'show',ids:['low-gravity-exit-switch']}]},
        {id:'low-gravity-exit-switch',x:3207,y:72,w:18,h:12,face:'down',
          hidden:true,enabled:false,hideOnUse:true,
          actions:[{type:'move',ids:['third-tunnel-entry-blocker'],
            axis:'y',to:252,speed:450}]}
      ],
      saws:[
        ...[1425,1785,2118,1587,1947].map(x=>({
          id:'arena-saw-'+x,x,y:-36,r:36,round:true,alive:false,
          collisionScale:1,
          // Two separate 24s source captures support this repeating period.
          // First fall and floor hold retain their separately measured timing.
          motion:{axis:'y',curve:'bounce',min:198,max:360,period:145/60,
            firstFall:{from:-36,speed:270,hold:1/30}}
        })),
        {id:'rotating-hazard',x:movingHazard[0].x,y:movingHazard[0].y,
          r:18,alive:false,initialSpin:movingHazard[0].spin,spinSpeed:0,
          bladeVertices:pixels.vertices,
          // Native pixel comparisons select constant total speed toward the
          // actor over per-axis chasing and distance-proportional speed.
          // These are reconstruction observations, not source engine constants.
          follow:{sensor:'low-gravity-switch',axes:'xy',speed:88,headingOffset:1.62,
            collideSolids:true}}
      ],
      spikes:[3162,3234].map((x,i)=>({
        id:i?'later-ceiling-teeth-right':'later-ceiling-teeth',
        x,y:72,w:36,h:12,dir:'down',hidden:true})),
      pickups:dotRows.flatMap(([y,xs])=>xs.map(x=>({
        id:'face-'+x+'-'+y,x:x-6,y:y-6,w:12,h:12,kind:'dot',
        drawRadius:6,trap:x===5376&&y===126
      }))),
      events:[
        {when:{x:864,yLt:360},actions:[
          {type:'show',ids:['jump-bridge']},
          {type:'move',ids:['jump-bridge'],axis:'y',to:351,speed:450}
        ]},
        {when:{x:990},actions:[{type:'hide',ids:['tunnel-blocker']}]},
        {when:{x:1758},actions:[
          {type:'show',ids:['arena-button-'+arenaButtons[0]]},
          {type:'pitOpen',ids:['arena-pit-left','arena-pit-right'],depthSpeed:1080},
          {type:'show',ids:sawIds.slice(0,3),delay:.8},
          {type:'move',ids:sawIds.slice(0,3),delay:.8},
          {type:'show',ids:sawIds.slice(3),delay:2.15},
          {type:'move',ids:sawIds.slice(3),delay:2.15}
        ]},
        // Source pixels keep this stem absent until the actor exits the tunnel;
        // it then grows downward through the measured 72-pixel clearance.
        {when:{x:2502},actions:[
          {type:'show',ids:['second-tunnel-stem']},
          {type:'platformResize',ids:['second-tunnel-stem'],axis:'h',
            from:0,to:72,speed:450,carry:false}
        ]},
        {when:{x:2478},actions:[
          {type:'physics',jumpSpeed:480,gravity:240,maxRise:480,maxFall:450}]},
        {when:{sensor:'low-gravity-return-switch'},actions:[
          {type:'spikeUp',ids:['later-ceiling-teeth','later-ceiling-teeth-right']}]},
        {when:{x:3582},actions:[
          {type:'show',ids:['third-tunnel-stem']},
          // The source's late third-tunnel held jump has a normal-gravity
          // foot arc and450px/s fall limit.392.5 matches its observed foot
          // motion at this runtime's fixed120Hz step; this is a reconstruction
          // value, not a source engine constant. Earlier restoration timing
          // still needs an independent native boundary observation.
          {type:'physics',jumpSpeed:392.5,gravity:1800,maxRise:400,maxFall:450}
        ]},
        // Distinct roof-anchored centres stay fixed while108px slices shrink
        // one second apart. The actor stops and the sequence keeps advancing.
        // Two independent native visible takes place the onset near3719.4.
        //3720 is a reconstruction threshold; exact source internals are unknown.
        {when:{x:3720},actions:[
          ...bridgeCells.flatMap((id,i)=>[
            {type:'platformResize',ids:[id],to:i===6?52:0,
              speed:i===6?36:72,centered:true,carry:false,delay:i},
            ...(i<6?[{type:'hide',ids:[id],delay:i+1.5}]:[])
          ]),
          {type:'move',ids:['bridge-tail'],axis:'x',to:4602,speed:450,delay:7},
          {type:'hide',ids:['bridge-tail'],delay:7.35},
          {type:'platformResize',ids:['long-moving-bridge'],to:396,speed:171,
            centered:true,carry:false,delay:8}
        ]},
        // Two native entries already show black flight particles by4926.
        //4920 beats4914/4962 in both fixed-clock Canvas entry comparisons;
        //4890 activates the return stem while the actor is still under it.
        {when:{x:4920},actions:[
          {type:'jetpack'},
          // Separate native release and reversal arcs support1200 downward
          // acceleration and900 held thrust, with225 limits. Input response,
          // sprite bounds and horizontal braking still have residual errors.
          {type:'physics',jumpSpeed:225,gravity:1200,jetpackThrust:900,maxRise:225,maxFall:225,
            runSpeed:135,airSpeed:135,airFriction:225},
          {type:'show',ids:['flight-tunnel-stem']}
        ]},
        // A fast native crossing moves the tail at observed actor4459.5,
        // before the7s timer. Keep the timer for the stationary last-cell take.
        // Guard the initial tail position so a late crossing cannot restart it.
        {when:{x:4458,afterEvent:7,
          entityAt:{id:'bridge-tail',axis:'x',to:4458}},actions:[
          {type:'move',ids:['bridge-tail'],axis:'x',to:4602,speed:450},
          {type:'hide',ids:['bridge-tail'],delay:.35}
        ]},
        // Visible source closes the72px entrance with an18px column until
        // every ordinary dot is collected. The5376/126 trap is excluded.
        {when:{pickupsCollected:true},actions:[
          {type:'hide',ids:['exit-pickup-gate']}
        ]}
      ],
      routeTimeout:180,
      route:[
        {untilGround:true},{run:'left',dir:'left',untilX:186},
        {run:'left',jump:true,dir:'left',untilX:78},{untilGround:true},{for:0.15},
        {run:'right',untilX:294},{for:0.15},
        {followPlatform:'push-bump',jump:true,untilGroundId:'push-bump'},{for:0.15},
        {run:'right',jump:true,untilGroundId:'square'},{for:0.15},
        {run:'right',jump:true,for:0.5},{run:'right',untilGround:true},
        {run:'right',untilX:762},
        {holdX:762,hop:true,untilGroundId:'stair-top'},{for:0.08},
        {run:'left',dir:'left',untilX:678},
        {run:'left',jump:true,dir:'left',untilX:612},
        {holdX:612,untilSensor:'roof-switch'},
        {run:'right',untilGroundId:'right-tail'},
        {run:'right',untilX:874},{for:0.2},
        {jump:true,untilY:{to:348,compare:'lte'}},
        {run:'right',jump:true,for:0.2},
        {run:'right',untilX:1482},
        {run:'right',jump:true,untilGround:true},
        {run:'right',untilX:1758},
        {run:'left',dir:'left',untilX:1560},
        {run:'left',jump:true,dir:'left',untilX:1482},{untilGround:true},{for:.1},
        ...waitForArenaRise(1425,1482),
        {run:'left',dir:'left',untilSensor:'arena-button-1416'},
        {run:'right',untilX:1482},{for:.15},
        ...waitForArenaRise(1587,1482),
        {run:'right',jump:true,untilX:1650},{untilGround:true},
        {run:'right',untilX:1722},{for:.15},
        ...waitForArenaRise(1785,1722),
        {run:'right',untilSensor:'arena-button-1920'},
        {run:'left',dir:'left',untilX:1848},{for:.15},
        ...waitForArenaRise(1785,1848),
        {run:'left',dir:'left',untilSensor:'arena-button-1632'},
        {run:'right',untilX:1722},{for:.15},
        ...waitForArenaRise(1785,1722),
        {run:'right',untilX:1884},{for:.15},
        ...waitForArenaRise(1947,1884),
        {run:'right',untilX:1980},{for:.15},
        {run:'right',jump:true,untilX:2055},{untilGround:true},{for:.15},
        ...waitForArenaRise(2118,2055),
        {run:'right',untilSensor:'arena-button-2136'},
        {run:'right',untilX:2628},
        {run:'right',jump:true,untilX:2826},{untilGround:true},{for:.1},
        {holdX:2964,jump:true,untilSensor:'low-gravity-switch'},
        {run:'left',dir:'left',untilX:2634},{untilGround:true},{for:.1},
        {run:'right',jump:true,untilX:2712},
        {holdX:2712,jump:true,untilSensor:'low-gravity-return-switch'},
        {run:'right',untilX:3132},
        {run:'right',jump:true,untilX:3216},
        {holdX:3216,jump:true,untilSensor:'low-gravity-exit-switch'},
        {holdX:3216,untilY:{to:90,compare:'gte'}},
        {run:'right',untilX:3276},{untilGround:true},
        {run:'right',untilX:3894},
        {run:'right',untilX:4410},{for:.2},
        {run:'left',dir:'left',untilX:4392},
        {holdX:4392,untilEvent:7},
        {holdX:4392,untilEntity:{id:'long-moving-bridge',axis:'w',to:396,compare:'gte'}},
        {run:'right',untilX:4722},
        {run:'right',jump:true,untilX:4992},
        {brakeX:5076,jetBrakeY:219,untilStopX:5076},
        {brakeX:5136,jetBrakeY:294,untilStopX:5136},
        {brakeX:5544,jetBrakeY:330,untilStopX:5544},
        {brakeX:5250,jetBrakeY:366,untilStopX:5250},
        {brakeX:5520,jetBrakeY:294,untilStopX:5520},
        {brakeX:5154,jetBrakeY:294,untilStopX:5154},
        {brakeX:5580,jetBrakeY:222,untilStopX:5580},
        {brakeX:5550,jetBrakeY:75,untilStopX:5550},
        {brakeX:5490,jetBrakeY:111,untilStopX:5490},
        {brakeX:5418,jetBrakeY:183,untilStopX:5418},
        {brakeX:5454,jetBrakeY:147,untilStopX:5454},
        {brakeX:5244,jetBrakeY:183,untilStopX:5244},
        {brakeX:5190,jetBrakeY:147,untilStopX:5190},
        {brakeX:5154,jetBrakeY:111,untilStopX:5154},
        {brakeX:5304,jetBrakeY:111,untilStopX:5304},
        {brakeX:5118,jetBrakeY:75,untilStopX:5118},
        {collectDots:true},
        {brakeX:5766,jetBrakeY:330,untilX:5790}
      ]
    });
  }
  if(typeof module==='object'&&module.exports)module.exports=replacePartTwoFinale;
  else root.replacePartTwoFinale=replacePartTwoFinale;
})(typeof globalThis!=='undefined'?globalThis:this);
