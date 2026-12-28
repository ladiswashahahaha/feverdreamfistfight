// The food court at 3 AM. Two layers: far away, and the shops.
const txt=(x,y,t,s,f,o='')=>`<text x="${x}" y="${y}" font-family="Bowlby One" font-size="${s}" fill="${f}" text-anchor="middle" ${o}>${t}</text>`;
const neon=(x,y,t,s,c)=>txt(x,y,t,s,c,`filter="url(#glow)" opacity=".9"`)+txt(x,y,t,s,'#fff8ec',`stroke="${c}" stroke-width="2"`);
const rect=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const SDEF=DEFS+`<filter id="glow" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="13"/></filter><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2b3a"/><stop offset=".55" stop-color="#1f6f6b"/><stop offset="1" stop-color="#f0a35e"/></linearGradient><radialGradient id="moon"><stop offset=".55" stop-color="#ffe9b0"/><stop offset="1" stop-color="#e9b26a"/></radialGradient><linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
const STAGE={
 back:[1900,720,()=>{let s=rect(0,0,1900,720,'url(#sky)');
  for(let i=0;i<70;i++){const x=(i*271)%1900,y=(i*97)%330;s+=dot(x,y,1.2+i%3,'#fff6d8')}
  s+=`<circle cx="950" cy="250" r="215" fill="#ffe9b0" opacity=".5" filter="url(#glow)"/><circle cx="950" cy="250" r="190" fill="url(#moon)"/>`+dot(860,170,26,'#e3b877')+dot(1050,360,34,'#e3b877')+dot(1010,130,16,'#e3b877');
  s+=stare(885,240,44,'#c98f5a')+stare(1015,240,44,'#c98f5a')+l('M912 345Q950 332 990 345',7,'#7a4a2a');
  // glass roof
  for(let i=0;i<=10;i++)s+=l(`M${950+(i-5)*75} -10L${950+(i-5)*330} 470`,9,'#12323c');
  s+=l('M-10 60Q950 -30 1910 60M-10 210Q950 120 1910 210',9,'#12323c');
  // balcony with mannequins who are definitely not moving
  s+=rect(0,440,1900,280,'#174a4e')+rect(0,440,1900,16,'#0d2b33');
  for(let i=0;i<9;i++){const x=110+i*212,y=440;s+=`<g opacity=".95">`+P(`M${x-24} ${y}C${x-30} ${y-50} ${x-26} ${y-88} ${x-10} ${y-96}L${x+10} ${y-96}C${x+26} ${y-88} ${x+30} ${y-50} ${x+24} ${y}Z`,['#d9826a','#7fc4b0','#e0b860'][i%3])+P(el(x,y-122,17,23),'#efe0cc')+'</g>'}
  for(let x=0;x<1900;x+=38)s+=rect(x,392,5,60,'#0d2b33');s+=rect(0,386,1900,10,'#e88a54');
  return s}],
 shops:[2700,720,()=>{let s='';
  const shop=(x,w,c,name,nc,aw,inner)=>{let q=P(`M${x} 210L${x+w} 210L${x+w} 640L${x} 640Z`,c,{dx:0,dy:0})+rect(x+26,300,w-52,250,'#10242c')+rect(x+26,300,w-52,250,'url(#inside)')+inner+P(`M${x+10} 548L${x+w-10} 548L${x+w-10} 640L${x+10} 640Z`,mix(c,'#ffffff',.18),{dx:0,dy:0});
   const n=Math.round(w/52);for(let i=0;i<n;i++)q+=P(`M${x-8+i*(w+16)/n} 290L${x-8+(i+1)*(w+16)/n} 290L${x-8+(i+1)*(w+16)/n} 326Q${x-8+(i+.5)*(w+16)/n} 356 ${x-8+i*(w+16)/n} 326Z`,i%2?aw:'#fff4e0',{dx:0,dy:0});
   return q+neon(x+w/2,268,name,w<450?42:46,nc)};
  s+=shop(40,470,'#8c3b3f','HOT DOG?','#ff6a4a','#e0483a',G(150,450,1.1,0,P('M-70 0C-70 -34 70 -34 70 0C70 34 -70 34 -70 0Z','#e6a75a')+P('M-86 -6C-86 -24 86 -24 86 -6C86 12 -86 12 -86 -6Z','#c0492f')+eye(-24,-8,11,3,0)+eye(12,-8,11,3,0))+txt(360,430,'NO',52,'#ffd77a')+txt(360,480,'REFUNDS',34,'#ffd77a'));
  s+=shop(620,440,'#2f6d8c','ONLY SOCKS','#58e0ff','#2f9ac0',[0,1,2,3,4].map(i=>G(700+i*72,430+(i%2)*26,.8,i*7-12,P('M-20 -60L20 -60L20 20C40 26 66 30 66 50C66 66 -10 70 -20 50Z',['#ff8a5c','#ffd84a','#7fd4a0','#ff6fae','#f3e6c8'][i],{in:rect(-30,-44,60,12,'#fff')}))).join(''));
  s+=shop(1170,470,'#5a7a3a','SOUP TO WEAR','#c8ff6a','#7aa83e',[0,1,2].map(i=>G(1265+i*140,460,1,0,P('M-50 -20L50 -20C50 40 -50 40 -50 -20Z',['#e8765a','#f0c46a','#8fd0c0'][i])+l('M-20 -40C-28 -56 -10 -60 -18 -78M14 -40C6 -56 24 -60 16 -78',6,'#fff')+l('M-50 -20C-40 -110 40 -110 50 -20',5,'#c9c4dc'))).join(''));
  s+=shop(1750,400,'#7a4a86','CLOSED?','#ff9af0','#b05ac0',[0,1,2,3,4,5,6].map(i=>rect(1776,304+i*35,348,30,i%2?'#4b4458':'#5a5268')).join('')+G(1950,440,1,-5,rect(-130,-36,260,72,'#fff4e0')+txt(0,-2,'BACK IN',24,INK)+txt(0,26,'5 YEARS',26,'#c0492f')));
  s+=shop(2260,400,'#a8683a','LOST &amp; FOUND','#ffd24a','#d99a2c',[0,1,2].map(i=>G(2340+i*115,440,.8,0,stare(-22,0,18,'#6a4a3a')+stare(24,0,18,'#6a4a3a'))).join('')+txt(2460,520,'2 FOR 1',34,'#ffd77a'));
  // pillars and plastic palms
  for(const x of [565,1115,1695,2205]){s+=P(`M${x-26} 150L${x+26} 150L${x+22} 640L${x-22} 640Z`,'#e8d6b8')+P(`M${x-36} 130L${x+36} 130L${x+36} 160L${x-36} 160Z`,'#d0b48a')}
  for(const x of [15,1118,2690]){s+=[-70,-40,-10,20,50,75].map(a=>G(x,500,1,a,P('M0 0C-26 -60 -14 -130 0 -160C14 -130 26 -60 0 0Z','#3f9a5a'))).join('')+P(`M${x-46} 500L${x+46} 500L${x+34} 640L${x-34} 640Z`,'#d9724a')}
  // furniture nobody cleared
  for(const x of [330,900,1450,2020]){s+=P(`M${x-12} 575L${x+12} 575L${x+10} 640L${x-10} 640Z`,'#8f88a6')+P(el(x,570,88,14),'#ffe3c0')+P(el(x-120,606,34,9),'#e8557a')+P(`M${x-126} 606L${x-114} 606L${x-114} 640L${x-126} 640Z`,'#8f88a6')+P(el(x+120,606,34,9),'#3fb0a8')+P(`M${x+114} 606L${x+126} 606L${x+126} 640L${x+114} 640Z`,'#8f88a6')+P(`M${x-20} 566L${x-26} 530L${x+4} 530L${x-2} 566Z`,'#ff6a4a')+l(`M${x-8} 530L${x+2} 506`,4,'#fff')}
  return s}]};
async function bakeStage(k){const [w,h,fn]=STAGE[k];const f=await (await fetch('../fonts/bowlby-one.ttf')).arrayBuffer().catch(()=>null);let b='';new Uint8Array(f).forEach(c=>b+=String.fromCharCode(c));
 const im=new Image();im.src='data:image/svg+xml;charset=utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>@font-face{font-family:'Bowlby One';src:url(data:font/ttf;base64,${btoa(b)})}</style><defs>${SDEF}</defs>${fn()}</svg>`);await im.decode();await new Promise(r=>setTimeout(r,400));const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/webp',.82)}
