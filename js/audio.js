// Every sound is made on the spot, except the alien's two recordings.
let ac,out,sfx,mus,noise;const vol={sfx:+(localStorage.fdSfx??.8),music:+(localStorage.fdMusic??.5)},clips={};let last={};
export const volume=(k,v)=>{if(v!==undefined){vol[k]=v;localStorage[k=='sfx'?'fdSfx':'fdMusic']=v;if(ac)(k=='sfx'?sfx:mus).gain.setTargetAtTime(v*v,ac.currentTime,.02)}return vol[k]};
export function wake(){if(ac){if(ac.state=='suspended')ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createDynamicsCompressor();out.threshold.value=-16;out.ratio.value=5;out.connect(ac.destination);sfx=ac.createGain();mus=ac.createGain();sfx.gain.value=vol.sfx**2;mus.gain.value=vol.music**2;sfx.connect(out);mus.connect(out);
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 for(const k of ['alien-scream','alien-theme'])fetch(globalThis.FILES?.[`sounds/${k}.mp3`]||`sounds/${k}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>clips[k]=b).catch(()=>{})}
const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(type,f1,f2,d,v,{at=0,a=.004,to=sfx,vib,lp}={}){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);if(vib){const l=ac.createOscillator(),q=ac.createGain();l.frequency.value=vib[0];q.gain.value=vib[1];l.connect(q).connect(o.frequency);l.start(t);l.stop(t+d+.1)}env(g,t,v,a,d);let n=o;if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;n=o.connect(f)}n.connect(g).connect(to);o.start(t);o.stop(t+a+d+.05)}
function hiss(ft,f1,f2,d,v,{at=0,a=.003,q=1,to=sfx}={}){const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+d);env(g,t,v,a,d);s.connect(f).connect(g).connect(to);s.start(t,Math.random()*.6);s.stop(t+a+d+.05)}
const meow=(p,l,v)=>{tone('sawtooth',420*p,860*p,l*.35,v,{lp:1900,a:.03});tone('sawtooth',860*p,330*p,l*.65,v,{at:l*.33,lp:1500,vib:[7,18*p]})};
const S={
 hit(){hiss('bandpass',1900,700,.07,.7);tone('square',190,70,.08,.35)},hitmid(){hiss('bandpass',1300,380,.11,.9);tone('triangle',170,48,.14,.8)},
 hitbig(){hiss('lowpass',4200,240,.22,1);tone('triangle',150,34,.3,1.1);tone('square',95,38,.12,.4)},burn(){hiss('bandpass',900,2600,.16,.55);tone('sawtooth',130,60,.1,.3)},
 boom(){hiss('lowpass',2600,60,.9,1.2);tone('sine',120,24,.8,1.3)},block(){tone('square',520,380,.05,.22);hiss('highpass',2500,1800,.05,.3)},clash(){tone('square',900,300,.12,.25);hiss('highpass',3000,900,.1,.4)},
 slam(){hiss('lowpass',900,80,.25,.9);tone('sine',110,36,.26,1)},land(){hiss('lowpass',500,120,.07,.25)},jump(){tone('sine',220,460,.09,.18)},superjump(){tone('sine',200,900,.25,.3);hiss('bandpass',500,2400,.25,.3)},dash(){hiss('bandpass',700,1900,.13,.3)},
 swish1(){hiss('bandpass',1500,2600,.06,.22)},swish2(){hiss('bandpass',900,2100,.1,.3)},swish3(){hiss('bandpass',500,1700,.16,.42)},whoosh(){hiss('bandpass',350,1500,.35,.55)},throw(){hiss('bandpass',600,1700,.14,.35);tone('triangle',300,600,.1,.2)},
 ding(){for(const f of [2093,4186,6280])tone('sine',f,f*.999,.9,.22);hiss('lowpass',400,200,.1,.3)},fire(){hiss('bandpass',300,1200,.6,.9);tone('sawtooth',70,50,.5,.3)},beam(){tone('sine',60,60,.35,.6);for(let i=0;i<3;i++)tone('sine',2093,2090,.16,.3,{at:i*.13});hiss('lowpass',500,3200,1.6,.6,{at:.4,a:.1});tone('sawtooth',58,64,1.6,.55,{at:.4,a:.08,vib:[31,14]})},
 plop(){tone('sine',420,130,.1,.5)},meow(){meow(1,.5,.32)},bigmeow(){meow(.32,1.4,.7);tone('sine',60,38,1.3,.6)},lowcat(){for(let i=0;i<6;i++)tone('square',[500,560,700,620,480,380][i],[500,560,700,620,480,380][i],.045,.16,{at:i*.055})},
 scoot(){tone('sawtooth',240,420,.12,.16,{lp:1200});hiss('bandpass',1200,1700,.34,.4,{q:6})},boing(){tone('sine',170,520,.28,.5,{vib:[22,60]})},
 glitch(){for(let i=0;i<7;i++)tone('square',100+Math.random()*2600,80+Math.random()*2600,.03,.16,{at:i*.034})},dialup(){[[1300,.2],[2200,.2],[980,.25],[1650,.25]].forEach(([f,d],i)=>tone('square',f,f*1.02,d,.13,{at:i*.2}));hiss('bandpass',1800,2600,.7,.4,{at:.8,q:3})},
 gator(){tone('sawtooth',90,55,.45,.5,{vib:[28,30],lp:900});hiss('highpass',3000,2200,.04,.6,{at:.4})},gatormany(){for(let i=0;i<4;i++)tone('sawtooth',95-i*9,50,.6,.4,{at:i*.2,vib:[26+i*3,30],lp:900})},
 motor(){tone('sawtooth',70,190,.45,.4,{vib:[40,18],lp:1100});hiss('lowpass',600,1300,.4,.35)},siren(){for(let i=0;i<4;i++){tone('square',640,1080,.22,.16,{at:i*.46,lp:2200});tone('square',1080,640,.22,.16,{at:i*.46+.23,lp:2200})}S.motor()},
 super(){tone('sawtooth',80,1300,.5,.3,{lp:3000});hiss('bandpass',300,5000,.55,.7);tone('sine',50,30,.7,1)},ko(){S.boom();tone('sawtooth',900,60,1.1,.35,{lp:2600})},bar(){tone('triangle',660,665,.09,.25);tone('triangle',990,995,.16,.25,{at:.08})},counter(){tone('square',300,1200,.12,.25)},
 stare(){tone('sine',180,176,1,.5,{vib:[5,6]});tone('sine',191,186,1,.5)},assist(){hiss('bandpass',900,3000,.12,.4);tone('triangle',500,760,.1,.2)},tag(){hiss('bandpass',500,2800,.2,.5);tone('triangle',330,880,.18,.3)},
 go(){tone('sawtooth',220,440,.35,.3,{lp:2400});tone('sawtooth',330,660,.35,.3,{lp:2400});S.slam()},move(){tone('triangle',520,560,.04,.2)},pick(){tone('square',330,660,.09,.2);S.plop()},back(){tone('triangle',420,240,.09,.22)},
 alienscream(){clip('alien-scream',1.1)}};
let theme;
export function clip(k,v=1,{fade}={}){if(!ac||!clips[k])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=clips[k];g.gain.value=v;s.connect(g).connect(sfx);s.start();if(fade){g.gain.setValueAtTime(v,ac.currentTime+fade-.8);g.gain.linearRampToValueAtTime(.0001,ac.currentTime+fade);s.stop(ac.currentTime+fade)}if(k=='alien-theme'){hushClip();theme=[s,g]}}
export function hushClip(){if(theme){try{theme[1].gain.cancelScheduledValues(0);theme[1].gain.setTargetAtTime(0,ac.currentTime,.1);theme[0].stop(ac.currentTime+.5)}catch{}theme=null}}
export function sound(k){if(!ac||!S[k])return;const t=ac.currentTime;if(t-(last[k]??-1)<.035)return;last[k]=t;S[k]()}
// Music: a drum loop, a rude bass and an organ that has been awake too long.
let song=null,at=0,beat=0;const N=n=>55*2**(n/12);
const BASS=[0,0,12,0,3,0,10,7, 0,0,12,0,5,3,-2,-4],LEAD=[[12,15,19],0,0,[12,15,18],0,[10,15,19],0,0,[8,12,15],0,0,[8,12,17],0,[10,14,17],0,[11,14,17]];
export function music(k){if(song==k)return;song=k;beat=0;if(ac)at=ac.currentTime+.08}
export function playMusic(){if(!ac||!song||ac.state!='running')return;if(at<ac.currentTime-.3)at=ac.currentTime+.05;const fast=song=='fight',st=60/(fast?152:104)/4;
 while(at<ac.currentTime+.18){const w=at-ac.currentTime,b=beat%16,bar=(beat>>4)%8,o={at:Math.max(0,w),to:mus},up=bar>=4?(bar>=6?5:3):0;
  if(fast?(b==0||b==6||b==10):(b%8==0))tone('sine',150,40,.16,1,o);if(b==4||b==12||(fast&&b==15&&bar%2)){hiss('highpass',1400,900,.12,.5,o);tone('triangle',210,130,.08,.4,o)}if(b%2==0||(fast&&bar%2))hiss('highpass',8000,7000,b%4==2?.07:.025,.2,o);
  if(b%2==0||fast){const n=BASS[(b+(bar%2?8:0))%16];if(fast||b%4<3)tone('sawtooth',N(n+up),N(n+up)*.995,st*.85,.34,{...o,lp:fast?620:420})}
  const c=LEAD[b];if(c&&(fast?bar>1:bar%2==0))for(const n of c)tone('square',N(n+up+24),N(n+up+24),fast?.09:.2,.07,{...o,lp:2300,vib:[6,5]});
  if(fast&&bar==7&&b>7)tone('sawtooth',N(36+b),N(12),.08,.1,{...o,lp:3000});
  at+=st;beat++}}
