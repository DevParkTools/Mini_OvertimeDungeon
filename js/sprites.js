'use strict';
function makeGlow(p){
 const c=document.createElement('canvas');c.width=64;c.height=64;
 const g=c.getContext('2d'),rgb=hexRgb(p.glow);
 const gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba('+rgb[0]+','+rgb[1]+','+rgb[2]+',0.85)');gr.addColorStop(1,'rgba('+rgb[0]+','+rgb[1]+','+rgb[2]+',0)');
 g.fillStyle=gr;g.fillRect(0,0,64,64);
 return c;
}
function dropHeart(x,y){
 for(let i=0;i<picks.length;i++){const p=picks[i];if(!p.on){p.on=true;p.kind=1;p.x=x;p.y=y;p.vx=rnd(-30,30);p.vy=-120;p.age=0;p.v=1;p.mag=false;return}}
}
function startRun(){
 audioInit();
 hintDone={};hintCd=0;giftT=0;for(let i=0;i<bubs.length;i++)bubs[i].on=false;
 run=newRun();
 calcStats();
 P.mhp=S.mhp;P.hp=P.mhp;P.dh=P.hp;P.heals=S.heals;P.ammo=S.ammoMax;P.ammoT=0;
 P.wpn=save.wpn;
 P.dead=false;P.inv=0;P.rinv=0;P.hurt=0;P.roll=0;P.atk=0;P.combo=0;P.ct=0;
 hitstop=0;shake=0;slowT=0;endT=0;flashRed=0;lockInput=false;pendingStage=false;bossRef=null;
 hideScr();setState('play');
 loadStage(0);
}
function mkEl(t,c,tx){const e=document.createElement(t);if(c)e.className=c;if(tx!==undefined)e.textContent=tx;return e}
function startAttack(dirIn){
 let n;
 if(P.atk>0)n=P.combo<3?P.combo+1:1;else n=(P.ct>0&&P.combo<3)?P.combo+1:1;
 if(dirIn!==0)P.face=dirIn;
 else if(SET.assist){const tg=nearEnemy(70,34,false);if(tg)P.face=tg.x>=P.x?1:-1}
 P.combo=n;P.adur=AD[n-1]*WP[P.wpn].sp;P.atk=P.adur;P.hid=nextHid();P.ab=0;P.ct=0;
 P.vx=P.ground?P.face*LU[n-1]:P.face*40;
 sfx('swing',n);
}
function startRoll(dirIn){
 P.roll=0.34;P.rinv=0.3;P.rlb=0;P.atk=0;P.ct=0;
 if(dirIn!==0)P.face=dirIn;
 P.vx=P.face*190;
 sfx('roll');
 burst(P.x,P.y-2,6,50,0.3,'#90a6b4',2,0);
}
function updateParts(d){
 for(let i=0;i<parts.length;i++){
  const p=parts[i];
  if(!p.on)continue;
  p.l-=d;
  if(p.l<=0){p.on=false;continue}
  p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;
  p.vx*=0.985;
 }
 for(let i=0;i<texts.length;i++){
  const t=texts[i];
  if(!t.on)continue;
  t.l-=d;t.y-=28*d;
  if(t.l<=0)t.on=false;
 }
}
function drawGlow(x,y,sc,a,spr){
 cx.globalAlpha=a;
 const s=64*sc;
 cx.drawImage(spr,(x-s/2)|0,(y-s/2)|0,s|0,s|0);
}
