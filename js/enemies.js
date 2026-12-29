'use strict';
function mkEnemy(type,x,y,room,si){
 const d=ET[type];
 const hp=Math.round(d.hp*(type===4?1:HPM[si])*DIFF[run.diff].hp);
 return{type:type,x:x,y:y,vx:0,vy:0,w:d.w,h:d.h,hp:hp,mhp:hp,dir:Math.random()<0.5?-1:1,state:0,timer:0,atkCd:rnd(0.3,1.2),t:Math.random()*6,flash:0,stun:0,awake:false,dead:false,room:room,last:-1,ground:false,hitWall:false,aggro:false,dmg:Math.round(d.dmg*DMM[si]*DIFF[run.diff].dmg),spd:d.spd,armor:d.armor,fly:!!d.fly,drop:d.fly?99:0,cnt:0,phase:1,lastPat:-1,burn:0,burnT:0,elite:false};
}
function hitEnemy(e,d,dirx,kb,stun,hs,sh){
 const crit=Math.random()<S.crit;
 if(crit)d*=1.8;
 if(P.pd>0)d*=1.5;
 d=Math.max(1,Math.round(d));
 e.hp-=d;e.flash=0.1;e.awake=true;e.aggro=true;
 if(e.type!==4){
  if(e.armor===0||kb>=200){
   e.stun=stun;e.vx=dirx*kb;if(!e.fly)e.vy=-80;
   if(e.state!==0&&e.type!==3){e.state=0;e.timer=0;e.atkCd=Math.max(e.atkCd,0.5)}
   if(e.type===3){e.state=0;e.timer=0;e.atkCd=Math.max(e.atkCd,0.6)}
  }else e.vx=dirx*kb*0.2;
 }
 const col=e.type===0?'#6aa84f':e.type===1?'#e8e4d0':e.type===2?'#75a6c7':e.type===3?'#c0392b':'#ff4d4d';
 burst(e.x,e.y-e.h*0.5,crit?12:7,crit?150:100,0.35,col,2,200);
 burst(e.x,e.y-e.h*0.5,4,140,0.2,crit?'#ffe066':'#ffffff',1,0);
 addText(e.x,e.y-e.h-4,d,crit?'#ffe066':'#ffffff',crit);
 hitstop=Math.max(hitstop,hs*(crit?1.4:1));shake=Math.max(shake,sh+(crit?1.5:0));
 run.hits++;run.combo++;run.comboT=2;
 if(run.combo%5===0){dropCores(P.x,P.y-18,3+(run.combo/5|0),1);toast(pick(['연속 노크 보너스','손이 빠르시네요','용역비 추가 지급']));sfx('perfect')}
 if(run.combo===6)say(P,'길이 열린다',1.4);
 if(!e.dead&&barkCd<=0&&Math.random()<0.18){barkCd=0.5;say(e,pick(HURTL[e.type===4?1:0]),1)}
 sfx(crit?'crit':'hit');
 if(e.hp<=0)killEnemy(e,false);
}
function killEnemy(e,silent){
 if(e.dead)return;
 e.dead=true;
 if(e.room>=0){
  const r=rooms[e.room];
  r.alive--;
  if(r.alive<=0&&r.locked&&r.t!=='boss')unlockRoom(r);
 }
 if(silent)return;
 run.kills++;
 if(SET.vib&&navigator.vibrate)navigator.vibrate(e.type===4?60:10);
 if(run.kills===1){dropCores(e.x,e.y-8,8,1);dropHeart(e.x+6,e.y-10);toast('첫 칸 확보. 생수를 드립니다 🎁');sfx('chest')}
 else if(run.kills===5||run.kills===12||run.kills===25||run.kills===40||run.kills===60){dropCores(P.x,P.y-24,10+(run.kills>>1),1);P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*0.12));toast(run.kills+'명 통과! '+pick(['줄이 줄었습니다','용역비를 받았습니다','복도가 조용해졌습니다']));sfx('chest')}
 burst(e.x,e.y-e.h*0.5,e.type===4?60:10,e.type===4?220:110,0.6,e.type===4?'#ff4d4d':'#ffffff',2,200);
 confetti(e.x,e.y-e.h*0.5,e.type===4?90:(e.type===3?26:14));
 if(e.type===4)say(e,'신문… 아직 4면이 남았는데…',2.6);else if(Math.random()<0.45)say(e,pick(KILLL),1.1);
 sfx('die');hitstop=Math.max(hitstop,e.type===4?0.35:0.06);
 if(e.type===4){
  dropCores(e.x,e.y-20,40,4);
  shake=10;slowT=2;endT=2.8;run.win=true;
  for(let i=0;i<enemies.length;i++){if(!enemies[i].dead)killEnemy(enemies[i],true)}
  for(let i=0;i<ebolts.length;i++)ebolts[i].on=false;
  $('bossBar').classList.remove('on');
  const r=rooms[e.room];r.locked=false;r.cleared=true;
  setTrack(-1);sfx('fanfare');
 }else{
  dropCores(e.x,e.y-6,Math.round(ET[e.type].val*(e.elite?3:1)*(run.stage===0?1.6:1)),1);
  if(Math.random()<(e.elite?0.6:(run.kills<8?0.22:0.1)))dropHeart(e.x,e.y-8);
  if(e.elite){burst(e.x,e.y-e.h*0.5,20,150,0.7,'#ffd36b',2,100);toast('정예를 보냈습니다. 줄이 확 줄었습니다')}
 }
}
function nearEnemy(rx,ry,front){
 let best=null,bd=1e9;
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i];
  if(e.dead||e.type===4&&false)continue;
  const dx=e.x-P.x;
  if(Math.abs(dx)>rx||Math.abs(e.y-P.y)>ry)continue;
  if(front&&dx*P.face<0)continue;
  const ad=Math.abs(dx);
  if(ad<bd){bd=ad;best=e}
 }
 return best;
}
function aiMelee(e,d,cfg){
 const dx=P.x-e.x,ad=Math.abs(dx),near=Math.abs(P.y-e.y)<36,dirTo=dx>=0?1:-1;
 if(e.state===0){
  if(!e.aggro&&near&&ad<cfg.ag&&!P.dead)e.aggro=true;
  if(e.aggro&&!P.dead){
   e.dir=dirTo;
   if(ad>cfg.rg-4||!near)e.vx=(groundAhead(e,dirTo)||!near)?dirTo*e.spd:0;else e.vx=0;
   if(e.hitWall&&e.ground&&cfg.jmp>0)e.vy=-cfg.jmp;
   if(near&&ad<cfg.rg&&e.atkCd<=0){e.state=1;e.timer=cfg.wu;e.vx=0;sfx('windup')}
  }else{
   e.vx=e.dir*e.spd*0.5;
   if(e.hitWall||!groundAhead(e,e.dir))e.dir=-e.dir;
  }
 }else if(e.state===1){
  e.vx=0;e.timer-=d;
  if(e.timer<=0){e.state=2;e.timer=cfg.sw;e.vx=e.dir*cfg.lu;sfx('eswing')}
 }else if(e.state===2){
  e.timer-=d;
  const bx=e.dir>0?e.x-2:e.x-cfg.rg+2;
  if(hitsPlayer(bx,e.y-e.h-2,cfg.rg,e.h+4))hurtPlayer(e.dmg,e.x);
  if(e.timer<=0){e.state=3;e.timer=cfg.rc;e.atkCd=cfg.cd;e.vx=0}
 }else{
  e.vx=0;e.timer-=d;
  if(e.timer<=0)e.state=0;
 }
}
function aiArcher(e,d){
 const dx=P.x-e.x,ad=Math.abs(dx),dirTo=dx>=0?1:-1;
 if(e.state===0){
  e.dir=dirTo;
  if(ad<75)e.vx=groundAhead(e,-dirTo)?-dirTo*e.spd*1.2:0;
  else if(ad>150)e.vx=groundAhead(e,dirTo)?dirTo*e.spd:0;
  else e.vx=0;
  if(e.atkCd<=0&&ad<200&&Math.abs(P.y-e.y)<90&&!P.dead){e.state=1;e.timer=0.6;e.vx=0;sfx('windup')}
 }else if(e.state===1){
  e.vx=0;e.dir=dirTo;e.timer-=d;
  if(e.timer<=0){
   const tx=P.x-e.x,ty=(P.y-9)-(e.y-12),l=Math.hypot(tx,ty)||1;
   fireEBolt(e.x+e.dir*8,e.y-12,tx/l*150,ty/l*150,e.dmg,0);
   sfx('ebolt');e.state=2;e.timer=0.35;e.atkCd=rnd(1.6,2.4);
  }
 }else{
  e.vx=0;e.timer-=d;
  if(e.timer<=0)e.state=0;
 }
}
function aiBat(e,d){
 const ey=e.y-4,dx=P.x-e.x,dy=(P.y-9)-ey,dist=Math.hypot(dx,dy)||1;
 e.dir=dx>=0?1:-1;
 if(e.state===0){
  const hx=P.x+Math.sin(e.t*1.7)*50,hy=P.y-52+Math.sin(e.t*2.3)*14;
  e.vx=approach(e.vx,clamp((hx-e.x)*2,-e.spd,e.spd),240*d);
  e.vy=approach(e.vy,clamp((hy-e.y)*2,-e.spd,e.spd),240*d);
  if(e.atkCd<=0&&dist<150&&!P.dead){e.state=1;e.timer=0.45;sfx('windup')}
 }else if(e.state===1){
  e.vx=approach(e.vx,0,400*d);e.vy=approach(e.vy,0,400*d);e.timer-=d;
  if(e.timer<=0){e.vx=dx/dist*240;e.vy=dy/dist*240;e.state=2;e.timer=0.5;sfx('bdash')}
 }else if(e.state===2){
  e.timer-=d;
  if(hitsPlayer(e.x-5,ey-4,10,8))hurtPlayer(e.dmg,e.x);
  if(e.hitWall||e.ground||e.timer<=0){e.state=3;e.timer=0.6;e.atkCd=1.5;e.vx*=0.3;e.vy*=0.3}
 }else{
  e.vx=approach(e.vx,0,200*d);e.vy=approach(e.vy,0,200*d);e.timer-=d;
  if(e.timer<=0)e.state=0;
 }
}
function bossPick(e){
 const opts=e.phase===2?[1,4,6,9]:[1,4,6];
 let s=pick(opts);
 let g=0;
 while(s===e.lastPat&&g<6){s=pick(opts);g++}
 e.lastPat=s;
 e.dir=P.x>=e.x?1:-1;
 e.state=s;
 e.timer=s===1?0.6:s===4?0.7:s===6?0.75:0.9;
 e.cnt=0;
 sfx('windup');
}
function aiBoss(e,d){
 const dirTo=P.x>=e.x?1:-1;
 if(e.phase===1&&e.hp<e.mhp*0.5){e.phase=2;e.state=0;e.timer=1.1;shake=9;sfx('roar');burst(e.x,e.y-18,40,180,0.8,'#ff4d4d',2,0);toast('부장님: “아직 신문 2면이야”');say(e,'“노크 한 번만 더 해 봐”',2)}
 switch(e.state){
  case 0:
   e.vx=0;e.dir=dirTo;e.timer-=d;
   if(e.timer<=0)bossPick(e);
   break;
  case 1:
   e.vx=0;e.timer-=d;
   if(e.timer<=0){e.state=2;e.vy=-430;e.vx=clamp((P.x-e.x)*1.1,-170,170);e.cnt=0.12;e.ground=false;sfx('bjump')}
   break;
  case 2:
   e.cnt-=d;
   if(e.cnt<=0&&e.ground){
    shake=Math.max(shake,7);hitstop=Math.max(hitstop,0.06);sfx('slam');
    burst(e.x,e.y-2,18,120,0.5,'#90a6b4',2,0);
    const sp2=e.phase===2?165:130;
    fireEBolt(e.x-14,e.y,-sp2,0,e.dmg*0.8,1);
    fireEBolt(e.x+14,e.y,sp2,0,e.dmg*0.8,1);
    if(Math.abs(P.x-e.x)<24&&P.y>e.y-26)hurtPlayer(e.dmg*1.1,e.x);
    e.vx=0;e.state=3;e.timer=0.7;
   }
   break;
  case 3:
   e.vx=0;e.timer-=d;
   if(e.timer<=0){e.state=0;e.timer=e.phase===2?0.45:0.75}
   break;
  case 4:
   e.vx=0;e.dir=dirTo;e.timer-=d;
   if(e.timer<=0){
    const n=e.phase===2?7:5,base=Math.atan2((P.y-9)-(e.y-24),P.x-e.x);
    for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*0.3;fireEBolt(e.x+e.dir*10,e.y-24,Math.cos(a)*135,Math.sin(a)*135,e.dmg*0.6,0)}
    sfx('ebolt');shake=Math.max(shake,3);
    e.cnt++;
    if(e.phase===2&&e.cnt<2){e.timer=0.5}else{e.state=5;e.timer=0.6}
   }
   break;
  case 5:
   e.vx=0;e.timer-=d;
   if(e.timer<=0){e.state=0;e.timer=e.phase===2?0.45:0.75}
   break;
  case 6:
   e.vx=0;e.timer-=d;
   if(e.timer<=0){e.state=7;e.timer=0.6;e.vx=e.dir*270;sfx('bdash')}
   break;
  case 7:
   e.timer-=d;e.vx=e.dir*270;
   if(hitsPlayer(e.x-14,e.y-34,28,34))hurtPlayer(e.dmg*1.2,e.x);
   if(e.hitWall){e.state=8;e.timer=1.2;e.vx=0;shake=Math.max(shake,7);hitstop=Math.max(hitstop,0.07);sfx('slam');burst(e.x+e.dir*12,e.y-18,20,140,0.6,'#90a6b4',2,200)}
   else if(e.timer<=0){e.state=3;e.timer=0.5;e.vx=0}
   break;
  case 8:
   e.vx=0;e.timer-=d;
   if(e.timer<=0){e.state=0;e.timer=0.5}
   break;
  default:
   e.vx=0;e.timer-=d;
   if(e.timer<=0){
    for(let k=0;k<2;k++){const b=mkEnemy(2,e.x+(k?40:-40),e.y-50,-1,2);b.awake=true;b.aggro=true;b.hp=Math.round(b.hp*0.7);b.mhp=b.hp;enemies.push(b);burst(b.x,b.y,10,80,0.4,'#75a6c7',2,0)}
    sfx('roar');e.state=3;e.timer=0.6;
   }
 }
}
function updateEnemy(e,d){
 if(e.dead)return;
 if(e.aggro&&!e.said){e.said=true;if(barkCd<=0&&Math.random()<0.7){barkCd=0.6;say(e,pick(LINES[e.type]),1.5)}}
 if(e.burn>0){
  e.burn-=d;e.burnT-=d;
  if(Math.random()<0.25)sp(e.x+rnd(-4,4),e.y-e.h*0.6,rnd(-8,8),-40,0.3,'#ff9f3a',2,-80);
  if(e.burnT<=0){
   e.burnT=0.4;
   const bd=e.type===4?3:Math.max(2,Math.round(4*S.atk));
   e.hp-=bd;e.flash=0.05;addText(e.x,e.y-e.h-2,bd,'#ff9f3a',false);
   if(e.hp<=0){killEnemy(e,false);return}
  }
 }
 if(!e.awake){
  if(!P.dead&&Math.abs(e.x-P.x)<120&&Math.abs(e.y-P.y)<64)e.awake=true;else return;
 }
 e.t+=d;
 if(e.flash>0)e.flash-=d;
 if(e.atkCd>0)e.atkCd-=d;
 if(e.stun>0){
  e.stun-=d;e.vx=approach(e.vx,0,500*d);
  if(e.fly)e.vy=approach(e.vy,0,300*d);
  moveEnt(e,d,!e.fly);
  return;
 }
 switch(e.type){
  case 0:aiMelee(e,d,MC[0]);break;
  case 1:aiArcher(e,d);break;
  case 2:aiBat(e,d);break;
  case 3:aiMelee(e,d,MC[3]);break;
  default:aiBoss(e,d);
 }
 moveEnt(e,d,!e.fly);
 if(e.room>=0){
  const rr=rooms[e.room];
  if(rr.locked){
   const lo=(rr.x0+1)*TS+e.w*0.5,hi=(rr.x0+rr.w-1)*TS-e.w*0.5;
   if(e.x<lo){e.x=lo;if(e.vx<0)e.vx=0}else if(e.x>hi){e.x=hi;if(e.vx>0)e.vx=0}
  }
 }
 if(!e.fly&&e.y>=(LH-1)*TS-1)killEnemy(e,true);
}
function updateBossBar(){
 if(bossRef===null||bossRef.dead)return;
 const pct=Math.max(0,Math.round(bossRef.hp/bossRef.mhp*100));
 if(pct!==lastBossPct){lastBossPct=pct;$('bossFill').style.width=pct+'%'}
}
