// Draws a fight. Only looks at it, never changes it.
import {Puppet,IMG,drawSprite,mittens} from './puppet.js';import {FIGHTERS} from './fighters.js';import {EDGE} from './fight.js';import {sound} from './audio.js';
export const VW=1280,VH=720,FLOOR=638;
const R=Math.random,TAU=Math.PI*2,INK='#160f1f',lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const big=(s)=>`${s}px "Bowlby One"`,small=s=>`700 ${s}px "Barlow Condensed"`;
const WORDS=['BONK','SPLAT','OW','CRUNCH','WHY','NOPE','DONK','RUDE','SQUISH','OOF','HONK'];
const RANKS=[[3,'ok'],[6,'rude'],[10,'gross'],[15,'illegal'],[21,'call someone'],[30,'fever dream']];
const heads={};
// a still picture of a fighter, for bars and menus
export function portrait(id,w,h,{zoom=1,dy=0,face=1,pose}={}){const key=[id,w,h,zoom,dy,face,pose].join();if(heads[key])return heads[key];const c=document.createElement('canvas');c.width=w;c.height=h;const p=new Puppet(id),d=FIGHTERS[id],f={state:pose?'attack':'idle',move:pose?{...d.moves[pose],go:0}:null,t:pose?d.moves[pose].start+2:0,slot:0,vx:0,vy:0,y:0,face:1,heat:0};p.step(f,null,50);p.draw(f);const g=c.getContext('2d');const k=h/620*zoom;if(d.mittens&&zoom<1.5)mittens(g,w*.5+face*150*k*1.25,h*.97+dy,k*.78,face,3);p.blit(g,w*.5-(d.mittens&&zoom<1.5?face*70*k:0),h*.97+dy,face,k,{shadow:false});return heads[key]=c}
const FACE={microwave:[1.75,185],alien:[2.4,425],gotham:[2.2,370],chair:[2.4,425],laggy:[2.5,440],florida:[2.4,415],cop:[2.4,450]};
export const headshot=(id,s,face=1)=>portrait(id,s,s,{zoom:FACE[id][0],dy:FACE[id][1]/310*s*.98-s*.03,face});

// a very small picture of a room with a webcam in it
function room(){const c=document.createElement('canvas');c.width=60;c.height=56;const g=c.getContext('2d'),r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};r(0,0,60,56,'#b9b0d2');r(0,0,60,9,'#d9d4e6');r(24,3,13,3,'#fffdf0');r(4,17,13,17,'#5a4a86');r(6,19,9,5,'#ff8a5c');r(6,25,9,7,'#ffd84a');r(42,14,14,34,'#e9e4f2');r(44,17,10,10,'#8f88a6');r(53,31,2,2,'#ffd84a');r(0,46,60,10,'#6f6296');r(3,40,20,8,'#3f9a8a');
 for(let i=0;i<300;i++){g.fillStyle=i%2?'rgba(255,255,255,.13)':'rgba(40,20,70,.13)';g.fillRect((i*37%30)*2,(i*53%28)*2,2+i%3*2,2)}return c}

export class View{
 constructor(canvas){this.sharp=1;this.slow=0;this.c=canvas;this.g=canvas.getContext('2d');this.dolls=new Map();this.reset()}
 reset(){this.cam=0;this.camY=0;this.zoom=1;this.shake=0;this.fx=[];this.dolls.clear();this.t=0;this.pops=[];this.combo=[null,null];this.super=null;this.note=null;this.bars=[[],[]];this.white=0;this.mitt=[];this.lagf=new Map();this.smooth=[false,false]}
 doll(f){let d=this.dolls.get(f);if(!d){d=new Puppet(f.id);this.dolls.set(f,d)}return d}
 fit(){const r=Math.min(2,devicePixelRatio||1)*this.sharp,w=Math.round(this.c.clientWidth*r),h=Math.round(this.c.clientHeight*r);if(this.c.width!=w||this.c.height!=h){this.c.width=w;this.c.height=h}}
 // a slow computer gets a coarser picture instead of a slow fight
 pace(ms){this.slow=this.slow*.97+ms*.03;if(this.slow>24&&this.sharp>.5){this.sharp-=.2;this.slow=14}}
 // turn what happened into sparks, words and noise
 hear(F){for(const e of F.events){const {x,y}=e;switch(e.type){
  case 'hit':{const n=e.big?16:9,col=e.fire?['#ff7a2f','#ffe14d','#fff']:['#fff','#ffe14d','#ff5fa8'];for(let i=0;i<n;i++){const a=R()*TAU,v=4+R()*(e.big?15:9);this.fx.push({k:'bit',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:14+R()*12,c:col[i%3],s:4+R()*6})}
   this.fx.push({k:'star',x,y,l:e.big?13:9,s:e.big?105:62,a:R()*3,c:e.fire?'#ff7a2f':'#ffe14d'});this.shake=Math.max(this.shake,e.big?11:e.late?2:4);if(e.big&&R()<.75)this.fx.push({k:'word',x:x+(R()-.5)*90,y:y+70,l:42,t:WORDS[R()*WORDS.length|0],a:(R()-.5)*.5,c:['#ffe14d','#3dfcff','#ff5fa8','#fff'][R()*4|0]});
   sound(e.boom?'boom':e.fire?'burn':e.big?'hitbig':e.d>=40?'hitmid':'hit');if(e.big){this.white=2}break}
  case 'block':this.fx.push({k:'ring',x,y,l:12,s:55,c:'#3dfcff'});sound('block');break;
  case 'freeze':this.fx.push({k:'ring',x,y,l:22,s:170,c:e.owe?'#3dfcff':'#ffd0a0'});this.fx.push({k:'word',x,y:y+110,l:60,t:e.owe?'NO SIGNAL':'STARED AT',a:0,c:'#fff'});sound(e.owe?'glitch':'stare');break;
  case 'clash':this.fx.push({k:'ring',x,y,l:14,s:70,c:'#fff'});sound('clash');break;
  case 'slam':for(let i=0;i<(e.big?14:7);i++)this.fx.push({k:'dust',x:x+(R()-.5)*90,y:6,vx:(R()-.5)*9,vy:R()*4,l:24,s:12+R()*16});this.shake=Math.max(this.shake,e.big?14:6);sound('slam');break;
  case 'quake':this.shake=e.big?26:14;for(let i=0;i<(e.big?34:14);i++)this.fx.push({k:'dust',x:x+(R()-.5)*(e.big?420:160),y:6,vx:(R()-.5)*14,vy:R()*8,l:32,s:16+R()*22});sound(e.big?'boom':'slam');break;
  case 'dash':case 'jump':case 'superjump':case 'land':for(let i=0;i<4;i++)this.fx.push({k:'dust',x:x+(R()-.5)*40,y:y+5,vx:(R()-.5)*5,vy:R()*2,l:16,s:8+R()*9});sound(e.type=='superjump'?'superjump':e.type=='land'?'land':e.type=='jump'?'jump':'dash');break;
  case 'blink':for(let i=0;i<14;i++)this.fx.push({k:'px',x:x+(R()-.5)*110,y:y+R()*290,l:10+R()*16,s:14+R()*32,c:['#3dfcff','#ff4fd8','#22a98a','#7a3fd1'][R()*4|0]});break;
  case 'ko':this.fx.push({k:'star',x,y,l:30,s:300,a:R(),c:'#ff5fa8'});this.shake=26;this.white=5;sound('ko');break;
  case 'counter':this.fx.push({k:'word',x,y:y+165,l:44,t:'INTERRUPTED',a:0,c:'#3dfcff'});sound('counter');break;
  case 'super':sound('super');if(!e.quiet)this.super={id:e.id,side:e.side,name:e.name,t:0};break;
  case 'everyone':this.note={t:'EVERYONE AT ONCE',l:80,c:'#ffe14d'};break;
  case 'assist':case 'tag':case 'enter':sound(e.type=='assist'?'assist':'tag');break;
  case 'snd':sound(e.snd);break;case 'boing':sound('boing');break;case 'bar':sound('bar');break;
  case 'promote':this.fx.push({k:'ring',x,y,l:24,s:120,c:'#ffe14d'});this.fx.push({k:'word',x,y:y+80,l:50,t:'PROMOTED',a:0,c:'#ffe14d'});sound('bar');break;
  case 'go':this.note={t:'BE RUDE!',l:55,c:'#ff5fa8'};sound('go');break;
  case 'lag':this.fx.push({k:'word',x,y:y+330,l:50,t:'connection unstable',a:0,c:'#3dfcff',tiny:1});break;
  case 'time':this.note={t:'TIME!',l:90,c:'#ffe14d'};break;
  case 'over':this.note={t:e.side==2?'NOBODY WINS':'FIGHT OVER',l:200,c:'#ffe14d'};break;
  case 'comboEnd':if(e.n>1){const r=[...RANKS].reverse().find(q=>e.n>=q[0]);this.combo[e.side]={n:e.n,dmg:e.dmg,l:90,w:r?r[1]:'',end:1}}break;
 }}F.events.length=0}

 tick(F){
  this.t++;if(this.super&&++this.super.t>52)this.super=null;
  if(this.note&&--this.note.l<0)this.note=null;
  if(F.flash>0)return;
  for(const p of this.fx){p.l--;if(p.vx!==undefined){p.x+=p.vx;p.y+=p.vy;p.vx*=.9;p.vy=p.k=='bit'?p.vy-.4:p.vy*.92}}
  this.fx=this.fx.filter(p=>p.l>0);this.shake*=.84;if(this.white>0)this.white--;
  for(const s of [0,1]){const S=F.sides[s];if(S.combo>1){const r=[...RANKS].reverse().find(q=>S.combo>=q[0]);const o=this.combo[s];this.combo[s]={n:S.combo,dmg:S.comboDmg,l:70,w:r?r[1]:'',p:o&&o.n==S.combo?(o.p||0)*.8:1}}else if(this.combo[s]&&--this.combo[s].l<0)this.combo[s]=null}
  if(F.freeze<=0||F.t%3==0)for(const f of F.here())this.doll(f).step(f,F);
  const a=F.point(0),b=F.point(1),d=Math.abs(a.x-b.x),z=clamp(1120/(d+330),.86,1.14),mx=(a.x+b.x)/2,half=640/z;
  this.zoom=lerp(this.zoom,z,.07);this.cam=lerp(this.cam,clamp(mx,-EDGE-110+half,EDGE+110-half),.14);const top=Math.max(a.y,b.y);this.camY=lerp(this.camY,Math.max(0,top-150)*.75,.12);
 }
 sx(x){return (x-this.cam)*this.zoom+640}
 sy(y){return FLOOR-(y-this.camY)*this.zoom}

 draw(F,mode={}){
  this.fit();const g=this.g,W=this.c.width,H=this.c.height,k=Math.min(W/VW,H/VH);g.setTransform(1,0,0,1,0,0);g.fillStyle=INK;g.fillRect(0,0,W,H);
  g.save();g.translate((W-VW*k)/2,(H-VH*k)/2);g.scale(k,k);g.beginPath();g.rect(0,0,VW,VH);g.clip();
  g.save();const s=this.shake;g.translate((R()-.5)*s,(R()-.5)*s);this.stage(g);
  const dim=F.flash>0||this.super;if(dim){g.fillStyle='rgba(13,8,22,.62)';g.fillRect(-40,-40,VW+80,VH+80)}
  this.behind(g,F);
  const all=F.here().sort((a,b)=>(b.assist-a.assist)||((a.state=='attack')-(b.state=='attack')));
  for(const f of all)this.fighter(g,F,f);
  for(const p of F.shots)if(p.kind!='bigmittens')this.shot(g,p);
  this.front(g,F);this.sparks(g);
  g.restore();
  if(this.white>0){g.fillStyle=`rgba(255,253,240,${this.white*.09})`;g.fillRect(0,0,VW,VH)}
  this.hud(g,F,mode);if(this.super)this.flash(g);this.words(g,F);
  g.restore();
 }
 stage(g){
  const z=this.zoom,y=this.camY;
  const bz=.92+z*.12;g.drawImage(IMG.back,640-950*bz-this.cam*.16,-70+y*.16,1900*bz,720*bz);
  const sz=.8*(.75+z*.25),w=2700*sz,h=720*sz,hy=FLOOR-62*z+y*.8*z;g.drawImage(IMG.shops,640-w/2-this.cam*.62*z,hy-640*sz,w,h);
  // checkered floor that runs away to the horizon
  g.fillStyle='#e8c9a0';g.fillRect(-40,hy,VW+80,VH-hy+60);g.fillStyle='#c2594e';const rows=7,span=VH+50-hy;
  for(let r=0;r<rows;r++){const a=Math.pow(r/rows,1.7),b=Math.pow((r+1)/rows,1.7),y1=hy+a*span,y2=hy+b*span,q1=lerp(.62,1.32,a)*z,q2=lerp(.62,1.32,b)*z;for(let i=-16;i<16;i++)if((i+r)&1){const X=i*130,X2=X+130;g.beginPath();g.moveTo(640+(X-this.cam)*q1,y1);g.lineTo(640+(X2-this.cam)*q1,y1);g.lineTo(640+(X2-this.cam)*q2,y2);g.lineTo(640+(X-this.cam)*q2,y2);g.fill()}}
  const sh=g.createLinearGradient(0,hy,0,hy+50);sh.addColorStop(0,'rgba(22,15,31,.5)');sh.addColorStop(1,'rgba(22,15,31,0)');g.fillStyle=sh;g.fillRect(-40,hy,VW+80,50);
 }
 blob(g,x,y,w){const s=clamp(1-y/700,.25,1);g.fillStyle=`rgba(22,15,31,${.34*s})`;g.beginPath();g.ellipse(this.sx(x),this.sy(0)+4,w*s*this.zoom,13*s*this.zoom,0,0,TAU);g.fill()}
 fighter(g,F,f){
  const D=this.doll(f),d=f.def,k=d.k*this.zoom,m=f.move;this.blob(g,f.x,f.y,d.w*1.35);
  let x=f.x,y=f.y,glitch=0,held=false;
  if(f.lag>0){ // his own player sees him fine, everyone else gets this
   if(this.smooth[f.side])glitch=.0001;
   else{let L=this.lagf.get(f);if(!L||F.t>=L.until||f.state=='down'){const old=f.trail[Math.max(0,f.trail.length-1-(R()<.45?20+R()*18:0)|0)]||[f.x,f.y];L={x:old[0]+(R()<.2?(R()-.5)*150:0),y:old[1],until:F.t+4+R()*15|0,cut:[...Array(5)].map(()=>[R(),(R()-.5)*(R()<.4?120:26)])};this.lagf.set(f,L)}else held=true;x=L.x;y=L.y;glitch=L}
  }
  const frozen=f.state=='frozen',tint=f.state=='hit'&&f.t<3||f.state=='airhit'&&f.t<3?'rgba(255,255,255,.75)':frozen?(f.owe?'rgba(40,90,200,.5)':'rgba(120,110,130,.6)'):f.inv>8&&!['attack','leave'].includes(f.state)&&F.t%8<4?'rgba(255,255,255,.35)':null;
  const open=!!(m&&m.open&&f.t>=m.open[0]&&f.t<m.open[1]);
  if(!held)D.draw(f,{tint,open,edge:f.assist?'#ffe9a8':undefined});
  const X=this.sx(x),Y=this.sy(y);
  if(d.mittens)this.companion(g,F,f);
  if(m&&m.ride&&f.t>5&&f.t<34)drawSprite(g,m.ride,X,this.sy(y+48),.86*this.zoom,0,f.face);
  if(m&&m.siren&&f.t>10)for(const q of [0,1]){g.save();g.globalCompositeOperation='screen';g.globalAlpha=.55;g.fillStyle=(F.t>>3)&1^q?'#ff2040':'#2060ff';g.beginPath();g.ellipse(X+(q?110:-110),Y-240*k,230,150,0,0,TAU);g.fill();g.restore()}
  if(glitch&&glitch.cut)this.badCall(g,D,f,X,Y,k,glitch);
  else{
   if(glitch){g.save();g.globalAlpha=.3;for(const i of [12,24]){const o=f.trail[Math.max(0,f.trail.length-i)];if(o)D.blit(g,this.sx(o[0]),this.sy(o[1]),f.face,k,{shadow:false})}g.restore()}
   if(f.state=='dash'||m&&(m.go?.[0]?.[1]>12||m.dive||m.shuttle)&&f.t>(m.start||0)-2){g.save();g.globalAlpha=.22;for(const i of [4,8]){const o=f.trail[Math.max(0,f.trail.length-i)];if(o)D.blit(g,this.sx(o[0]),this.sy(o[1]),f.face,k,{shadow:false})}g.restore()}
   D.blit(g,X,Y,f.face,k);
  }
  if(frozen){if(f.owe)this.spinner(g,X,this.sy(f.y+d.h+40),24);else{g.font=small(26);g.fillStyle='#fff';g.textAlign='center';g.fillText('...',X,this.sy(f.y+d.h+20))}}
 }
 // Laggy Guy as his opponent sees him: a video call that is falling apart
 badCall(g,D,f,X,Y,k,G){
  const N=7,W=900,H=760,mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),B=this.call||(this.call={tiny:mk(Math.ceil(W/N),Math.ceil(H/N)),room:room()});
  const b=B.tiny.getContext('2d');b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);b.scale(1/N,1/N);D.blit(b,450,640,f.face,k,{shadow:false});
  g.save();g.imageSmoothingEnabled=false;const z=this.zoom,cut=G.cut,n=cut.length;
  // his bedroom comes along, in strips that do not agree with each other
  const rw=300*z,rh=350*z;for(let i=0;i<7;i++){const [r,dx]=cut[i%n],o=dx*(i%2?.9:-.5);g.globalAlpha=.62+r*.3;g.drawImage(B.room,0,i*8,60,8,X-rw/2+o,Y-rh+i*rh/7,rw,rh/7+1)}
  g.globalAlpha=.3;g.drawImage(B.tiny,X-450-46*f.face,Y-640,W,H);g.globalAlpha=1;
  let y=0;cut.forEach(([r,dx],i)=>{const h=i==n-1?H-y:Math.round((70+r*170)/N)*N;g.drawImage(B.tiny,0,y/N,W/N,h/N,X-450+dx,Y-640+y,W,h);y+=h});
  // blocks of old picture, smeared sideways
  for(let i=0;i<9;i++){const r=cut[i%n][0],q=(r*7.3+i*.37)%1,sx=450-90+q*150,sy=640-300+((r*3.1+i*.21)%1)*270;g.drawImage(B.tiny,sx/N,sy/N,3,4,X-450+sx-30+(q-.5)*110,Y-640+sy,50+q*120,28)}
  for(let i=0;i<4;i++){const r=cut[i%n][0];g.fillStyle=['#3dfcff','#ff4fd8','#22a98a','#7a3fd1'][i];g.fillRect(X+(r-.5)*230+i*9-20,Y-50-r*280+i*21,21+r*28,14)}
  g.restore();
 }
 companion(g,F,f){
  const out=F.shots.some(p=>p.by==f&&p.spr=='mittens'||p.kind=='bigmittens'&&p.by==f);let m=this.mitt[f.side];if(!m)m=this.mitt[f.side]={x:f.x,on:1};
  if(F.flash<=0&&F.freeze<=0)m.x=lerp(m.x,f.x-f.face*105,.09);m.on=lerp(m.on,out?0:1,.2);if(m.on<.05)return;
  this.blob(g,m.x,0,46);const mv=Math.abs(m.x-(f.x-f.face*105));mittens(g,this.sx(m.x),this.sy(Math.abs(Math.sin(this.t*.35))*Math.min(14,mv*.1)),.38*this.zoom*m.on,f.face,this.t,{lean:clamp(mv*.05,0,8)});
 }
 spinner(g,x,y,r){for(let i=0;i<8;i++){const a=i*TAU/8+(this.t>>2)*TAU/8;g.fillStyle=`rgba(255,255,255,${.15+i*.11})`;g.beginPath();g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.24,0,TAU);g.fill()}}
 shot(g,p){
  const x=this.sx(p.x),y=this.sy(p.y),z=this.zoom,s=p.z*z;
  if(p.kind=='ping'){this.spinner(g,x,y,p.t<30?46-p.t:18);if(p.armed){const q=clamp((p.t-30)/6,0,1);g.strokeStyle='#3dfcff';g.lineWidth=12*(1-q)+2;g.strokeRect(x-70*q*z,y-100*q*z,140*q*z,200*q*z);drawSprite(g,'packet',x,y,1.1*z)}return}
  if(p.kind=='timeout'){for(let i=0;i<4;i++)drawSprite(g,'packet',x-i*52*p.face,y+Math.sin(p.t*.6+i)*40,(1-i*.15)*z,p.t*.2,p.face);return}
  this.blob(g,p.x,p.y,p.w*.9);
  if(p.spr=='mittens'){const st=p.kind=='stare';if(st&&p.t>16){g.save();g.globalAlpha=.16+.06*Math.sin(p.t*.2);g.fillStyle='#ffd0a0';g.beginPath();g.ellipse(x,this.sy(0),p.w*z,24*z,0,0,TAU);g.fill();g.restore()}mittens(g,x,this.sy(st?0:Math.abs(Math.sin(p.t*.3))*10),(st?.46:.42)*z,p.face,p.t,{paw:p.near?60+Math.abs(Math.sin(p.t*.35))*70:0,stare:st,lean:st?0:Math.sin(p.t*.3)*4});return}
  if(p.hot||p.kind=='plate')for(let i=0;i<(p.hot?3:1);i++)this.fx.push({k:'fire',x:p.x-p.face*20,y:p.y+(R()-.5)*20,vx:-p.face*2,vy:1,l:14,s:p.hot?22:9});
  const hop=p.hop?Math.abs(Math.sin(p.t*.22))*14:0;let rot=p.rot;if(p.spr=='gatorp')rot=Math.sin(p.t*.6)*.09;
  const sq=p.crash&&p.landed?1-Math.min(.35,(p.t-p.landed)*.06)*Math.max(0,1-(p.t-p.landed)/20):1;
  g.save();g.translate(x,y-hop*z);g.scale(1/sq,sq);drawSprite(g,p.spr,0,p.crash&&p.landed?(1-sq)*220*z:0,s,rot,p.face);g.restore();
 }
 behind(g,F){for(const p of F.shots)if(p.kind=='bigmittens'){const up=clamp(p.t/26,0,1),dn=clamp((p.life-p.t)/14,0,1),q=Math.min(up,dn),e=1-(1-q)**3;mittens(g,this.sx(p.x),this.sy(-40)+700*(1-e),1.5*this.zoom,p.face,p.t,{stare:p.laser?1:0,lean:p.laser?4:0});
  if(p.laser){const ex=this.sx(p.x+p.face*8),ey=this.sy(338);for(const q of [-46,50]){this.beam(g,ex+q*this.zoom*p.face,ey,this.sx(p.x+p.face*1500),this.sy(150+q),22,'#ff3a4a')}}}}
 beam(g,x1,y1,x2,y2,w,c){g.save();g.lineCap='round';for(const [m,a,col] of [[2.2,.25,c],[1.3,.6,c],[.6,1,'#fff6d8']]){g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w*m*(1+Math.sin(this.t*1.7)*.12);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}g.restore()}
 front(g,F){for(const f of F.here()){const m=f.move;if(!m)continue;
  if(m.beam&&f.t>=m.beam[0]&&f.t<m.beam[1]){const x=this.sx(f.x+f.face*30),y=this.sy(f.y+215);this.beam(g,x,y,x+f.face*1600,y+6,86,'#ff7a2f');for(let i=0;i<3;i++)this.fx.push({k:'fire',x:f.x+f.face*(60+R()*700),y:f.y+215+(R()-.5)*120,vx:f.face*8,vy:1,l:16,s:18+R()*24})}
  else if(m.open&&f.t>=m.start&&f.t<m.open[1]&&m.hits.length)for(let i=0;i<3;i++)this.fx.push({k:'fire',x:f.x+f.face*(40+R()*110),y:f.y+190+R()*120,vx:f.face*2,vy:5+R()*5,l:18,s:16+R()*24});
  if(m.scream&&f.t>=m.scream[0]&&f.t<m.scream[1]){g.save();const x=this.sx(f.x+f.face*20),y=this.sy(f.y+240);for(let i=0;i<6;i++){const r=((f.t*13+i*95)%570)*this.zoom;g.globalAlpha=.75*(1-r/600);g.strokeStyle=['#5fc24e','#ffe14d','#a56bff'][i%3];g.lineWidth=15;g.beginPath();for(let q=0;q<=24;q++){const a=q/24*TAU,rr=r+Math.sin(a*9+f.t*.7)*12;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.8)}g.stroke()}g.restore()}
  if(m.name!=='x'&&f.t>=m.start-1&&f.t<m.start+5&&m.hits[0]&&!m.dive&&!m.beam&&!m.scream&&m.rank<=4){const b=m.hits[0].box,x=this.sx(f.x+f.face*20),yy=this.sy(f.y+(b[1]+b[3])/2);g.save();g.globalAlpha=.55*(1-(f.t-m.start+1)/7);g.strokeStyle='#fffdf0';g.lineCap='round';g.lineWidth=(m.rank*7)*this.zoom;g.beginPath();if(m.launcher){g.ellipse(x,this.sy(f.y+130),b[2]*.85*this.zoom,190*this.zoom,0,f.face>0?.5:Math.PI-.5,f.face>0?-1.5:Math.PI+1.5,f.face>0)}else g.ellipse(x,yy,b[2]*.9*this.zoom,(26+m.rank*18)*this.zoom,0,f.face>0?-1.1:Math.PI-1.1,f.face>0?.7:Math.PI+.7);g.stroke();g.restore()}
 }}
 sparks(g){for(const p of this.fx){const x=this.sx(p.x),y=this.sy(p.y);g.save();switch(p.k){
  case 'bit':g.fillStyle=p.c;g.translate(x,y);g.rotate(p.l);g.fillRect(-p.s/2,-p.s/2,p.s,p.s);break;
  case 'star':{const r=p.s*(1.15-p.l/30)*this.zoom;g.translate(x,y);g.rotate(p.a);for(const [q,c] of [[1,'#fff'],[.72,p.c]]){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16,rr=r*q*(i&1?.36:i%4?.72:1);g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.fill()}break}
  case 'ring':g.globalAlpha=Math.min(1,p.l/8);g.strokeStyle=p.c;g.lineWidth=p.l*.8+1;g.beginPath();g.arc(x,y,p.s*(1.2-p.l/26)*this.zoom,0,TAU);g.stroke();break;
  case 'dust':g.globalAlpha=p.l/40;g.fillStyle='#fff0dc';g.beginPath();g.arc(x,y,p.s*(1.3-p.l/40)*this.zoom,0,TAU);g.fill();break;
  case 'fire':g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.8,p.l/14);g.fillStyle=p.l>9?'#ffd24a':'#ff5a1f';g.beginPath();g.arc(x,y,p.s*p.l/16*this.zoom,0,TAU);g.fill();break;
  case 'px':g.fillStyle=p.c;g.fillRect(x-p.s/2,y-p.s/3,p.s,p.s*.6);break;
  case 'word':g.translate(x,y-(50-p.l)*.5);g.rotate(p.a);{const s=p.tiny?.6:Math.min(1,(50-Math.min(p.l,49))/5+.4);g.scale(s,s)}g.globalAlpha=Math.min(1,p.l/10);this.ink(g,p.t,0,0,p.tiny?34:38,p.c);break;}
  g.restore()}}
 ink(g,t,x,y,s,c,al='center',w=.22){g.font=big(s);g.textAlign=al;g.lineJoin='round';g.lineWidth=s*w;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
 slab(g,x,y,w,h,q=.35){g.beginPath();g.moveTo(x+h*q,y);g.lineTo(x+w+h*q,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath()}
 hud(g,F,mode){
  for(const s of [0,1]){const S=F.sides[s];g.save();if(s){g.translate(VW,0);g.scale(-1,1)}
   const p=F.point(s),order=[p,...F.mates(s)];
   // main health
   const bar=(f,x,y,w,h)=>{let b=this.bars[s][f.slot];if(b===undefined)b=this.bars[s][f.slot]=f.hp;b=this.bars[s][f.slot]=F.held(f)?Math.max(b,f.hp):lerp(b,f.hp,.09);const r=v=>Math.max(0,v/f.maxHp);
    g.fillStyle=INK;this.slab(g,x-5,y-5,w+10,h+10);g.fill();g.save();this.slab(g,x,y,w,h);g.clip();g.fillStyle='#4a3b55';g.fillRect(x,y,w+30,h);const from=v=>x+(w+h*.35)*(1-r(v));
    g.fillStyle='#fff';g.fillRect(from(b),y,w+40,h);g.fillStyle='#d8344a';g.fillRect(from(Math.min(f.red,b)),y,w+40,h);const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,f.def.col2);gr.addColorStop(1,f.def.col);g.fillStyle=gr;g.fillRect(from(f.hp),y,w+40,h);g.restore()};
   bar(p,112,34,452,28);
   g.fillStyle=INK;g.beginPath();g.arc(66,62,52,0,TAU);g.fill();g.fillStyle=p.def.col;g.beginPath();g.arc(66,62,47,0,TAU);g.fill();g.save();g.clip();g.drawImage(headshot(p.id,104),14,12);g.restore();
   const text=(t,x,y,f,c,al='left',o=.24)=>{g.save();if(s){g.translate(x,0);g.scale(-1,1);g.translate(-x,0);al=al=='left'?'right':al=='right'?'left':al}g.font=f;g.textAlign=al;g.lineJoin='round';g.lineWidth=parseInt(f.match(/(\d+)px/)[1])*o;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);g.restore()};
   text(p.def.name.replace('&amp;','&'),128,30,big(19),'#fff');
   order.slice(1).forEach((f,i)=>{const x=150+i*200,y=80;bar(f,x+20,y,132,12);g.globalAlpha=f.dead?.35:1;g.fillStyle=INK;g.beginPath();g.arc(x,y+6,22,0,TAU);g.fill();g.fillStyle=f.dead?'#555':f.def.col;g.beginPath();g.arc(x,y+6,19,0,TAU);g.fill();g.save();g.clip();g.drawImage(headshot(f.id,104),x-21,y-15,42,42);g.restore();if(f.cool>0&&!f.dead){g.fillStyle='rgba(22,15,31,.7)';g.beginPath();g.moveTo(x,y+6);g.arc(x,y+6,20,-Math.PI/2,-Math.PI/2+TAU*f.cool/170);g.fill()}g.globalAlpha=1;
    text(f.dead?'done':(mode.keys?.[s]?.[i?'B':'A']||''),x+30,y+30,small(17),f.dead?'#ff7a8a':'#fff');});
   // super meter
   const bars=Math.floor(S.meter/100),y=676;g.fillStyle=INK;this.slab(g,76,y-5,330,28);g.fill();for(let i=0;i<5;i++){g.save();this.slab(g,82+i*64,y,58,18);g.clip();g.fillStyle='#4a3b55';g.fillRect(70+i*64,y,90,18);const q=clamp(S.meter/100-i,0,1);g.fillStyle=q>=1?((this.t>>2)%12==i?'#fff':'#ffe14d'):'#3dfcff';g.fillRect(82+i*64,y,66*q,18);g.restore()}
   text(String(bars),46,y+27,big(50),bars?'#ffe14d':'#8f88a6','center');
   if(p.def.heat){text(p.heat>=99?'PIPING HOT':'heat',90,y-13,small(20),p.heat>=99?'#ff7a2f':'#fff');g.fillStyle=INK;this.slab(g,176,y-30,130,16);g.fill();g.fillStyle='#ff7a2f';this.slab(g,180,y-27,122*p.heat/100,10);g.fill()}
   if(p.lag>0)text('LAGGING '+Math.ceil(p.lag/60),90,y-13,small(22),'#3dfcff');
   const c=this.combo[s];if(c&&!(F.flash>0)){g.save();g.globalAlpha=Math.min(1,c.l/14);const j=(c.p||0)*14;text(String(c.n),104+(c.n>9?18:0),262-j,big(78+j),'#ffe14d','center',.16);text('HITS',c.n>9?178:148,240,big(28),'#fff');text(c.dmg+' damage',c.n>9?178:148,266,small(24),'#3dfcff');if(c.w)text(c.w,52,302,big(24),'#ff5fa8');g.restore()}
   g.restore()}
  const t=Math.ceil(F.clock/60);if(F.training)this.ink(g,'∞',640,74,58,'#fff');else this.ink(g,String(t),640,76,54,t<=10&&!F.over?'#ff5fa8':'#fff');
 }
 flash(g){const S=this.super,t=S.t,col=FIGHTERS[S.id],q=clamp(t/9,0,1),e=1-(1-q)**3,out=clamp((52-t)/8,0,1);g.save();g.globalAlpha=out;if(S.side){g.translate(VW,0);g.scale(-1,1)}
  g.save();g.beginPath();g.moveTo(-60,150);g.lineTo(VW+60,90);g.lineTo(VW+60,520);g.lineTo(-60,600);g.closePath();g.clip();g.fillStyle=col.col;g.fillRect(0,0,VW,VH);g.fillStyle=col.col2;for(let i=0;i<20;i++){const a=i*TAU/20+t*.006;g.beginPath();g.moveTo(420,380);g.lineTo(420+1500*Math.cos(a),380+1500*Math.sin(a));g.lineTo(420+1500*Math.cos(a+.16),380+1500*Math.sin(a+.16));g.fill()}
  const im=portrait(S.id,900,900,{zoom:1.15,dy:200});g.drawImage(im,-640+e*600+t*1.4,-90,900,900);g.restore();
  g.translate(800+(1-e)*600,0);if(S.side)g.scale(-1,1);const w=S.name.split(' ');const lines=S.name.length>16?[w.slice(0,Math.ceil(w.length/2)).join(' '),w.slice(Math.ceil(w.length/2)).join(' ')]:[S.name];g.rotate(-.045);lines.forEach((l,i)=>this.ink(g,l,0,360+i*82-(lines.length-1)*30,l.length>12?54:68,'#fff'));g.restore()}
 words(g,F){
  if(F.started<100){const t=F.started;const q=Math.min(1,t/8),n=t<62?'EVERYONE CALM DOWN':'ACTUALLY';this.ink(g,n,640,340,(t<62?66:76)*(1.4-.4*q),'#ffe14d')}
  if(this.note){const n=this.note;g.save();g.globalAlpha=Math.min(1,n.l/10);this.ink(g,n.t,640,330,n.t.length>12?76:104,n.c);g.restore()}
 }
}
