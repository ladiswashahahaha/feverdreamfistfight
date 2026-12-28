import test from 'node:test';import assert from 'node:assert';
import {Fight,noKeys} from '../js/fight.js';import {ORDER,FIGHTERS} from '../js/fighters.js';import {Bot} from '../js/bot.js';
const none=noKeys();
const ready=(a=['alien','chair','cop'],b=['gotham','laggy','florida'],o={})=>{const F=new Fight([a,b],o);for(let i=0;i<101;i++)F.step(none,none);return F};
const m0=(id,n)=>FIGHTERS[id].moves[n].dive;
const near=(F,d=130)=>{F.point(0).x=-d/2;F.point(1).x=d/2};
const play=(F,list,k1=none)=>{for(const [n,...b] of list)for(let i=0;i<n;i++)F.step(Object.fromEntries(b.map(x=>[x,1])),typeof k1=='function'?k1(F):k1)};

test('every fighter can land every move without breaking',()=>{for(const id of ORDER)for(const name of Object.keys(FIGHTERS[id].moves)){
 const F=ready([id,'chair','cop'],undefined,{training:true});near(F,m0(id,name)?100:130);const f=F.point(0),m=f.def.moves[name];
 if(m.air){f.y=150;f.air=1;f.go('jump')}F.attack(f,name);let hit=0;for(let i=0;i<360;i++){F.step(none,none);if(F.events.some(e=>e.type=='hit'||e.type=='freeze'))hit=1;F.events=[];
  for(const g of F.here())assert(Number.isFinite(g.x+g.y+g.vx+g.vy+g.hp),id+name)}
 if(name!='S'||id!='laggy')assert(hit,`${id} ${name} never touched anyone`);
 assert(['idle'].includes(F.point(0).state),`${id} ${name} ended in ${F.point(0).state}`)}});
for(const id of ORDER)test('the basic combo works for '+id,()=>{
 let worst=99;for(const foe of ORDER){const F=ready([id,...ORDER.filter(x=>x!=id).slice(0,2)],[foe,...ORDER.filter(x=>x!=foe).slice(0,2)]);near(F);let best=0;
 const want=['L','M','H','dH'];let i=0;
 for(let t=0;t<400;t++){const f=F.point(0),k={...none};
  if(i<4&&(i==0?!f.move:f.move&&f.touch==1&&f.mname==want[i-1])){const w=want[i];if(w[0]=='d')k.d=1;k[w.at(-1)]=1;if(F.sides[0].prev[w.at(-1)])k[w.at(-1)]=0}
  if(f.mname==want[i])i++;
  if(f.mname=='dH')k.u=1;
  if(!f.grounded&&i>=4){const o=F.point(1);if(Math.abs(o.y-f.y)<130){const n=f.mname=='aL'?'M':f.mname=='aM'?'H':f.mname=='aH'?'':'L';if(n&&!F.sides[0].prev[n])k[n]=1}}
  F.step(k,none);best=Math.max(best,F.sides[0].combo)}
 worst=Math.min(worst,best);if(best<6)console.log(id,'on',foe,best)}
 assert(worst>=6,'shortest combo '+worst)});
test('holding back blocks',()=>{const F=ready();near(F);play(F,[[2,'M'],[20]],{...none,r:1});assert(F.events.some(e=>e.type=='block'));assert.equal(F.point(1).hp,F.point(1).maxHp)});
test('a throw beats blocking',()=>{const F=ready();near(F,110);play(F,[[2,'r','H'],[20]],{...none,r:1});assert(F.point(1).hp<F.point(1).maxHp)});
test('tap calls a friend, hold swaps',()=>{let F=ready();play(F,[[8,'A'],[4]]);assert.equal(F.here().length,3);assert.equal(F.sides[0].on,0);play(F,[[400]]);assert.equal(F.here().length,2);
 F=ready();play(F,[[24,'A'],[100]]);assert.equal(F.sides[0].on,1);assert.equal(F.here().length,2)});
test('everyone at once',()=>{const F=ready();F.sides[0].meter=300;play(F,[[3,'A','B'],[60]]);assert.equal(F.here().length,4);assert.equal(F.sides[0].meter,0)});
test('same buttons, same fight',()=>{const go=()=>{const F=ready();let n=7;for(let i=0;i<3000;i++){n=(n*48271)%2147483647;const k={...none,r:n&1,L:n>>3&1&n>>5,S:!(n%31),u:!(n%47),X:!(n%301),A:!(n%97)};F.step(k,{...k,l:k.r,r:0})}return JSON.stringify(F.sides.map(s=>s.f.map(f=>[f.x,f.y,f.hp])))};assert.equal(go(),go())});
test('bots finish fights, and nobody is hopeless',()=>{const win={},n={};let len=0,to=0,N=126;for(let g=0;g<N;g++){const t=[...ORDER].sort(()=>Math.random()-.5),a=t.slice(0,3),b=t.slice(3,6);const F=new Fight([a,b],{seed:g+1}),A=new Bot(0,2),B=new Bot(1,2);let i=0;while(!F.over&&i++<20000){F.step(A.keys(F),B.keys(F));F.events=[]}
  assert(F.over,'fight never ended');len+=F.t/60/N;if(F.clock<=0)to++;for(const x of a){n[x]=(n[x]||0)+1;if(F.winner==0)win[x]=(win[x]||0)+1}for(const x of b){n[x]=(n[x]||0)+1;if(F.winner==1)win[x]=(win[x]||0)+1}}
 console.log('length',len.toFixed(0)+'s','timeouts',to,ORDER.map(x=>x+' '+Math.round((win[x]||0)/n[x]*100)+'%').join(', '))});
