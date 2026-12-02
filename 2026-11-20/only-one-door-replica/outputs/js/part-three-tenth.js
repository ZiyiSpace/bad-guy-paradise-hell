/* Guide reconstruction with the first room's visible native spawn and palette
 * measured on 2026-11-28. Remaining source rules are explicitly unverified. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.replacePartThreeTenth = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  return function (levels) {
    var guideColors = {background:'#859a7d',solid:'#911723'};
    var platforms = [
      {id:'left-upper',x:0,y:0,w:102,h:216},
      {id:'left-third',x:0,y:216,w:66,h:108},
      {id:'left-fourth',x:0,y:324,w:102,h:108},
      {id:'left-bottom',x:0,y:432,w:66,h:108},
      {id:'right-wall',x:894,y:0,w:66,h:540},
      {id:'fourth-block',x:462,y:360,w:36,h:36,alive:false,solid:false}
    ];
    for (var i = 0; i < 4; i++)
      platforms.push({id:'lane-'+i,x:0,y:72+i*108,w:960,h:36});
    var wheels = [0,1,2,3].map(function (i) {
      return {id:'wheel-'+i,x:960,y:90+i*108,r:36,alive:false,star:true,spinSpeed:2};
    });
    var wheelIds = wheels.map(function (wheel) { return wheel.id; });
    var room = {
      id:'3-10-1',chapter:3,doorNo:10,stage:1,
      name:'四层同步跳跃，折返后让锯轮退走',
      inferred:true,theme:'poki-reference',retryOnInput:true,
      fullJump:true,shapeAnimation:true,doorActor:2,doorRequiresGround:true,
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#708070',solid:'#7b272c'},
      referencePlayerOccluders:['left-upper','left-fourth'],
      referenceSpikeSteps:true,
      reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:false,localSolutionVerified:true,exactFidelityVerified:false,
        evidence:'Guide734.5 has four actors on four lanes.735.5 floor teeth at354;736.5 teeth shift to570.737 ceiling teeth570;738 absent.739.5..741.5 four wheels retreat to552.742.5..743.5 wheels move right.741 fourth-lane block462,745 fourth-lane teeth786. Integrated local native1795823830282 wins9.9083s with20 recorded trusted key events.30/60/120Hz, reset, third-body straight-walk death and fourth-body missed-final-jump death pass. Native visible frames20261128: original-fourboard-retry-settled shows the third body at78.66/258.51 and other bodies concealed behind left walls; original-fourboard-live-right-300 reveals four bodies at147px on four lanes. Five native frames retain background112/128/112 and solid123/39/44. Ordinary trusted ArrowUp produces four simultaneous airborne bodies; first-floor jump crossed in original-first-trap-crossing.png. Full source route not passed.',
        pending:'Remaining native trap trigger boundaries, chase controls, teeth masks, motion/physics, animation, full route and physical phone. The entry wall passage is modeled only until each initially concealed body exits its wall.'
      },
      physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:420,
        gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:1080,airFriction:1080},
      spawn:{x:78,y:43},
      actors:[0,1,2,3].map(function (i) {
        return {x:78,y:43+i*108,
          entryPassThrough:i<2?['left-upper']:i===3?['left-fourth']:[]};
      }),
      door:{x:858,y:252,w:36,h:36},
      platforms:platforms,saws:wheels,
      spikes:[
        {id:'third-floor',x:354,y:276,w:36,h:12,hidden:true,riseSpeed:24},
        {id:'second-ceiling',x:570,y:108,w:36,h:12,dir:'down',hidden:true,riseSpeed:24},
        {id:'fourth-exit',x:786,y:384,w:36,h:12,hidden:true,riseSpeed:24}
      ],
      events:[
        {when:{x:300},actions:[{type:'spikeUp',ids:['third-floor']}]},
        {when:{x:450},actions:[{type:'position',ids:['third-floor'],x:570}]},
        {when:{x:510},actions:[{type:'spikeUp',ids:['second-ceiling']}]},
        {when:{afterEvent:2,xLt:510},actions:[{type:'hide',ids:['second-ceiling']}]},
        {when:{x:726},actions:[
          {type:'show',ids:wheelIds},
          {type:'move',ids:wheelIds,axis:'x',to:552,speed:180}
        ]},
        {when:{afterEvent:4,xLt:414},actions:[{type:'show',ids:['fourth-block']}]},
        {when:{afterEvent:5,x:450,entityAt:{id:'wheel-0',to:552}},actions:[
          {type:'move',ids:wheelIds,axis:'x',to:996,speed:360}
        ]},
        {when:{afterEvent:6,entityAt:{id:'wheel-0',compare:'gte',to:990}},
          actions:[{type:'hide',ids:wheelIds}]},
        {when:{afterEvent:6,x:750},actions:[{type:'spikeUp',ids:['fourth-exit']}]}
      ],
      route:[
        {untilGround:true},
        {run:'right',untilX:324},
        {run:'right',jump:true,for:0.52},
        {run:'right',untilX:510},
        {run:'left',untilX:486,dir:'left'},
        {run:'right',untilX:546},
        {run:'right',jump:true,for:0.52},
        {run:'right',untilX:726},
        {run:'left',untilX:618,dir:'left'},
        {run:'left',jump:true,for:0.52},
        {run:'left',untilX:300,dir:'left'},
        {for:0.4},
        {run:'right',untilX:426},
        {run:'right',jump:true,for:0.52},
        {run:'right',untilX:546},
        {run:'right',jump:true,for:0.52},
        {run:'right',untilX:762},
        {run:'right',jump:true,for:0.52},
        {run:'right',untilX:999}
      ]
    };
    var index = levels.findIndex(function (level) { return level.id === room.id; });
    if (index < 0) throw Error('Missing generated tenth first room');
    levels[index] = room;

    var second = {
      id:'3-10-2',chapter:3,doorNo:10,stage:2,
      name:'四人横列下台阶，按下右端地板再折返',
      inferred:true,theme:'poki-reference',retryOnInput:true,
      fullJump:true,shapeAnimation:true,doorRequiresGround:true,
      hideWinningActor:true,
      motionBody:{w:20,h:24,y:-2,retainInAir:true},
      referenceColors:{background:'#708070',solid:'#7b272c'},
      referenceSpikeSteps:true,referencePlayerOccluders:['upper-wall'],
      reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
        nativeR69Evidence:'Ordinary source keys completed all four pit jumps. The first actor entered and disappeared; the other three stayed at visible x169.3/241.9/312.6 across13 fresh PNGs captured within a1533ms trusted left hold, then the source entered the central-maze third room with three HUD cells filled. This supports an already-won freeze, and rejects a sequential all-actor goal. Capture includes a pause and intermission; it does not verify exact motion. Actual local candidate Canvas hides only the winning actor and preserves existing goal/physics/events/routes. All444 entry/neutral Canvas pairs are byte-identical; the win difference is confined to the winning silhouette.',
        evidence:'Guide749..762 shows four horizontal bodies with72px spacing.754.25 all four jump together.758 middle floor ends606 and all four reach the lower lane.760 bottom pit318..354 and right wheel are visible. Integrated local native1795824850074 wins10.5667s with44 recorded trusted key events and four physical/rendered actors.30/60/120Hz route and reset pass; missed lower jump dies. End PNG inspected. Native r68 ordinary inputs reached the upper steps, middle teeth, right button, lower floor and three pit jumps; the fourth jump and door were not passed. Background112/128/112 and solid123/39/44 were checked against a frozen candidate using a newly captured2062x1160 static source PNG and actual local Canvas. Three captures contain one unique static PNG, not three independent motion samples. Only palette is integrated; source upper-return teeth appear before the button and the wheel passes the current642 stop, so those event candidates remain unverified.',
        pending:'Initial660+72i spawn and pass-through upper-wall remain candidate assumptions pending full native contact verification. Exact actor collision, spawn, goal contact/timing, upper-teeth trigger, wheel trajectory/timing, exact motion, full frame equivalence and physical phone remain unverified.'
      },
      physics:room.physics,spawn:{x:660,y:43},
      actors:[0,1,2,3].map(function (i) { return {x:660+72*i,y:43}; }),
      door:{x:66,y:252,w:36,h:36},
      platforms:[
        {id:'left-wall',x:0,y:0,w:30,h:540},
        {id:'right-wall',x:930,y:0,w:30,h:540},
        {id:'upper-floor',x:318,y:72,w:612,h:36},
        {id:'upper-wall',x:678,y:0,w:252,h:72,oneWay:true},
        {id:'upper-step-0',x:102,y:72,w:36,h:36},
        {id:'upper-step-1',x:174,y:72,w:36,h:36},
        {id:'upper-step-2',x:246,y:72,w:36,h:36},
        {id:'middle-floor',x:30,y:180,w:900,h:36},
        {id:'bottom-floor',x:30,y:288,w:900,h:252}
      ],
      spikes:[
        {id:'middle-teeth-0',x:30,y:168,w:36,h:12},
        {id:'middle-teeth-1',x:102,y:168,w:36,h:12},
        {id:'middle-teeth-2',x:174,y:168,w:36,h:12},
        {id:'middle-teeth-3',x:246,y:168,w:36,h:12},
        {id:'upper-return-teeth',x:606,y:60,w:36,h:12,hidden:true},
        {id:'pit-teeth',x:318,y:312,w:36,h:12,hidden:true}
      ],
      pits:[{id:'bottom-pit',x:318,w:36,y:288,bottom:324,open:false}],
      saws:[{id:'bottom-wheel',x:966,y:288,r:54,star:true,alive:false,spinSpeed:2}],
      sensors:[{
        id:'floor-button',x:906,y:168,w:18,h:12,kind:'button',face:'up',
        once:true,hideOnUse:true,
        actions:[
          {type:'platformResize',ids:['middle-floor'],axis:'w',to:576,speed:1440},
          {type:'spikeUp',ids:['upper-return-teeth']}
        ]
      }],
      events:[
        {when:{sensor:'floor-button',y:240,xLt:590},actions:[
          {type:'pitOpen',ids:['bottom-pit'],bottom:324},
          {type:'spikeUp',ids:['pit-teeth']},
          {type:'show',ids:['bottom-wheel']},
          {type:'move',ids:['bottom-wheel'],axis:'x',to:642,speed:180}
        ]}
      ],
      route:[
        {run:'left',untilX:344,dir:'left'},
        {run:'left',jump:true,untilX:264,dir:'left'},
        {untilGround:true},
        {run:'left',jump:true,untilX:192,dir:'left'},
        {untilGround:true},
        {run:'left',jump:true,untilX:90,dir:'left'},
        {untilY:{to:151,allowLanded:true},untilGround:true},
        {run:'right',jump:true,untilX:144},
        {untilGround:true},
        {run:'right',jump:true,untilX:216},
        {untilGround:true},
        {run:'right',jump:true,untilX:288},
        {untilGround:true},
        {run:'right',untilX:696},
        {run:'right',untilSensor:'floor-button'},
        {run:'left',untilX:516,dir:'left'},
        {untilY:{to:259,allowLanded:true},untilGround:true},
        {run:'left',untilX:378,dir:'left'},
        {run:'left',jump:true,untilX:306,dir:'left'},
        {untilGround:true},
        {run:'left',jump:true,untilX:234,dir:'left'},
        {untilGround:true},
        {run:'left',jump:true,untilX:162,dir:'left'},
        {untilGround:true},
        {run:'left',jump:true,untilX:90,dir:'left'},
        {untilGround:true},
        {run:'left',untilX:0,dir:'left'}
      ]
    };
    var secondIndex = levels.findIndex(function (level) { return level.id === second.id; });
    if (secondIndex < 0) throw Error('Missing generated tenth second room');
    levels[secondIndex] = second;

    var third = {
      id:'3-10-3',chapter:3,doorNo:10,stage:3,
      name:'镜像双人走迷宫，引退锯轮后跳进中央门',
      inferred:true,theme:'poki-reference',retryOnInput:true,
      fullJump:true,shapeAnimation:true,doorRequiresGround:true,
      motionBody:room.motionBody,referenceColors:{background:'#708070',solid:'#7b272c'},
      referenceSpikeSteps:true,referencePlayerOccluders:['upper-column'],
      referenceCrusherPixels:{
        'left-square':[[0,0,32,10],[0,10,4,4],[9,10,6,4],[20,10,12,4],
          [0,14,32,14],[4,28,6,4],[22,28,6,4]],
        'right-square':[[0,0,32,10],[0,10,4,4],[9,10,6,4],[20,10,12,4],
          [0,14,32,14],[4,28,6,4],[22,28,6,4]]
      },
      reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
        nativeR71Evidence:'Ordinary source inputs passed the third room in two segments separated by a pause, with27+9 trusted key events. The earlier second-lane jump reached the inner side of the lower square at visible x405.6/foot394.8; walking to432 and jumping toward the central door entered the next room. The feedback controller retained its missing-actor error during the transition. A separately captured fourth-room horizontal-beam scene has four filled HUD cells, independently verified from visible PNG pixels. Three new original-size static palette captures after freeze contain one unique PNG, overlapping the earlier static sampling-failure PNG; they are not independent motion evidence. Six3x3 patches and actual current/candidate Canvas confirm background112/128/112 and solid123/39/44. Other221 levels442 entry/neutral PNGs are byte-identical. Only palette and reference metadata are integrated.',
        nativeR73Evidence:'Trusted source ArrowRight moved the left visible actor from439 toward384; its direction is reversed and the right actor uses ordinary direction. Original r70 source observation and six post-freeze presented video frames show both returning squares stopped beside the pedestal. Independent fixed-wall/column raster registration supports provisional visible endpoints388.8/536; local Canvas endpoint raster error totals0.7483, versus67.2517/142.2517 for continued pingpong at12/20 local seconds. Local/source clocks are not synchronized. Only actor input directions, corresponding route keys and one return-and-stop per square are changed; existing geometry, box dimensions, speeds, player physics, silhouette and other seven events remain.30/60/120Hz routes and second-lane missed-jump death pass; omitting the final jump cannot win. Exact source motion, colliders and physical phone remain unverified.',
        evidence:'Guide765..776 shows mirrored bodies descending a symmetrical maze. Left upper teeth138, right second-lane teeth678.770 two wheels are visible on floor252.775..776 wheels appear on floor396. Square hazards move from426/498 to84/840 and return at63px/s. Current local native1795825567649 wins10.075s with20 recorded trusted key events and two visible physical bodies.30/60/120Hz routes/reset, mirrored tooth death and missed-final-jump failure pass. Earlier native attempt failed during final stopped descent; continued input beneath the arm fixes it without changing hazards or physics.',
        pending:'Initial444/504 spawn, concealed right body leaving upper column, wheel controls and trap trigger thresholds remain guide candidate assumptions. Input direction and visible return-stop endpoints have source-pixel evidence; exact source coordinate mapping, motion speed, turnaround/contact timing and collision boxes are not authenticated. No native source evidence while preparing advertisement covers the game. Full silhouette/animation, goal behavior and physical phone pending.'
      },
      physics:room.physics,spawn:{x:444,y:79},
      actors:[{x:444,y:79,inputDirection:-1},{x:504,y:79,
        entryPassThrough:['upper-column']}],
      door:{x:462,y:324,w:36,h:36},
      platforms:[
        {id:'left-wall',x:0,y:0,w:66,h:540},
        {id:'right-wall',x:894,y:0,w:66,h:540},
        {id:'upper-cap',x:426,y:0,w:108,h:72},
        {id:'upper-column',x:462,y:72,w:72,h:72},
        {id:'upper-left',x:138,y:72,w:216,h:36},
        {id:'upper-right',x:606,y:72,w:216,h:36},
        {id:'left-bracket',x:318,y:108,w:144,h:36},
        {id:'entry-floor',x:462,y:108,w:72,h:36},
        {id:'right-bracket',x:534,y:108,w:108,h:36},
        {id:'central-column',x:426,y:144,w:108,h:180},
        {id:'second-left',x:66,y:180,w:288,h:36},
        {id:'second-right',x:606,y:180,w:288,h:36},
        {id:'third-floor',x:102,y:252,w:756,h:36},
        {id:'lower-left-arm',x:390,y:288,w:36,h:72},
        {id:'lower-right-arm',x:534,y:288,w:36,h:72},
        {id:'fourth-left',x:66,y:324,w:288,h:36},
        {id:'fourth-right',x:606,y:324,w:288,h:36},
        {id:'bottom-floor',x:66,y:396,w:828,h:144},
        {id:'door-pedestal',x:462,y:360,w:36,h:36}
      ],
      spikes:[
        {id:'upper-left-teeth',x:138,y:60,w:36,h:12,hidden:true},
        {id:'second-right-teeth',x:678,y:168,w:36,h:12,hidden:true}
      ],
      saws:[
        {id:'left-wheel',x:102,y:252,r:23,alive:false,spinSpeed:3},
        {id:'right-wheel',x:858,y:252,r:23,alive:false,spinSpeed:-3}
      ],
      crushers:[
        {id:'left-square',x:426,y:364,w:32,h:32,
          motion:{axis:'x',to:84,speed:63,pingpong:false,auto:true}},
        {id:'right-square',x:498,y:364,w:32,h:32,
          motion:{axis:'x',to:840,speed:63,pingpong:false,auto:true}}
      ],
      events:[
        {when:{xLt:216,yLt:80},actions:[{type:'spikeUp',ids:['upper-left-teeth']}]},
        {when:{y:140,yLt:180,xLt:750,x:714},actions:[
          {type:'spikeUp',ids:['second-right-teeth']}
        ]},
        {when:{y:216,yLt:252,x:372,xLt:420},actions:[
          {type:'show',ids:['left-wheel','right-wheel']},
          {type:'move',ids:['left-wheel'],axis:'x',to:300,speed:180},
          {type:'move',ids:['right-wheel'],axis:'x',to:660,speed:180}
        ]},
        {when:{afterEvent:2,xLt:300,y:216,yLt:252},actions:[]},
        {when:{afterEvent:3,x:354,xLt:420,y:216,yLt:252},actions:[
          {type:'move',ids:['left-wheel'],axis:'x',to:-30,speed:540},
          {type:'move',ids:['right-wheel'],axis:'x',to:990,speed:540}
        ]},
        {when:{afterEvent:4,entityAt:{id:'left-wheel',compare:'lte',to:-24}},actions:[
          {type:'hide',ids:['left-wheel','right-wheel']}
        ]},
        {when:{afterEvent:5,y:354,x:420,xLt:462},actions:[
          {type:'position',ids:['left-wheel'],x:66,y:396},
          {type:'position',ids:['right-wheel'],x:894,y:396},
          {type:'show',ids:['left-wheel','right-wheel']},
          {type:'move',ids:['left-wheel'],axis:'x',to:390,speed:126},
          {type:'move',ids:['right-wheel'],axis:'x',to:570,speed:126}
        ]},
        {when:{entityAt:{id:'left-square',to:84}},actions:[
          {type:'move',ids:['left-square'],axis:'x',to:388.8,speed:63,pingpong:false}
        ]},
        {when:{entityAt:{id:'right-square',to:840}},actions:[
          {type:'move',ids:['right-square'],axis:'x',to:536,speed:63,pingpong:false}
        ]}
      ],
      route:[
        {untilGround:true},
        {run:'right',untilX:384,dir:'left'},
        {run:'right',jump:true,untilX:300,dir:'left'},
        {untilGround:true},
        {run:'right',untilX:198,dir:'left'},
        {run:'right',jump:true,untilX:114,dir:'left'},
        {run:'right',untilX:78,dir:'left'},
        {untilY:{to:151,allowLanded:true},untilGround:true},
        {run:'left',untilX:228},
        {run:'left',jump:true,for:0.48},
        {run:'left',untilX:384},
        {untilY:{to:223,allowLanded:true},untilGround:true},
        {run:'right',untilX:294,dir:'left'},
        {run:'left',untilX:360},
        {for:0.65},
        {run:'right',untilX:78,dir:'left'},
        {untilY:{to:295,allowLanded:true},untilGround:true},
        {run:'left',untilX:378},
        {run:'left',untilY:{to:360,allowLanded:true}},
        {run:'left',untilX:432},
        {run:'left',jump:true,untilX:486},
        {untilGround:true}
      ]
    };
    var thirdIndex = levels.findIndex(function (level) { return level.id === third.id; });
    if (thirdIndex < 0) throw Error('Missing generated tenth third room');
    levels[thirdIndex] = third;

    var fourth = {
      id:'3-10-4',chapter:3,doorNo:10,stage:4,
      name:'六人分速越过横梁，落到下层后一起折返',
      inferred:true,theme:'poki-reference',retryOnInput:true,
      fullJump:true,shapeAnimation:true,doorRequiresGround:true,
      motionBody:room.motionBody,referenceColors:{background:'#708070',solid:'#7b272c'},
      reference:{
        nativeR122Evidence:'Frozen r120 boundary and separate open batches:36 visible1920x1080 PNGs,36 uniqueSHA,29 disjoint from retained106 oldPNG;3 missing <=25ms presented-frame captures retained. Actual private Runtime/Canvas leftward-opening candidate compared against all36 new plus12 prior visible states; full red/nearest contours48/48 pass <=1world unit. Floor extends below fixed viewport to avoid the r1201.134941 nearest-edge failure during shake. Local zero-width pit begins at174, opens left to138, has no visible bottom teeth. Candidate620 depth/floor end is offscreen and unverified; local360 opening speed and original y260/x<240 event threshold remain unverified source constants. Local cadence/reset/fall and native route checks are recorded separately; this is visible geometry integration, not complete source motion/collision certification.',
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:false,localSolutionVerified:true,exactFidelityVerified:false,
        nativeR74Evidence:'Three newly captured2062x1160 source compositor PNGs after candidate freeze have three unique SHA values. Six original-size3x3 background/solid patches match112/128/112 and123/39/44; actual private candidate Canvas reduces totalRGB error321 to0. Only the fourth-room palette is integrated. All other221 room entry/12-neutral-step Canvas images plus two third-room endpoints remain byte-identical to r73. Source short braking was actually executed with trusted keys but did not pass: compositor feedback exceeded the frozen100ms gate; RAF feedback later showed a body disappear beside the right wheel and whole-room death. No source collision box or exact motion equivalence is claimed.',
        evidence:'Guide781.1 has six visible bodies. Independent horizontal slopes are115/136/184/270/360px/s; two bodies share180 but different heights. Equal speed with staggered starts misses leading tracks by over52px. Guide upper floor144 ends858, columns246/606, overhead210/570 and lower door66. Wheel row136 moves from36..64 at781 to142..171 at783 and301..329 at786: left wheel advances54px/s. Right wheel left edge592 remains fixed through791, placing its center606. Current local native1795827274671 wins12.3s with39 recorded trusted key events; six physical/rendered bodies observed.30/60/120Hz, reset and omitted-jump failure pass. Fixed periodic jumps and earlier native routes failed; projected wheel landing and shared braking correct the input route without weakening geometry or hazards.',
        pending:'Initial six-body overlap, exact body speeds/jump/gravity, wheel rules, pit timing, completion rules, source-native geometry and physical phone remain unverified. Per-body vertical parameters below are guide-fit candidates.'
      },
      physics:room.physics,spawn:{x:78,y:115},
      actors:[
        {x:78,y:115},
        {x:78,y:115,physics:{runSpeed:115,airSpeed:115,jumpSpeed:565,maxRise:630,maxFall:200}},
        {x:78,y:115,physics:{runSpeed:135,airSpeed:135,jumpSpeed:630,maxRise:675}},
        {x:78,y:115,physics:{jumpSpeed:500,maxRise:540,maxFall:90}},
        {x:78,y:115,physics:{runSpeed:270,airSpeed:270}},
        {x:78,y:115,physics:{runSpeed:360,airSpeed:360}}
      ],
      door:{x:66,y:288,w:36,h:36},
      platforms:[
        {id:'left-wall',x:0,y:0,w:30,h:540},
        {id:'right-wall',x:930,y:0,w:30,h:540},
        {id:'upper-floor',x:30,y:144,w:828,h:36},
        {id:'column-0',x:246,y:108,w:36,h:108},
        {id:'column-1',x:606,y:108,w:36,h:108},
        {id:'overhead-0',x:210,y:0,w:108,h:36},
        {id:'overhead-1',x:570,y:0,w:108,h:36},
        {id:'bottom-floor',x:30,y:324,w:900,h:296},
        {id:'bottom-step',x:426,y:288,w:36,h:36}
      ],
      saws:[
        {id:'left-wheel',x:18,y:144,r:18,spinSpeed:3,
          motion:{axis:'x',to:942,speed:54,auto:true}},
        {id:'right-wheel',x:606,y:144,r:18,spinSpeed:3}
      ],
      pits:[{id:'door-pit',x:174,w:0,y:324,bottom:620,open:true}],
      spikes:[],
      events:[
        {when:{y:260,xLt:240},actions:[
          {type:'pitOpen',ids:['door-pit'],bottom:620,left:138,right:174}
        ]}
      ],
      route:[
        {run:'right',untilActorsBelow:250,avoidObstacles:{lookAhead:0.08}},
        {run:'left',untilX:0,dir:'left',avoidObstacles:{lookAhead:0.08}}
      ]
    };
    var fourthIndex = levels.findIndex(function (level) { return level.id === fourth.id; });
    if (fourthIndex < 0) throw Error('Missing generated tenth fourth room');
    levels[fourthIndex] = fourth;

    var fifthPlatforms = [
      {id:'ceiling',x:0,y:0,w:960,h:36},
      {id:'bottom-floor',x:0,y:360,w:960,h:180},
      {id:'left-wall',x:0,y:36,w:66,h:324},
      {id:'right-wall',x:894,y:36,w:66,h:324}
    ];
    var fifthSpikes = [], upperSides = [], lowerBlocks = [], lowerTeeth = [];
    for (var lane = 0; lane < 5; lane++) {
      var offset = lane * 180;
      if (lane < 4) fifthPlatforms.push({
        id:'partition-'+lane,x:174+offset,y:36,w:72,h:324
      });
      fifthPlatforms.push(
        {id:'upper-block-'+lane,x:102+offset,y:72,w:36,h:36},
        {id:'upper-left-'+lane,x:30+offset,y:108,w:36,h:36},
        {id:'upper-right-'+lane,x:138+offset,y:108,w:36,h:36},
        {id:'lower-block-'+lane,x:138+offset,y:288,w:36,h:36,alive:false,solid:false}
      );
      upperSides.push('upper-left-'+lane,'upper-right-'+lane);
      lowerBlocks.push('lower-block-'+lane);
      lowerTeeth.push('lower-teeth-'+lane);
      fifthSpikes.push(
        {id:'upper-teeth-'+lane,x:66+offset,y:96,w:36,h:12},
        {id:'lower-teeth-'+lane,x:114+offset,y:276,w:12,h:12,hidden:true}
      );
    }
    fifthSpikes.push(
      {id:'first-floor-teeth',x:66,y:348,w:108,h:12,hidden:true},
      {id:'fifth-ceiling-teeth',x:822,y:108,w:36,h:12,dir:'down',hidden:true}
    );
    var fifth = {
      id:'3-10-5',chapter:3,doorNo:10,stage:5,
      name:'五人缓降，借下层墙块大跳后绕到门下',
      inferred:true,theme:'poki-reference',retryOnInput:true,
      fullJump:true,shapeAnimation:true,doorActor:4,
      motionBody:room.motionBody,referenceColors:guideColors,
      referenceSpikeSteps:true,
      reference:{
        url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
        geometry:'guide-reconstructed',timing:'guide-reconstructed',
        originalSolutionVerified:false,localSolutionVerified:true,exactFidelityVerified:false,
        evidence:'Guide798..807 has five independent bodies spaced180px in five108px chambers. Falling tracks advance about66px/s.801.6 bodies stand on right lower blocks;801.7/801.8/801.9 show continuous ascent at208/169/134, rejecting a death/reset interpretation. Lower blocks and first-floor teeth persist through this jump.804.1 blocks have shifted36px left, center teeth are visible and first-floor teeth have retracted.806 four bodies stand at330 and fifth falls through the bottom opening into the door. Current native local1795827830201 wins7.4417s with54 trusted key events and five visible physical bodies.30/60/120Hz routes and reset pass; omitted jump cannot pass and staying right dies. Early leftward jump killed fifth body on overhead teeth; delayed turn after ascent fixes the input route. Initial and end PNGs inspected.',
        pending:'Native source remains covered by advertisement. Initial side-wall motion,540 jump/1080 gravity/66 fall cap, trigger boundaries and wheel timing are guide-fit candidates; exact source physics, colors, tooth masks, completion timing and phone remain unverified.'
      },
      physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:540,
        gravity:1080,maxFall:66,maxRise:600,acceleration:10800,friction:1080,airFriction:1080},
      spawn:{x:162,y:43},
      actors:[0,1,2,3,4].map(function (i) { return {x:162+180*i,y:43}; }),
      door:{x:822,y:360,w:36,h:36},
      platforms:fifthPlatforms,spikes:fifthSpikes,
      pits:[{id:'exit-opening',x:822,w:36,y:360,bottom:396,open:true}],
      saws:[{id:'second-side-wheel',x:366,y:198,r:18,alive:false,spinSpeed:3}],
      events:[
        {when:{time:0},actions:upperSides.map(function (id) {
          var side=fifthPlatforms.find(function (p) { return p.id===id; });
          return {type:'move',ids:[id],axis:'x',to:side.x+36,speed:180};
        })},
        {when:{y:115},actions:[{type:'spikeUp',ids:['fifth-ceiling-teeth']}]},
        {when:{y:170},actions:[{type:'show',ids:['second-side-wheel']}]},
        {when:{y:220},actions:[{type:'hide',ids:['second-side-wheel']}]},
        {when:{y:200},actions:[{type:'show',ids:lowerBlocks}]},
        {when:{groundId:'lower-block-0'},actions:[]},
        {when:{afterEvent:5,elapsed:0.15},actions:[
          {type:'spikeUp',ids:['first-floor-teeth']}
        ]},
        {when:{groundId:'lower-block-0',inputPressed:'jump'},actions:[]},
        {when:{afterEvent:7,elapsed:1,y:240},actions:
          lowerBlocks.map(function (id,i) {
            return {type:'position',ids:[id],x:102+180*i};
          }).concat([
            {type:'spikeUp',ids:lowerTeeth},
            {type:'hide',ids:['first-floor-teeth']}
          ])
        }
      ],
      route:[
        {untilY:{to:145}},
        {run:'left',untilX:120,dir:'left'},
        {holdX:120,untilY:{to:225}},
        {run:'right',untilX:162},
        {untilGroundId:'lower-block-0'},
        {untilEvent:6},
        {jump:true,untilY:{to:150,compare:'lte',rising:true}},
        {untilY:{to:124,falling:true}},
        {run:'left',untilX:120,dir:'left'},
        {holdX:120,untilY:{to:215}},
        {run:'right',untilX:162},
        {untilGroundId:'bottom-floor'},
        {run:'left',untilX:120,dir:'left'},
        {for:3}
      ]
    };
    var fifthIndex = levels.findIndex(function (level) { return level.id === fifth.id; });
    if (fifthIndex < 0) throw Error('Missing generated tenth fifth room');
    levels[fifthIndex] = fifth;
  };
});
