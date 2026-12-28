// The rules of a fight. No drawing, no sound and no clock in here: the same
// buttons always give the same fight, so online play can be added on top later.
import {FIGHTERS,SHOTS} from './fighters.js';

export const EDGE=1150,APART=1080,BAR=100,FULL=500;
const G=.62,FREE=new Set(['idle','walk','crouch']);
const sign=v=>v<0?-1:1,clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const BUTTONS=['L','M','H','S','X','A','B'];
export const noKeys=()=>({l:0,r:0,u:0,d:0,L:0,M:0,H:0,S:0,X:0,A:0,B:0});

class Fighter{
 constructor(id,side,slot){this.id=id;this.def=FIGHTERS[id];this.side=side;this.slot=slot;this.hp=this.red=this.def.hp;this.maxHp=this.def.hp;this.out=true;this.cool=0;this.heat=0;this.lag=0;this.trail=[];this.reset(0)}
 reset(x){Object.assign(this,{x,y:0,vx:0,vy:0,face:this.side?-1:1,state:'idle',t:0,move:null,mname:'',key:{},touch:0,stun:0,inv:0,air:0,dashes:0,owed:0,assist:false,bounced:0,crouch:false,blockLow:false,didEv:0,lag:0})}
 get grounded(){return this.y<=0&&!this.air}
 get free(){return FREE.has(this.state)||(this.state=='jump')||(this.state=='dash'&&this.t>3)}
 get dead(){return this.hp<=0}
 go(state,t=0){this.state=state;this.t=t;if(state!='attack'){this.move=null;this.mname=''}}
}

export class Fight{
 constructor(teams,{seed=1,time=120,training=false}={}){
  this.seed=seed;this.t=0;this.freeze=0;this.flash=0;this.flashBy=null;this.over=0;this.winner=-1;this.training=training;this.clock=time*60;this.events=[];this.shots=[];this.started=0;this.slow=0;
  this.sides=teams.map((ids,s)=>({f:ids.map((id,i)=>new Fighter(id,s,i)),on:0,meter:training?FULL:100,combo:0,comboDmg:0,comboT:0,scale:1,prev:noKeys(),now:noKeys(),buf:{},hold:{A:0,B:0},tap:{l:-99,r:-99},best:0,dealt:0}));
  for(const s of [0,1]){const f=this.point(s);f.reset(s?230:-230);f.out=false}
 }
 rnd(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296}
 say(type,f,o={}){this.events.push({type,x:f?.x??0,y:(f?.y??0),id:f?.id,side:f?.side??0,...o})}
 point(s){const S=this.sides[s];return S.f[S.on]}
 foe(s){return this.point(1-s)}
 mates(s){const S=this.sides[s];return [1,2].map(k=>S.f[(S.on+k)%3])}
 // everyone standing on the stage
 here(){return this.sides.flatMap(S=>S.f.filter(f=>!f.out))}

 step(k0,k1){
  [k0,k1].forEach((k,s)=>{const S=this.sides[s];S.prev=S.now;S.now={...noKeys(),...k};for(const b of BUTTONS)if(S.now[b]&&!S.prev[b])S.buf[b]=this.t});
  this.t++;
  if(this.flash>0){this.flash--;return}
  if(this.freeze>0){this.freeze--;return}
  if(this.started<100){this.started++;if(this.started==100)this.say('go');for(const f of this.here())f.t++;return}
  if(this.over){this.over++;if(this.over<70&&this.over%2)return}
  else if(!this.training&&--this.clock<=0)this.timeUp();
  for(const s of [0,1])this.team(s);
  const all=this.here();
  for(const f of all)this.fighter(f);
  this.bodies();
  this.fly();
  this.hits();
  for(const s of [0,1]){const S=this.sides[s];if(S.combo&&!this.held(this.foe(s))){this.say('comboEnd',this.foe(s),{side:s,n:S.combo,dmg:S.comboDmg});S.best=Math.max(S.best,S.combo);S.combo=0;S.comboDmg=0;S.scale=1}
   for(const f of S.f){if(f.out&&!f.dead&&f.hp<f.red)f.hp=Math.min(f.red,f.hp+.3);if(f.cool>0)f.cool--}
   if(this.training){S.meter=FULL;const p=this.point(s);if(!this.held(p)&&p.state!='down')for(const f of S.f)f.hp=f.red=Math.min(f.maxHp,f.hp+12)}}
 }
 held(f){return ['hit','airhit','frozen'].includes(f.state)||(f.state=='down'&&f.t<4)||(f.state=='grabbed')}
 press(s,b,use=true){const S=this.sides[s],ok=this.t-(S.buf[b]??-99)<8;if(ok&&use)S.buf[b]=-99;return ok}

 // calling, swapping, everyone at once
 team(s){
  const S=this.sides[s],p=this.point(s);if(this.over)return;
  const mates=this.mates(s);
  const okNow=!p.dead&&p.state!='ko'&&!this.held(p)&&p.state!='down'&&p.state!='rise'&&p.state!='grabbed'&&p.state!='enter';
  if(okNow&&S.meter>=2*BAR&&this.press(s,'A',false)&&this.press(s,'B',false)&&p.grounded&&!(p.move&&p.move.rank>=6)){
   const crew=mates.filter(m=>m.out&&!m.dead);
   if(crew.length&&this.t-Math.min(S.buf.A,S.buf.B)<8){S.buf.A=S.buf.B=-99;const n=Math.min(crew.length+1,Math.floor(S.meter/BAR));
    this.attack(p,'super',{paid:true});S.meter-=BAR*n;crew.slice(0,n-1).forEach((m,i)=>{this.arrive(m,p.x-p.face*(110+i*110),true);this.attack(m,'super',{paid:true,quiet:true})});this.say('everyone',p,{n});return}}
  ['A','B'].forEach((b,i)=>{const m=mates[i];if(S.now[b])S.hold[b]++;else S.hold[b]=0;
   if(okNow&&S.hold[b]>5&&S.hold[b]<14&&this.press(s,b)&&m.out&&!m.dead&&!m.cool&&!(p.move&&p.move.rank>=6)){this.arrive(m,p.x-p.face*70,true);this.attack(m,m.def.assist,{quiet:true});this.say('assist',m)}
   // keep holding and they take over instead
   if(S.hold[b]==20&&okNow&&!m.dead&&(m.assist||(m.out&&!m.cool))&&!(p.move&&p.move.rank>=6)){if(m.out){this.arrive(m,p.x-p.face*150,false)}this.swap(s,m)}
  });
 }
 arrive(m,x,assist){m.reset(clamp(x,-EDGE,EDGE));m.out=false;m.assist=assist;m.face=sign(this.foe(m.side).x-m.x);m.inv=assist?6:14;this.say('arrive',m)}
 swap(s,m){const S=this.sides[s],p=this.point(s);S.on=m.slot;m.assist=false;this.leave(p);if(m.state!='attack')m.go('idle');this.say('tag',m)}
 leave(f){f.assist=true;f.go('leave');f.inv=99;f.vy=13;f.vx=-f.face*9;f.air=1}

 pay(s,n){const S=this.sides[s];if(S.meter<n)return false;S.meter-=n;return true}
 gain(s,n){const S=this.sides[s];const a=Math.floor(S.meter/BAR);S.meter=Math.min(FULL,S.meter+n);if(Math.floor(S.meter/BAR)>a)this.say('bar',this.point(s))}

 attack(f,name,o={}){
  const m=f.def.moves[name];if(!m)return false;
  if(m.one&&this.shots.some(p=>p.side==f.side&&(p.kind==m.one||(m.one=='mittens'&&p.kind=='stare'))))return false;
  if(name=='super'&&!o.paid&&!this.pay(f.side,BAR))return false;
  f.chain=f.mname==name?(f.chain||0)+1:0;
  f.go('attack');f.move=m;f.mname=name;f.touch=0;f.didEv=0;f.key={};f.boost=1;f.crouch=!!m.low;
  if(f.grounded)f.vx*=.35;
  if(m.air&&m.dive){f.vx=0;f.vy=Math.max(f.vy,2)}
  if(f.def.heat&&m.rank==5){f.boost=1+f.heat/100*.7;f.hot=f.heat>=99;f.heat=0}
  if(name=='super'){f.inv=Math.max(f.inv,m.start+6);if(!o.quiet){this.flash=46;this.flashBy=f}this.say('super',f,{name:m.n,quiet:!!o.quiet})}
  if(m.snd)this.say('snd',f,{snd:m.snd});
  return true;
 }

 // turn buttons into a move
 choose(f){
  const s=f.side,S=this.sides[s],k=S.now,fwd=f.face>0?k.r:k.l,back=f.face>0?k.l:k.r,air=!f.grounded,m=f.move;
  const rank=m?m.rank:0,open=!m||(f.touch>0&&f.t>=m.start);
  if(!open)return false;
  const can=r=>r>rank||(r==1&&rank==1&&f.chain<2&&!f.move?.air);
  const S1=(b,name)=>{const mv=f.def.moves[name];if(!can(mv.rank)||!!mv.air!=air)return false;if(!this.press(s,b,false))return false;if(this.attack(f,name)){S.buf[b]=-99;return true}return false};
  if(!air&&S.meter>=BAR&&rank<6&&S1('X','super'))return true;
  if(rank<5&&this.press(s,'S',false)){const n=air?'aS':k.d?'dS':fwd?'fS':'S';if(S1('S',n))return true}
  if(this.press(s,'H',false)&&!air&&!m&&(fwd||back)&&!k.d){const o=this.foe(s);if(o.grounded&&!this.held(o)&&o.state!='down'&&!o.inv&&Math.abs(o.x-f.x)<150&&S1('H','grab')){f.toss=back&&!fwd?-1:1;return true}}
  for(const b of ['H','M','L'])if(S1(b,air?'a'+b:k.d?'d'+b:b))return true;
  return false;
 }

 fighter(f){
  const s=f.side,S=this.sides[s],me=!f.assist,k=me&&!this.over?S.now:noKeys(),o=this.foe(s);
  f.t++;if(f.inv>0)f.inv--;if(f.lag>0)f.lag--;
  if(f.def.heat&&f.heat<100&&!this.held(f))f.heat=Math.min(100,f.heat+.28);
  f.trail.push([f.x,f.y]);if(f.trail.length>40)f.trail.shift();
  const fwd=()=>f.face>0?k.r:k.l,back=()=>f.face>0?k.l:k.r;
  if(f.free&&f.grounded&&f.state!='dash'&&!f.assist)f.face=sign(o.x-f.x||f.face);

  if(me&&!this.over&&(f.free||f.state=='attack')){
   const was=f.move;
   if(this.choose(f)){/* new move started */}
   else if(was&&was.launcher&&f.touch==1&&k.u&&f.grounded){f.go('jump');f.air=1;f.vy=18.2;f.vx=f.face*2.2;f.dashes=1;this.say('superjump',f)}
   else if(was&&f.touch>0&&was.rank<=3&&!f.grounded&&k.u&&!S.prev.u&&f.dashes<1){f.go('jump');f.vy=13;f.dashes++;this.say('jump',f)}
  }
  switch(f.state){
   case 'idle':case 'walk':case 'crouch':{
    f.air=0;f.dashes=0;f.vx=0;
    if(f.assist){this.leave(f);break}
    if(this.dashTap(f,k,S))break;
    if(k.u){f.go('squat');f.lead=k.r-k.l;break}
    if(k.d){if(f.state!='crouch')f.go('crouch');break}
    const w=k.r-k.l;if(w){if(f.state!='walk')f.go('walk');f.vx=w*f.def.walk*(sign(w)==f.face?1:.85)}else if(f.state!='idle')f.go('idle');
    break}
   case 'squat':f.vx*=.8;if(f.t>=4){f.go('jump');f.air=1;f.vy=f.def.jump;f.vx=f.lead*5.4;this.say('jump',f)}break;
   case 'jump':
    if(this.dashTap(f,k,S))break;
    if(k.r-k.l)f.vx=clamp(f.vx+(k.r-k.l)*.22,-7,7);break;
   case 'dash':{const d=f.dash;if(f.air){f.vy=0;f.vx=d*12.5*(1-f.t/34);if(f.t>13)f.go('jump',5)}
    else{f.vx=d*(d==f.face?14.5:13)*(1-f.t/36);if(k.u&&f.t>4){f.go('squat');f.lead=d*1.7;break}if(f.t>15)f.go('idle')}break}
   case 'attack':this.act(f);break;
   case 'block':f.vx*=.88;if(f.t>f.stun)f.go(f.grounded?'idle':'jump');break;
   case 'hit':f.vx*=.9;if(f.t>f.stun)f.go('idle');break;
   case 'airhit':if(f.t>f.stun&&f.y>20){f.go('jump');f.inv=22;f.vy=8;f.vx=-f.face*5;f.dashes=1;this.say('tech',f)}break;
   case 'grabbed':f.vx=0;f.vy=0;break;
   case 'frozen':f.vx=0;f.vy=0;if(f.t>f.stun)this.thaw(f);break;
   case 'down':f.vx*=.86;if(f.dead){if(f.t>50&&f.slot!==undefined)this.gone(f)}else if(f.t>24){f.go('rise');f.inv=26}break;
   case 'rise':f.vx=0;if(f.t>14)f.go('idle');break;
   case 'enter':if(f.grounded&&f.t>4)f.go('idle');break;
   case 'leave':if(f.y>380||f.t>46||Math.abs(f.x-o.x)>1500){f.out=true;f.cool=170;f.air=0}break;
  }
  if(f.state=='frozen'||f.state=='grabbed')return;
  // moving
  f.x+=f.vx;
  if(f.air||f.y>0){
   const floats=f.state=='dash'||(f.state=='attack'&&f.move?.dive&&f.t<f.move.dive[0]);
   if(floats&&f.state=='attack')f.vy*=.7;
   else if(!floats)f.vy-=f.state=='airhit'?G+Math.min(.5,this.sides[1-s].combo*.012):G;
   f.vy=Math.max(f.vy,-24);f.y+=f.vy;
   if(f.y<=0&&f.vy<=0)this.landed(f);
  }
  if(f.state!='leave')f.x=clamp(f.x,-EDGE,EDGE);
 }
 dashTap(f,k,S){
  if(f.assist)return false;
  for(const d of ['l','r'])if(k[d]&&!S.prev[d]){const q=this.t-S.tap[d];S.tap[d]=this.t;
   if(q<15&&(f.grounded||(f.dashes<1&&f.y>30))){const g=f.grounded;f.go('dash');f.dash=d=='r'?1:-1;if(!g){f.dashes++;f.air=1}else if(f.dash!=f.face)f.inv=8;S.tap[d]=-99;this.say('dash',f,{d:f.dash});return true}}
  return false;
 }
 landed(f){
  f.y=0;const v=f.vy;f.vy=0;f.air=0;
  if(f.state=='airhit'){
   if(f.spiked&&!f.bounced&&!f.dead){f.bounced=1;f.spiked=0;f.air=1;f.vy=10.5;f.vx*=.5;f.y=1;this.say('slam',f,{big:1});return}
   f.go('down');f.inv=60;this.say('slam',f);return}
  if(f.state=='attack'&&f.move.air){const m=f.move;f.vx=0;if(m.quake)this.say('quake',f);if(m.dive){f.go('landlag');f.state='attack';f.move={...m,hits:[],ev:[],dive:null,air:0,landed:1,dur:m.land||10,start:99,rank:9};f.mname=m.n;return}f.go('idle');this.say('land',f);return}
  if(f.state=='jump'||f.state=='block'||f.state=='dash'){f.go('idle');this.say('land',f,{v});}
 }
 act(f){
  const m=f.move,t=f.t;
  if(f.grounded){f.vx*=.86}
  for(const g of m.go||[])if(t==g[0]){f.vx=f.face*g[1];if(g[2]&&f.grounded){f.vy=g[2];f.air=1}}
  if((m.go?.[0]?.[1]>10)&&t>m.go[0][0]&&t<(m.go[1]?.[0]??0))f.vx=f.face*m.go[0][1];
  if(m.dive&&t==m.dive[0]){f.vx=f.face*m.dive[1];f.vy=m.dive[2]}
  if(m.shuttle&&t>=m.shuttle[0]&&t<m.shuttle[1]){const o=this.foe(f.side),d=o.x-f.x;if(Math.abs(d)>330||Math.abs(f.x)>=EDGE-4)f.face=sign(d);f.vx=f.face*21}
  const ev=m.ev||[];while(f.didEv<ev.length&&t>=ev[f.didEv][0]){const e=ev[f.didEv++];this.effect(f,e)}
  if(t>=m.dur){if(f.assist&&f.grounded){this.leave(f)}else if(f.grounded)f.go('idle');else if(f.assist)this.leave(f);else f.go('jump',5)}
 }
 effect(f,[,what,a,o]){
  const foe=this.foe(f.side);
  if(what=='shoot')this.shoot(f,a,o);
  if(what=='lag'){f.lag=a;this.say('lag',f)}
  if(what=='skip'){this.say('blink',f);const d=foe.x-f.x;f.x=clamp(f.x+f.face*Math.min(a,Math.abs(d)+70),-EDGE,EDGE);if(sign(foe.x-f.x)!=f.face)f.face=-f.face;this.say('blink',f)}
  if(what=='skipair'){this.say('blink',f);if(Math.abs(foe.x-f.x)<420){f.x=clamp(foe.x+f.face*a*.6,-EDGE,EDGE);f.face=sign(foe.x-f.x)}else f.x=clamp(f.x+f.face*a,-EDGE,EDGE);this.say('blink',f)}
  if(what=='ping')this.shoot(f,'ping',{at:foe.x,y:Math.max(110,foe.y+110)});
 }
 shoot(f,kind,o={}){
  const d=SHOTS[kind],p={kind,...d,hit:{...d.hit},side:f.side,by:f,face:f.face,t:0,x:o.at??clamp(f.x+f.face*(o.x||0),-EDGE-700,EDGE+700),y:(o.y||0)+f.y,vy:d.vy||0,last:null,did:0,rot:0,dmg:d.d*(f.boost||1),hot:f.hot,pick:Math.floor(this.rnd()*4)};
  if(d.spr=='random')p.spr=['knight','pawn','rook','queen'][p.pick];
  if(kind=='hugecat')p.x=clamp(this.foe(f.side).x,-EDGE,EDGE);
  f.hot=false;this.shots.push(p);this.say('shoot',p,{kind});
 }
 fly(){
  for(const p of this.shots){
   p.t++;p.think?.(p,this);p.vy-=p.g;p.x+=p.vx*p.face;p.y+=p.vy;p.rot+=(p.spin||0);
   if(p.bounce&&p.y<p.h&&p.vy<0){p.vy=p.bounce;p.y=p.h;this.say('boing',p)}
   if(p.crash&&p.y<p.h&&p.vy<0){p.y=p.h;p.vy=0;p.g=0;if(!p.landed){p.landed=p.t;p.life=p.t+38;this.say('quake',p,{big:1})}}
   if(p.t>p.life||Math.abs(p.x)>EDGE+800||p.y<-120)p.gone=1;
  }
  for(const a of this.shots)for(const b of this.shots)if(a.side==0&&b.side==1&&!a.gone&&!b.gone&&a.hp<50&&b.hp<50&&Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h){const n=Math.min(a.hp,b.hp);a.hp-=n;b.hp-=n;this.say('clash',a);if(a.hp<=0)a.gone=1;if(b.hp<=0)b.gone=1}
  this.shots=this.shots.filter(p=>!p.gone);
 }
 bodies(){
  const a=this.point(0),b=this.point(1);
  if(!a.out&&!b.out&&![a,b].some(f=>['leave','enter','down','rise','grabbed'].includes(f.state)||f.dead||(f.state=='attack'&&(f.move.rank>=6||f.move.ev?.[0]?.[1]=='skip')))&&Math.abs(a.y-b.y)<150){
   const need=(a.def.w+b.def.w)*.98,d=b.x-a.x;if(Math.abs(d)<need){const push=(need-Math.abs(d))/2*(d<0?-1:d>0?1:(a.side?-1:1));a.x-=push*.6;b.x+=push*.6;for(const f of [a,b])if(Math.abs(f.x)>EDGE){const over=f.x-clamp(f.x,-EDGE,EDGE);a.x-=over;b.x-=over}}}
  const d=b.x-a.x;if(Math.abs(d)>APART){const over=(Math.abs(d)-APART)/2*sign(d);a.x+=over;b.x-=over}
 }
 box(f){const w=f.def.w*.62,low=f.crouch&&f.state=='attack'||f.state=='crouch'||f.state=='squat',h=f.state=='airhit'?150:low?f.def.h*.66:f.def.h*.88;return [f.x-w,f.y,f.x+w,f.y+h]}
 canHit(f){return !f.out&&!f.inv&&!f.dead&&!['down','rise','leave','enter','grabbed','ko'].includes(f.state)}
 hits(){
  const found=[];
  for(const f of this.here()){if(f.state!='attack')continue;
   f.move.hits.forEach((h,i)=>{if(f.t<h.a||f.t>=h.b)return;const B=h.box,x1=f.x+f.face*B[0],x2=f.x+f.face*B[2],bx=[Math.min(x1,x2),f.y+B[1],Math.max(x1,x2),f.y+B[3]];
    for(const o of this.sides[1-f.side].f){if(!this.canHit(o))continue;const key=i+'_'+o.slot,n=f.key[key];if(n!==undefined&&!(h.every&&f.t-n>=h.every))continue;
     const b=this.box(o);if(bx[0]<b[2]&&bx[2]>b[0]&&bx[1]<b[3]&&bx[3]>b[1]){f.key[key]=f.t;found.push([f,o,h,clamp((Math.max(bx[0],b[0])+Math.min(bx[2],b[2]))/2,b[0],b[2]),(Math.max(bx[1],b[1])+Math.min(bx[3],b[3]))/2,null])}}})}
  for(const p of this.shots){if(p.did>=p.hits||p.armed===false||(p.last!==null&&p.t-p.last<p.every)||(p.kind=='stare'&&p.t<16))continue;
   if(p.kind=='bigmittens'&&!p.box)continue;
   let bx;if(p.box){const x1=p.x+p.face*p.box[0],x2=p.x+p.face*p.box[2];bx=[Math.min(x1,x2),p.box[1],Math.max(x1,x2),p.box[3]]}else{const y=p.floor?p.y+p.h/2:p.y;bx=[p.x-p.w,y-p.h,p.x+p.w,y+p.h]}
   let any=0;for(const o of this.sides[1-p.side].f){if(!this.canHit(o))continue;const b=this.box(o);if(bx[0]<b[2]&&bx[2]>b[0]&&bx[1]<b[3]&&bx[3]>b[1]){any=1;found.push([p.by,o,{...p.hit,d:p.dmg,...(p.up||{}),fire:p.hit.fire||p.hot},clamp(p.x,b[0],b[2]),clamp(p.box?p.y+190:p.y+(p.floor?p.h*.6:0),b[1]+20,b[3]),p])}}
   if(any){p.last=p.t;p.did++;if(p.did>=p.hits&&!p.floor&&!p.crash&&p.kind!='knight'&&p.kind!='ping')p.gone=1;if(p.kind=='knight'&&p.t>30)p.gone=1;if(p.kind=='stare')p.life=Math.min(p.life,p.t+40)}}
  for(const h of found)this.land(...h);
 }
 // does this one get blocked?
 guarding(o,from){if(o.assist||this.over)return false;const k=this.sides[o.side].now,away=from>=o.x?k.l:k.r;return !!away&&(FREE.has(o.state)||o.state=='jump'||o.state=='block')}
 land(f,o,h,x,y,p){
  if(o.dead||!this.canHit(o))return;
  const s=f.side,S=this.sides[s],from=p?(p.box||Math.abs(p.x-o.x)<30?f.x:p.x):f.x,dir=p&&!p.box&&!p.crash?p.face:sign(o.x-f.x||f.face);
  if(h.grab){if(!o.grounded||this.held(o)||o.assist||o.state=='block')return;f.touch=2;const side=f.toss||1;o.go('airhit');o.air=1;o.y=4;o.stun=60;o.vy=12;o.vx=f.face*side*9;if(side<0)o.x=f.x-f.face*40;o.bounced=1;this.hurt(f,o,100);this.freeze=12;this.say('hit',o,{x,y,d:100,big:1,grab:1});return}
  const rank=f.move?.rank||5;
  if(this.guarding(o,from)){
   if(!p)f.touch=Math.max(f.touch,2);
   const air=!o.grounded;o.go('block');o.crouched=!!this.sides[o.side].now.d;o.stun=Math.round(h.hs*.62);o.vx=dir*(h.kx*.9+3);if(air){o.air=1;o.vy=Math.max(o.vy,1)}
   if(p||rank>=5)o.hp=Math.max(1,o.hp-h.d*.12);o.red=Math.max(o.hp,o.red-h.d*.06);
   this.freeze=Math.max(this.freeze,Math.min(5,h.stop));this.gain(s,h.d*.12);this.gain(o.side,h.d*.12);if(!p&&Math.abs(o.x)>=EDGE-5)f.vx=-dir*9;
   this.say('block',o,{x,y});return}
  if(!p)f.touch=1;
  if(o.state=='frozen'){ // damage waits until the connection comes back
   if(o.owed!==undefined&&o.owe){o.owed+=h.d*S.scale;S.combo++;S.scale=Math.max(.28,S.scale*.93);this.say('hit',o,{x,y,d:h.d,late:1});this.freeze=3;return}}
  const first=!S.combo;
  if(!o.assist){S.combo++;S.comboT=this.t}
  const dmg=h.d*(o.assist?1:S.scale);
  if(!o.assist)S.scale=Math.max(rank>=6?.38:.26,S.scale*(h.d<30&&rank>=5?.975:.91));
  if(o.state=='attack'&&first)this.say('counter',o,{x,y});
  this.hurt(f,o,dmg);
  const tired=Math.max(.45,1-S.combo*.022),up=h.ky||0,wasAir=!o.grounded||o.state=='airhit';
  if(o.dead){o.go('airhit');o.air=1;o.y=Math.max(o.y,2);o.vy=13;o.vx=dir*9;o.stun=999;o.spiked=0;this.freeze=26;this.say('ko',o,{x,y});if(!o.assist)this.slow=50;return}
  if(h.freeze){o.go('frozen');o.stun=Math.round(h.freeze*Math.max(.5,tired));o.owe=h.owe||0;o.owed=o.owe*S.scale;this.freeze=h.stop;this.say('freeze',o,{x,y,owe:o.owe});return}
  if(up||wasAir||o.assist){
   o.go('airhit');o.air=1;o.y=Math.max(o.y,2);o.stun=Math.round((h.hs+(up>10?14:4))*tired);o.vy=up?(wasAir&&up>12&&!h.crash?up*.72:up):5.5;o.vx=dir*h.kx;o.spiked=f.move?.spike&&!p&&h.ky<0?1:0;
   if(!p&&!f.grounded&&up>0&&!f.move?.dive){f.vy=Math.max(f.vy,up*.93);f.vx=dir*h.kx}
  }else{o.go('hit');o.stun=Math.round(h.hs*tired);o.vx=dir*(h.kx+2)}
  o.face=-dir;
  if(!p&&Math.abs(o.x)>=EDGE-5&&f.grounded&&!f.move?.shuttle)f.vx=-dir*(h.kx+4);
  this.freeze=Math.max(this.freeze,h.stop);
  this.say('hit',o,{x,y,d:h.d,big:h.d>=70,fire:h.fire,dir,combo:S.combo});
 }
 hurt(f,o,d){d=Math.max(1,Math.round(d));const was=o.hp;o.hp=Math.max(this.training?1:0,o.hp-d);o.red=Math.max(o.hp,o.red-d*.45);const S=this.sides[f.side];S.comboDmg+=was-o.hp;S.dealt+=was-o.hp;if(f.move?.rank!=6)this.gain(f.side,d*.3);this.gain(o.side,d*.2)}
 thaw(o){const d=o.owed;o.owed=0;if(o.owe){o.owe=0;const f=this.foe(o.side);this.hurt(f,o,d);this.freeze=16;this.say('hit',o,{x:o.x,y:o.y+150,d:200,big:1,boom:1});o.go('airhit');o.air=1;o.y=Math.max(2,o.y);o.vy=15;o.vx=sign(o.x-f.x)*6;o.stun=46;if(o.dead){o.stun=999;this.say('ko',o,{x:o.x,y:o.y+150});this.slow=50}}else{o.go(o.y>0?'jump':'idle');if(o.y>0)o.air=1;o.inv=10}}
 gone(f){
  const S=this.sides[f.side];f.out=true;
  if(S.f[S.on]!==f)return;
  const next=[1,2].map(k=>S.f[(S.on+k)%3]).find(m=>!m.dead);
  if(!next){this.finish(1-f.side);return}
  S.on=next.slot;const o=this.foe(f.side);next.reset(clamp(o.x+(o.x>0?-1:1)*420,-EDGE,EDGE));next.out=false;next.go('enter');next.y=620;next.air=1;next.vy=-4;next.inv=70;next.face=sign(o.x-next.x);S.combo=0;this.say('enter',next);
 }
 finish(w){if(this.over)return;this.over=1;this.winner=w;this.say('over',null,{side:w})}
 timeUp(){const h=this.sides.map(S=>S.f.reduce((n,f)=>n+f.hp/f.maxHp,0));this.say('time');this.finish(Math.abs(h[0]-h[1])<.001?2:h[0]>h[1]?0:1)}
}
