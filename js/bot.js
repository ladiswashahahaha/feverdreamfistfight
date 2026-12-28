// A computer player. It presses buttons like anyone else, it just decides which.
import {noKeys} from './fight.js';
const LEVEL=[{think:26,block:.22,combo:.25,special:.25,rush:.35,super:.3},{think:14,block:.55,combo:.65,special:.4,rush:.55,super:.6},{think:6,block:.86,combo:.96,special:.45,rush:.75,super:.9}];
export class Bot{
 constructor(side,level=1){this.side=side;this.l=LEVEL[level];this.plan=[];this.wait=20;this.walk=0;this.guard=0;this.seen=null}
 // plan: list of [frames, buttons], played one after another
 act(...p){this.plan=p.map(([n,k])=>[n,k])}
 keys(F){
  const k=noKeys(),me=F.point(this.side),foe=F.foe(this.side),R=Math.random,L=this.l,S=F.sides[this.side];
  if(F.over||F.started<100)return k;
  // someone who lags is seen where they were, not where they are
  const lagging=foe.lag>0&&foe.trail.length?foe.trail[0]:null,fx=lagging?lagging[0]:foe.x,fy=lagging?lagging[1]:foe.y;
  const dx=fx-me.x,dist=Math.abs(dx),to=dx>0?'r':'l',away=dx>0?'l':'r';
  if(F.held(me)||me.state=='down'){this.plan=[];this.wait=2;return k}
  const set=o=>{for(const b of o){if(b=='f')k[to]=1;else if(b=='b')k[away]=1;else k[b]=1}return k};
  // follow up a hit
  if(me.move&&me.touch==1&&!this.link){this.link=1;if(R()<L.combo)this.follow(F,me,foe,S);}
  if(!me.move)this.link=0;else if(this.last!==me.mname){this.link=0;this.last=me.mname}
  if(this.plan.length){const p=this.plan[0];if(--p[0]<=0)this.plan.shift();return set(p[1])}
  // block what is coming
  const danger=(foe.state=='attack'&&foe.move.hits.length&&foe.t<foe.move.hits.at(-1).b&&dist<330+(foe.move.rank>4?500:0))||F.shots.some(p=>p.side!=this.side&&Math.abs(p.x-me.x)<230+(p.box?1500:0)&&(p.x-me.x)*p.face<60);
  if(danger&&!this.wasDanger)this.guard=R()<L.block*(lagging?.5:1)?24:0;
  this.wasDanger=danger;
  if(danger&&this.guard>0&&!me.move){this.guard--;return set('b')}
  if(--this.wait>0){if(this.walk&&!me.move)set(this.walk);return k}
  this.wait=L.think*(.5+R());this.walk=0;
  if(me.move||['block','rise','enter','leave','squat'].includes(me.state))return k;
  if(foe.state=='down'||foe.state=='rise'||foe.state=='enter'||foe.dead){this.walk=dist>260?'f':dist<150?'b':0;return k}
  const r=R(),mate=F.mates(this.side);
  if(me.hp<me.maxHp*.3&&mate.some(m=>m.out&&!m.dead&&!m.cool&&m.hp>me.hp*1.4)&&R()<.2){const i=mate[0].out&&!mate[0].dead&&mate[0].hp>me.hp*1.4?'A':'B';this.act([24,[i]]);return k}
  if(!me.grounded){if(dist<190&&Math.abs(fy-me.y)<230)this.act([2,[R()<.5?'M':'H']]);else if(R()<.3&&me.vy<0&&dist<330)this.act([2,['S']]);return k}
  if(dist<190){
   if(fy>120){this.act([3,['d','H']]);return k}
   if(r<.16&&foe.grounded)this.act([2,['f','H']]);else if(r<.55)this.act([2,['L']]);else if(r<.75)this.act([2,['d','M']]);else if(r<.86)this.act([2,['d','S']]);else this.walk='b';
  }else if(dist<430){
   if(r<L.rush*.5)this.act([2,'f'],[2,''],[8,'f'],[2,['L']]);else if(r<.45)this.act([2,['f','S']]);else if(r<.6)this.act([4,['u','f']],[12,'f'],[2,['H']]);else if(r<.72&&R()<.5)this.act([8,[R()<.5?'A':'B']]);else this.walk=r<.85?'f':'b';
  }else{
   if(r<L.special)this.act([2,['S']]);else if(r<L.special+.1)this.act([8,[R()<.5?'A':'B']]);else if(r<.7)this.act([2,'f'],[2,''],[8,'f']);else if(r<.8)this.act([4,['u','f']]);else if(r<.88&&S.meter>=300&&R()<L.super*.5)this.act([2,['X']]);else this.walk='f';
  }
  return k;
 }
 follow(F,me,foe,S){
  const R=Math.random,sup=S.meter>=100&&R()<this.l.super;
  switch(me.mname){
   case 'L':case 'dL':this.act([1,''],[2,['M']]);break;
   case 'M':case 'dM':this.act([1,''],[2,R()<.75?['H']:['d','H']]);break;
   case 'H':this.act([1,''],[2,['d','H']]);break;
   case 'dH':this.act([16,'u'],[2,['L']]);break;
   case 'aL':this.act([1,''],[2,['M']]);break;
   case 'aM':this.act([1,''],[2,['H']]);break;
   case 'grab':break;
   default:if(me.mname[0]!='a'&&me.mname!='super'&&sup)this.act([1,''],[2,['X']]);
  }
  if(me.mname=='H'&&sup&&R()<.55)this.act([1,''],[2,['X']]);
  else if(me.mname=='H'&&R()<.2)this.act([1,''],[2,['f','S']]);
 }
}
