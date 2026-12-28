// Keyboards, controllers and who is holding them.
const down=new Set(),fresh=new Set();
addEventListener('keydown',e=>{if(e.repeat){if(/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();return}down.add(e.code);fresh.add(e.code);if(/^(Arrow|Space|Tab|Quote|Slash)/.test(e.code)&&e.target.tagName!='INPUT')e.preventDefault()});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>down.clear());
export const SETS={
 solo:{l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],u:['KeyW','ArrowUp','Space'],d:['KeyS','ArrowDown'],L:['KeyJ'],M:['KeyK'],H:['KeyL'],S:['KeyU'],X:['KeyI'],A:['KeyQ','KeyO'],B:['KeyE','KeyP']},
 one:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],L:['KeyF'],M:['KeyG'],H:['KeyH'],S:['KeyR'],X:['KeyT'],A:['KeyQ'],B:['KeyE']},
 two:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],L:['KeyK','Numpad1'],M:['KeyL','Numpad2'],H:['Semicolon','Numpad3'],S:['KeyO','Numpad4'],X:['KeyP','Numpad5'],A:['Comma','Numpad0'],B:['Period','NumpadDecimal']}};
const PAD={L:[2],M:[3],H:[1],S:[0],X:[7,5],A:[4],B:[6],l:[14],r:[15],u:[12],d:[13]},PADNAME={L:'X / □',M:'Y / △',H:'B / ○',S:'A / ✕',X:'R1 or R2',A:'L1',B:'L2'};
let layout=null;navigator.keyboard?.getLayoutMap?.().then(m=>layout=m).catch(()=>{});
export const keyName=c=>layout?.get(c)?.toUpperCase()||({Semicolon:'; (Ö)',Comma:',',Period:'.'}[c])||c.replace(/^Key|^Arrow/,'');
export const pads=()=>[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected&&p.buttons.length>=12);
const readPad=(p,k)=>{for(const b in PAD)if(PAD[b].some(i=>p.buttons[i]?.pressed))k[b]=1;const [x,y]=p.axes;if(x<-.45)k.l=1;if(x>.45)k.r=1;if(y<-.55)k.u=1;if(y>.55)k.d=1};
const blank=()=>({l:0,r:0,u:0,d:0,L:0,M:0,H:0,S:0,X:0,A:0,B:0});
export function read(who,two){ // buttons of player 0 or 1
 const k=blank(),ps=pads(),set=two?(who?SETS.two:SETS.one):who?null:SETS.solo;if(set)for(const b in set)if(set[b].some(c=>down.has(c)))k[b]=1;
 // with one controller and two people, the controller is player two
 const p=two?(ps.length>1?ps[who]:who?ps[0]:null):who?null:ps[0];if(p)readPad(p,k);
 if(k.l&&k.r)k.l=k.r=0;return k}
export const names=(who,two)=>{const ps=pads(),onPad=two?(ps.length>1||(who&&ps.length)):!who&&ps.length;if(onPad)return PADNAME;const set=two?(who?SETS.two:SETS.one):SETS.solo,o={};for(const b in set)o[b]=keyName(set[b][0]);return o};
// menus want single presses
const was=[{},{},{}];
export function menuPresses(two){const out=[];for(const who of two?[0,1]:[0]){const k=read(who,two),w=was[who];if(!two)for(const o of [read(0,true),read(1,true)])for(const b of ['l','r','u','d','L','S'])if(o[b])k[b]=1;const add=(n)=>out.push([who,n]);for(const b of ['l','r','u','d'])if(k[b]&&!w[b])add(b);if((k.L&&!w.L)||(k.S&&!w.S))add('ok');if(k.H&&!w.H)add('back');was[who]=k}
 if(fresh.has('Enter')||fresh.has('NumpadEnter')){out.push([0,'ok','enter'])}if(fresh.has('Escape')||fresh.has('Backspace'))out.push([0,'back','esc']);
 const st=pads().some(p=>p.buttons[9]?.pressed);if(st&&!was[2].st)out.push([0,'start']);was[2].st=st;fresh.clear();return out}
