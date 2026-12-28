// Who can fight and what they do. Numbers only, no drawing.
// Distances are in screen pixels, times in frames (60 a second), y goes up.
// A hit box is [near, bottom, far, top], measured from the feet, facing forward.

const hit=(a,b,box,d,o={})=>({a,b,box,d,hs:18,kx:4,ky:0,stop:8,...o});
const mv=(start,act,rec,rank,box,d,pose,o={},h={})=>({start,dur:start+act+rec,rank,pose,hits:box?[hit(start,start+act,box,d,h)]:[],...o});

// the eight ordinary attacks, stretched to fit whoever is using them
function normals(r=1,o={}){const w=o.w||0,p=o.pose||{},D=o.d||1;return {
 L:mv(4,3,8,1,[10,120,95*r+w,210],26*D,p.L||'jab',{snd:'swish1'},{hs:15,kx:3,stop:5}),
 M:mv(7,4,12,2,[10,90,125*r+w,200],46*D,p.M||'cross',{snd:'swish2',go:[[4,5,0]]},{hs:19,kx:4,stop:7}),
 H:mv(11,5,18,3,[10,80,155*r+w,230],74*D,p.H||'kick',{snd:'swish3',go:[[8,7,0]]},{hs:27,kx:6,stop:10}),
 dL:mv(4,3,8,1,[10,0,100*r+w,80],24*D,p.dL||'lowjab',{low:1,snd:'swish1'},{hs:15,kx:3,stop:5}),
 dM:mv(7,4,14,2,[10,0,140*r+w,70],44*D,p.dM||'sweep',{low:1,snd:'swish2',go:[[5,6,0]]},{hs:20,kx:4,stop:7}),
 dH:mv(8,6,24,4,[-10,60,165*r+w,360],66*D,p.dH||'upper',{snd:'swish3',launcher:1,go:[[5,6,0]]},{hs:46,kx:1.5,ky:17.5,stop:12}),
 aL:mv(4,5,8,1,[0,40,100*r+w,190],24*D,p.aL||'airjab',{air:1,snd:'swish1'},{hs:22,kx:2.4,ky:6,stop:5}),
 aM:mv(6,5,10,2,[0,20,125*r+w,190],40*D,p.aM||'airkick',{air:1,snd:'swish2'},{hs:24,kx:2.6,ky:6.4,stop:7}),
 aH:mv(9,6,16,3,[-10,-10,130*r+w,220],66*D,p.aH||'airsmash',{air:1,snd:'swish3'},{hs:34,kx:6,ky:-15,stop:11,spike:1}),
 grab:mv(4,3,22,3,[0,40,95+w,220],0,p.grab||'grab',{snd:'swish2'},{grab:1}),
}}
const S='special',X='super';

export const FIGHTERS={
microwave:{name:'MICROWAVE',line:'Gets hotter the longer you leave it alone',col:'#ff7a2f',col2:'#ffb347',hp:1050,walk:4.2,jump:17.5,w:62,h:310,k:.62,rig:'microwave',win:'DING.',
 moves:{...normals(1.15,{w:20,pose:{L:'mwShin',M:'mwMid',H:'mwHigh',dL:'mwLow',dM:'mwSweep',dH:'mwUp',aL:'mwAirL',aM:'mwAirM',aH:'mwAxe',grab:'mwMid'}}),
  S:{n:'Hot Plate',tip:'Throws your dinner. Heat makes it hurt more.',start:13,dur:36,rank:5,pose:'mwOpen',hits:[],ev:[[13,'shoot','plate',{x:70,y:225}]],snd:'ding',open:[6,26]},
  fS:{n:'Ready Meal',tip:'Flying kick across the room.',start:9,dur:42,rank:5,pose:'mwFly',go:[[7,15,4],[13,14,1]],hits:[hit(9,26,[0,40,150,200],80,{hs:28,kx:9,ky:7,stop:10})],snd:'whoosh'},
  dS:{n:'Do Not Open',tip:'Opens the door. Great against jumpers.',start:7,dur:44,rank:5,pose:'mwOpen',open:[5,34],hits:[hit(7,26,[-30,120,175,420],24,{hs:26,kx:3,ky:9,stop:4,every:5,fire:1})],snd:'fire'},
  aS:{n:'Reheat',tip:'Drops feet first.',start:6,dur:70,rank:5,air:1,pose:'mwStomp',dive:[6,7,-17],hits:[hit(6,60,[-30,-30,80,120],78,{hs:26,kx:4,ky:10,stop:9})],land:14,snd:'whoosh'},
  super:{n:'DEFROST: MAXIMUM',start:22,dur:112,rank:6,pose:'mwBeam',open:[4,96],beam:[20,86],hits:[hit(20,84,[30,90,1500,300],24,{hs:30,kx:3,ky:2.2,stop:1,every:5,fire:1}),hit(85,90,[30,60,1500,330],80,{hs:50,kx:15,ky:12,stop:12,fire:1})],snd:'beam'}},
 assist:'S',heat:1},

alien:{name:'WITTY ALIEN',line:'Throws his own arms at you. They are knights.',col:'#7b3fe4',col2:'#a56bff',hp:1010,walk:4.6,jump:18.5,w:50,h:320,k:.62,rig:'alien',win:'A brilliant game. For one of us.',
 moves:{...normals(1.1,{w:10}),
  S:{n:'Knight Move',tip:'Goes forward, then straight up. Like a knight.',start:12,dur:34,rank:5,pose:'throw',hits:[],ev:[[12,'shoot','knight',{x:80,y:200}]],snd:'throw'},
  fS:{n:'Rook Slide',tip:'Rooks only go straight.',start:10,dur:40,rank:5,pose:'ride',ride:'rook',go:[[8,18,0],[24,8,0]],hits:[hit(10,24,[0,0,130,170],78,{hs:30,kx:9,ky:9,stop:10})],snd:'whoosh'},
  dS:{n:'Pawn Promotion',tip:'A slow pawn. If it lives long enough it becomes a queen.',start:14,dur:32,rank:5,pose:'lowjab',hits:[],ev:[[14,'shoot','pawn',{x:80,y:70}]],one:'pawn',snd:'plop'},
  aS:{n:'Bishop Dive',tip:'Strictly diagonal.',start:7,dur:70,rank:5,air:1,pose:'divekick',dive:[7,15,-15],hits:[hit(7,60,[-20,-30,100,130],76,{hs:26,kx:5,ky:10,stop:9})],land:12,snd:'whoosh'},
  super:{n:'BRILLIANT SCREAM',start:14,dur:126,rank:6,pose:'scream',scream:[12,104],hits:[hit(14,100,[-430,-40,520,480],19,{hs:32,kx:1.5,ky:4.5,stop:1,every:6}),hit(101,106,[-460,-60,560,520],95,{hs:50,kx:13,ky:13,stop:12})],ev:[20,34,48,62,76,90].map((t,i)=>[t,'shoot','rain',{x:70+i*85,y:640}]),snd:'alienscream'}},
 assist:'S'},

gotham:{name:'GOTHAM & MITTENS',short:'GOTHAM',line:'He screams. She just looks at you.',col:'#16a3a3',col2:'#38cfc4',hp:950,walk:4.4,jump:17.5,w:52,h:315,k:.6,rig:'gotham',win:'Mittens saw that coming six moves ago.',
 moves:{...normals(1.15,{w:25,pose:{H:'clubswing',dH:'clubup',aH:'airsmash'}}),
  S:{n:'Go, Mittens',tip:'She walks over there and slaps them. Slowly.',start:10,dur:30,rank:5,pose:'point',hits:[],ev:[[10,'shoot','mittens',{x:60,y:0}]],one:'mittens',snd:'meow'},
  fS:{n:'King Swing',tip:'You are not supposed to hold the king like that.',start:14,dur:44,rank:5,pose:'clubswing',go:[[8,11,0],[18,4,0]],hits:[hit(14,21,[0,40,215,280],98,{hs:34,kx:12,ky:10,stop:13})],snd:'whoosh'},
  dS:{n:'The Stare',tip:'Mittens sits down. Whoever gets close freezes.',start:14,dur:34,rank:5,pose:'point',hits:[],ev:[[14,'shoot','stare',{x:110,y:0}]],one:'mittens',snd:'meow'},
  aS:{n:'King Down',tip:'Slams the king into the floor.',start:8,dur:70,rank:5,air:1,pose:'airsmash',dive:[8,4,-18],hits:[hit(8,60,[-30,-40,110,170],80,{hs:26,kx:4,ky:11,stop:10})],land:16,snd:'whoosh'},
  super:{n:'MITTENS HAS SEEN ENOUGH',start:20,dur:128,rank:6,pose:'point',hits:[],ev:[[8,'shoot','bigmittens',{x:-215,y:0}]],snd:'bigmeow'}},
 assist:'S',mittens:1},

chair:{name:'GUY ON CHAIR',short:'CHAIR GUY',line:'Will not stand up. Has a cat. Sort of.',col:'#e8427c',col2:'#ff7da6',hp:1150,walk:3.7,jump:16.5,w:58,h:300,k:.62,rig:'chair',win:'Still sitting.',
 moves:{...normals(1.1,{w:20,pose:{L:'poke',M:'poke2',H:'lunge',dL:'flat',dM:'flat2',dH:'tall',aL:'poke',aM:'poke2',aH:'pancake',grab:'lunge'}}),
  S:{n:'Low Quality Cat',tip:'Bounces along the floor in 12 pixels.',start:11,dur:32,rank:5,pose:'poke2',hits:[],ev:[[11,'shoot','cat',{x:70,y:150}]],snd:'lowcat'},
  fS:{n:'Office Slide',tip:'Scoots across the whole room.',start:9,dur:46,rank:5,pose:'lunge',go:[[7,17,0],[26,7,0]],hits:[hit(9,27,[0,0,120,240],82,{hs:28,kx:10,ky:8,stop:10})],snd:'scoot'},
  dS:{n:'Good Posture',tip:'Sits up very, very straight.',start:7,dur:40,rank:5,pose:'supertall',hits:[hit(7,18,[-70,60,135,520],92,{hs:34,kx:3,ky:15,stop:10})],snd:'boing'},
  aS:{n:'Take A Seat',tip:'Sits on them.',start:7,dur:70,rank:5,air:1,pose:'pancake',dive:[7,0,-21],hits:[hit(7,60,[-70,-40,75,90],90,{hs:30,kx:4,ky:12,stop:12})],land:16,quake:1,snd:'boing'},
  super:{n:'HIGH QUALITY CAT',start:20,dur:118,rank:6,pose:'supertall',hits:[],ev:[[10,'shoot','hugecat',{x:330,y:1050}],...[30,38,46,54,62,70].map((t,i)=>[t,'shoot','catrain',{x:120+(i*137%470),y:760}])],snd:'bigmeow'}},
 assist:'dS'},

laggy:{name:'LAGGY GUY',line:'It is not his internet. It is a lifestyle.',col:'#3556e0',col2:'#5f86ff',hp:950,walk:5,jump:18.5,w:48,h:305,k:.61,rig:'laggy',win:'gg      gg   ggggg',
 moves:{...normals(1.05,{w:8}),
  S:{n:'Lag Spike',tip:'He lags for everyone except you. Much harder to hit.',start:8,dur:20,rank:5,pose:'flex',hits:[],ev:[[8,'lag',330]],snd:'glitch'},
  fS:{n:'Packet Loss',tip:'Skips the walking part.',start:16,dur:36,rank:5,pose:'cross',ev:[[9,'skip',270]],hits:[hit(16,21,[-20,60,130,230],78,{hs:28,kx:7,ky:9,stop:10})],snd:'glitch'},
  dS:{n:'900 Ping',tip:'The punch arrives later, where they are standing now.',start:10,dur:28,rank:5,pose:'jab',hits:[],ev:[[10,'ping']],snd:'glitch'},
  aS:{n:'Rubber Band',tip:'Snaps down behind them.',start:12,dur:60,rank:5,air:1,pose:'divekick',ev:[[7,'skipair',150]],dive:[12,3,-17],hits:[hit(12,56,[-50,-30,90,150],74,{hs:26,kx:4,ky:10,stop:9})],land:12,snd:'glitch'},
  super:{n:'CONNECTION LOST',start:12,dur:60,rank:6,pose:'flex',hits:[],ev:[[6,'lag',300],[12,'shoot','timeout',{x:0,y:150}]],snd:'dialup'}},
 assist:'dS'},

florida:{name:'FLORIDA MAN',line:'Business in the front, gator in the back',col:'#1fa862',col2:'#54d98a',hp:1000,walk:5.6,jump:18,w:52,h:315,k:.61,rig:'florida',win:'Local man wins fight, asks where he is.',
 moves:{...normals(1.05,{w:12,pose:{H:'headbutt'}}),
  S:{n:'Release The Gator',tip:'It was in there the whole time.',start:14,dur:36,rank:5,pose:'throw',hits:[],ev:[[14,'shoot','gator',{x:80,y:40}]],one:'gator',snd:'gator'},
  fS:{n:'Fleeing The Scene',tip:'Runs straight through you.',start:8,dur:44,rank:5,pose:'run',look:'run',go:[[6,17,0],[28,6,0]],hits:[hit(8,28,[0,20,110,240],27,{hs:26,kx:7,ky:5,stop:4,every:7})],snd:'whoosh'},
  dS:{n:'Lawn Flamingo',tip:'Thrown upwards. Comes back down.',start:9,dur:34,rank:5,pose:'upper',hits:[],ev:[[9,'shoot','flamingo',{x:50,y:230}]],snd:'throw'},
  aS:{n:'Hotel Balcony',tip:'Belly flop, no pool.',start:8,dur:70,rank:5,air:1,pose:'flop',dive:[8,9,-15],hits:[hit(8,60,[-70,-30,100,110],80,{hs:28,kx:5,ky:11,stop:10})],land:18,quake:1,snd:'whoosh'},
  super:{n:'GATOR SEASON',start:18,dur:122,rank:6,pose:'flex',hits:[],ev:[...Array(12)].map((_,i)=>[16+i*7,'shoot','stampede',{x:-560-(i%3)*70,y:35+(i%4)*52}]),snd:'gatormany'}},
 assist:'dS'},

cop:{name:'MALL COP',line:'Closing time is personal',col:'#d9a514',col2:'#ffd84a',hp:1100,walk:5.2,jump:16,w:82,h:330,k:.62,rig:'cop',win:'Shop smart. Leave now.',
 moves:{...normals(1.15,{w:40,pose:{L:'batonjab',M:'batonswing',H:'bump',dL:'bumplow',dM:'bumplow',dH:'wheelie',aL:'batonjab',aM:'batonswing',aH:'nosedive',grab:'batonswing'}}),
  S:{n:'Wet Floor',tip:'Throws a cone. Safety first.',start:12,dur:36,rank:5,pose:'batonswing',hits:[],ev:[[12,'shoot','cone',{x:80,y:270}]],snd:'throw'},
  fS:{n:'No Running',tip:'Rams you at top speed (12 km/h).',start:12,dur:52,rank:5,pose:'ram',go:[[9,19,0],[30,8,0]],hits:[hit(12,30,[0,0,170,230],80,{hs:30,kx:12,ky:9,stop:12})],snd:'motor'},
  dS:{n:'Wheelie',tip:'Front wheel to the chin.',start:8,dur:46,rank:5,pose:'bigwheelie',go:[[6,8,0],[16,2,0]],hits:[hit(8,24,[10,60,170,400],26,{hs:34,kx:2.5,ky:11,stop:4,every:5})],snd:'motor'},
  aS:{n:'Parking Violation',tip:'Parks on you.',start:9,dur:70,rank:5,air:1,pose:'park',dive:[9,2,-20],hits:[hit(9,60,[-90,-40,120,100],92,{hs:30,kx:5,ky:12,stop:12})],land:18,quake:1,snd:'motor'},
  super:{n:'CODE FOUR: FOOD COURT',start:16,dur:132,rank:6,pose:'ram',siren:1,shuttle:[14,112],hits:[hit(16,108,[-60,0,170,260],38,{hs:36,kx:3,ky:8,stop:3,every:9}),hit(112,120,[-80,0,200,320],85,{hs:50,kx:14,ky:14,stop:13})],snd:'siren'}},
 assist:'fS'},
};
export const ORDER=['microwave','alien','gotham','chair','laggy','florida','cop'];

// Things that fly, walk or fall. think(p, sim) runs every frame.
const shot=(o)=>({life:110,w:36,h:36,hp:1,hits:1,every:12,g:0,z:.6,...o,hit:hit(0,0,null,o.d||60,{hs:24,kx:7,ky:0,stop:7,...o.hit})});
export const SHOTS={
 plate:shot({d:58,vx:12,w:44,h:22,spr:'plate',spin:.0,hit:{fire:1}}),
 knight:shot({d:62,vx:11,life:80,spr:'knight',hit:{ky:9,kx:3},think(p){if(p.t==30){p.vx=0;p.vy=15;p.did=0;p.hits=1}}}),
 rain:shot({d:22,vx:1,vy:-15,life:60,spr:'random',spin:.12,hit:{ky:7,kx:2,stop:3}}),
 pawn:shot({d:50,vx:2.3,life:330,h:60,w:34,spr:'pawn',hop:1,hit:{ky:0},think(p,s){if(p.t==150&&!p.queen){p.queen=1;p.spr='queen';p.vx*=5.5;p.dmg=130;p.hits=2;p.hp=2;p.up={ky:12,kx:9};s.say('promote',p)}}}),
 mittens:shot({d:34,vx:3,life:170,hits:3,every:17,w:70,h:130,spr:'mittens',floor:1,hp:2,hit:{hs:26,kx:3,stop:6},think(p,s){const t=s.foe(p.side);p.near=t&&Math.abs(t.x-p.x)<120}}),
 stare:shot({d:12,vx:0,life:300,w:150,h:200,spr:'mittens',floor:1,hp:3,hit:{freeze:62,stop:10}}),
 bigmittens:shot({d:19,vx:0,life:122,spr:'bigmittens',floor:1,hp:99,hits:99,every:6,w:0,h:0,hit:{hs:32,kx:2,ky:3.4,stop:1,fire:1},think(p){p.laser=p.t>40&&p.t<108;if(p.laser){p.box=[60,40,1500,330]}else p.box=null;if(p.t==107){p.dmg=90;p.up={kx:15,ky:12};p.did=0;p.last=null}}}),
 cat:shot({d:54,vx:8.5,vy:6,life:150,g:.6,bounce:11,spr:'cat',spin:.05,z:.62}),
 catrain:shot({d:26,vx:0,vy:-13,life:80,g:.2,bounce:9,spr:'cat',spin:.1,z:.5,hit:{ky:7,kx:2,stop:3}}),
 hugecat:shot({d:250,vx:0,vy:-3,life:150,g:.55,w:210,h:200,spr:'cat',z:3.4,hp:99,crash:1,hit:{hs:50,ky:16,kx:7,stop:16}}),
 ping:shot({d:72,vx:0,life:46,w:62,h:110,spr:'ping',hp:9,hit:{hs:32,ky:12,kx:2,stop:10},think(p){p.armed=p.t>30}}),
 timeout:shot({d:40,vx:26,life:60,w:120,h:180,spr:'timeout',hp:99,hit:{freeze:120,owe:230,stop:14}}),
 gator:shot({d:30,vx:9.5,life:120,w:84,h:36,hits:3,every:9,spr:'gatorp',floorish:1,z:.62,hp:2,hit:{hs:26,kx:4,stop:5}}),
 stampede:shot({d:25,vx:19,life:90,w:90,h:40,hits:2,every:14,spr:'gatorp',z:.66,hp:99,hit:{hs:34,kx:4,ky:6.5,stop:2}}),
 flamingo:shot({d:62,vx:3.4,vy:19,life:130,g:.72,spr:'flamingo',spin:.2,h:44,z:.75,hits:2,every:30,hit:{ky:10,kx:3,stop:8}}),
 cone:shot({d:60,vx:9,vy:8,life:90,g:.55,spr:'cone',spin:.16,bounce:6,z:.8,hit:{hs:28,kx:5}}),
};
