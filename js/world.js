'use strict';
function genLead(T){
 let s=T.seed*7919+17;
 const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 const mA=new Int8Array(16).fill(-99),mB=new Int8Array(16).fill(-99);
 let ix=4;
 for(let k=0;k<16;k++){if(k%4===0||r()<T.lead*0.5){ix=clamp(ix+Math.floor(r()*5)-2,0,10);mA[k]=deg(T.sc,ix)}}
 ix=6;
 for(let k=0;k<16;k++){if(k%4===0||r()<T.lead*0.5){ix=clamp(ix+Math.floor(r()*5)-2,0,10);mB[k]=deg(T.sc,ix)}}
 const out=new Int8Array(64);
 for(let b=0;b<4;b++){const m=b===2?mB:mA;for(let k=0;k<16;k++)out[b*16+k]=m[k]}
 return out;
}
function solidAt(tx,ty){const t=gt(tx,ty);return t===1||t===4}
function buildRoom(r,si,ri0){
 const x0=r.x0,w=r.w;
 if(r.t==='start')return;
 if(r.t==='exit'){portal.on=true;portal.x=(x0+w/2)*TS;portal.y=GR*TS;return}
 if(r.t==='boss'){
  addPlat(r,x0+4,x0+9,15);addPlat(r,x0+w-10,x0+w-5,15);
  r.cleared=false;r.lockable=true;r.gates=[x0];r.total=1;r.alive=1;
  return;
 }
 let top=null;
 const dir=Math.random()<0.5?1:-1;
 if(r.t==='arena'){
  top=addStack(r,ri(x0+11,x0+w-12),dir,3,15);
  const ex=ri(1,2);
  for(let k=0;k<ex;k++){const a=ri(x0+4,x0+w-10);addPlat(r,a,a+ri(3,4),15)}
 }else if(r.t==='pits'){
  const np=ri(1,2);let lastEnd=x0+4;
  for(let k=0;k<np;k++){
   const pw=ri(2,3),lo=Math.max(x0+6,lastEnd+5),hi=x0+w-8-pw;
   if(hi<lo)break;
   const px=ri(lo,hi);
   for(let tx=px;tx<px+pw;tx++){for(let ty=GR;ty<LH-1;ty++)st(tx,ty,0);st(tx,LH-1,3)}
   if(Math.random()<0.6)addPlat(r,px-1,px+pw,15);
   lastEnd=px+pw;
  }
  top=addStack(r,ri(x0+11,x0+w-12),dir,Math.random()<0.5?2:1,15);
 }else if(r.t==='hill'){
  const hw=ri(7,9),c0=x0+Math.floor(w/2)+ri(-3,3);
  for(let dx=-hw;dx<=hw;dx++){const h=Math.min(3,(hw-Math.abs(dx))>>1);for(let k=1;k<=h;k++)st(c0+dx,GR-k,1)}
  top=addStack(r,c0,dir,2,12);
 }else if(r.t==='tower'){
  const cc=dir>0?x0+8+ri(0,w-24):x0+15+ri(0,w-24);
  top=addStack(r,cc,dir,4,15);
 }
 const sc=ri(2,4);
 for(let k=0;k<sc;k++){const tx=ri(x0+4,x0+w-5);if(gt(tx,2)===0){st(tx,2,1);if(Math.random()<0.5)st(tx,3,1)}}
 if(top&&(r.t==='tower'||Math.random()<0.3))chests.push({x:(top.a+top.b+1)*0.5*TS,y:top.row*TS,open:false});
 const n=Math.min(7,ri(3,4)+si);
 for(let k=0;k<n;k++){
  const type=wpick(WT[si]);
  let ex,ey;
  if(type===2){
   ex=0;ey=0;
   for(let tr=0;tr<10;tr++){ex=rnd(x0+4,x0+w-4)*TS;ey=rnd(6,14)*TS;if(!solidAt(Math.floor(ex/TS),Math.floor(ey/TS)))break}
  }else if(r.plats.length>0&&Math.random()<(type===1?0.6:0.35)){
   const pl=pick(r.plats);
   ex=ri(pl.a,pl.b)*TS+8;ey=pl.row*TS;
  }else{
   const sp=groundSpot(r);
   ex=sp.tx*TS+8;ey=sp.ty*TS;
  }
  const en=mkEnemy(type,ex,ey,ri0,si);
  if(type!==2&&si>0&&Math.random()<0.1+0.08*si)makeElite(en);
  enemies.push(en);
  r.total++;r.alive++;
 }
 const nb=Math.random()<0.7?ri(1,2):0;
 for(let k=0;k<nb;k++){const sp0=groundSpot(r);barrels.push({x:sp0.tx*TS+8,y:sp0.ty*TS,on:true,fuse:0,last:-1})}
 r.lockable=r.total>0;r.cleared=!r.lockable;
}
function genStage(si){
 const specs=[{t:'start',w:22}];
 const cnt=[5,6,6][si];
 const pool=['arena','pits','hill','tower'];
 let prev='';
 for(let i=0;i<cnt;i++){let t=pool[ri(0,3)];while(t===prev)t=pool[ri(0,3)];prev=t;specs.push({t:t,w:ri(28,36)})}
 specs.push(si===2?{t:'boss',w:38}:{t:'exit',w:20});
 LW=0;
 for(let i=0;i<specs.length;i++){specs[i].x0=LW;LW+=specs[i].w}
 grid=new Uint8Array(LW*LH);
 rooms.length=0;enemies.length=0;chests.length=0;props.length=0;barrels.length=0;portal.on=false;
 for(let x=0;x<LW;x++){for(let y=0;y<2;y++)st(x,y,1);for(let y=GR;y<LH;y++)st(x,y,1)}
 for(let y=0;y<LH;y++){st(0,y,1);st(LW-1,y,1)}
 for(let i=0;i<specs.length;i++){
  const s=specs[i];
  const r={t:s.t,x0:s.x0,w:s.w,alive:0,total:0,locked:false,cleared:true,lockable:false,gates:[s.x0,s.x0+s.w-1],plats:[],visited:false};
  rooms.push(r);
  for(let y=2;y<=14;y++){st(s.x0,y,1);st(s.x0+s.w-1,y,1)}
  props.push({x:(s.x0+1)*TS+3,y:12*TS},{x:(s.x0+s.w-2)*TS+12,y:12*TS});
  buildRoom(r,si,i);
 }
 if(si===0)chests.push({x:(rooms[0].x0+rooms[0].w-6)*TS,y:GR*TS,open:false});
}
function lockRoom(r,idx){
 r.locked=true;
 for(let i=0;i<r.gates.length;i++){for(let ty=15;ty<=17;ty++)st(r.gates[i],ty,4)}
 sfx('gate');shake=Math.max(shake,3);
 for(let i=0;i<enemies.length;i++){const e=enemies[i];if(e.room===idx&&!e.dead)e.awake=true}
 if(r.t==='boss'){
  const b=mkEnemy(4,(r.x0+r.w-10)*TS,GR*TS,idx,2);
  b.awake=true;b.state=0;b.timer=1.2;
  enemies.push(b);bossRef=b;lastBossPct=-1;say(b,'12층은 가 봤어?',2.6);
  $('bossBar').classList.add('on');
  setTrack(4);banner('BOSS','마지막 칸 부장님');sfx('roar');shake=8;
 }
}
function unlockRoom(r){
 r.locked=false;r.cleared=true;
 for(let i=0;i<r.gates.length;i++){for(let ty=15;ty<=17;ty++)st(r.gates[i],ty,0)}
 sfx('gate');
 if(r.t!=='boss'&&run.gs!==run.stage){run.gs=run.stage;if(run.stage===0)giftT=1.1;else{dropCores(P.x,P.y-24,12,1);dropHeart(P.x,P.y-24);toast('칸 하나 확보. 선물입니다')}}
 if(Math.random()<0.5)say(P,pick(CLRL),1.4);
 if(r.t!=='boss')toast(pick(['이 칸도 점검 중이었습니다','변기가 없습니다. 다음 방으로','휴지걸이만 있습니다']));
}
