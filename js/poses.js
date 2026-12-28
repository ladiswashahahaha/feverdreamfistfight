// How everybody stands, swings and falls over. Angles in degrees.
// Arms and legs: 0 hangs down, 90 points forward. t torso, h head, r whole body.
// A = near arm, B = far arm, F = near leg, G = far leg; u upper, l lower.
const H={r:0,x:0,y:0,t:4,h:0,Au:28,Al:88,Bu:48,Bl:78,Fu:-16,Fl:-10,Gu:20,Gl:-14,sx:1,sy:1,k:0,e:0,q:0};
const p=(o)=>({...H,...o});
export const STAND={human:H,
 microwave:p({t:0,Fu:-14,Fl:-6,Gu:16,Gl:-10}),chair:p({}),cop:p({t:0,Au:62,Al:22})};
const run={t:18,Au:-50,Al:80,Bu:60,Bl:90,Fu:-50,Fl:-60,Gu:60,Gl:-40};
// attacks are [wind up, strike]
const hum={
 jab:[{t:-6,Au:-10,Al:110,Bu:40,Bl:100},{t:14,h:-6,Au:92,Al:2,Bu:20,Bl:110,Fu:-26,Fl:-8,Gu:30,Gl:-26,x:12,e:0.6}],
 cross:[{t:-16,Au:10,Al:110,Bu:-50,Bl:110,x:-10},{t:24,h:-10,Au:-20,Al:100,Bu:96,Bl:4,Fu:-40,Fl:-6,Gu:42,Gl:-40,x:26,e:0.7}],
 kick:[{t:-8,Fu:-30,Fl:-90,Gu:4,Gl:-8,Au:50,Bu:-20},{t:-26,h:16,Au:-40,Al:40,Bu:60,Bl:30,Fu:100,Fl:2,Gu:-6,Gl:-4,x:22,q:0.35}],
 lowjab:[{t:20,Au:0,Al:100,Fu:50,Fl:-110,Gu:80,Gl:-100},{t:34,h:-22,Au:64,Al:4,Fu:20,Fl:-100,Gu:84,Gl:-90,x:14,e:0.6}],
 sweep:[{t:10,Fu:30,Fl:-110,Gu:70,Gl:-100},{t:-24,h:14,Au:-60,Al:20,Bu:-30,Bl:10,Fu:88,Fl:4,Gu:70,Gl:-120,x:20,q:0.35}],
 upper:[{t:26,h:-12,Au:-30,Al:80,Bu:10,Fu:40,Fl:-90,Gu:60,Gl:-80,x:-6},{t:-14,h:-16,Au:172,Al:6,Bu:-20,Bl:60,Fu:-20,Fl:-4,Gu:14,Gl:-4,x:18,e:0.6}],
 airjab:[{Au:10,Al:110,Fu:30,Fl:-80,Gu:60,Gl:-90},{t:18,Au:82,Al:4,Bu:-30,Bl:60,Fu:10,Fl:-70,Gu:50,Gl:-90,e:0.6}],
 airkick:[{Fu:20,Fl:-100,Gu:50,Gl:-90},{t:-20,h:10,Au:-50,Al:30,Bu:40,Fu:88,Fl:0,Gu:20,Gl:-100,q:0.35}],
 airsmash:[{t:-24,Au:170,Al:40,Bu:160,Bl:50,Fu:-20,Fl:-60,Gu:20,Gl:-80},{t:34,h:-14,Au:50,Al:0,Bu:44,Bl:4,Fu:-30,Fl:-40,Gu:30,Gl:-80,e:0.45}],
 grab:[{t:-8,Au:40,Al:60,Bu:50,Bl:60},{t:20,Au:84,Al:16,Bu:74,Bl:24,x:18,e:0.5}],
 throw:[{t:-24,Au:-70,Al:-20,Bu:70,Bl:30,Fu:-20,Gu:26},{t:26,h:-8,Au:100,Al:4,Bu:-30,Bl:50,Fu:-34,Gu:36,Gl:-30,x:14,e:0.4}],
 ride:[{t:-10,Au:80,Al:10,Bu:80},{y:-70,t:-14,h:10,Au:120,Al:10,Bu:-60,Bl:20,Fu:60,Fl:-70,Gu:80,Gl:-70}],
 divekick:[{Fu:40,Fl:-100,Gu:50,Gl:-100},{r:-16,t:-12,Au:-60,Al:20,Bu:-40,Bl:20,Fu:62,Fl:0,Gu:20,Gl:-110,q:0.3}],
 scream:[{t:-22,h:-10,Au:-30,Al:60,Bu:-30,Bl:60},{t:8,h:-8,Au:-70,Al:-30,Bu:130,Bl:20,Fu:-36,Fl:-6,Gu:36,Gl:-12,k:1}],
 clubswing:[{t:-26,Au:-140,Al:-30,Bu:50,x:-12},{t:28,h:-10,Au:84,Al:6,Bu:-40,Bl:60,Fu:-40,Gu:44,Gl:-40,x:30,e:0.45}],
 clubup:[{t:26,Au:-40,Al:0,Fu:40,Fl:-90,Gu:60,Gl:-80},{t:-16,h:-10,Au:150,Al:14,Bu:-30,Bl:60,x:14,e:0.45}],
 point:[{t:-8,Au:20,Al:100},{t:4,h:4,Au:94,Al:0,Bu:20,Bl:10,e:0.4}],
 flex:[{t:-6,Au:40,Al:120,Bu:40,Bl:120},{t:-10,h:-8,Au:110,Al:96,Bu:-110,Bl:-90,Fu:-26,Gu:26,k:1}],
 headbutt:[{t:-34,h:-20,Au:-20,Bu:-20,x:-14},{t:56,h:22,Au:-60,Al:30,Bu:-70,Bl:30,Fu:-46,Fl:-4,Gu:50,Gl:-50,x:34}],
 run:[run,{...run,run:1}],
 flop:[{t:-10,Au:160,Al:10,Bu:160,Fu:-20,Gu:0},{r:78,t:0,h:-40,Au:140,Al:10,Bu:60,Bl:-20,Fu:-24,Fl:-20,Gu:24,Gl:-20}],
};
const mw={
 mwShin:[{Fu:10,Fl:-80},{t:-4,Fu:58,Fl:-6,Gu:2,Gl:-2}],
 mwMid:[{t:4,Fu:20,Fl:-110},{t:-10,Fu:88,Fl:-2,Gu:-6,Gl:-2,x:10}],
 mwHigh:[{t:8,Fu:30,Fl:-120},{t:-22,Fu:128,Fl:0,Gu:-10,Gl:0,x:22,q:0.12}],
 mwLow:[{t:8,Fu:60,Fl:-120,Gu:70,Gl:-120},{t:4,Fu:78,Fl:-14,Gu:60,Gl:-128,x:6}],
 mwSweep:[{t:12,Fu:50,Fl:-130,Gu:70,Gl:-130},{t:-8,Fu:92,Fl:0,Gu:56,Gl:-130,x:20,q:0.12}],
 mwUp:[{t:20,Fu:50,Fl:-120,Gu:50,Gl:-100},{t:-34,Fu:176,Fl:4,Gu:-4,Gl:0,x:12}],
 mwAirL:[{Fu:40,Fl:-100,Gu:30,Gl:-90},{Fu:74,Fl:0,Gu:20,Gl:-90}],
 mwAirM:[{Fu:40,Fl:-110,Gu:30,Gl:-90},{t:-12,Fu:98,Fl:0,Gu:10,Gl:-100}],
 mwAxe:[{t:-24,Fu:170,Fl:0,Gu:-20,Gl:-60},{t:22,Fu:44,Fl:0,Gu:-30,Gl:-80}],
 mwOpen:[{t:-14,Fu:-20,Gu:20},{t:10,Fu:-34,Fl:-4,Gu:34,Gl:-12,x:8}],
 mwFly:[{t:14,Fu:40,Fl:-120,Gu:40,Gl:-100},{r:-14,t:-8,Fu:98,Fl:0,Gu:20,Gl:-130}],
 mwStomp:[{Fu:80,Fl:-130,Gu:90,Gl:-130},{t:10,Fu:10,Fl:0,Gu:-4,Gl:0,sy:1.06}],
 mwBeam:[{t:-24,Fu:-30,Gu:10,x:-16},{t:6,Fu:-46,Fl:-2,Gu:46,Gl:-10,x:-14,k:1}],
};
// he only squashes, stretches and tilts a little. That is the whole joke.
const ch={
 poke:[{sx:.92,sy:1.06,r:-3},{sx:1.22,sy:.9,r:5,x:22}],poke2:[{sx:.86,sy:1.12,r:-5},{sx:1.4,sy:.82,r:7,x:34}],
 lunge:[{sx:.78,sy:1.18,r:-9},{sx:1.55,sy:.8,r:11,x:44}],flat:[{sy:.8,sx:1.1},{sx:1.45,sy:.56,x:20}],flat2:[{sy:.74,sx:1.16},{sx:1.75,sy:.44,x:34}],
 tall:[{sy:.6,sx:1.3},{sy:1.42,sx:.76,r:4}],supertall:[{sy:.5,sx:1.4},{sy:1.6,sx:.66}],pancake:[{sy:1.3,sx:.8},{sy:.7,sx:1.35}],
};
const cp={
 batonjab:[{Au:20,Al:110,t:-4},{Au:92,Al:0,t:12,k:1,e:0.8}],batonswing:[{Au:-150,Al:-20,t:-16,k:1},{Au:74,Al:4,t:22,k:1,e:0.7}],
 bump:[{x:-26,r:-3},{x:46,r:3,t:-8,Au:70}],bumplow:[{x:-16},{x:34,r:5,t:-6}],
 wheelie:[{r:4,x:-14},{r:-42,x:10,t:22}],bigwheelie:[{r:5,x:-14},{r:-62,x:16,t:30}],nosedive:[{r:-24},{r:34,t:-16}],
 ram:[{x:-24,r:-6,t:-10},{r:2,x:14,t:20,h:8,k:1}],park:[{r:-16},{r:0,t:-6,sy:.96}],
};
export const ATTACK={...hum,...mw,...ch,...cp};
export const STATES={
 human:{crouch:{t:22,h:-14,Fu:54,Fl:-118,Gu:78,Gl:-104,Au:40,Al:96},squat:{t:16,Fu:40,Fl:-90,Gu:60,Gl:-80,Au:-30,Bu:-30},up:{t:4,Au:-30,Al:60,Bu:70,Bl:60,Fu:-10,Fl:-50,Gu:60,Gl:-90},fall:{t:8,Au:110,Al:40,Bu:80,Bl:50,Fu:-10,Fl:-30,Gu:34,Gl:-50},
  dash:{t:32,h:-16,Au:-60,Al:40,Bu:-50,Bl:40,Fu:-54,Fl:-20,Gu:60,Gl:-70},back:{t:-18,h:10,Au:60,Al:70,Fu:10,Fl:-40,Gu:46,Gl:-10},block:{t:-12,h:6,Au:70,Al:88,Bu:76,Bl:84,Fu:-26,Gu:16},cblock:{t:8,h:-4,Au:80,Al:90,Bu:84,Bl:90,Fu:54,Fl:-118,Gu:78,Gl:-104},
  hit:{t:-26,h:-18,Au:-20,Al:30,Bu:20,Bl:20,Fu:4,Fl:-20,Gu:30,Gl:-8,x:-8},air:{r:-64,t:-18,h:-20,Au:80,Al:20,Bu:110,Bl:10,Fu:40,Fl:-30,Gu:20,Gl:-20},down:{r:-88,t:-2,h:-4,Au:150,Al:10,Bu:60,Bl:10,Fu:6,Fl:-20,Gu:-6,Gl:-4},
  win:{t:-8,h:-6,Au:168,Al:10,Bu:150,Bl:30,Fu:-18,Gu:18},lie:1},
 microwave:{crouch:{t:4,Fu:66,Fl:-134,Gu:76,Gl:-130},squat:{Fu:50,Fl:-100,Gu:56,Gl:-96},up:{t:-6,Fu:0,Fl:-60,Gu:60,Gl:-100},fall:{t:8,Fu:-10,Fl:-30,Gu:34,Gl:-50},dash:{t:18,Fu:-54,Fl:-30,Gu:60,Gl:-60},back:{t:-14,Fu:14,Fl:-40,Gu:46,Gl:-10},block:{t:-10,Fu:-20,Gu:66,Gl:-116},cblock:{t:-6,Fu:66,Fl:-134,Gu:76,Gl:-130},hit:{t:-22,Fu:0,Gu:30,x:-8},air:{r:-70,t:-10,Fu:50,Fl:-40,Gu:20,Gl:-20},down:{r:-92,t:0,Fu:10,Fl:-10,Gu:-6},win:{t:-6,Fu:100,Fl:10,Gu:-4,Gl:0},lie:1},
 chair:{crouch:{sy:.66,sx:1.2},squat:{sy:.55,sx:1.3},up:{sy:1.24,sx:.84},fall:{sy:1.12,sx:.92},dash:{r:9,sx:1.2,sy:.9},back:{r:-9,sx:1.1,sy:.94},block:{sx:.82,sy:1.08,r:-6},cblock:{sy:.62,sx:1.1},hit:{sx:.74,sy:1.14,r:-9},air:{sx:1.2,sy:.8,r:-10},down:{sy:.2,sx:1.7},win:{sy:1.12,sx:.94}},
 cop:{crouch:{t:30,h:-10,y:-4,sy:.86,sx:1.05},squat:{sy:.85,sx:1.06,t:14},up:{r:-14,t:8},fall:{r:9,t:-8},dash:{r:-10,t:14},back:{r:8,t:-16},block:{t:-20,h:8,r:-4},cblock:{t:-10,sy:.86,sx:1.05},hit:{t:-32,h:-14,r:-6,x:-10},air:{r:-56,t:-24,Au:120},down:{r:-96,t:-6,y:-24},win:{r:-34,t:20,Au:150,Al:0,k:1}},
};
export const full=(kind,o)=>({...STAND[kind],...o});
