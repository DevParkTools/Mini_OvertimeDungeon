'use strict';
function noiseHit(dur,vol,freq,t,dest,ftype){
 const c=AU.ctx;
 const s=c.createBufferSource();s.buffer=AU.noise;
 const f=c.createBiquadFilter();f.type=ftype||'lowpass';f.frequency.value=freq;
 const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 s.connect(f);f.connect(g);g.connect(dest||AU.sfx);s.start(t);s.stop(t+dur+0.02);
}
function burst(x,y,n,spd,l,c,s,g){for(let i=0;i<n;i++){const a=Math.random()*6.2832,v=spd*(0.4+Math.random()*0.6);sp(x,y,Math.cos(a)*v,Math.sin(a)*v,l*(0.6+Math.random()*0.4),c,s,g)}}
function fireArrow(x,y,vx,vy,dmg){
 for(let i=0;i<arrows.length;i++){const a=arrows[i];if(!a.on){a.on=true;a.x=x;a.y=y;a.vx=vx;a.vy=vy;a.l=1.1;a.dmg=dmg;return}}
}
function fireEBolt(x,y,vx,vy,dmg,k){
 for(let i=0;i<ebolts.length;i++){const b=ebolts[i];if(!b.on){b.on=true;b.x=x;b.y=y;b.vx=vx;b.vy=vy;b.dmg=dmg;b.k=k;b.l=k===1?3:3.5;b.w=k===1?12:5;b.h=k===1?10:5;return}}
}
function hitsPlayer(bx,by,bw,bh){return bx<P.x+5&&bx+bw>P.x-5&&by<P.y&&by+bh>P.y-P.h}
function hurtPlayer(dmg,fx,fall){
 if(P.dead||P.inv>0)return false;
 if(P.rinv>0){
  if(!fall&&P.pdc<=0){
   if(SET.vib&&navigator.vibrate)navigator.vibrate(18);
  P.pdc=0.9;P.pd=3;slowT=Math.max(slowT,0.5);P.ammo=Math.min(S.ammoMax,P.ammo+1);
   toast('간발의 차! 공격력 ↑');sfx('perfect');
   burst(P.x,P.y-9,12,110,0.5,'#7ff6ff',2,0);say(P,'아슬아슬했다',1.1);
  }
  return false;
 }
 dmg=Math.max(1,Math.round(dmg));
 P.hp-=dmg;P.inv=0.9;P.hurt=0.26;P.atk=0;P.roll=0;
 P.vx=(P.x>=fx?1:-1)*130;P.vy=-150;P.ground=false;
 hitstop=Math.max(hitstop,0.09);shake=Math.max(shake,5);flashRed=0.35;run.combo=0;
 if(Math.random()<0.45)say(P,pick(PHURT),1.3);
 {const m=nearEnemy(180,60,false);if(m&&barkCd<=0&&Math.random()<0.6){barkCd=0.5;say(m,pick(MOCK),1.3)}}
 if(SET.vib&&navigator.vibrate)navigator.vibrate(35);
 burst(P.x,P.y-9,10,110,0.4,'#e0584c',2,300);
 addText(P.x,P.y-24,dmg,'#ff6b5a',true);
 sfx('hurt');
 if(P.hp<=0)killPlayer();
 return true;
}
function killPlayer(){
 P.hp=0;P.dead=true;endT=1.8;slowT=1.2;hitstop=0.25;
 burst(P.x,P.y-9,40,170,0.9,'#e0584c',2,300);
 burst(P.x,P.y-9,20,120,0.8,'#3b5f77',2,300);
 sfx('pdie');say(P,'잠깐 멈칫',2.2);
}
function throwBomb(){
 for(let i=0;i<bombs.length;i++){
  const b=bombs[i];
  if(!b.on){b.on=true;b.x=P.x+P.face*6;b.y=P.y-14;b.vx=P.face*150+P.vx*0.3;b.vy=-190;b.t=1.1;return true}
 }
 return false;
}
function updateBombs(d){
 for(let i=0;i<bombs.length;i++){
  const b=bombs[i];
  if(!b.on)continue;
  b.t-=d;b.vy+=GRAV*0.8*d;
  b.x+=b.vx*d;
  if(solidAt(Math.floor(b.x/TS),Math.floor(b.y/TS))){b.x-=b.vx*d;b.vx*=-0.4}
  b.y+=b.vy*d;
  if(b.vy>0){
   const t=gt(Math.floor(b.x/TS),Math.floor((b.y+2)/TS));
   if(t===1||t===2||t===4){b.y=Math.floor((b.y+2)/TS)*TS-2;b.vy*=-0.4;b.vx*=0.6}
  }
  let hit=false;
  for(let j=0;j<enemies.length&&!hit;j++){
   const e=enemies[j];
   if(e.dead)continue;
   if(Math.abs(b.x-e.x)<e.w*0.5+3&&b.y>e.y-e.h-3&&b.y<e.y+2)hit=true;
  }
  if(Math.random()<0.3)sp(b.x,b.y-2,rnd(-10,10),rnd(-30,-10),0.2,'#ffb347',1,0);
  if(hit||b.t<=0||b.y>=(LH-1)*TS){b.on=false;blast(b.x,b.y,46,30*S.atk,true,false)}
 }
 for(let i=0;i<barrels.length;i++){
  const b=barrels[i];
  if(b.on&&b.fuse>0){b.fuse-=d;if(b.fuse<=0)breakBarrel(b)}
 }
}
function playerAttackHit(){
 const n=P.combo,el=P.adur-P.atk,fr=el/P.adur;
 if(fr<WIN[n-1][0]||fr>WIN[n-1][1])return;
 const wp=WP[P.wpn],aw=AW[n-1]*wp.rc,ah=AH[n-1];
 const bx=P.face>0?P.x+1:P.x-1-aw,by=P.y-ah+3;
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i];
  if(e.dead||e.last===P.hid)continue;
  const l=e.x-e.w*0.5,t=e.y-e.h;
  if(bx<l+e.w&&bx+aw>l&&by<t+e.h&&by+ah>t){
   e.last=P.hid;
   hitEnemy(e,16*S.atk*DM[n-1]*wp.dm,P.face,KB[n-1]*wp.kb,STN[n-1],HS[n-1],SK[n-1]);
  }
 }
 for(let i=0;i<barrels.length;i++){
  const b=barrels[i];
  if(!b.on||b.last===P.hid)continue;
  if(bx<b.x+6&&bx+aw>b.x-6&&by<b.y&&by+ah>b.y-12){b.last=P.hid;b.fuse=Math.max(b.fuse,0.05);hitstop=Math.max(hitstop,0.04)}
 }
}
function updateArrows(d){
 for(let i=0;i<arrows.length;i++){
  const a=arrows[i];
  if(!a.on)continue;
  a.l-=d;a.x+=a.vx*d;a.y+=a.vy*d;
  if(a.l<=0||solidAt(Math.floor(a.x/TS),Math.floor(a.y/TS))){
   a.on=false;
   if(a.l>0){burst(a.x,a.y,4,60,0.2,'#ffe9a8',1,0);sfx('abreak')}
   continue;
  }
  for(let j=0;j<enemies.length;j++){
   const e=enemies[j];
   if(e.dead)continue;
   if(a.x>e.x-e.w*0.5-2&&a.x<e.x+e.w*0.5+2&&a.y>e.y-e.h-2&&a.y<e.y+1){
    hitEnemy(e,a.dmg,a.vx>=0?1:-1,110,0.16,0.03,1);
    a.on=false;break;
   }
  }
  if(!a.on)continue;
  for(let j=0;j<barrels.length;j++){
   const b=barrels[j];
   if(b.on&&a.x>b.x-6&&a.x<b.x+6&&a.y>b.y-12&&a.y<b.y+1){b.fuse=Math.max(b.fuse,0.05);a.on=false;break}
  }
 }
}
