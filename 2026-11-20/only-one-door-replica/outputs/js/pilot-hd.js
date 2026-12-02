/* V2.5: original resolution-independent art for the opening five rooms.
 * Pure rendering: no edits to Runtime, geometry, inputs or scores. */
(function(root){
'use strict';
var W=960,H=540, image=typeof Image!=='undefined'?new Image():null;
if(image) image.src='assets/cloud-clocktower-background-v2.jpg';
var knight=typeof Image!=='undefined'?new Image():null;
if(knight) knight.src='assets/v22/user-knight-actions.webp';
var reduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
var visual=new WeakMap(), patterns=new WeakMap(), sceneCaches=new WeakMap(), stoneTile=null;
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function eligible(rt){
 if(!(rt&&rt.level&&/^1-1-[1-5]$/.test(rt.level.id)&&!rt.portalTransit&&rt.gravityAxis!=='x'&&rt.gravityDir!==-1))return false;
 var l=rt.level;
 if((l.spikes||[]).some(function(s){return (s.dir&&s.dir!=='up'&&s.dir!=='down')||s.collisionPixels||s.visible===false;})||
    (l.saws||[]).some(function(s){return s.bladeVertices||s.bladeContours||s.star||s.support||s.push;})||
    ['blocks','crushers','pickups','pads','portals','ramps','fallingBodies','projectileEmitters','rotors','fakeDoors','sensors'].some(function(k){return (l[k]||[]).length>0;})||
    l.projectiles||l.platformTrain||l.gravityFlip)return false;
 return true;
}
function rng(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n);}
function grad(c,x,y,X,Y,stops){var g=c.createLinearGradient(x,y,X,Y);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
function path(c,d,fill,stroke,w){var p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=w||1;c.lineJoin='round';c.lineCap='round';c.stroke(p);} }
function ellipse(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function line(c,x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();}
function background(c,view,t){
 var x=view.left,y=view.top,w=view.viewWidth,h=view.viewHeight;
 c.fillStyle=grad(c,0,y,0,y+h,[[0,'#688ec4'],[.54,'#aebfd9'],[1,'#ffdfb0']]);c.fillRect(x,y,w,h);
 if(image&&image.complete&&image.naturalWidth){
  var s=Math.max(w/image.naturalWidth,h/image.naturalHeight),iw=image.naturalWidth*s,ih=image.naturalHeight*s;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(image,x+(w-iw)*.52,y+(h-ih)*.42,iw,ih);c.restore();
 }else{
  for(var j=0;j<9;j++){var bx=x+w*(j/8),by=y+h*(.4+.15*rng(j));ellipse(c,bx,by,w*.12,h*.16,'#f6e4c9');}
 }
 c.fillStyle=grad(c,0,y,0,y+h,[[0,'#243e6810'],[.48,'#fff1d514'],[1,'#d7b78c22']]);c.fillRect(x,y,w,h);
 // Near architectural silhouettes at the extreme edges; never pretend to
 // be a collision surface. Low contrast, behind the actual stone layer.
 c.save();
 c.globalAlpha=.16;
 for(var side=0;side<2;side++){
  c.save();c.translate(side?W:0,0);if(side)c.scale(-1,1);
  path(c,'M0 0 H28 V65 H39 V80 H23 V155 H16 V300 H0 Z','#283c62');
  path(c,'M0 79 H32 V85 H0 Z','#dcc199');
  line(c,21,90,21,153,'#e3c9a4',1);
  c.restore();
 }
 c.restore();

}
// Cache one high-density, seamless stone tile. Geometry still lives in world units.
function masonry(c){
 if(patterns.has(c))return patterns.get(c);
 if(!stoneTile){
 var tile=document.createElement('canvas');tile.width=480;tile.height=288;var b=tile.getContext('2d');b.scale(3,3);
 b.fillStyle='#202b44';b.fillRect(0,0,160,96);
 for(var r=0;r<4;r++)for(var k=-1;k<5;k++){
  var x=k*40+(r%2)*20,y=r*24,n=r*17+((k+4)%4),v=rng(n);
  var color=v<.27?'#394965':v<.6?'#34435e':'#2e3c56';
  path(b,'M'+(x+2)+' '+(y+4)+' Q'+(x+2)+' '+(y+1)+' '+(x+6)+' '+(y+1)+' L'+(x+35)+' '+(y+1)+' Q'+(x+39)+' '+(y+2)+' '+(x+39)+' '+(y+6)+' L'+(x+39)+' '+(y+20)+' L'+(x+35)+' '+(y+23)+' L'+(x+4)+' '+(y+22)+' L'+(x+1)+' '+(y+19)+' Z',color);
  line(b,x+5,y+2.5,x+35,y+2.5,'#8e9eb42b',.8);line(b,x+3,y+21,x+36,y+22,'#111b304c',1.5);
  if(v>.68){line(b,x+7,y+10,x+17,y+9,'#a6b2c318',.8);line(b,x+28,y+22,x+30,y+17,'#101b303c',.9);}
 }
 for(var q=0;q<540;q++){b.fillStyle=q%2?'#b8cae018':'#14203622';b.fillRect(rng(q+100)*160,rng(q+1700)*96,.4+rng(q)*.5,.5);}
 stoneTile=tile;}
 var p=c.createPattern(stoneTile,'repeat');if(p&&p.setTransform&&typeof DOMMatrix!=='undefined')p.setTransform(new DOMMatrix().scale(1/3));patterns.set(c,p);return p;
}
// Return only exposed intervals on each face; touching rectangles don't create false ledges.
function exposed(face,all,side){
 var horiz=side==='top'||side==='bottom',start=horiz?face.x:face.y,end=start+(horiz?face.w:face.h),out=[[start,end]];
 var axis=side==='top'?face.y:side==='bottom'?face.y+face.h:side==='left'?face.x:face.x+face.w;
 all.forEach(function(b){if(b===face)return;var other=side==='top'?b.y+b.h:side==='bottom'?b.y:side==='left'?b.x+b.w:b.x;
  if(Math.abs(axis-other)>.03)return;var lo=horiz?b.x:b.y,hi=lo+(horiz?b.w:b.h),next=[];
  out.forEach(function(a){if(hi<=a[0]||lo>=a[1])next.push(a);else{if(lo>a[0])next.push([a[0],lo]);if(hi<a[1])next.push([hi,a[1]]);}});out=next;
 });return out.filter(function(a){return a[1]-a[0]>.03;});
}
function terrain(c,faces){
 c.save();c.beginPath();faces.forEach(function(p){c.rect(p.x,p.y,p.w,p.h);});c.clip();
 c.fillStyle=masonry(c)||'#33435e';c.fillRect(-2,-2,W+4,H+4);
 c.fillStyle=grad(c,0,0,0,H,[[0,'#111c3655'],[.63,'#111c3608'],[.76,'#111c3638'],[1,'#0a172b85']]);c.fillRect(0,0,W,H);
 // Broad occlusion at the bottom of the foreground masonry, clipped
 // to current collision faces, including holes and broken edges.
 c.fillStyle=grad(c,0,380,0,H,[[0,'#111d3100'],[1,'#101a31a0']]);c.fillRect(0,380,W,H-380);
 faces.forEach(function(p){
  ['top','bottom','left','right'].forEach(function(side){exposed(p,faces,side).forEach(function(a){var l=a[0],r=a[1],len=r-l;
   if(side==='top'){
    var y=p.y,cap=Math.min(6,p.h*.42);c.fillStyle=grad(c,0,y,0,y+cap,[[0,'#ffedc7'],[.24,'#d9b681'],[.75,'#b48c5f'],[1,'#72573e']]);c.fillRect(l,y,len,cap);
    c.fillStyle='#1c2949aa';c.fillRect(l,y+cap,len,2.1);
    c.fillStyle=grad(c,0,y+cap,0,y+cap+18,[[0,'#101b375e'],[1,'#101b3700']]);c.fillRect(l,y+cap,len,18);
    for(var j=Math.ceil(l/46)*46;j<r;j+=46)line(c,j,y+.8,j-.6,y+cap-.5,'#725a4777',.65);
   }else if(side==='bottom'){
    var by=p.y+p.h;c.fillStyle='#12223c';c.fillRect(l,by-4,len,4);c.fillStyle='#8290aa55';c.fillRect(l,by-4,len,.8);
   }else{
    var x=side==='left'?p.x:p.x+p.w-3;c.fillStyle='#12213b77';c.fillRect(x,l,3,len);c.fillStyle='#b1a48c25';c.fillRect(side==='left'?x:x+2,l,1,len);
   }
  });});
 });c.restore();
}
function portal(c,d,rt){
 if(!d||d.hidden||d.alpha===0)return;
 c.save();c.translate(d.x,d.y);c.scale(d.w/36,d.h/36);c.globalAlpha*=d.alpha===undefined?1:d.alpha;
 var brass=grad(c,0,0,36,36,[[0,'#fff1b9'],[.32,'#c9914b'],[.55,'#f1d08a'],[1,'#986337']]);
 path(c,'M2 36 V13 Q2 1 18 1 Q34 1 34 13 V36 Z','#372d39','#422c35',1.3);
 path(c,'M3 36 V13 Q3 2 18 2 Q33 2 33 13 V36 H27 V14 Q27 8 18 8 Q9 8 9 14 V36 Z',brass,'#754b38',.7);
 path(c,'M10 35 V14 Q10 8 18 8 Q26 8 26 14 V35 Z',grad(c,9,7,26,36,[[0,'#365873'],[.42,'#7ac4d0'],[1,'#eaf9db']]));
 c.save();c.clip(new Path2D('M10 35 V14 Q10 8 18 8 Q26 8 26 14 V35 Z'));
 for(var j=0;j<5;j++){var y=34-((j*6+rt.time*8)%26);ellipse(c,12+rng(j+5)*12,y,.6,.8,'#fff7cebb');}c.restore();
 c.fillStyle='#e9c58b';c.fillRect(1,33,34,3);path(c,'M14 3 L18 0 L22 3 L18 6 Z','#fff1ba','#a87946',.6);
 if(rt.status==='won'){c.globalAlpha*=.65;path(c,'M10 35 V14 Q10 8 18 8 Q26 8 26 14 V35 Z','#fffad5');}c.restore();
}
// Original user-supplied art; 8 cells of 64 x 80, body anchor (39,77).
// BEGIN ACTION POLICY
function actionFrame(p,rt,landing){
 if(rt.status==='dead')return 7;
 if(rt.status==='won')return 0;
 if(!p.onGround)return p.vy<-45?3:p.vy<65?4:5;
 if(landing)return 6;
 if(Math.abs(p.vx||0)>18)return 1+Math.floor(rt.time*10)%2;
 return 0;
}
function deathOrigin(p,view){
 var x=p.x+p.w/2,y=p.y+p.h/2;
 var right=view.left+view.viewWidth,bottom=view.top+view.viewHeight;
 // Anchor at the actual visible exit edge, never at a hard-coded ground y.
 // Visible impacts keep their real position; an offscreen impact is projected
 // to the nearest boundary with a small inset so part of the burst stays visible.
 return {x:clamp(x,view.left+6,right-6),y:clamp(y,view.top+6,bottom-6),
  edgeX:x<view.left?1:x>right?-1:0,edgeY:y<view.top?1:y>bottom?-1:0};
}
// END ACTION POLICY
function actor(c,p,rt,gravityAxis,gravityDir){
 var v=visual.get(p);if(!v){v={ground:!!p.onGround,land:-10};visual.set(p,v);}
 if(p.onGround&&!v.ground)v.land=rt.time;v.ground=!!p.onGround;
 var age=rt.statusT||0,dead=rt.status==='dead',won=rt.status==='won';
 if(dead&&age>.09)return;
 if(won&&age>.27)return;
 var horizontal=gravityAxis==='x',dir=gravityDir===-1?-1:1;
 var bodyH=horizontal?p.w:p.h,bodyW=horizontal?p.h:p.w;
 var local=horizontal?{onGround:p.onGround,vx:(p.vy||0),vy:(p.vx||0)*dir}:{onGround:p.onGround,vx:p.vx,vy:(p.vy||0)*dir};
 var frame=actionFrame(local,rt,rt.time-v.land<.09),scale=bodyH*1.22/61;
 // Preserve the established foot anchor under horizontal/inverted gravity.
 c.save();c.translate(p.x+p.w/2,p.y+p.h/2);
 if(horizontal)c.rotate(-dir*Math.PI/2);else c.scale(1,dir);
 c.translate(0,bodyH/2);
 if(!dead&&!won&&p.onGround)ellipse(c,0,.65,Math.min(9,bodyW*.75),2.2,'#111a2f77');
 c.scale(p.face<0?-scale:scale,scale);
 if(dead){c.scale(1+age*3,1-age*3);}
 if(won){c.globalAlpha*=Math.max(0,1-age/.27);c.scale(1-age,1-age);}
 if(!dead&&!won&&p.onGround){var squash=Math.max(0,1-(rt.time-v.land)/.095)*.09;c.scale(1+squash,1-squash);}
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(knight&&knight.complete&&knight.naturalWidth===512&&knight.naturalHeight===80){
  c.drawImage(knight,frame*64,0,64,80,-39,-77,64,80);
 }else{
  // Temporary loading fallback: the simple black mascot, never the rejected helmet.
  var step=(frame===1?-1:frame===2?1:0)*4;
  path(c,'M-11 -37 Q-3 -43 10 -39 Q15 -38 15 -32 V-20 Q15 -16 10 -16 H-11 Q-15 -16 -15 -22 V-33 Q-15 -37 -11 -37Z','#121723','#070c16',1);
  ellipse(c,3,-28,2.1,4,'#fff1c8');ellipse(c,10,-28,2.1,4,'#fff1c8');
  path(c,'M-9 -18 Q-21 -23 -27 -17 L-22 -12 L-26 -7 Q-13 -9 -6 -15Z','#c34b39','#80372f',1);
  path(c,'M-10 -17 H10 L13 -7 L8 -4 H-8 L-13 -7Z','#151c29','#0d121e',1);
  line(c,-5,-5,-7+step,-1,'#151c29',5);line(c,5,-5,7-step,-1,'#151c29',5);
  line(c,-11,-15,-15,-8,'#151c29',4);line(c,11,-15,15,-8,'#151c29',4);
 }
 c.restore();
}
function deathFeedback(c,rt,view){
 if(rt.status!=='dead')return;
 var age=rt.statusT||0;if(age>=.56)return;
 var o=deathOrigin(rt.deathVisual||rt.player,view),x=o.x,y=o.y,t=Math.max(0,age-.035),a=age/.56;
 var opacity=Math.min(1,(1-a)*2.0),impact=Math.max(0,1-age/.13);
 c.save();
 if(impact>0){
  c.globalAlpha=impact*.90;
  path(c,'M'+x+' '+(y-21)+' l5 13 16 -9 -9 16 14 6 -14 5 7 14 -15 -8 -5 14 -5 -14 -15 8 7 -14 -14 -5 14 -6 -9 -16 16 9 Z','#fff1bd','#e47c43',1.7);
 }
 c.globalAlpha=Math.max(0,1-age/.32);
 c.strokeStyle='#ffe2a1';c.lineWidth=3.6*(1-a)+.6;
 c.beginPath();c.arc(x,y,9+age*100,0,Math.PI*2);c.stroke();
 c.globalAlpha=opacity;
 var ready=knight&&knight.complete&&knight.naturalWidth===512&&knight.naturalHeight===80;
 // Break the actual standing sprite into 12 rotating paper pieces. Dark
 // silhouette fragments stay legible against clouds; gold and scarf give color.
 if(!reduced&&age>.025){
  for(var i=0;i<12;i++){
   var col=i%3,row=Math.floor(i/3),sx=8+col*17,sy=8+row*16;
   var ang=Math.atan2(row-1.7,col-1)+(.5-rng(i+210))*.8,vel=54+rng(i+71)*106;
   var px=x+(col-1)*8+Math.cos(ang)*vel*t+o.edgeX*75*t,py=y+(row-1.5)*7+Math.sin(ang)*vel*t+100*t*t+o.edgeY*95*t;
   c.save();c.translate(px,py);c.rotate((rng(i+4)-.5)*t*13);
   if(ready)c.drawImage(knight,sx,sy,17,16,-5,-5,10,10);
   else{c.fillStyle=['#202a40','#ce4a37','#f1cc8a'][i%3];c.fillRect(-4,-4,8,8);}
   c.restore();
  }
 }
 for(var j=0;j<(reduced?5:14);j++){
  var theta=j*2.399963,dist=(65+rng(j+11)*90)*t;
  c.save();c.translate(x+Math.cos(theta)*dist+o.edgeX*75*t,y+Math.sin(theta)*dist+70*t*t+o.edgeY*95*t);c.rotate(theta+t*4);
  c.fillStyle=['#e65f42','#ffe0a0','#22304a','#fff4d8'][j%4];
  var size=(3+rng(j+20)*3)*(1-a*.65);
  c.beginPath();c.moveTo(-size,-size*.5);c.lineTo(size,-size*.8);c.lineTo(size*.5,size);c.closePath();c.fill();c.restore();
 }
 c.restore();
}
// BEGIN PILOT HAZARDS
// The original five-room pilot predates spikes and saws. Paint live runtime
// hazards after terrain and before actor/death effects; never reveal hidden traps.
function drawPilotHazards(c,rt){
 for(var s of rt.spikes||[]){
  if(s.visible===false||s.rise<=.01)continue;
  var h=s.h*s.rise, n=Math.max(1,Math.round(s.w/12)), w=s.w/n;
  var base=s.dir==='down'?s.y-s.h+h:s.y+s.h;
  var tip=base+(s.dir==='down'?h:-h);
  c.save();
  c.fillStyle='#253149';c.strokeStyle='#f0c98d';c.lineWidth=.8;c.lineJoin='round';
  for(var i=0;i<n;i++){
   var x=s.x+i*w;c.beginPath();c.moveTo(x,base);c.lineTo(x+w/2,tip);c.lineTo(x+w,base);c.closePath();c.fill();c.stroke();
  }
  c.restore();
 }
 for(var saw of rt.saws||[]){
  if(!saw.alive||saw.r<=0)continue;
  c.save();c.translate(saw.x,saw.y);c.rotate(saw.spin||0);
  var r=saw.r,teeth=12;c.beginPath();
  for(var j=0;j<teeth*4;j++){
   var a=j*Math.PI*2/(teeth*4),d=r*(j%4===0||j%4===3?.78:1);
   if(j===0)c.moveTo(Math.cos(a)*d,Math.sin(a)*d);else c.lineTo(Math.cos(a)*d,Math.sin(a)*d);
  }
  c.closePath();c.fillStyle='#263149';c.fill();c.strokeStyle='#e6bc7f';c.lineWidth=1.1;c.stroke();
  c.beginPath();c.arc(0,0,r*.65,0,Math.PI*2);c.fillStyle='#b67a43';c.fill();c.stroke();
  c.beginPath();c.arc(0,0,r*.42,0,Math.PI*2);c.fillStyle='#495772';c.fill();
  for(var k=0;k<6;k++){var angle=k*Math.PI/3;c.beginPath();c.arc(Math.cos(angle)*r*.51,Math.sin(angle)*r*.51,Math.max(.8,r*.055),0,Math.PI*2);c.fillStyle='#f8d89e';c.fill();}
  c.beginPath();c.arc(0,0,r*.19,0,Math.PI*2);c.fillStyle='#f2c378';c.fill();c.stroke();c.restore();
 }
}
// END PILOT HAZARDS

function doorLight(c,d,rt){
 if(!d||d.hidden||d.alpha===0)return;
 var x=d.x+d.w/2,y=d.y+d.h;
 c.save();c.globalAlpha=(d.alpha===undefined?1:d.alpha)*.27;
 var g=c.createRadialGradient(x,y-3,1,x,y-3,30);
 g.addColorStop(0,'#fff3bb');g.addColorStop(.45,'#9ae2e5');g.addColorStop(1,'#9ae2e500');
 c.fillStyle=g;c.fillRect(x-30,y-33,60,60);c.restore();
}
// Static background and settled terrain are cached at the final pixel size.
 // A changing pit is rendered from live collision faces, never a stale snapshot.
 function surface(w,h){var a=document.createElement('canvas');a.width=w;a.height=h;return a;}
 function worldTransform(c,view){
  c.beginPath();c.rect(view.x,view.y,view.drawWidth,view.drawHeight);c.clip();
  c.translate(view.x,view.y);c.scale(view.scale,view.scale);c.translate(-view.left,-view.top);
 }
 function geometryKey(faces){return faces.map(function(p){return [p.x,p.y,p.w,p.h].join(',');}).join(';');}
 function drawScene(c,rt,view,width,height){
  var key=[width,height,view.left,view.top,view.viewWidth,view.viewHeight,view.x,view.y,view.scale,image&&image.complete&&image.naturalWidth||0].join(':');
  var cache=sceneCaches.get(c);
  if(!cache||cache.key!==key){
   cache={key:key,bg:surface(width,height),ground:surface(width,height),last:null,ready:null};
   var b=cache.bg.getContext('2d');b.fillStyle='#16233a';b.fillRect(0,0,width,height);
   b.save();worldTransform(b,view);background(b,view,0);b.restore();
   sceneCaches.set(c,cache);
  }
  var faces=rt.solidPlatforms().filter(function(p){return !p.concealed&&p.kind!=='invisible'&&p.w>0&&p.h>0;});
  var current=geometryKey(faces);
  if(cache.ready===current){c.drawImage(cache.ground,0,0);return;}
  if(cache.last===current){
   var g=cache.ground.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(cache.bg,0,0);
   g.save();worldTransform(g,view);terrain(g,faces);g.restore();cache.ready=current;
   c.drawImage(cache.ground,0,0);
  }else{
   // Moving/growing holes are exact this frame; don't rebuild a large cache every tick.
   c.drawImage(cache.bg,0,0);c.save();worldTransform(c,view);terrain(c,faces);c.restore();
  }
  cache.last=current;
 }
 function draw(c,rt,view,width,height,ratio,sx,sy){
 c.save();c.setTransform(1,0,0,1,0,0);drawScene(c,rt,view,width,height);
 worldTransform(c,view);drawPilotHazards(c,rt);doorLight(c,rt.door,rt);portal(c,rt.door,rt);actor(c,rt.player,rt);
 deathFeedback(c,rt,view);
 (rt.particles||[]).forEach(function(p){c.save();c.globalAlpha=clamp(p.life/p.max,0,1);ellipse(c,p.x,p.y,p.r||1,p.r||1,p.color||'#ffe9b3');c.restore();});c.restore();
 c.save();c.setTransform(ratio,0,0,ratio,0,0);var mid=width/ratio/2,top=12;
 for(var i=0;i<5;i++){var x=mid+(i-2)*15;c.fillStyle=i<rt.level.stage?'#f7d798':'#1f304777';c.strokeStyle='#ffedc2';c.lineWidth=1;c.beginPath();c.moveTo(x,top);c.lineTo(x+4,top+4);c.lineTo(x,top+8);c.lineTo(x-4,top+4);c.closePath();c.fill();c.stroke();}
 if(rt.status==='dead'&&rt.statusT>=.6){c.font='600 13px system-ui';c.textAlign='center';c.fillStyle='#ffefcc';c.strokeStyle='#19263d';c.lineWidth=3;var msg='按方向键或跳跃重试';c.strokeText(msg,mid,top+32);c.fillText(msg,mid,top+32);}
 c.restore();
}
function sharedActor(c,p,rt,axis,dir,jetpack){
 // Special compact or jetpack bodies retain their established exact silhouette.
 var h=axis==='x'?p.w:p.h,w=axis==='x'?p.h:p.w;
 if(jetpack||h<20||w<10||w/h>1.25||w/h<.24)return false;
 if(!knight||!knight.complete||knight.naturalWidth!==512||knight.naturalHeight!==80)return false;
 actor(c,p,rt,axis,dir);return true;
}
root.OODHD={eligible:eligible,draw:draw,exposed:exposed,actor:sharedActor,
 deathFeedback:deathFeedback,deathOrigin:deathOrigin,masonry:masonry,portal:portal,doorLight:doorLight};
})(typeof globalThis!=='undefined'?globalThis:this);
