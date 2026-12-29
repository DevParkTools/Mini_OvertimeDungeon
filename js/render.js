'use strict';
function fontFor(z){return FNT[z]||(FNT[z]='700 '+z+'px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif')}
function ptext(t,x,y,z,c,al,bl,st,a){if(tqn>=TQ.length)return;const q=TQ[tqn++];q.s=t;q.x=x;q.y=y;q.z=z;q.c=c;q.al=al;q.bl=bl;q.st=st;q.a=a}
function flushText(ga){
 if(tqn===0&&tqPrev===0)return;
 tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,tcv.width,tcv.height);
 tx.setTransform(KK,0,0,KK,0,0);tx.lineJoin='round';
 for(let i=0;i<tqn;i++){
  const q=TQ[i];
  tx.globalAlpha=q.a*ga;tx.font=fontFor(q.z);tx.textAlign=q.al;tx.textBaseline=q.bl;
  if(q.st>0){tx.lineWidth=q.st;tx.strokeStyle='#000';tx.strokeText(q.s,q.x,q.y)}
  tx.fillStyle=q.c;tx.fillText(q.s,q.x,q.y);
 }
 tx.globalAlpha=1;tqPrev=tqn;tqn=0;
}
function layout(){
 const W=window.innerWidth,H=window.innerHeight;
 const portrait=H>W;
 const ts=SET.ts;
 const u=clamp(Math.min(W/8.4,H/6),38,64)*ts;
 touchEl.style.setProperty('--u',u+'px');
 touchEl.style.height=Math.round(u*3.6)+'px';
 touchEl.style.opacity=SET.op;
 touchEl.classList.toggle('lefty',SET.lefty);
 touchEl.classList.toggle('joyon',SET.joy);
 let ctrlH=0;
  const aw=W,ah=H-ctrlH;
 const dpr=window.devicePixelRatio||1;
 const awD=Math.floor(aw*dpr),ahD=Math.floor(ah*dpr);
 let k;
 if(aw>=ah){
  const t=SET.res==='max'?340:SET.res==='std'?300:220;
  k=Math.max(2,Math.round(ahD/t));
 }else{
  const t=SET.res==='max'?300:SET.res==='std'?270:230;
  k=Math.max(2,Math.round(awD/t),Math.ceil(ahD/560));
 }
 SC=k/dpr;
 VW=clamp(Math.floor(awD/k),160,960);
 VH=Math.max(100,Math.floor(ahD/k));
 cv.width=VW;cv.height=VH;
 cx.imageSmoothingEnabled=false;
 KK=Math.max(1,k*Math.min(1,DPQuality.ratio/dpr));tcv.width=Math.round(VW*KK);tcv.height=Math.round(VH*KK);
 const cw=VW*k/dpr,ch=VH*k/dpr;
 cv.style.width=cw+'px';cv.style.height=ch+'px';
 cv.style.left=Math.floor((aw-cw)/2)+'px';cv.style.top=Math.floor((ah-ch)/2)+'px';
 tcv.style.width=cw+'px';tcv.style.height=ch+'px';tcv.style.left=cv.style.left;tcv.style.top=cv.style.top;
 makeVig();
}
function renderLevel(p){
 lv=document.createElement('canvas');lv.width=LW*TS;lv.height=LH*TS;
 const si=PAL.indexOf(p);
 const g=lv.getContext('2d');
 for(let ty=0;ty<LH;ty++){
  for(let tx=0;tx<LW;tx++){
   const t=grid[ty*LW+tx],px=tx*TS,py=ty*TS;
   if(t===0){
    if(ty>=2&&GOK){g.globalAlpha=0;gt2(g,'t'+si+'_bk'+((tx*5+ty*3)&1),px,py);g.globalAlpha=1}
    else if(ty>=2){
     g.globalAlpha=0.55;g.fillStyle=p.back;g.fillRect(px,py,TS,TS);
     g.globalAlpha=0.35;g.fillStyle=p.bg1;
     const o=(tx+ty)&1;
     g.fillRect(px,py+7,TS,1);g.fillRect(px+(o?4:12),py,1,7);g.fillRect(px+(o?12:4),py+8,1,7);
     g.globalAlpha=1;
    }
    continue;
   }
   if(t===1){
    const up=gt(tx,ty-1)!==0&&gt(tx,ty-1)!==2&&gt(tx,ty-1)!==3;
    if(GOK){gt2(g,'t'+si+(up?'_wi':'_wt')+((tx*7+ty*3)&1),px,py);if(up){g.fillStyle='rgba(0,0,0,0.2)';g.fillRect(px,py,TS,TS)}}else{
    g.fillStyle=up?p.wallD:p.wall;g.fillRect(px,py,TS,TS);
    const o=(tx+ty)&1;
    g.fillStyle=p.wallD;g.fillRect(px,py+7,TS,1);g.fillRect(px,py+15,TS,1);
    g.fillRect(px+(o?4:12),py,1,7);g.fillRect(px+(o?12:4),py+8,1,7);
    g.fillStyle=p.wallL;
    for(let k=0;k<3;k++)g.fillRect(px+((hash(tx*7+k,ty)*13)|0),py+((hash(tx,ty*5+k)*13)|0),2,1);
    if(!up){
     g.fillStyle=p.top;g.fillRect(px,py,TS,2);
     g.fillStyle=p.acc;
     for(let i=0;i<4;i++){if(hash(tx*13+i,ty)>0.5)g.fillRect(px+i*4+1,py-1,1,1)}
    }
    }
    if(gt(tx,ty+1)===0){
     g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(px,py+14,TS,2);
     if(hash(tx,ty+99)>0.55){g.fillStyle=p.acc;g.globalAlpha=0.7;g.fillRect(px+3+((hash(tx,ty)*9)|0),py+TS,1,2+((hash(ty,tx)*7)|0));g.globalAlpha=1}
    }
    if(gt(tx-1,ty)===0){g.fillStyle=p.wallL;g.fillRect(px,py,1,TS)}
    if(gt(tx+1,ty)===0){g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(px+15,py,1,TS)}
   }else if(t===2){
    if(GOK){const l=gt(tx-1,ty)!==2,r=gt(tx+1,ty)!==2;gt2(g,'t'+si+(l?'_pl':r?'_pr':'_pm'),px,py-3);if(l&&r)gt2(g,'t'+si+'_pr',px,py-3)}else{
    g.fillStyle=p.plat;g.fillRect(px,py,TS,4);
    g.fillStyle=p.top;g.fillRect(px,py,TS,1);
    g.fillStyle='rgba(0,0,0,0.4)';g.fillRect(px,py+3,TS,1);
    g.fillStyle=p.wallD;
    if(gt(tx-1,ty)!==2)g.fillRect(px+1,py+4,2,3);
    if(gt(tx+1,ty)!==2)g.fillRect(px+13,py+4,2,3);
    }
   }else if(t===3){
    if(GOK)gt2(g,'t'+si+'_sp',px,py);else{
    g.fillStyle=p.wallD;g.fillRect(px,py+12,TS,4);
    for(let i=0;i<4;i++){
     g.fillStyle='#93a7b4';g.fillRect(px+i*4+1,py+8,2,8);g.fillRect(px+i*4,py+12,4,4);
     g.fillStyle='#e8f4fc';g.fillRect(px+i*4+1,py+6,1,3);
    }
    }
   }
  }
 }
 g.globalAlpha=1;
 const sol=(x,y)=>gt(x,y)===1;
 for(let ty=2;ty<LH;ty++)for(let tx=0;tx<LW;tx++)if(gt(tx,ty)!==1){const m=DPFX.aoMask(sol,tx,ty);if(m)g.drawImage(DPFX.ao(m),tx*TS,ty*TS)}
}
const rollR=new DPFX.Ribbon(14),wpR=new DPFX.Ribbon(10);
function addText(x,y,v,c,big){if(!SET.dmg)return;const t=texts[ti];ti=(ti+1)%texts.length;t.on=true;t.x=x;t.y=y;t.v=v;t.l=0.8;t.c=c;t.big=big}
function updateCam(d){
 const tx=P.x+P.face*30-VW/2,ty=P.y-VH*0.58+(P.vy>260?28:0);
 if(camSnap){camX=tx;camY=ty;camSnap=false}
 else{camX+=(tx-camX)*(1-Math.exp(-11*d));camY+=(ty-camY)*(1-Math.exp(-6*d))}
 camX=clamp(camX,0,Math.max(0,LW*TS-VW));
 if(VH>=LH*TS)camY=(LH*TS-VH)/2;else camY=clamp(camY,0,LH*TS-VH);
}
function gdraw(n,x,y,f,fl,sq){
 const m=GM[n];if(!GOK||!m)return false;
 const A=fl?(f<0?GWF:GW):(f<0?GAF:GA);
 const w=m[2],h=m[3];
 let sx=m[0],dx;
 if(f<0){sx=GAW-m[0]-w;dx=Math.round(x)-m[4]-w}else dx=Math.round(x)+m[4];
 let dy=Math.round(y)+m[5],dh=h;
 if(sq){dy+=sq;dh=h-sq}
 cx.drawImage(A,sx,m[1],w,dh,dx,dy,w,dh);
 return true;
}
function drawNum(n,x,y,c,s){
 n=Math.max(0,Math.floor(n));
 let digits=1,t=n;
 while(t>=10){t=(t/10)|0;digits++}
 let px=x+(digits-1)*4*s;
 for(let i=0;i<digits;i++){glyph(n%10,px,y,c,s);n=(n/10)|0;px-=4*s}
 return digits*4*s;
}
function drawBG(p,bg){
 const t=state==='title'?tAnim*14:0;
 const o1=-Math.floor(((camRX+t)*0.2)%256),o2=-Math.floor(((camRX+t)*0.5)%256);
 const y1=-Math.floor(camRY*0.5),y2=-Math.floor(camRY*0.7);
 for(let x=o1;x<VW;x+=256)cx.drawImage(bg.far,x,y1,256,352);
 for(let x=o2;x<VW;x+=256)cx.drawImage(bg.near,x,y2,256,352);
}
function drawHusk(e,x,y,f){
 const w=e.state===0&&Math.abs(e.vx)>5?(((e.t*8)|0)&1):0;
 if(gdraw(e.state===1?'h_s1':e.state===2?'h_s2':'h_w'+w,x,y,f,cf)){if(e.state===1)bang(x-1,y-41);return}
 R(x-4,y-6,3,6-w,'#2f3b43');R(x+1,y-6,3,5+w,'#2f3b43');
 R(x-5,y-1,4,1,'#151a1e');R(x+1,y-1,4,1,'#151a1e');
 R(x-5,y-13,10,8,'#d7dfe4');R(x-5,y-13,10,2,'#ffffff');R(x-1,y-12,2,6,'#c0392b');R(x-5,y-7,10,1,'#acb8c0');
 R(x-4,y-20,8,7,'#9bc27c');R(x-4,y-21,8,3,'#2a3136');
 R(x+(f>0?0:-3),y-17,3,2,'#ffffff');R(x+(f>0?1:-2),y-17,1,2,'#d82a2a');R(x+(f>0?0:-3),y-15,3,1,'#5f7685');
 if(e.state===1){R(x+f*2-(f>0?0:3),y-26,3,9,'#9bc27c');R(x+f*2-(f>0?1:4),y-33,6,7,'#ffffff');R(x+f*2-(f>0?0:3),y-31,4,1,'#8fa9bb');bang(x-1,y-41)}
 else if(e.state===2){R(x+(f>0?3:-14),y-12,11,3,'#9bc27c');R(x+(f>0?12:-18),y-16,6,8,'#ffffff');R(x+(f>0?13:-17),y-14,4,1,'#8fa9bb')}
 else R(x+(f>0?4:-9),y-12,5,3,'#9bc27c');
}
function drawArcher(e,x,y,f){
 const w=e.state===0&&Math.abs(e.vx)>5?(((e.t*8)|0)&1):0;
 if(gdraw(e.state===1?'a_s1':'a_w'+w,x,y,f,cf)){if(e.state===1){R(x+(f>0?1:-9),y-12,8,1,'#ff9f6e');bang(x-1,y-34)}return}
 R(x-3,y-7,2,7-w,'#3d4d57');R(x+1,y-7,2,6+w,'#3d4d57');
 R(x-4,y-14,8,7,'#6d9ebe');R(x-4,y-14,8,2,'#8cbdde');R(x-3,y-9,6,1,'#4c7997');
 R(x-3,y-20,6,6,'#f0d0b0');R(x-3,y-21,6,3,'#4c7997');
 R(x+(f>0?0:-3),y-18,2,2,'#2c3338');R(x+(f>0?3:-4),y-18,1,2,'#ff5a4a');R(x+(f>0?0:-3),y-15,3,1,'#c07a7a');
 if(e.state===1){R(x+f*3-(f>0?0:2),y-25,3,6,'#1b2023');R(x+f*3-(f>0?0:2)+1,y-24,1,4,((tAnim*10)|0)&1?'#ff6b5a':'#ffd0c0');R(x+(f>0?1:-9),y-12,8,1,'#ff9f6e');bang(x-1,y-34)}
 else{R(x+f*5-(f>0?0:2),y-13,3,5,'#1b2023');R(x+f*5-(f>0?0:2)+1,y-12,1,3,'#7fe0ff')}
}
function drawBat(e,x,y){
 const wy=((e.t*14)|0)&1?-3:2,yy=y-4;
 if(gdraw('bat_'+(wy<0?0:1)+(((tAnim*4)|0)&1),x,yy,1,cf)){if(e.state===1)bang(x-1,yy-20);return}
 R(x-3,yy-3,6,5,'#405f74');
 R(x-9,yy-2+wy,6,2,'#6391af');R(x+3,yy-2+wy,6,2,'#6391af');
 R(x-11,yy+wy+(wy<0?3:-2),3,2,'#6391af');R(x+8,yy+wy+(wy<0?3:-2),3,2,'#6391af');
 R(x-2,yy-2,1,1,'#ffe066');R(x+1,yy-2,1,1,'#ffe066');
 const bl=((tAnim*4)|0)&1;
 R(x+2,yy-10,7,7,'#000');R(x+3,yy-9,5,5,bl?'#ff3b30':'#ff6b5a');R(x+5,yy-8,1,3,'#fff');
 if(e.state===1)bang(x-1,yy-20);
}
function drawBrute(e,x,y,f){
 const w=e.state===0&&Math.abs(e.vx)>5?(((e.t*6)|0)&1):0;
 if(gdraw(e.state===1?'b_s1':e.state===2?'b_s2':'b_w'+w,x,y,f,cf)){if(e.state===1)bang(x-1,y-59);return}
 R(x-7,y-7,6,7-w,'#283238');R(x+1,y-7,6,6+w,'#283238');
 R(x-8,y-1,7,1,'#111');R(x+1,y-1,7,1,'#111');
 R(x-8,y-19,16,13,'#41515c');R(x-8,y-19,16,3,'#5f7583');R(x-2,y-19,4,10,'#f0f0f0');R(x-1,y-18,2,9,'#e0b020');R(x-8,y-9,16,2,'#1b1f21');
 R(x-5,y-26,10,7,'#e8b894');R(x-5,y-28,10,3,'#2a2a2a');R(x-5,y-25,2,2,'#2a2a2a');
 R(x+(f>0?0:-4),y-24,3,2,'#ffffff');R(x+(f>0?1:-3),y-24,2,2,'#c0392b');R(x+(f>0?-1:-5),y-26,6,1,'#111');
 if(e.state===1){R(x+f*6-(f>0?0:4),y-38,4,17,'#e8b894');R(x+f*4-(f>0?0:6),y-48,9,11,'#8a6238');R(x+f*4-(f>0?0:6)+1,y-47,7,9,'#ffffff');R(x+f*4-(f>0?0:6)+2,y-45,5,1,'#8fa9bb');bang(x-1,y-59)}
 else if(e.state===2){R(x+(f>0?6:-18),y-12,12,4,'#e8b894');R(x+(f>0?16:-26),y-14,10,6,'#f4f0e0');R(x+(f>0?24:-28),y-15,4,8,'#c0392b')}
 else{R(x+f*9-(f>0?0:7),y-13,8,6,'#5a3a22');R(x+f*9-(f>0?0:7)+2,y-15,4,2,'#2a1a10')}
}
function drawBoss(e,x,y,f){
 const cr=(e.state===1||e.state===6)?5:0,p2=e.phase===2;
 if(e.state===6&&(((e.timer*16)|0)&1)===0)cf=true;
 const suit=p2?'#5a3040':'#3f525e',skin=p2?'#e0584c':'#e8b894',visor=p2?'#ff3b30':'#ffd36b';
 if(gdraw((p2?'B2_':'B1_')+(e.state===1||e.state===6?'crouch':e.state===7?'horiz':e.state===2?'up':'idle'),x,y,f,cf)){
  if(p2){for(let k=0;k<2;k++){const h=((tAnim*18+k*5)%12)|0;R(x-9+k*17,y-39+cr-h,3,3,'#fff')}}
  if(e.state===8){for(let k=0;k<3;k++){const a=e.t*6+k*2.1;R(x+Math.cos(a)*10,y-42+Math.sin(a)*3,3,4,'#ffffff')}}
  if(e.state===1||e.state===4||e.state===6)bang(x-1,y-52);
  return}
 R(x-9,y-10+cr,7,10-cr,'#1f282e');R(x+2,y-10+cr,7,10-cr,'#1f282e');
 R(x-10,y-1,8,1,'#0b0d0f');R(x+2,y-1,8,1,'#0b0d0f');
 R(x-f*14-5,y-30+cr,10,22,'#2c373e');
 R(x-11,y-28+cr,22,19,suit);R(x-11,y-28+cr,22,3,p2?'#8a4a60':'#5f798b');
 R(x-3,y-28+cr,6,14,'#f2f2f2');R(x-1,y-27+cr,3,13,'#d02a2a');
 R(x-11,y-13+cr,22,3,'#151a1e');R(x-2,y-13+cr,4,3,'#ffd36b');
 R(x-15,y-31+cr,7,9,suit);R(x+8,y-31+cr,7,9,suit);
 R(x-6,y-39+cr,12,11,skin);R(x-6,y-41+cr,12,4,'#d9dddf');R(x-7,y-38+cr,2,5,'#d9dddf');R(x+5,y-38+cr,2,5,'#d9dddf');
 R(x+(f>0?-2:-7),y-35+cr,9,3,'#111');R(x+(f>0?-1:-6),y-34+cr,3,1,visor);R(x+(f>0?4:-1),y-34+cr,3,1,visor);
 R(x+(f>0?-2:-7),y-37+cr,9,1,p2?'#7a1010':'#555');
 R(x-2,y-30+cr,5,1,'#7a3a3a');
 if(p2){for(let k=0;k<2;k++){const h=((tAnim*18+k*5)%12)|0;R(x-9+k*17,y-39+cr-h,3,3,'#fff')}}
 let wx,wy,ww,wh,hz=false;
 if(e.state===1||e.state===6){wx=x+f*12-(f>0?0:5);wy=y-52+cr;ww=5;wh=28}
 else if(e.state===7){wx=x+(f>0?10:-34);wy=y-22;ww=24;wh=5;hz=true}
 else if(e.state===2){wx=x+f*12-(f>0?0:5);wy=y-48;ww=5;wh=26}
 else{wx=x+f*13-(f>0?0:5);wy=y-44+cr;ww=5;wh=26}
 R(wx,wy,ww,wh,'#f4f0e0');
 if(hz)R(f>0?wx+ww-5:wx,wy,5,wh,'#d02a2a');else R(wx,wy,ww,5,'#d02a2a');
 if(e.state===8){for(let k=0;k<3;k++){const a=e.t*6+k*2.1;R(x+Math.cos(a)*10,y-42+Math.sin(a)*3,3,4,'#ffffff')}}
 if(e.state===1||e.state===4||e.state===6)bang(x-1,y-52);
}
function drawEnemy(e){
 const x=Math.round(e.x),y=Math.round(e.y),f=e.dir;
 cf=e.flash>0;
 switch(e.type){
  case 0:drawHusk(e,x,y,f);break;
  case 1:drawArcher(e,x,y,f);break;
  case 2:drawBat(e,x,y);break;
  case 3:drawBrute(e,x,y,f);break;
  default:drawBoss(e,x,y,f);
 }
 cf=false;
 if(e.elite){
  cx.globalCompositeOperation='lighter';drawGlow(x,y-e.h*0.5,1.1+Math.sin(tAnim*6)*0.1,0.4,glows[curStage]);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 }
 if(e.type!==4&&(e.hp<e.mhp||e.elite)&&!e.dead){
  const bw=e.elite?20:14,bx=x-(bw>>1),by=y-e.h-(e.type===2?10:9);
  R(bx-1,by-1,bw+2,4,'#000');R(bx,by,bw,2,'#4a1010');R(bx,by,Math.max(1,Math.round(bw*e.hp/e.mhp)),2,e.elite?'#ffb02e':'#e0392b');
  if(e.elite){R(x-4,by-5,9,3,'#ffd36b');R(x-4,by-7,2,2,'#ffd36b');R(x,by-8,2,3,'#ffd36b');R(x+3,by-7,2,2,'#ffd36b')}
 }
 if(e.burn>0&&!e.dead)R(x-1,y-e.h-(e.elite?12:5),3,3,((tAnim*12)|0)&1?'#ff9f3a':'#ffe066');
}
function drawPlayer(){
 if(P.roll>0&&!P.dead)rollR.push(P.x,P.y-8,50);else rollR.fade();
 if(!(P.atk>0))wpR.fade();
 rollR.draw(cx,0,0,15,'#7ff6ff',.55);wpR.draw(cx,0,0,9,'#bff4ff',.8);
 const f=P.face,x=Math.round(P.x),y=Math.round(P.y),wp=WP[P.wpn];
 cf=P.hurt>0.2;
 if(P.dead){if(gdraw('p_dead',x,y,1,cf)){cf=false;return}R(x-8,y-4,16,4,'#d7dfe4');R(x-8,y-6,5,6,'#f2c9a0');R(x-8,y-7,5,2,'#232a2f');R(x-2,y-4,2,4,'#d63c3c');R(x+6,y-3,3,3,'#283238');R(x-6,y-5,2,1,'#232a2f');cf=false;return}
 if(P.inv>0&&((P.inv*24)|0)%2===0){cf=false;return}
 if(P.roll>0){
  const ph=((P.roll*20)|0)&3;
  if(GOK){cx.globalAlpha=0.35;gdraw('p_roll'+((ph+2)&3),x-f*9,y,f,false);cx.globalAlpha=0.18;gdraw('p_roll'+((ph+1)&3),x-f*18,y,f,false);cx.globalAlpha=1;gdraw('p_roll'+ph,x,y,f,cf);R(x-5+ph*2,y-10+((ph+1)&3)*2,2,2,'#7ff6ff');R(x+3-ph*2,y-2-((ph+1)&3)*2,2,2,'#ffe066');cf=false;return}
  cx.globalAlpha=0.35;R(x-f*9-5,y-10,10,10,'#d7dfe4');cx.globalAlpha=0.18;R(x-f*18-5,y-10,10,10,'#d7dfe4');cx.globalAlpha=1;
  R(x-5,y-10,10,10,'#d7dfe4');R(x-5,y-10,10,3,'#232a2f');R(x-1,y-6,2,6,'#d63c3c');
  R(x-5+ph*2,y-10+((ph+1)&3)*2,2,2,'#7ff6ff');R(x+3-ph*2,y-2-((ph+1)&3)*2,2,2,'#ffe066');
  cf=false;return;
 }
 const moving=P.ground&&Math.abs(P.vx)>10,cyc=((P.anim*12)|0)&3;
 let l1=0,l2=0;
 if(!P.ground){l1=-1;l2=1}
 else if(moving){const o=[0,1,0,-1][cyc];l1=o;l2=-o}
 const idle=P.ground&&!moving&&P.atk<=0&&P.shanim<=0;
 const br=idle?(((tAnim*2)|0)&1):0,sq=P.sq>0?1:0,sw=moving?(cyc&1):0;
 if(GOK){
  const wi=th=>(th<10?'0':'')+th;
  if(P.atk<=0){const th=Math.round((Math.atan2(-1,-f*0.3)*57.2958+180)/15)%24;gdraw('w'+P.wpn+'_2_'+wi(th),x-f*5,y-9+sq+br,1,cf)}
  let nm;
  if(P.atk>0)nm='p_atk_hide';else if(P.shanim>0)nm='p_shoot';else if(!P.ground)nm=P.vy<0?'p_up':'p_down';else if(moving)nm='p_run'+cyc;else nm='p_idle'+br;
  gdraw(nm,x,y,f,cf,sq);
  if(P.atk>0){
   const n=P.combo,fr=(P.adur-P.atk)/P.adur;
   let a0,a1,len;
   if(n===1){a0=-1.7;a1=0.9;len=17}else if(n===2){a0=1.0;a1=-1.5;len=17}else{a0=-2.5;a1=1.3;len=23}
   len=Math.round(len*wp.rc);
   const a=a0+(a1-a0)*Math.min(1,fr*1.5),ux=Math.cos(a)*f,uy=Math.sin(a),sx=x+f*2,sy=y-11;
   const th=Math.round((Math.atan2(uy,ux)*57.2958+180)/15)%24;
   gdraw('w'+P.wpn+'_'+(n===3?1:0)+'_'+wi(th),sx,sy,1,cf);
   if(fr>0.04&&fr<0.95)wpR.push(sx+ux*len,sy+uy*len,60);
   if(fr>0.08&&fr<0.9&&!DPFX.on){
    const dir=a1>a0?1:-1;
    for(let k=1;k<=7;k++){
     const ak=a-dir*0.17*k,rr=len+2;
     R(sx+Math.cos(ak)*f*rr,sy+Math.sin(ak)*rr,k<3?2:1,k<3?2:1,k<4?'#ffffff':'#bff4ff');
    }
   }
  }else{
   if(P.shanim>0){R(x+f*8-(f>0?0:1),y-14,5,3,'#ffffff');R(x+f*8-(f>0?0:1),y-13,5,1,'#cbdbe5')}
   else if(idle){const mx=x+(f>0?5:-8);R(mx+1,y-14+br-(((tAnim*6)%3)|0),1,1,'#ffffff')}
  }
  cf=false;return
 }
 R(x-4+l1,y-5+sq,3,5-sq,'#283238');R(x+1+l2,y-5+sq,3,5-sq,'#283238');
 R(x-4+l1,y-1,4,1,'#0f1315');R(x+1+l2,y-1,4,1,'#0f1315');
 R(x-f*5-(f>0?0:1),y-8+sq+sw,2,4,'#7ff6ff');
 R(x-4,y-13+sq+br,8,8-br,'#e9f0f4');R(x-4,y-13+sq+br,8,2,'#ffffff');R(x+(f>0?1:-2),y-12+sq+br,2,5,'#d63c3c');R(x+(f>0?1:-2),y-12+sq+br,2,1,'#a82828');R(x-4,y-7+sq,8,1,'#283238');
 R(x-4,y-20+sq+br,8,7,'#f2c9a0');R(x-4,y-21+sq+br,8,3,'#232a2f');R(x-f*4-(f>0?0:0),y-19+sq+br,1,3,'#232a2f');
 const bl=((tAnim*1.3)%3)<0.12;
 if(bl)R(x+(f>0?0:-3),y-16+sq+br,3,1,'#232a2f');
 else{R(x+(f>0?0:-3),y-17+sq+br,3,2,'#ffffff');R(x+(f>0?2:-3),y-17+sq+br,1,2,'#232a2f')}
 R(x+(f>0?0:-3),y-15+sq+br,3,1,'#b08aa8');
 if(P.atk>0){
  const n=P.combo,fr=(P.adur-P.atk)/P.adur;
  let a0,a1,len;
  if(n===1){a0=-1.7;a1=0.9;len=17}else if(n===2){a0=1.0;a1=-1.5;len=17}else{a0=-2.5;a1=1.3;len=23}
  len=Math.round(len*wp.rc);
  const a=a0+(a1-a0)*Math.min(1,fr*1.5);
  const sx=x+f*2,sy=y-11,ux=Math.cos(a)*f,uy=Math.sin(a);
  for(let r=0;r<=len;r+=2)R(sx+ux*r-1,sy+uy*r-1,2,2,r<4?'#f1d3b0':r>=len-2?wp.c1:wp.c0);
  if(fr>0.08&&fr<0.9){
   const dir=a1>a0?1:-1;
   for(let k=1;k<=7;k++){
    const ak=a-dir*0.17*k,rr=len+2;
    R(sx+Math.cos(ak)*f*rr,sy+Math.sin(ak)*rr,k<3?2:1,k<3?2:1,k<4?'#ffffff':'#bff4ff');
   }
  }
 }else{
  R(x-f*5-(f>0?0:1),y-18+sq+br,2,9,wp.c0);R(x-f*5-(f>0?0:1),y-18+sq+br,2,2,wp.c1);
  if(P.shanim>0){R(x+f*8-(f>0?0:1),y-14,5,3,'#ffffff');R(x+f*8-(f>0?0:1),y-13,5,1,'#cbdbe5')}
  else if(idle){
   const mx=x+(f>0?5:-8);
   R(mx,y-11+br,3,3,'#f4f4f4');R(mx,y-11+br,3,1,'#6b4a2a');
   R(mx+1,y-14+br-(((tAnim*6)%3)|0),1,1,'#ffffff');
  }
 }
 cf=false;
}
function drawWorld(){
 const p=PAL[curStage];
 const shk=Math.round(shake*SET.shake*.4);
 let ox=shk>0?ri(-shk,shk):0,oy=shk>0?ri(-shk,shk):0;
 camRX=clamp(Math.round(camX)+ox,0,Math.max(0,LW*TS-VW));
 camRY=VH>=LH*TS?Math.round((LH*TS-VH)/2)+oy:clamp(Math.round(camY)+oy,0,LH*TS-VH);
 cx.setTransform(1,0,0,1,0,0);
 drawBG(p,bgs[curStage]);
 {
  const dy=Math.max(0,-camRY),sy=Math.max(0,camRY),sh=Math.min(VH-dy,LH*TS-sy);
  cx.fillStyle=p.wallD;
  if(dy>0){cx.fillRect(0,0,VW,dy);cx.fillStyle=p.wallL;cx.fillRect(0,dy-1,VW,1);cx.fillStyle=p.wallD}
  const by=dy+sh;
  if(by<VH){cx.fillStyle=p.wallD;cx.fillRect(0,by,VW,VH-by);cx.fillStyle=p.wall;cx.fillRect(0,by,VW,1)}
  if(sh>0)cx.drawImage(lv,camRX,sy,VW,sh,0,dy,VW,sh);
 }
 cx.globalAlpha=0.4;cx.fillStyle=p.glow;
 for(let i=0;i<MOTES.length;i++){
  const m=MOTES[i];
  const px=(((m.x*VW*1.5-camRX*m.par+Math.sin(tAnim*m.f+m.ph)*10)%VW)+VW)%VW,py=(((m.y*VH-tAnim*(4+m.par*8))%VH)+VH)%VH;
  cx.globalAlpha=0.2+0.3*Math.abs(Math.sin(tAnim*m.f*2+m.ph));
  cx.fillRect(px|0,py|0,m.s,m.s);
 }
 cx.globalAlpha=1;
 cx.setTransform(1,0,0,1,-camRX,-camRY);
 const gl=glows[curStage];
 for(let i=0;i<props.length;i++){
  const pr=props[i];
  if(pr.x<camRX-30||pr.x>camRX+VW+30)continue;
  const fl=Math.sin(tAnim*11+pr.x)*0.5+0.5;
  if(!gdraw('torch',pr.x,pr.y+4,1,false)){R(pr.x-1,pr.y+4,3,6,'#3c4348');R(pr.x-2,pr.y+3,5,2,'#5c666c')}
  R(pr.x-1,pr.y-1-fl,3,4+fl,'#ffb347');R(pr.x,pr.y-3-fl,1,3,'#fff3b0');
  cx.globalCompositeOperation='lighter';
  drawGlow(pr.x,pr.y,1.7+fl*0.25,0.45,gl);
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 }
 for(let i=0;i<rooms.length;i++){
  const r=rooms[i];
  if(!r.locked)continue;
  for(let k=0;k<r.gates.length;k++){
   const gx=r.gates[k]*TS;
   if(gx<camRX-20||gx>camRX+VW+20)continue;
   if(!gdraw('gate',gx,15*TS,1,false)){for(let b=0;b<4;b++)R(gx+b*4+1,15*TS,2,48,'#8d9ba5');
   R(gx,15*TS,16,3,'#5d6b75');R(gx,15*TS+45,16,3,'#5d6b75')}
   R(gx+1,15*TS+((tAnim*40)%46|0),14,1,p.acc);
  }
 }
 for(let i=0;i<chests.length;i++){
  const c=chests[i];
  const x=Math.round(c.x),y=Math.round(c.y);
  if(x<camRX-20||x>camRX+VW+20)continue;
  if(gdraw(c.open?'chest1':'chest0',x,y,1,false)){if(!c.open&&(((tAnim*3)|0)&1))R(x-6+(((tAnim*7)|0)%12),y-13,1,1,'#fff')}
  else if(c.open){R(x-7,y-6,14,6,'#6b4a2a');R(x-7,y-12,14,3,'#8a6238');R(x-5,y-8,10,2,'#ffd36b')}
  else{R(x-7,y-10,14,10,'#8a5a2a');R(x-7,y-10,14,3,'#a8743a');R(x-7,y-6,14,1,'#ffd36b');R(x-1,y-7,2,3,'#ffd36b');
   if(((tAnim*3)|0)&1)R(x-6+(((tAnim*7)|0)%12),y-13,1,1,'#fff')}
 }
 if(portal.on){
  const x=portal.x,y=portal.y;
  for(let k=0;k<14;k++){
   const a=tAnim*2+k*0.4488,rx=Math.cos(a)*11,ry=Math.sin(a)*18;
   R(x+rx-1,y-20+ry-1,3,3,k&1?p.glow:'#ffffff');
  }
  if(!gdraw('portal'+curStage,x,y,1,false)){R(x-5,y-30,10,20,p.glow);cx.globalAlpha=0.5;R(x-8,y-34,16,28,'#ffffff');cx.globalAlpha=1}
  cx.globalCompositeOperation='lighter';drawGlow(x,y-20,2.2,0.6,gl);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 }
 for(let i=0;i<picks.length;i++){
  const k=picks[i];
  if(!k.on)continue;
  const x=Math.round(k.x),y=Math.round(k.y);
  if(k.kind===0){if(!gdraw('coin'+(((tAnim*8+i)|0)&3),x,y,1,false)){const tw=((tAnim*8+i)|0)&1;R(x-1,y-3,3,5,tw?'#ffe066':'#ffb347');R(x-2,y-2,5,3,tw?'#ffe066':'#ffb347');R(x,y-2,1,1,'#fff')}}
  else{if(!gdraw('heart',x+1,y-1,1,false)){R(x-3,y-4,3,3,'#ff4d7a');R(x+1,y-4,3,3,'#ff4d7a');R(x-3,y-2,7,3,'#ff4d7a');R(x-2,y+1,5,1,'#ff4d7a');R(x-1,y+2,3,1,'#ff4d7a')}}
 }
 for(let i=0;i<barrels.length;i++){
  const b=barrels[i];
  if(!b.on||b.x<camRX-20||b.x>camRX+VW+20)continue;
  const x=Math.round(b.x),y=Math.round(b.y),bl=b.fuse>0&&(((tAnim*30)|0)&1);
  cf=bl;
  if(!gdraw('barrel',x,y,1,cf)){R(x-5,y-12,10,12,'#8a3a2a');R(x-5,y-12,10,2,'#b5523a');R(x-5,y-8,10,1,'#4a1a12');R(x-5,y-3,10,1,'#4a1a12');R(x-1,y-10,2,5,'#ffd36b');R(x-1,y-4,2,1,'#ffd36b')}
  cf=false;
 }
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i];
  if(e.dead||e.x<camRX-60||e.x>camRX+VW+60)continue;
  drawEnemy(e);
 }
 drawPlayer();
 for(let i=0;i<arrows.length;i++){
  const a=arrows[i];
  if(!a.on)continue;
  const sx=a.vx>=0?1:-1;
  DPFX.streak(cx,a.x,a.y,a.vx,a.vy||0,26,4,'#e8f4ff',.8);
  if(!gdraw('arrow',a.x+(sx>0?2:-1),a.y,sx,false)){R(a.x-(sx>0?6:0),a.y-1,7,3,'#ffffff');R(a.x-(sx>0?6:0),a.y+1,7,1,'#bccfdc');R(a.x+(sx>0?1:-2),a.y-2,2,5,'#ffffff');R(a.x-(sx>0?4:-2),a.y-3,3,2,'#e1ecf3')}
 }
 for(let i=0;i<bombs.length;i++){
  const b=bombs[i];
  if(!b.on)continue;
  const x=Math.round(b.x),y=Math.round(b.y),bl=((b.t*14)|0)&1;
  if(!gdraw('bomb'+bl,x,y-2,1,false)){R(x-3,y-5,6,6,'#2c3338');R(x-2,y-6,4,1,'#4c575e');R(x-2,y-4,2,2,bl?'#ff4d4d':'#7c878e');R(x,y-8,1,2,'#ffb347')}
 }
 for(let i=0;i<ebolts.length;i++){
  const b=ebolts[i];
  if(!b.on)continue;
  DPFX.streak(cx,b.x,b.y-(b.k===1?4:0),b.vx,b.vy||0,22,6,'#ff7a4a',.8);
  if(b.k===1){
   const s=b.vx>0?1:-1,x=Math.round(b.x),y=Math.round(b.y);
   if(!gdraw('bolt',x,y-3,s,false)){R(x-6,y-3,12,3,'#ff9f6e');R(x-4*s-(s>0?0:0),y-8,4,5,'#ffcf9e');R(x+2*s,y-6,3,3,'#ff6b3a');R(x-3,y-2,6,2,'#ffffff')}
  }else{
   const x=Math.round(b.x),y=Math.round(b.y);
   if(!gdraw('orb',x,y,1,false)){R(x-2,y-2,5,5,'#ff3b30');R(x-1,y-3,3,7,'#ff6b5a');R(x-3,y-1,7,3,'#ff6b5a');R(x,y-1,1,1,'#fff')}
  }
 }
 for(let i=0;i<parts.length;i++){
  const q=parts[i];
  if(!q.on)continue;
  const sz=q.l<q.m*0.3?Math.max(1,q.s-1):q.s;
  R(q.x,q.y,sz,sz,q.c);
 }
 for(let i=0;i<bubs.length;i++){
  const b=bubs[i];
  if(!b.on)continue;
  const o=b.o,bh=11,bx=Math.round(clamp(o.x-b.w/2,camRX+2,camRX+VW-b.w-2)),by=Math.round(o.y-(o.h||18)-bh-(o.type===4?12:6)-(b.m-b.l<0.12?2:0));
  cx.globalAlpha=b.l<0.25?b.l/0.25:1;
  R(bx-1,by-1,b.w+2,bh+2,'#000');R(bx,by,b.w,bh,'#fff');
  R(Math.round(o.x)-1,by+bh,3,2,'#fff');R(Math.round(o.x)-2,by+bh,5,1,'#000');R(Math.round(o.x),by+bh+1,1,1,'#000');
  ptext(b.s,bx+b.w/2-camRX,by+bh/2+0.5-camRY,BS,'#111','center','middle',0,cx.globalAlpha);
  cx.globalAlpha=1;
 }
 for(let i=0;i<texts.length;i++){
  const t=texts[i];
  if(!t.on)continue;
  const s=t.big?2:1;
  drawNum(t.v,Math.round(t.x)-((t.v>=100?3:t.v>=10?2:1)*2*s),Math.round(t.y),'#000',s);
  drawNum(t.v,Math.round(t.x)-((t.v>=100?3:t.v>=10?2:1)*2*s)-1,Math.round(t.y)-1,t.c,s);
 }
 cx.setTransform(1,0,0,1,0,0);
 cx.drawImage(vig,0,0);
}
function render(){
 cx.setTransform(1,0,0,1,0,0);
 cf=false;
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 if(state==='title'||lv===null){
  drawTitleScene();
  flushText(1);
  return;
 }
 drawWorld();
 if(SET.shake>0)DPFX.rise(shake,7,11,(P.x-camRX)/VW,(P.y-14-camRY)/VH);
 DPFX.radial(cx,cv);
 {
  const hs=SET.hud>0?SET.hud:clamp(Math.round(Math.min(VW,VH)/170),1,3),ow=VW,oh=VH;
  HSC=hs;VW=ow/hs;VH=oh/hs;cx.setTransform(hs,0,0,hs,0,0);
  drawHUD();
  VW=ow;VH=oh;cx.setTransform(1,0,0,1,0,0);
 }
 if(flashRed>0){cx.globalAlpha=Math.min(0.16,flashRed);cx.fillStyle='#c00';cx.fillRect(0,0,VW,VH);cx.globalAlpha=1}
 if(fade>0){cx.globalAlpha=fade;cx.fillStyle='#000';cx.fillRect(0,0,VW,VH);cx.globalAlpha=1}
 flushText(1-fade);
}
