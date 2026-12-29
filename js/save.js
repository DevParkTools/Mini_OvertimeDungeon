'use strict';
function resetSave(){save.cores=0;for(let i=0;i<UPS.length;i++)save.up[i]=0;save.runs=0;save.wins=0;save.best=0;save.diff=0;save.wpn=0;save.kills=0;save.day=''}
function applySlot(o){
 if(typeof o.cores==='number')save.cores=Math.max(0,Math.floor(o.cores));
 if(Array.isArray(o.up))for(let i=0;i<UPS.length;i++)save.up[i]=clamp(o.up[i]|0,0,UPS[i].max);
 save.runs=o.runs|0;save.wins=o.wins|0;save.best=o.best|0;save.kills=o.kills|0;
 if(typeof o.day==='string')save.day=o.day;
 save.diff=clamp(o.diff|0,0,DIFF.length-1);save.wpn=clamp(o.wpn|0,0,WP.length-1);
}
function readSlot(n){try{const raw=localStorage.getItem(SLOT_KEY(n));return raw?JSON.parse(raw):null}catch(e){return null}}
function selectSlot(n){slot=n;dayMsg='';resetSave();const o=readSlot(n);if(o)applySlot(o);else save.cores=30;fixUnlocks();writeSave()}
function deleteSlot(n){try{localStorage.removeItem(SLOT_KEY(n))}catch(e){}if(slot===n){slot=-1;resetSave()}}
function writeSave(){if(slot<0)return;try{localStorage.setItem(SLOT_KEY(slot),JSON.stringify(save))}catch(e){}}
function loadSet(){
 try{
  const raw=localStorage.getItem(SET_KEY);
  if(raw){const o=JSON.parse(raw);for(const k in SET){if(typeof o[k]===typeof SET[k])SET[k]=o[k]}}
  if(!localStorage.getItem(SLOT_KEY(0))){
   const old=localStorage.getItem(OLD_KEY);
   if(old){const o=JSON.parse(old);localStorage.setItem(SLOT_KEY(0),JSON.stringify({cores:o.cores,up:o.up,runs:o.runs,wins:o.wins,best:o.best}))}
  }
 }catch(e){}
}
function loadStage(si){
 curStage=si;run.stage=si;
 document.body.style.background='linear-gradient(#'+'05060b'+','+PAL[si].bg1+')';
 genStage(si);
 renderLevel(PAL[si]);
 P.x=(rooms[0].x0+4)*TS;P.y=GR*TS;P.vx=0;P.vy=0;P.ground=false;P.rm=-1;
 P.safeX=P.x;P.safeY=P.y;P.safeT=0;P.drop=0;P.atk=0;P.roll=0;
 P.heals=S.heals;

 try{if(navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}
 if(si>0)P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*0.25));
 P.dh=P.hp;
 for(let i=0;i<arrows.length;i++)arrows[i].on=false;
 for(let i=0;i<ebolts.length;i++)ebolts[i].on=false;
 for(let i=0;i<picks.length;i++)picks[i].on=false;
 for(let i=0;i<bombs.length;i++)bombs[i].on=false;
 P.kcd=0;P.pd=0;P.pdc=0;
 for(let i=0;i<parts.length;i++)parts[i].on=false;
 bossRef=null;$('bossBar').classList.remove('on');
 camSnap=true;
 setTrack(si+1);
 banner('STAGE '+(si+1),PAL[si].name);
 if(si===0)say(P,'회의 시작 3분 전이다',2.6);
 if(!hintShown){hintShown=true;toast(touchShown()?'화면 버튼으로 움직입니다':'A/D 이동 · Space 점프 · J 공격 · K 휴지 · L 돌진 · H 생수')}
 fade=1;fadeDir=-1;lockInput=false;pendingStage=false;
}
function buildSlots(){
 const box=$('slotList');box.innerHTML='';
 for(let n=0;n<3;n++){
  const o=slot===n?save:readSlot(n);
  const card=mkEl('div','slot'+(slot===n?' sel':'')+(o?'':' new'));
  card.appendChild(mkEl('div','sn',String(n+1)));
  const si=mkEl('div','si');
  if(o){si.innerHTML='<div class="rk">'+rankOf(o)+'<em>도전 '+(o.runs|0)+'회</em></div>◆ 용역비 <b>'+(o.cores|0)+'</b> · 🏆 <b>'+(o.wins|0)+'</b>'+pipsHtml(o.best)}
  else si.innerHTML='<div class="rk">🆕 첫 출근</div>화장실 위치는 아무도 알려 주지 않았습니다';
  card.appendChild(si);
  if(o){
   const d=mkEl('button','sd','삭제');
   d.addEventListener('click',e=>{
    e.stopPropagation();
    if(d.dataset.arm!=='1'){d.dataset.arm='1';d.textContent='정말?';return}
    deleteSlot(n);buildSlots();
   });
   card.appendChild(d);
  }
  card.addEventListener('click',()=>{audioInit();sfx('select');selectSlot(n);toHub()});
  box.appendChild(card);
 }
}
