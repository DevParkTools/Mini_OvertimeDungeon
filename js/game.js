'use strict';
function rnd(a,b){return a+Math.random()*(b-a)}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function approach(v,t,d){return v<t?Math.min(v+d,t):Math.max(v-d,t)}
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function wpick(w){let s=0;for(let i=0;i<w.length;i++)s+=w[i];let r=Math.random()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return 0}
function fixUnlocks(){
 if(DIFF[save.diff].req>save.wins)save.diff=0;
 if(WP[save.wpn].req>Math.max(1,save.best))save.wpn=0;
}
function writeSet(){try{localStorage.setItem(SET_KEY,JSON.stringify(SET))}catch(e){}}
function upCost(i){return Math.round(UPS[i].c*(1+save.up[i]*0.8))}
function mtof(m){return 440*Math.pow(2,(m-69)/12)}
function deg(sc,i){return sc[i%sc.length]+12*Math.floor(i/sc.length)}
function setTrack(i){
 if(AU.track===i)return;
 AU.track=i;AU.step=0;
 if(i>=0)AU.lead=genLead(TRACKS[i]);
 if(AU.ctx)AU.next=AU.ctx.currentTime+0.08;
}
function pollHeld(){
 pollPad();
 for(let i=0;i<NAMES.length;i++){
  const n=NAMES[i],cs=ACT[n];
  let h=tHeld[n]||padNow[n];
  for(let j=0;j<cs.length;j++){if(keyState[cs[j]]){h=true;break}}
  held[n]=h;
 }
}
function edgeClear(){for(let i=0;i<NAMES.length;i++)edge[NAMES[i]]=false}
function makeVig(){
 vig=document.createElement('canvas');vig.width=VW;vig.height=VH;
 const g=vig.getContext('2d');
 const r=Math.hypot(VW,VH)*0.5;
 const gr=g.createRadialGradient(VW/2,VH/2,r*0.45,VW/2,VH/2,r);
 gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0.6)');
 g.fillStyle=gr;g.fillRect(0,0,VW,VH);
}
function hexRgb(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
function makeBG(p,seed){
 const far=document.createElement('canvas');far.width=256;far.height=352;
 let g=far.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,352);gr.addColorStop(0,p.bg0);gr.addColorStop(1,p.bg1);
 g.fillStyle=gr;g.fillRect(0,0,256,352);
 g.fillStyle=p.far;
 for(let i=0;i<4;i++){
  const x=i*64+10,h=(140+hash(i,seed)*130)|0;
  g.fillRect(x,352-h,22,h);
  g.fillRect(x-4,352-h,30,6);
  g.fillRect(x+30,352-h+30,14,6);
 }
 g.globalAlpha=0.3;g.fillStyle=p.glow;
 for(let i=0;i<7;i++){g.fillRect(((hash(i,seed+3)*240)|0),((60+hash(i,seed+9)*180)|0),3,5)}
 g.globalAlpha=1;
 const near=document.createElement('canvas');near.width=256;near.height=352;
 g=near.getContext('2d');
 g.fillStyle=p.near;
 for(let i=0;i<2;i++){
  const x=20+i*128;
  g.fillRect(x,0,28,352);g.fillStyle=p.far;g.fillRect(x-3,0,34,8);g.fillRect(x-3,330,34,22);g.fillRect(x+2,0,2,352);g.fillStyle=p.near;
 }
 g.fillStyle=p.far;
 for(let i=0;i<6;i++){const x=((hash(i,seed+21)*240)|0),l=40+((hash(i,seed+5)*100)|0);g.fillRect(x,0,1,l);g.fillRect(x-1,l,3,3)}
 return{far:far,near:near};
}
function gt(tx,ty){if(tx<0||tx>=LW||ty<0)return 1;if(ty>=LH)return 0;return grid[ty*LW+tx]}
function st(tx,ty,v){if(tx>=0&&tx<LW&&ty>=0&&ty<LH)grid[ty*LW+tx]=v}
function addPlat(r,a,b,row){
 let n=0;
 for(let tx=a;tx<=b;tx++){if(gt(tx,row)===0){st(tx,row,2);n++}}
 if(n>0)r.plats.push({a:a,b:b,row:row});
}
function addStack(r,cx0,dir,tiers,baseRow){
 let top=null;
 const lo=r.x0+3,hi=r.x0+r.w-4;
 for(let j=0;j<tiers;j++){
  let a=cx0-5+4*j,b=a+5;
  if(dir<0){const a2=2*cx0-b,b2=2*cx0-a;a=a2;b=b2}
  if(a<lo){b+=lo-a;a=lo}
  if(b>hi){a-=b-hi;b=hi}
  const row=baseRow-3*j;
  addPlat(r,a,b,row);
  top={a:a,b:b,row:row};
 }
 return top;
}
function groundSpot(r){
 for(let k=0;k<14;k++){
  const tx=ri(r.x0+5,r.x0+r.w-6);
  for(let ty=14;ty<LH;ty++){
   const t=gt(tx,ty);
   if(t===1||t===2)return{tx:tx,ty:ty};
   if(t===3)break;
  }
 }
 return{tx:r.x0+5,ty:GR};
}
function makeElite(e){
 e.elite=true;e.hp=e.mhp=Math.round(e.mhp*2.4);e.dmg=Math.round(e.dmg*1.25);e.spd*=1.12;
}
function newRun(){return{diff:save.diff,coreb:0,stage:0,kills:0,cores:0,time:0,rooms:0,atk:0,hp:0,spd:0,crit:0,arrow:0,hits:0,combo:0,comboT:0,win:false,gs:-1}}
function nextHid(){return hidCtr++}
function calcStats(){
 S.mhp=100+12*save.up[0]+run.hp;
 S.atk=1+0.08*save.up[1]+run.atk;
 S.spd=1+0.03*save.up[2]+run.spd;
 S.heals=2+save.up[3];
 S.crit=0.05+0.04*save.up[4]+run.crit;
 S.core=1+0.12*save.up[5]+run.coreb;
 S.reg=1+0.12*save.up[6]+run.arrow;
}
function say(o,t,dur){
 let b=null;
 for(let i=0;i<bubs.length;i++){if(bubs[i].on&&bubs[i].o===o){b=bubs[i];break}}
 if(!b){for(let i=0;i<bubs.length;i++){if(!bubs[i].on){b=bubs[i];break}}}
 if(!b)b=bubs[0];
 tx.font=BFONT;
 b.on=true;b.o=o;b.s=t;b.w=Math.ceil(tx.measureText(t).width)+8;b.l=b.m=dur;
}
function confetti(x,y,n){for(let i=0;i<n;i++){const a=-1.57+rnd(-1.3,1.3),v=rnd(60,180);sp(x,y,Math.cos(a)*v,Math.sin(a)*v,rnd(0.7,1.2),CONF[(Math.random()*5)|0],2,260)}}
function sp(x,y,vx,vy,l,c,s,g){const p=parts[pi];pi=(pi+1)%parts.length;p.on=true;p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.l=l;p.m=l;p.s=s;p.g=g;p.c=c}
function bankCore(v){
 coreAcc+=v*S.core*DIFF[run.diff].core;
 while(coreAcc>=1){coreAcc-=1;save.cores++;run.cores++}
 saveDirty=true;
}
function dropCores(x,y,n,v){
 for(let k=0;k<n;k++){
  let p=null;
  for(let i=0;i<picks.length;i++){if(!picks[i].on){p=picks[i];break}}
  if(p===null){bankCore(v);continue}
  p.on=true;p.kind=0;p.x=x;p.y=y;p.vx=rnd(-70,70);p.vy=rnd(-190,-80);p.age=0;p.v=v;p.mag=false;
 }
}
function moveEnt(e,dt,grav){
 e.hitWall=false;
 if(grav){e.vy+=GRAV*dt*(e.vy>0?1.12:1)*((e===P&&held.jump&&e.vy>-70&&e.vy<70)?0.62:1);if(e.vy>MAXFALL)e.vy=MAXFALL}
 const hw=e.w*0.5;
 let nx=e.x+e.vx*dt;
 const t0=Math.floor((e.y-e.h+0.01)/TS),t1=Math.floor((e.y-0.01)/TS);
 if(e.vx>0){
  const tr=Math.floor((nx+hw)/TS);
  for(let ty=t0;ty<=t1;ty++){if(solidAt(tr,ty)){nx=tr*TS-hw-0.001;e.vx=0;e.hitWall=true;break}}
 }else if(e.vx<0){
  const tl=Math.floor((nx-hw)/TS);
  for(let ty=t0;ty<=t1;ty++){if(solidAt(tl,ty)){nx=(tl+1)*TS+hw+0.001;e.vx=0;e.hitWall=true;break}}
 }
 e.x=nx;
 const py=e.y;
 let ny=e.y+e.vy*dt;
 const c0=Math.floor((e.x-hw+0.01)/TS),c1=Math.floor((e.x+hw-0.01)/TS);
 e.ground=false;
 if(e.vy>=0){
  const br=Math.floor(ny/TS);
  let land=false;
  for(let tx=c0;tx<=c1;tx++){
   const t=gt(tx,br);
   if((t===1||t===4||(t===2&&e.drop<=0))&&py<=br*TS+0.01){land=true;break}
  }
  if(land){ny=br*TS;e.vy=0;e.ground=true}
 }else{
  const tr=Math.floor((ny-e.h)/TS);
  for(let tx=c0;tx<=c1;tx++){if(solidAt(tx,tr)){ny=(tr+1)*TS+e.h+0.001;e.vy=0;break}}
 }
 e.y=ny;
}
function groundAhead(e,dir){
 const t=gt(Math.floor((e.x+dir*(e.w*0.5+3))/TS),Math.floor((e.y+2)/TS));
 return t===1||t===2||t===4;
}
function setState(s){
 state=s;
 const pl=s==='play';
 touchEl.classList.toggle('on',touchShown()&&pl);
 topBtns.classList.toggle('on',pl||s==='pause');
}
function hideScr(){showScr('')}
function banner(a,b){const el=$('banner');el.innerHTML='<div class="b1">'+a+'</div><div class="b2">'+b+'</div>';el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
function fmtTime(s){const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+(r<10?'0':'')+r}
function pauseGame(){if(state!=='play')return;setState('pause');showScr('scPause')}
function resumeGame(){if(state!=='pause')return;hideScr();setState('play')}
function toHub(){setState('title');buildHub();showScr('scHub');setTrack(0);$('bossBar').classList.remove('on');lockInput=false}
function rankOf(o){return RANKS[Math.min(5,Math.floor((o.kills|0)/40)+((o.wins|0)>0?1:0))]}
function pipsHtml(b,w){let h='<span class="pips">';for(let i=1;i<=4;i++)h+='<span class="pip'+(i===4?' boss':'')+((b|0)>=i?' on':'')+'"></span>';return h+'</span>'}
function buildHub(){
 if(slot<0)return;
 fixUnlocks();
 {const td=new Date().toDateString();if(save.day!==td){save.day=td;save.cores+=50;writeSave();dayMsg='<div class="prog">📅 오늘의 용역비 <b style="color:#ffd36b">+50</b></div>'}}
 $('hubTitle').textContent='💼 '+rankOf(save)+' · 슬롯 '+(slot+1);
 updateTitleInfo();
 const ds=$('diffSeg');ds.innerHTML='';
 for(let i=0;i<DIFF.length;i++){
  const d=DIFF[i],lock=d.req>save.wins;
  segBtn(ds,d.n,lock?'클리어 '+d.req+'회 필요':'용역비 ×'+d.core,save.diff===i,lock,()=>{save.diff=i;writeSave();buildHub()});
 }
 const ws=$('wpnSeg');ws.innerHTML='';
 for(let i=0;i<WP.length;i++){
  const w=WP[i],lock=w.req>Math.max(1,save.best);
  segBtn(ws,w.n,lock?'STAGE '+w.req+' 도달 필요':w.d,save.wpn===i,lock,()=>{save.wpn=i;writeSave();buildHub()});
 }
}
function chipsHtml(a){let h='<div class="chips">';for(let i=0;i<a.length;i++)h+='<div class="chip"><span>'+a[i][0]+'</span><b>'+a[i][1]+'</b><small>'+a[i][2]+'</small></div>';return h+'</div>'}
function cheapUp(){let best=-1,bc=1e9;for(let i=0;i<UPS.length;i++){if(save.up[i]>=UPS[i].max)continue;const c=upCost(i);if(c<bc){bc=c;best=i}}return best<0?0:bc}
function upgradeReady(){const c=cheapUp();return c>0&&save.cores>=c}
function progHtml(){
 const c=cheapUp();
 if(c<=0)return '';
 if(save.cores>=c)return '<div class="prog">✨ 강화할 수 있어요! <b style="color:#ffd36b">영구 강화</b>에서 능력을 올리세요</div>';
 const pc=Math.round(save.cores/c*100);
 return '<div class="prog">다음 강화까지 <b style="color:#ffd36b">◆ '+(c-save.cores)+'</b><div class="bar"><i style="width:'+pc+'%"></i></div></div>';
}
function quitRun(){hideScr();setState('dead');onDeath(true)}
function breakBarrel(b){
 if(!b.on)return;
 b.on=false;
 blast(b.x,b.y-6,40,24*S.atk,false,true);
}
function blast(x,y,r,dmg,burn,hurtP){
 sfx('boom');shake=Math.max(shake,6);hitstop=Math.max(hitstop,0.05);
 burst(x,y,22,170,0.45,'#ff9f3a',3,60);burst(x,y,12,120,0.5,'#ffe066',2,0);burst(x,y,10,60,0.7,'#5a4a4a',3,-40);
 const r2=r*r;
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i];
  if(e.dead)continue;
  const dx=e.x-x,dy=(e.y-e.h*0.5)-y;
  if(dx*dx+dy*dy<r2){
   hitEnemy(e,dmg,dx>=0?1:-1,e.type===4?0:200,0.35,0.03,2);
   if(burn){e.burn=3;e.burnT=0.4}
  }
 }
 for(let i=0;i<barrels.length;i++){
  const b=barrels[i];
  if(!b.on||b.fuse>0)continue;
  const dx=b.x-x,dy=(b.y-6)-y;
  if(dx*dx+dy*dy<r2)b.fuse=0.12;
 }
 if(hurtP&&!P.dead){
  const dx=P.x-x,dy=(P.y-9)-y;
  if(dx*dx+dy*dy<r2)hurtPlayer(S.mhp*0.14,x);
 }
}
function updatePlayer(d){
 P.anim+=d;
 if(P.inv>0)P.inv-=d;if(P.rinv>0)P.rinv-=d;if(P.hurt>0)P.hurt-=d;if(P.rcd>0)P.rcd-=d;if(P.shcd>0)P.shcd-=d;if(P.shanim>0)P.shanim-=d;
 if(P.coy>0)P.coy-=d;if(P.jb>0)P.jb-=d;if(P.ab>0)P.ab-=d;if(P.rlb>0)P.rlb-=d;if(P.sb>0)P.sb-=d;if(P.hb>0)P.hb-=d;if(P.drop>0)P.drop-=d;if(P.ct>0)P.ct-=d;if(P.sq>0)P.sq-=d;
 if(P.pd>0)P.pd-=d;if(P.pdc>0)P.pdc-=d;if(P.kcd>0)P.kcd-=d;if(P.kb>0)P.kb-=d;
 if(P.dh>P.hp)P.dh=Math.max(P.hp,P.dh-30*d);else P.dh=P.hp;
 if(P.ammo<S.ammoMax){P.ammoT+=d*S.reg;if(P.ammoT>=1){P.ammoT=0;P.ammo++}}
 if(P.dead){P.vx=approach(P.vx,0,300*d);moveEnt(P,d,true);return}
 const lk=lockInput;
 const dirIn=lk?0:((held.right?1:0)-(held.left?1:0));
 const rolling=P.roll>0;
 if(P.ground)P.coy=0.12;
 if(rolling){
  P.roll-=d;P.vx=P.face*190;
  P.dustT-=d;if(P.dustT<=0){P.dustT=0.05;sp(P.x-P.face*4,P.y-1,rnd(-10,10),rnd(-20,-5),0.25,'#90a6b4',1,0)}
  if(P.roll<=0){P.rcd=0.12;P.vx*=0.4}
 }else if(P.hurt>0){
  P.vx=approach(P.vx,0,400*d);
 }else if(P.atk>0){
  P.vx=approach(P.vx,0,(P.ground?700:200)*d);
 }else{
  P.vx=approach(P.vx,dirIn*124*S.spd,(P.ground?1750:1000)*d);
  if(dirIn!==0)P.face=dirIn;
 }
 if(P.atk>0){
  playerAttackHit();
  P.atk-=d;
  if(P.atk<=0){P.atk=0;P.ct=0.3}
 }
 if(SET.assist&&held.atk&&!lk&&P.ab<=0&&P.atk<=0&&P.hurt<=0)P.ab=0.05;
 if(!lk&&P.rlb>0&&P.rcd<=0&&!rolling&&P.hurt<=0)startRoll(dirIn);
 const rolling2=P.roll>0;
 if(!lk&&P.ab>0&&!rolling2&&P.hurt<=0&&(P.atk<=0||P.atk<P.adur*0.5))startAttack(dirIn);
 if(!lk&&P.jb>0&&!rolling2&&P.hurt<=0&&P.atk<=0){
  const under=gt(Math.floor(P.x/TS),Math.floor((P.y+1)/TS));
  if(P.ground&&held.down&&under===2){P.drop=0.22;P.jb=0;P.ground=false;P.y+=1}
  else if(P.ground||P.coy>0){
   P.vy=-JUMPV;P.coy=0;P.jb=0;P.jcut=false;P.ground=false;
   sfx('jump');burst(P.x,P.y-1,4,40,0.25,'#90a6b4',1,0);
  }
 }
 if(P.vy<-140&&!held.jump&&!P.jcut){P.vy*=0.5;P.jcut=true}
 if(!lk&&(held.shoot||P.sb>0)&&P.shcd<=0&&P.ammo>=1&&!rolling2&&P.hurt<=0&&P.atk<=0){
  let ay=0;
  if(held.up)ay=-0.6;else if(held.down&&!P.ground)ay=0.6;
  else if(SET.assist){const tg=nearEnemy(230,70,true);if(tg)ay=clamp(((tg.y-tg.h*0.5)-(P.y-11))/(Math.abs(tg.x-P.x)+1),-0.6,0.6)}
  fireArrow(P.x+P.face*8,P.y-11,P.face*340,ay*340,11*S.atk);
  P.ammo--;P.shcd=0.34;P.shanim=0.16;P.sb=0;P.vx-=P.face*25;
  sfx('shoot');sp(P.x+P.face*10,P.y-11,P.face*30,rnd(-10,10),0.12,'#ffe9a8',1,0);
 }
 if(P.kb>0&&!lk&&!rolling2&&P.hurt<=0&&P.kcd<=0){
  P.kb=0;
  if(throwBomb()){P.kcd=6*(1-0.08*save.up[7]);sfx('throw');P.shanim=0.16}
 }
 if(P.hb>0){
  P.hb=0;
  if(!lk&&!rolling2&&P.heals>0&&P.hp<P.mhp){
   P.heals--;P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*0.45));P.dh=P.hp;
   sfx('heal');burst(P.x,P.y-9,14,70,0.6,'#6dffa0',2,-60);say(P,'생수 마시는 중',1.4);
   addText(P.x,P.y-26,Math.round(P.mhp*0.45),'#6dffa0',false);
  }
 }
 const pvy=P.vy,was=P.ground;
 moveEnt(P,d,true);
 if(P.ground&&!was&&pvy>220){P.sq=0.1;sfx('land');burst(P.x,P.y-1,5,50,0.25,'#90a6b4',1,0)}
 if(P.ground){P.safeT+=d;if(P.safeT>0.3&&groundAhead(P,1)&&groundAhead(P,-1)){P.safeX=P.x;P.safeY=P.y}}else P.safeT=0;
 if(P.y>=(LH-1)*TS-1){
  P.x=P.safeX;P.y=P.safeY;P.vx=0;P.vy=0;P.hurt=0;
  const wasInv=P.inv;
  hurtPlayer(P.mhp*0.12,P.x,true);
  P.x=P.safeX;P.y=P.safeY;P.vx=0;P.vy=0;
  if(wasInv>0)P.inv=Math.max(P.inv,0.6);
 }
 for(let i=0;i<chests.length;i++){
  const c=chests[i];
  if(!c.open&&Math.abs(P.x-c.x)<12&&Math.abs(P.y-c.y)<14)openChest(c);
 }
 if(portal.on&&!lockInput&&Math.abs(P.x-portal.x)<14&&Math.abs(P.y-portal.y)<20){
  lockInput=true;fadeDir=1;pendingStage=true;sfx('portal');
 }
}
function updateBolts(d){
 for(let i=0;i<ebolts.length;i++){
  const b=ebolts[i];
  if(!b.on)continue;
  b.l-=d;b.x+=b.vx*d;b.y+=b.vy*d;
  if(b.l<=0){b.on=false;continue}
  const tx=Math.floor(b.x/TS);
  if(b.k===1){
   const ahead=Math.floor((b.x+(b.vx>0?6:-6))/TS);
   if(solidAt(ahead,Math.floor((b.y-4)/TS))||!(gt(tx,Math.floor((b.y+2)/TS))===1||gt(tx,Math.floor((b.y+2)/TS))===2)){b.on=false;burst(b.x,b.y-4,5,60,0.3,'#ff9f6e',1,0);continue}
   if(hitsPlayer(b.x-6,b.y-10,12,10)){hurtPlayer(b.dmg,b.x);b.on=false}
  }else{
   if(solidAt(tx,Math.floor(b.y/TS))){b.on=false;burst(b.x,b.y,4,60,0.25,'#ff6b5a',1,0);continue}
   if(hitsPlayer(b.x-3,b.y-3,6,6)){hurtPlayer(b.dmg,b.x);b.on=false;burst(b.x,b.y,6,80,0.3,'#ff6b5a',1,0)}
  }
 }
}
function updatePicks(d){
 for(let i=0;i<picks.length;i++){
  const p=picks[i];
  if(!p.on)continue;
  p.age+=d;
  const dx=P.x-p.x,dy=(P.y-8)-p.y,ds=dx*dx+dy*dy;
  if(!P.dead&&p.age>0.35&&ds<(p.kind===0?3600:900)){
   const dist=Math.sqrt(ds)||1;
   p.vx=dx/dist*270;p.vy=dy/dist*270;p.mag=true;
  }else if(!p.mag){
   p.vy+=700*d;
  }
  p.x+=p.vx*d;p.y+=p.vy*d;
  if(!p.mag&&p.vy>0){
   const t=gt(Math.floor(p.x/TS),Math.floor((p.y+3)/TS));
   if(t===1||t===2||t===4){p.y=Math.floor((p.y+3)/TS)*TS-3;p.vy*=-0.35;p.vx*=0.6;if(Math.abs(p.vy)<30)p.vy=0}
  }
  if(!P.dead&&ds<80){
   p.on=false;
   if(p.kind===0){bankCore(p.v);sfx('pickup')}
   else{P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*0.15));P.dh=Math.max(P.dh,P.hp);sfx('heal');burst(P.x,P.y-9,8,60,0.4,'#ff7aa0',2,-40)}
  }
  if(p.age>40)p.on=false;
 }
}
function finishRun(){
 if(P.dead)onDeath(false);else onWin();
}
function hint(id,t){
 if(save.runs>0||hintDone[id]||hintCd>0||Match.playing)return;
 hintDone[id]=true;hintCd=3;toast(t);
}
function tutorial(dt){
 if(hintCd>0)hintCd-=dt;
 if(save.runs>0||P.dead)return;
 const tc=touchShown();
 if(run.time>4)hint('jump',tc?'⤴ 점프 버튼으로 뛰어넘으세요':'⤴ Space로 점프합니다');
 if(!hintDone.atk){for(let i=0;i<enemies.length;i++){const e=enemies[i];if(!e.dead&&e.awake&&e.type!==4){hint('atk',tc?'⚔ 공격 버튼을 누르고 있으면 계속 공격합니다':'⚔ J로 공격, L로 돌진합니다');break}}}
 if(P.hp<P.mhp*0.45&&P.heals>0)hint('heal',tc?'🚰 체력이 부족합니다. 생수 버튼을 누르세요':'🚰 체력이 부족합니다. H로 생수를 마시세요');
 const r=P.rm>=0?rooms[P.rm]:null;
 if(r&&r.cleared&&r.lockable&&r.t!=='exit')hint('go','🚪 문이 열렸습니다 → 오른쪽');
}
function stepGame(dt){
 if(hitstop>0){hitstop-=dt;return}
 shake=Math.max(0,shake-dt*28);
 let ts=1;
 if(slowT>0){slowT-=dt;ts=0.3}
 const d=dt*ts;
 if(endT>0){endT-=dt;if(endT<=0){endT=0;finishRun();return}}
 if(!P.dead)run.time+=dt;
 tutorial(dt);
 if(giftT>0){giftT-=dt;if(giftT<=0&&!P.dead&&state==='play')openChoice(0,true)}
 if(barkCd>0)barkCd-=dt;
 for(let i=0;i<bubs.length;i++){const b=bubs[i];if(b.on){b.l-=dt;if(b.l<=0)b.on=false}}
 if(run.comboT>0){run.comboT-=dt;if(run.comboT<=0)run.combo=0}
 if(flashRed>0)flashRed-=dt;
 if(fadeDir!==0){
  fade=clamp(fade+fadeDir*dt*2.2,0,1);
  if(fadeDir<0&&fade<=0){fadeDir=0}
  else if(fadeDir>0&&fade>=1){
   fadeDir=0;
   if(pendingStage){
    pendingStage=false;
    const bonus=20+10*curStage;
    bankCore(bonus);
    openChoice(bonus);
    return;
   }
  }
 }
 updatePlayer(d);
 if(!P.dead)updateRoomLogic();
 for(let i=0;i<enemies.length;i++)updateEnemy(enemies[i],d);
 updateArrows(d);updateBolts(d);updateBombs(d);updatePicks(d);updateParts(d);
 updateCam(d);updateBossBar();
}
function R(x,y,w,h,c){cx.fillStyle=cf?'#fff':c;cx.fillRect(x|0,y|0,w,h)}
function gbuild(){GAW=GA.width;GAH=GA.height;
 const mk=(fl,wh)=>{const c=document.createElement('canvas');c.width=GAW;c.height=GAH;const g=c.getContext('2d');if(fl){g.translate(GAW,0);g.scale(-1,1)}g.drawImage(GA,0,0);if(wh){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,GAW,GAH)}return c};
 GAF=mk(true,false);GW=mk(false,true);GWF=mk(true,true);GOK=true;
 if(lv&&LW>1)renderLevel(PAL[curStage]);
}
function gt2(g,n,x,y){const m=GM[n];if(!m)return;g.drawImage(GA,m[0],m[1],m[2],m[3],x+8+m[4],y+8+m[5],m[2],m[3])}
function glyph(dg,x,y,c,s){
 const m=GL[dg];
 cx.fillStyle=c;
 for(let i=0;i<15;i++){if((m>>(14-i))&1)cx.fillRect(x+(i%3)*s,y+((i/3)|0)*s,s,s)}
}
function bang(x,y){R(x-1,y,2,5,'#ffdd55');R(x-1,y+7,2,2,'#ffdd55')}
function frame(ts){
 requestAnimationFrame(frame);
 const real=Math.min(0.05,Math.max(0,(ts-last)/1000));
 last=ts;
 if(state==='play'){
  pollInput();
  acc+=real;
  let n=0;
  while(acc>=STEP&&n<8){stepGame(STEP);acc-=STEP;n++}
  if(n>=8)acc=0;
 }else{
  pollPad();
  if(edge.jump){if(state==='pause')resumeGame();else if(state==='title'&&$('scTitle').classList.contains('show'))$('bStart').click()}
  edgeClear();acc=0
 }
 tAnim+=real;
 saveTimer+=real;
 if(saveDirty&&saveTimer>2){writeSave();saveDirty=false;saveTimer=0}
 render();
}
