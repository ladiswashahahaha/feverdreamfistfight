import {Fight,noKeys} from './fight.js';import {FIGHTERS,ORDER} from './fighters.js';import {Bot} from './bot.js';import {View,portrait,headshot} from './view.js';import {loadArt,IMG} from './puppet.js';
import {wake,sound,clip,hushClip,music,playMusic,volume} from './audio.js';import {read,names,menuPresses,pads} from './input.js';
const $=s=>document.querySelector(s),ui=$('#ui'),view=new View($('#stage'));
let screen=null,F=null,bots=[null,null],mode='bot',level=1,teams=[[],[]],paused=false,run=0,endAt=0;
const two=()=>mode=='two';
const esc=s=>s.replace(/&/g,'&amp;');
const pic=(host,c)=>{const d=document.createElement('canvas');d.width=c.width;d.height=c.height;d.getContext('2d').drawImage(c,0,0);host.append(d);return d};
const shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};

// one menu system: a list of options, whichever device you have
function show(cls,html,{opts,back,key,setup}={}){ui.innerHTML=`<section class="screen ${cls}">${html}</section>`;screen={i:0,opts:opts||[],back,key};
 const els=[...ui.querySelectorAll('.opt')];screen.els=els;els.forEach((e,i)=>{e.onpointerenter=()=>aim(i,1);e.onclick=()=>{wake();aim(i,1);choose()}});setup?.(ui.firstChild);aim(0,1)}
function aim(i,quiet){const S=screen;if(!S.els?.length)return;S.i=(i+S.els.length)%S.els.length;S.els.forEach((e,j)=>e.classList.toggle('on',j==S.i));if(!quiet)sound('move')}
function choose(){const o=screen.opts[screen.i];if(o){sound('pick');o()}}
const opts=list=>list.map(([t,s])=>`<button class="opt">${t}${s?`<small>${s}</small>`:''}</button>`).join('');
const close=()=>{ui.innerHTML='';screen=null};

function title(){F=null;hushClip();music('menu');run=0;
 const list=[['FIGHT THE BOT','',()=>start('bot')],['TWO PLAYERS','same screen',()=>start('two')],['FEVER RUN','keep winning'+(localStorage.fdRun?`, best ${localStorage.fdRun}`:''),()=>start('run')],['TRAINING','',()=>start('train')],['HOW TO PLAY','',()=>how(title)],['SOUND','',()=>sounds(title)]];
 show('title',`<div class="parade"></div><h1 class="logo"><span>FEVER</span><span>DREAM</span><span>FIST</span><span>FIGHT</span></h1><nav class="menu">${opts(list)}</nav><p class="hint">${pads().length?'Controller found':'Works with controllers too'}</p>`,{opts:list.map(l=>l[2]),setup(el){const id=ORDER[Math.random()*ORDER.length|0],d=FIGHTERS[id];const p=el.querySelector('.parade');p.style.background=`repeating-conic-gradient(from 0deg at 50% 60%,${d.col} 0 9deg,${d.col2} 9deg 18deg)`;pic(p,portrait(id,900,900,{zoom:.98,face:-1}))}})}

function start(m){mode=m;pick()}
function pick(){
 teams=[[],[]];const at=[0,two()?6:-1];hushClip();F=null;music('menu');
 const cards=[...ORDER,'?'].map(id=>{const d=FIGHTERS[id];return `<button class="card" data-id="${id}" style="--a:${d?.col||'#4a3b55'};--b:${d?.col2||'#6a5678'}"><b>${d?esc(d.name):'SURPRISE ME'}</b></button>`}).join('');
 show('pick',`<h2>PICK THREE</h2><div class="cards">${cards}</div>${[0,1].map(s=>s&&!two()?'':`<div class="team t${s}${two()?'':' alone'}"><div class="slots"><div class="slot"></div><div class="slot"></div><div class="slot"></div></div><div class="about"></div></div>`).join('')}<p class="hint">The first one starts. The other two help.</p>`,{});
 const els=[...ui.querySelectorAll('.card')];els.forEach((e,i)=>{if(ORDER[i])pic(e,portrait(ORDER[i],420,420,{zoom:.9}));e.onpointerenter=()=>{at[0]=i;paint()};e.onclick=()=>{wake();at[0]=i;add(0)}});
 function paint(){els.forEach((e,i)=>{e.classList.toggle('at0',at[0]==i&&teams[0].length<3);e.classList.toggle('at1',at[1]==i&&teams[1].length<3);e.querySelectorAll('i').forEach(x=>x.remove());for(const s of [0,1]){const n=teams[s].indexOf(ORDER[i]);if(n>=0&&(s==0||two()))e.insertAdjacentHTML('beforeend',`<i class="p${s}">${n+1}</i>`)}e.classList.toggle('taken',teams[0].includes(ORDER[i])&&(!two()||teams[1].includes(ORDER[i])))});
  for(const s of two()?[0,1]:[0]){const T=ui.querySelector('.t'+s);[...T.querySelectorAll('.slot')].forEach((e,i)=>{const id=teams[s][i];if(e.dataset.id==(id||''))return;e.dataset.id=id||'';e.innerHTML='';if(id){e.style.background=FIGHTERS[id].col;pic(e,headshot(id,160))}});
   const d=FIGHTERS[ORDER[at[s]]],a=T.querySelector('.about');a.innerHTML=d?`<strong>${esc(d.name)}</strong>${d.line}<br>Helps with: ${d.moves[d.assist].n}. Super: ${d.moves.super.n.toLowerCase()}`:'<strong>SURPRISE ME</strong>Somebody. Probably.'}}
 function add(s){if(teams[s].length>=3)return;let id=ORDER[at[s]]||shuffle(ORDER.filter(x=>!teams[s].includes(x)))[0];if(teams[s].includes(id)){sound('back');return}teams[s].push(id);sound('pick');if(id=='alien')clip('alien-theme',.9,{fade:4});paint();if(teams[0].length==3&&(!two()||teams[1].length==3))setTimeout(ready,350)}
 screen.key=(who,b)=>{const s=two()?who:0;if(b=='l'||b=='r'){at[s]=(at[s]+(b=='r'?1:7))%8;sound('move');paint()}if(b=='ok')add(s);if(b=='back'){if(teams[s].length&&teams[s].length<3){teams[s].pop();sound('back');paint()}else if(!teams[s].length)title()}};
 paint();
}
function ready(){
 if(two())return fight();
 if(mode=='run'){run=0;return nextRun()}
 teams[1]=shuffle(ORDER.filter(x=>!teams[0].includes(x))).slice(0,3);
 if(mode=='train')return fight();
 const go=l=>()=>{level=l;fight()};
 show('dim',`<div class="sheet"><h2>HOW ANGRY IS THE BOT?</h2>${opts([['SLEEPY','barely blocks'],['GRUMPY','fights back'],['FERAL','knows the combos']])}</div><div class="crew"></div>`,{opts:[go(0),go(1),go(2)],back:pick,setup(el){[2,1,0].forEach(i=>{const c=pic(el.querySelector('.crew'),portrait(teams[0][i],700,700,{zoom:.92}));c.style.left=['16%','-6%','40%'][i];if(i)c.style.height='80%'})}});aim(1,1);
}
function nextRun(){level=Math.min(2,run/2|0);teams[1]=shuffle(ORDER).slice(0,3);fight()}
function fight(){close();view.reset();paused=false;endAt=0;F=new Fight(teams,{seed:Math.random()*1e9|0,training:mode=='train',time:120});
 bots=[null,mode=='two'||mode=='train'?null:new Bot(1,level)];view.smooth=[!two(),mode=='train'];
 // seven fights in: the bot starts with more in the tank
 if(mode=='run')F.sides[1].meter=Math.min(500,100+run*50);
 music('fight');hushClip();if(teams.some(t=>t[0]=='alien'))clip('alien-theme',.9,{fade:5})}

function pause(){if(!F||F.over)return;paused=true;const list=[['KEEP FIGHTING',()=>{close();paused=false}],['MOVES',()=>moves(pause)],['SOUND',()=>sounds(pause)],['START OVER',()=>{mode=='run'?(run=0,nextRun()):fight()}],['PICK NEW FIGHTERS',pick],['QUIT TO MENU',title]];
 show('dim',`<div class="sheet"><h2>HOLD ON</h2>${opts(list.map(l=>[l[0]]))}</div>`,{opts:list.map(l=>l[1]),back:list[0][1]})}
const K=(n,...b)=>b.map(x=>`<kbd>${n[x]||x}</kbd>`).join('');
function moves(back,s=0){const n=names(s,two());
 show('dim',`<div class="sheet"><h2>MOVES</h2><div class="moves">${teams[s].map(id=>{const m=FIGHTERS[id].moves,d=FIGHTERS[id];return `<div><h3 style="color:${d.col2}">${esc(d.name)}</h3>${[['S','S',['S']],['fS','S',['forward','S']],['dS','S',['down','S']],['aS','S',['in the air','S']]].map(([k,,b])=>`<p>${K(n,...b)} ${m[k].n}<br><small>${m[k].tip}</small></p>`).join('')}<p>${K(n,'X')} ${m.super.n}<br><small>Costs one bar.</small></p></div>`}).join('')}</div>${opts(two()&&!s?[['PLAYER TWO'],['BACK']]:[['BACK']])}</div>`,{opts:two()&&!s?[()=>moves(back,1),back]:[back],back})}
function how(back){const n=names(0,false),a=names(0,true),b=names(1,true);
 show('dim',`<div class="sheet"><h2>HOW TO PLAY</h2><div class="how">
 <p>${K(n,'L','M','H')} <em>Light, medium, heavy.</em> Press them in that order and it's already a combo.</p><p>${K(n,'S')} <em>Special.</em> Add forward or down, or do it in the air, for different ones.</p>
 <p>${K(n,'down','H')} <em>Launcher.</em> When it hits, hold up to jump after them and keep hitting.</p><p>${K(n,'X')} <em>Super.</em> Costs one bar of the meter at the bottom.</p>
 <p>${K(n,'A','B')} <em>Tap to call a friend</em> for one quick hit. <em>Hold to swap</em> places with them. Resting heals the red part.</p><p>${K(n,'A')}+${K(n,'B')} <em>Everyone at once.</em> Costs a bar each, at least two.</p>
 <p><em>Block</em> by holding away from them. <em>Dash</em> by tapping a direction twice, also in the air.</p><p>${K(n,'forward','H')} up close is a <em>throw</em>. It goes through blocking.</p>
 <p>Two on one keyboard, left: WASD, ${K(a,'L','M','H')} hits, ${K(a,'S','X')} special and super, ${K(a,'A','B')} friends</p><p>Right: arrows, ${K(b,'L','M','H')} hits, ${K(b,'S','X')} special and super, ${K(b,'A','B')} friends</p></div>${opts([['BACK']])}</div>`,{opts:[back],back})}
function sounds(back){const draw=(i=0)=>{const bar=v=>'▮'.repeat(Math.round(v*10))+'▯'.repeat(10-Math.round(v*10));const ch=(k,d)=>{let v=volume(k)+d;if(v>1.01)v=0;volume(k,Math.max(0,Math.min(1,Math.round(v*10)/10)));sound('hitmid');draw(k=='sfx'?0:1)};
 show('dim',`<div class="sheet"><h2>SOUND</h2>${opts([['HITS AND SCREAMS',bar(volume('sfx'))],['MUSIC',bar(volume('music'))],['BACK']])}</div>`,{opts:[()=>ch('sfx',.1),()=>ch('music',.1),back],back,key(w,b){if((b=='l'||b=='r')&&screen.i<2)ch(screen.i?'music':'sfx',b=='r'?.1:-.1);else return false;return true}});aim(i,1)};draw()}
function end(){
 const w=F.winner,S=F.sides,mine=mode=='two'?w:0,win=w<2?S[w]:null,ids=win?[win.f[win.on].id,...win.f.filter((f,i)=>i!=win.on).map(f=>f.id)]:[];
 let h=w==2?'NOBODY WINS':two()?`PLAYER ${w?'TWO':'ONE'} WINS`:w==0?'YOU WIN':'YOU LOSE';
 let list=[['AGAIN',fight],['PICK NEW FIGHTERS',pick],['MENU',title]];
 let extra='';if(mode=='run'){if(w==0){run++;h=`${run} DOWN`;list=[['NEXT TEAM',nextRun],['MENU',title]]}else{const best=Math.max(run,+(localStorage.fdRun||0));if(run>=best&&run)localStorage.fdRun=run;h='RUN OVER';extra=`You beat ${run} ${run==1?'team':'teams'}. Best: ${best}.`;list=[['TRY AGAIN',()=>{run=0;nextRun()}],['PICK NEW FIGHTERS',pick],['MENU',title]]}}
 if(ids[0]=='alien')clip('alien-theme',.95);
 show('end',`<div class="who"></div><div class="said"><h2>${h}</h2>${ids.length?`<q>${FIGHTERS[ids[0]].win}</q>`:''}<p>${extra} Longest combo: ${two()?S.map(x=>x.best).join(' and '):S[0].best}. Damage: ${two()?S.map(x=>x.dealt).join(' and '):S[0].dealt}.</p><div>${opts(list.map(l=>[l[0]]))}</div></div>`,{opts:list.map(l=>l[1]),setup(el){const who=el.querySelector('.who');[2,1,0].forEach(i=>{if(ids[i]){const c=pic(who,portrait(ids[i],700,700,{zoom:.92}));c.style.left=['16vmin','-20vmin','52vmin'][i];if(i)c.style.height='78%'}})}});
}

function menuInput(){for(const [who,b,raw] of menuPresses(two()&&!!screen?.key)){
 if(!screen){if(b=='start'||raw=='esc'&&b=='back')pause();continue}
 wake();if(screen.key&&screen.key(who,b)!==false)continue;
 if(b=='start'){if(paused&&screen.back)screen.back();continue}
 if(b=='u'||b=='l')aim(screen.i-1);if(b=='d'||b=='r')aim(screen.i+1);if(b=='ok')choose();if(b=='back'&&screen.back){sound('back');screen.back()}}}
const FRAME=1000/60;let then=0,owe=0;
export function tick(){ // one sixtieth of a second
 menuInput();if(!F||paused)return;
 const k=[0,1].map(s=>bots[s]?bots[s].keys(F):screen?noKeys():read(s,two()));
 if(F.slow>0){F.slow--;if(F.slow%3){view.tick(F);return}}
 F.step(k[0],k[1]);view.hear(F);view.tick(F);
 if(F.over>150&&!endAt){endAt=1;end()}
}
function loop(now){requestAnimationFrame(loop);if(F&&!paused&&now-then<200)view.pace(now-then);owe=Math.min(owe+now-then,FRAME*5);then=now;let n=0;while(owe>=FRAME-.5){tick();owe-=FRAME;n++}playMusic();if(F&&(n||paused)&&!hold)view.draw(F,{keys:[names(0,two()),two()?names(1,true):null]})}
let hold=false;
addEventListener('pointerdown',wake);addEventListener('keydown',wake);
addEventListener('visibilitychange',()=>{if(document.hidden&&F&&!screen)pause()});
// for trying things out from the console
window.fever={get F(){return F},view,tick,play(a,b,m='bot',l=1){mode=m;level=l;teams=[a,b];fight()},auto(l=2){bots=[new Bot(0,l),new Bot(1,l)]},hold(v){hold=v},draw(){view.draw(F,{keys:[names(0,two()),null]})},end};
Promise.all([loadArt(),...['back','shops'].map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IMG[k]=i;ok()};i.onerror=no;i.src=globalThis.FILES?.[`art/${k}.webp`]||`art/${k}.webp`})),document.fonts.load('40px "Bowlby One"'),document.fonts.load('700 40px "Barlow Condensed"')]).then(()=>{title();requestAnimationFrame(t=>{then=t;loop(t)})}).catch(e=>{ui.innerHTML='<p class="loading">Something is missing. Try reloading the page.</p>';console.error(e)});
