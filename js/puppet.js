// Paper dolls: puts a fighter's cut-out parts together in a pose, then glues
// the whole thing onto white paper with a rough edge.
import {ATLAS} from './atlas.js';import {ATTACK,STATES,STAND,full} from './poses.js';
export const IMG={};
export const loadArt=(extra=[])=>Promise.all([...Object.keys(ATLAS),...extra].map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IMG[k]=i;ok()};i.onerror=()=>no(new Error('missing picture '+k));i.src=globalThis.FILES?.[`art/${k}.png`]||`art/${k}.png`})));
const RAD=Math.PI/180,Q=.8,CX=520,CY=830,CW=Math.round(1040*Q),CH=Math.round(1040*Q);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const about=(x,y,deg,sx=1,sy=1)=>{const c=Math.cos(deg*RAD),s=Math.sin(deg*RAD);const a=c*sx,b=s*sx,d=-s*sy,e=c*sy;return [a,b,d,e,x-a*x-d*y,y-b*x-e*y]};
const KEYS=Object.keys(STAND.human);
const JOINT={torso:'t',rider:'t',head:'h',aFu:'Au',aFl:'Al',aBu:'Bu',aBl:'Bl',lFu:'Fu',lFl:'Fl',lBu:'Gu',lBl:'Gl'};
const kindOf=id=>STATES[id]?id:'human';
const paper=mk(CW>>1,CH>>1),pg=paper.getContext('2d');

export class Puppet{
 constructor(id){this.id=id;this.kind=kindOf(id);this.c=mk(CW,CH);this.g=this.c.getContext('2d');this.halo=mk(CW>>1,CH>>1);this.hg=this.halo.getContext('2d');this.pose={...STAND[this.kind]};this.spin=0;this.walk=0;this.t=0;this.look='';this.wob=0}
 // which pose the fight asks for, and how fast to get there
 want(f,F){
  const K=this.kind,S=STATES[K],t=this.t;let o={},v=.3;
  const st=f.state;
  if(F&&F.over&&F.winner==f.side&&f.grounded&&!f.assist&&F.over>50&&st!='attack'){o={...S.win};o.y=-Math.abs(Math.sin(t*.13))*16;return [o,.2]}
  if(st=='attack'){const m=f.move;const A=ATTACK[m.pose]||[{},{}];
   if(m.landed)o={...S.squat};
   else if(f.t<m.start-1){o=A[0];v=.4}else if(f.t<(m.hits.length?Math.max(...m.hits.map(h=>h.b)):m.dur-10)+3){o={...A[1]};v=.72;if(m.dur>70&&!m.air)o.t=(o.t||0)+Math.sin(t*.9)*3}else{o={};v=.24}
   if(m.low&&f.t>=(m.hits[0]?.b||0)+3)o=S.crouch;
   if(m.pose=='run')o=this.legs(f,1.9);
  }else if(st=='walk'){o=this.legs(f,1);v=.5}
  else if(st=='crouch')o=S.crouch;else if(st=='squat'){o=S.squat;v=.5}
  else if(st=='jump'||st=='leave')o=f.vy>1?S.up:S.fall;else if(st=='enter')o=S.fall;
  else if(st=='dash'){o=f.dash==f.face?S.dash:S.back;v=.5}
  else if(st=='block'){o=f.crouched?S.cblock:S.block;v=.6}
  else if(st=='hit'){o={...S.hit};v=.65;if(f.t%4<2)o.x=(o.x||0)+5}
  else if(st=='frozen'){return [null,0]}
  else if(st=='airhit'||st=='grabbed'){o={...S.air};if(K!='chair'){const a=Math.atan2(f.vy,Math.abs(f.vx)+3)/RAD;o.r=S.air.r-a*.35;if(f.dead||f.bounced)o.r-=f.t*9}else o.sy=1-Math.max(-.3,Math.min(.4,f.vy*.02));v=.45}
  else if(st=='down'){o=S.down;v=.5}else if(st=='rise'){o=S.crouch;v=.2}
  else{const b=Math.sin(t*.09+f.slot);o=K=='chair'?{sy:1+b*.03,sx:1-b*.025}:{t:(STAND[K].t)+b*2.2,h:-b*2,Au:STAND[K].Au+b*5,Bu:STAND[K].Bu-b*5,Fl:STAND[K].Fl-5-b*4,Gl:STAND[K].Gl-5-b*4}}
  return [o,v]}
 legs(f,fast){const K=this.kind;this.walk+=.21*fast*(f.vx*f.face<0?-1:1);const a=this.walk,s=Math.sin(a),c=Math.cos(a);
  if(K=='chair')return {r:s*7,sy:1+Math.abs(c)*.07,sx:1-Math.abs(c)*.05,y:-Math.abs(c)*8};
  if(K=='cop')return {t:f.vx*f.face>0?9:-8,r:f.vx*f.face>0?-2:2,y:-Math.abs(s)*2};
  const w=fast>1?62:34;return {t:fast>1?22:6,Fu:s*w,Fl:-12-Math.max(0,c)*(fast>1?90:52),Gu:-s*w,Gl:-12-Math.max(0,-c)*(fast>1?90:52),Au:-s*w+20,Al:70,Bu:s*w+20,Bl:70,h:fast>1?-8:0}}
 step(f,F,n=1){
  for(let i=0;i<n;i++){this.t++;const [o,v]=this.want(f,F);if(o){const T=full(this.kind,o),v2=1-Math.pow(1-v,1);for(const k of KEYS)this.pose[k]+=(T[k]-this.pose[k])*v2;this.pose.k=T.k}
   this.spin+=(f.vx*f.face)/42/RAD*.62+(f.state=='attack'&&f.move?.snd=='motor'?16:0)}
  // Florida Man looks different the moment he goes left or right
  this.look=this.id=='florida'&&(['walk','dash'].includes(f.state)||f.move?.look=='run')?'floridarun':this.id;
 }
 // work out where every part goes
 place(f){
  const P=this.pose,parts=ATLAS[this.look],M={},K=this.kind;let foot=-1e9;
  const hipPart=parts.find(p=>p[0]=='torso')||parts.find(p=>p[0]=='seg')||parts[0],hx=K=='cop'?(P.r<0?210:420):hipPart[2],hy=K=='cop'?556:hipPart[3];
  let root=about(hx,hy,P.r);root=mul([1,0,0,1,P.x,P.y],mul(root,about(300,568,0,P.sx,P.sy)));
  if(K=='chair')root=mul([1,0,0,1,P.x,P.y],mul(about(300,568,P.r),about(300,568,0,P.sx,P.sy)));
  M.hip=root;
  const get=n=>M[n]||(M[n]=make(parts.find(p=>p[0]==n)));
  const make=p=>{const [n,par,x,y]=p;let a=P[JOINT[n]]||0;if(/^[al][FB]/.test(n))a=-a;let base=par?get(par):root;
   if(n=='wF'||n=='wB')a=this.spin;if(n=='mullet')a=Math.sin(this.t*.3)*5-4;if(n=='gator')a=Math.sin(this.t*.45)*9;if(n=='cord')a=Math.sin(this.t*.1)*7-(f?.vx||0)*(f?.face||1)*1.2;if(n=='king')a=0;
   const st=n=='aFu'||n=='aBu'?P.e*(Math.abs(a)>45||n=='aFu'?1:0):n=='lFu'?P.q:0;return mul(base,about(x,y,a,1,1+st))};
  for(const p of parts)get(p[0]);
  for(const n of ['lFl','lBl'])if(M[n]){const y=568;for(const x of [parts.find(p=>p[0]==n)[2]-20,parts.find(p=>p[0]==n)[2]+44])foot=Math.max(foot,M[n][1]*x+M[n][3]*y+M[n][5])}
  const lying=f&&(f.state=='down');
  let lift=0;if(foot>-1e9&&f&&!lying&&f.y<=0&&f.state!='airhit')lift=568-foot+Math.min(0,P.y);
  if(lying&&STATES[K].lie)lift=568-hy-46;
  return {M,lift,parts}
 }
 draw(f,opt={}){
  const {M,lift,parts}=this.place(f),g=this.g,img=IMG[this.look];
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH);
  const hot=opt.open?1:0,heat=(f?.heat||0)/100;
  for(const p of parts){const [n,,,,ax,ay,w,h,dx,dy]=p;let a=1;
   if(n=='hot'){a=hot?1:heat*.55;if(a<.03)continue}
   if(n=='baton'&&!this.pose.k)continue;
   const m=M[n];g.setTransform(m[0]*Q,m[1]*Q,m[2]*Q,m[3]*Q,(m[4]+CX-300)*Q,(m[5]+lift+CY-568)*Q);g.globalAlpha=a;g.drawImage(img,ax,ay,w,h,dx,dy,w,h)}
  g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);
  // white paper: the outline pushed out in a few directions, so corners stay clumsy
  pg.globalCompositeOperation='source-over';pg.clearRect(0,0,paper.width,paper.height);pg.drawImage(this.c,0,0,paper.width,paper.height);pg.globalCompositeOperation='source-in';pg.fillStyle=opt.edge||'#fffdf6';pg.fillRect(0,0,paper.width,paper.height);
  const h=this.hg,R=3.4;h.clearRect(0,0,paper.width,paper.height);for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.3;h.drawImage(paper,Math.cos(a)*R,Math.sin(a)*R)}
  if(opt.tint){g.globalCompositeOperation='source-atop';g.fillStyle=opt.tint;g.fillRect(0,0,CW,CH);g.globalCompositeOperation='source-over'}
 }
 // x, y: where the feet go on the picture
 blit(ctx,x,y,face,k,{shadow=true,alpha=1}={}){
  ctx.save();ctx.translate(x,y);ctx.scale(face*k,k);ctx.globalAlpha*=alpha;const w=CW/Q,h=CH/Q;
  if(shadow){ctx.save();ctx.globalAlpha*=.3;ctx.filter='none';ctx.translate(9*face,9);ctx.globalCompositeOperation='multiply';ctx.drawImage(this.halo,-CX,-CY,w,h);ctx.restore()}
  ctx.drawImage(this.halo,-CX,-CY,w,h);ctx.drawImage(this.c,-CX,-CY,w,h);ctx.restore()}
}
// a single flying thing, glued on paper once and kept
const cut={};
export function sprite(k){if(cut[k])return cut[k];const [,,x,y,ax,ay,w,h,dx,dy]=ATLAS[k][0],c=mk(w+20,h+20),g=c.getContext('2d');
 if(k!='cat'){const t=mk(w+20,h+20),q=t.getContext('2d');q.drawImage(IMG[k],ax,ay,w,h,10,10,w,h);q.globalCompositeOperation='source-in';q.fillStyle='#fffdf6';q.fillRect(0,0,w+20,h+20);for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.3;g.drawImage(t,Math.cos(a)*7,Math.sin(a)*7)}}
 g.drawImage(IMG[k],ax,ay,w,h,10,10,w,h);return cut[k]={c,ox:dx-x-10,oy:dy-y-10}}
export function drawSprite(ctx,k,x,y,s,rot=0,face=1){const p=sprite(k);ctx.save();ctx.translate(x,y);ctx.scale(face*s,s);ctx.rotate(rot);ctx.drawImage(p.c,p.ox,p.oy);ctx.restore()}
// Mittens, with her own small set of joints
export function mittens(ctx,x,y,s,face,t,{paw=0,stare=0,lean=0}={}){
 const parts=ATLAS.mittens,img=IMG.mittens;const c=mittens.c||(mittens.c=mk(420,460)),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,420,460);
 const b=about(2,568,lean,1+Math.sin(t*.1)*.015,1-Math.sin(t*.1)*.02),M={body:b};
 for(const [n,par,x0,y0,ax,ay,w,h,dx,dy] of parts){if(n=='paw'&&!paw)continue;const m=n=='body'?b:mul(b,about(x0,y0,n=='tail'?Math.sin(t*.12)*12:n=='paw'?-paw:stare?Math.sin(t*1.3)*1.2:Math.sin(t*.05)*3));g.setTransform(m[0]*.8,m[1]*.8,m[2]*.8,m[3]*.8,(m[4]+210)*.8,(m[5]-70)*.8);g.drawImage(img,ax,ay,w,h,dx,dy,w,h)}
 const q=mittens.q||(mittens.q=mk(420,460)),u=q.getContext('2d');u.globalCompositeOperation='source-over';u.clearRect(0,0,420,460);u.drawImage(c,0,0);u.globalCompositeOperation='source-in';u.fillStyle='#fffdf6';u.fillRect(0,0,420,460);
 ctx.save();ctx.translate(x,y);ctx.scale(face*s,s);ctx.scale(1.25,1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.3;ctx.drawImage(q,-170+Math.cos(a)*5.5,-398+Math.sin(a)*5.5)}ctx.drawImage(c,-170,-398);ctx.restore()}
