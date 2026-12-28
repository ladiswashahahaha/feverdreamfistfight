// Every fighter split into paper-doll parts. All parts share the drawing's own
// coordinates (floor at y=568, middle at x=300); `at` is the joint they turn on.
const seg=(x,y,n,w,c)=>L(`M${x} ${y}L${x} ${y+n}`,w,c);
const grab=(fn)=>fn;
const tr=(x,y,c)=>`<g transform="translate(${x} ${y})">${c}</g>`;
const part=(n,p,x,y,svg)=>({n,p,at:[x,y],svg});
const shoe=(x,y,c)=>P(`M${x-22} ${y}C${x-24} ${y-32} ${x+8} ${y-36} ${x+34} ${y-26}C${x+50} ${y-18} ${x+50} ${y-4} ${x+48} ${y}Z`,c);
function limbs(o){
 const [sx,sy,hx,hy]=[o.sx,o.sy,o.hx,o.hy],c=o.leg,dkA=mix(o.arm,'#2a0f4a',.18),dkL=mix(c,'#2a0f4a',.2);
 const ua=o.ua||62,la=o.la||56,ul=o.ul||72,ll=o.ll||568-hy-72-14,aw=o.aw||42,lw=o.lw||46;
 const arm=(s,x,col)=>[part('a'+s+'u','torso',x,sy,seg(x,sy,ua,aw,col)),part('a'+s+'l','a'+s+'u',x,sy+ua,seg(x,sy+ua,la,aw*.92,o.fore||col)+(o.fist?o.fist(x,sy+ua+la+10):E(x,sy+ua+la+10,27,26,o.skin)))];
 const leg=(s,x,col)=>[part('l'+s+'u','hip',x,hy,seg(x,hy,ul,lw,col)),part('l'+s+'l','l'+s+'u',x,hy+ul,seg(x,hy+ul,ll,lw*.88,o.shin||col)+shoe(x,568,o.shoe))];
 return {aB:arm('B',sx+(o.sw||52),dkA),aF:arm('F',sx-(o.sw||52),o.arm),lB:leg('B',hx+(o.hw||26),dkL),lF:leg('F',hx-(o.hw||26),c)};
}
const between=(src,a,b)=>{const i=src.indexOf(a);return src.slice(i,b?src.indexOf(b,i):undefined)};
const RIGS={};
{// Gotham, and Mittens as her own little doll
 const sk='#e9b096',r='#b01226',l1=limbs({sx:287,sy:300,hx:287,hy:414,arm:r,leg:'#2f3550',skin:sk,shoe:'#e8e6ee',aw:46,sw:66,hw:32});
 const torso=P('M212 432C202 360 200 316 216 284C250 262 324 262 358 284C374 316 372 360 362 432Z',r)+P('M230 356L344 356L354 414L220 414Z',dk(r,.22))+P('M202 292C210 262 246 250 287 250C328 250 364 262 372 292C344 306 312 316 287 340C262 316 230 306 202 292Z',dk(r,.12))+P('M250 226L324 226C324 262 312 290 287 312C262 290 250 262 250 226Z',sk)+l('M262 312L262 344M312 312L312 344',5,'#e9e3e3');
 const king=P('M-30 60L30 60L26 38L-26 38Z',W)+P('M-18 40C-8 10 -10 -10 -14 -30L14 -30C10 -10 8 10 18 40Z',W)+P('M-14 -28L-30 -62Q0 -80 30 -62L14 -28Z',W)+P('M-6 -72L-6 -84L-16 -84L-16 -96L-6 -96L-6 -108L6 -108L6 -96L16 -96L16 -84L6 -84L6 -72Z',W);
 const hx=221,hy=300+62+56+10;
 RIGS.gotham=[...l1.aB,...l1.lB,...l1.lF,part('torso','hip',287,418,torso),part('head','torso',287,262,GHEAD()),part('king','aFl',hx,hy,tr(hx,hy,G(0,0,1.25,180,tr(0,-24,king)))),...l1.aF];
 const m=MITT();
 RIGS.mittens=[part('tail','body',74,270,tr(0,276,'').replace('</g>','')+m.tail+'</g>'),part('body',null,2,568,tr(0,276,m.body)),part('paw','body',30,440,seg(30,440,56,30,'#d9a07a')+E(30,502,22,18,'#f0d0b8')),part('head','body',2,400,tr(0,276,m.head))];
 RIGS.mittens[0].at=[74,546];
}
{// Witty Alien: chess pieces all the way down
 const T=alien(),head=T.slice(T.indexOf(l('M240 76C226 44 206 34 190 24',18)));
 let sq='';for(let r=0;r<7;r++)for(let c=0;c<7;c++)if((r+c)%2)sq+=`<rect x="${206+c*26}" y="${236+r*26}" width="26" height="26" fill="${B}"/>`;
 const torso=P('M206 402L380 402L368 372C338 330 336 290 366 244L218 244C250 290 250 330 218 372Z',W,{in:`<g opacity=".9">${sq}</g>`})+P('M204 250L212 214L238 234L262 208L292 234L322 208L346 234L372 214L380 250Z',W);
 const arm=(s,x,c1,c2)=>[part('a'+s+'u','torso',x,262,G(x,292,.78,180,chess('pawn',c1))),part('a'+s+'l','a'+s+'u',x,328,G(x,352,.66,180,chess('bishop',c2))+G(x,420,1.05,90,chess('knight',c1)))];
 const leg=(s,x,c1,c2)=>[part('l'+s+'u','hip',x,392,G(x,424,1,180,chess('pawn',c1))),part('l'+s+'l','l'+s+'u',x,468,G(x,512,1.12,0,chess('rook',c2)))];
 RIGS.alien=[...arm('B',352,B,W),...leg('B',334,B,W),...leg('F',252,W,B),part('torso','hip',293,402,torso),part('head','torso',294,216,head),...arm('F',232,W,B)];
}
{// Microwave: a box and two very human legs
 const sk='#f0e3dc',S=microwave(),box=S.slice(S.indexOf(P0('M96 92L160 60')));
 const thigh=(x,c)=>P(`M${x-42} 262C${x-46} 320 ${x-34} 370 ${x-26} 414Q${x} 432 ${x+26} 414C${x+36} 370 ${x+46} 320 ${x+42} 262Z`,c);
 const shin=(x,c)=>P(`M${x-27} 402C${x-40} 440 ${x-34} 490 ${x-17} 528C${x-34} 540 ${x-38} 560 ${x-26} 568L${x+62} 568C${x+72} 552 ${x+50} 540 ${x+24} 530C${x+28} 480 ${x+34} 440 ${x+27} 402Z`,c)+l(`M${x-14} 410Q${x} 420 ${x+14} 410`,3)+l(`M${x+48} 566L${x+46} 556M${x+36} 566L${x+34} 555`,3);
 const cord=l('M150 150C60 130 40 220 80 260C110 292 60 330 38 300',14)+l('M150 150C60 130 40 220 80 260C110 292 60 330 38 300',7,'#4b4458')+G(34,292,1,-30,P('M-15 -14L15 -14L15 16L-15 16Z','#3d3650')+l('M-7 -14L-7 -30M7 -14L7 -30',6,'#d8d4e6'));
 const hot=P('M96 92L160 60L410 50L372 80Z','#ffd9b8',{dx:0,dy:0})+P('M96 92L372 80L384 262L106 280Z','#ffb98a')+P('M372 80L410 50L420 222L384 262Z','#ff8a5e',{dx:0,dy:0})+P('M118 114L292 106L300 246L126 256Z','#fff2b0',{dx:0,dy:0})+F('M118 114L292 106L300 246L126 256Z','url(#hot)','opacity=".45"')+F('M150 160L200 178L198 192Q168 196 150 160Z','#7a1430')+F('M272 154L222 176L226 190Q256 190 272 154Z','#7a1430')+F('M160 214Q210 200 262 208Q240 246 212 246Q180 246 160 214Z','#7a1430')+P('M300 104L330 84L346 262L306 268Z','#f3e7ff',{dx:0,dy:0});
 RIGS.microwave=[part('cord','torso',130,150,cord),part('lBu','hip',286,266,thigh(286,dk(sk,.16))),part('lBl','lBu',286,408,shin(286,dk(sk,.16))),part('torso','hip',258,262,box),part('hot','torso',258,262,hot),part('lFu','hip',224,266,thigh(224,sk)),part('lFl','lFu',224,408,shin(224,sk))];
}
RIGS.chair=[part('all',null,300,568,chairguy())];
{// Laggy Guy
 const sk='#c98a5c',h='#22a98a',S=laggy(),l1=limbs({sx:297,sy:268,hx:299,hy:400,arm:h,leg:'#4a4158',skin:sk,shoe:'#ff7a2f',aw:44,sw:54,hw:26});
 const torso=P('M224 416C214 340 216 280 238 236L356 236C380 280 382 340 372 416Z',h,{in:'<path d="M200 330L400 330L400 360L200 360Z" fill="#e8fff2"/>'})+P('M268 206L326 206L334 246Q298 268 260 246Z',sk);
 RIGS.laggy=[...l1.aB,...l1.lB,...l1.lF,part('torso','hip',298,404,torso),part('head','torso',298,230,S.slice(S.indexOf(P0('M296 74C354 74')))),...l1.aF];
}
{// Florida Man twice: the normal one, and the one that moves
 const sk='#f08a5e',S=floridaFront(),X=300,Y=256;
 const l1=limbs({sx:300,sy:286,hx:300,hy:440,arm:sk,leg:sk,skin:sk,shoe:'#4ad0e8',aw:38,lw:42,sw:68,hw:36,ul:56,ll:568-440-56-14});
 const torso=P('M-72 150L72 150L82 226L10 232L0 204L-10 232L-82 226Z','#ffd23d')+S.slice(S.indexOf(P0('M-78 0C-60')),S.indexOf(P0('M-22 -30L22'))) +P('M-22 -30L22 -30L26 -4Q0 18 -26 -4Z',sk);
 RIGS.florida=[...l1.aB,...l1.lB,...l1.lF,part('torso','hip',300,440,tr(X,Y,torso)),part('head','torso',300,236,tr(X,Y,S.slice(S.indexOf(E0(-66,-100,13,18))))),...l1.aF];
 const Q=floridaSide(),l2=limbs({sx:308,sy:288,hx:306,hy:436,arm:sk,leg:sk,skin:sk,shoe:'#4ad0e8',aw:34,lw:40,sw:0.01,hw:0.01,ul:58,ll:568-436-58-14});
 const t2=P('M-44 150L52 146L62 214L-34 222Z','#ffd23d')+Q.slice(Q.indexOf(P0('M-40 2C-20')),Q.indexOf(P0('M-10 -190C')));
 const hairAt=Q.indexOf(P0('M-10 -190C')),gatAt=Q.indexOf('<g transform="translate(-116 -66)'),tuft=Q.indexOf('<path d="M-50 -92C'),armAt=Q.indexOf(l('M20 34C50 80 90 80 118 50',34+5,dk(sk,.72)));
 RIGS.floridarun=[...l2.aB,...l2.lB,part('torso','hip',306,440,tr(X,Y,t2)),part('mullet','head',290,170,tr(X,Y,Q.slice(hairAt,gatAt))),part('gator','mullet',230,190,tr(X,Y,Q.slice(gatAt,tuft))),part('head','torso',306,240,tr(X,Y,Q.slice(tuft,armAt))),...l2.lF,...l2.aF];
}
{// Mall Cop: rider on a machine
 const m='#2d2838',sk='#f3c4a0',S=cop();
 const body=l('M150 440L150 190',9)+P('M150 180L104 194L150 214Z','#ff3d4f')+S.slice(S.indexOf(P0('M120 430L356')),S.indexOf('<rect',S.indexOf(P0('M414 178L528'))));
 const guard=P('M322 392C350 350 470 336 520 402L494 414C456 376 386 380 350 414Z',m)+l('M506 440L548 440L548 500M506 470L548 470M498 500L548 500',16)+l('M506 440L548 440L548 500M506 470L548 470M498 500L548 500',8,'#c9c4dc')+P('M474 344L522 336L528 376L480 384Z','#d8f6ff',{s:'#9fe4ff'});
 const rs=S.indexOf(l('M246 300C236 350 250 380 244 420',34+5,dk('#2b3560',.72))),rider=S.slice(rs,S.indexOf(P0('M120 430L356')));
 const hd=S.slice(S.indexOf(P0('M254 172L292')),S.indexOf(l('M150 440L150 190',9)));
 RIGS.cop=[part('wB','seg',196,486,wheel(196,486,68)),part('rider','seg',266,430,rider),part('seg',null,310,568,body),part('head','rider',274,196,hd),part('wF','seg',428,470,wheel(428,470,84)),part('guard','seg',310,568,guard),
  part('aFu','rider',290,222,seg(290,222,54,32,'#eef2ff')),part('baton','aFl',290,330,l('M290 322L290 440',17)+l('M290 322L290 440',9,'#4b4458')),part('aFl','aFu',290,276,seg(290,276,46,30,'#eef2ff')+E(290,330,20,19,sk))];
}
// things that get thrown about
const one=(svg)=>[part('all',null,300,300,tr(300,300,svg))];
RIGS.plate=one(E(0,0,62,18,'#f6f2ff')+E(0,-4,40,10,'#dcd3ee')+P('M-30 -6C-34 -30 30 -34 32 -6C20 2 -20 2 -30 -6Z','#d08a4a')+l('M-16 -30C-22 -42 -8 -46 -14 -58M10 -32C4 -44 18 -48 12 -60',5,'#ffffff'));
RIGS.knight=one(G(0,0,1.25,0,chess('knight',W)));
RIGS.pawn=one(G(0,0,1.2,0,chess('pawn',W)+l('M-10 48L-14 62L-4 62M10 48L14 62L24 62',6)));
RIGS.queen=one(G(0,-14,1.5,0,P('M-34 50L34 50L30 34L-30 34Z',B)+P('M-22 36C-10 10 -12 -10 -16 -26L16 -26C12 -10 10 10 22 36Z',B)+P('M-22 -24L-34 -62L-16 -44L0 -70L16 -44L34 -62L22 -24Z',B)+eye(-7,-8,6,2,0)+eye(9,-8,6,2,0)));
RIGS.rook=one(G(0,0,1.7,0,chess('rook',B)));
RIGS.cat=one(`<image href="${CAT}" x="-90" y="-87" width="180" height="174"/>`);
RIGS.gatorp=one(G(-10,0,1.5,0,gator()+P('M-58 6C-100 0 -130 10 -160 34C-120 34 -90 44 -52 34Z','#4fa544')+P('M-30 34L-40 54L-20 54L-14 36Z','#3f8a3a')+P('M10 34L4 54L24 54L26 32Z','#3f8a3a')));
RIGS.flamingo=one(P('M-60 20C-60 -20 40 -24 56 6C60 34 -40 44 -60 20Z','#ff6fae')+L('M46 4C80 -10 30 -50 60 -76',16,'#ff6fae')+E(64,-80,18,15,'#ff6fae')+P('M78 -84C100 -84 100 -64 90 -58L78 -70Z','#fff0c8')+dot(66,-84,4,INK)+l('M0 34L0 76L14 76M-20 34L-26 76L-12 76',6,'#e0508e'));
RIGS.cone=one(P('M-46 50L46 50L46 38L16 34L6 -54L-6 -54L-16 34L-46 38Z','#ff7a2f',{in:F('M-40 0L40 0L40 18L-40 18ZM-40 -34L40 -34L40 -22L-40 -22Z','#fff')}));
RIGS.packet=one(P('M-40 -28L40 -28L40 28L-40 28Z','#3dfcff')+l('M-40 -28L0 6L40 -28',5)+`<text x="0" y="24" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="20" fill="${INK}">LOST</text>`);
