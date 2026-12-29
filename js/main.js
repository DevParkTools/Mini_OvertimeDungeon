'use strict';
const TS=16,LH=22,GR=18,STEP=1/120,GRAV=1400,JUMPV=420,MAXFALL=520;
const $=id=>document.getElementById(id);
const cv=$('c'),cx=cv.getContext('2d'),tcv=$('tc'),tx=tcv.getContext('2d');
let KK=2;
for(let i=0;i<24;i++)TQ.push({s:'',x:0,y:0,z:8,c:'#000',al:'center',bl:'middle',st:0,a:1});
let tqn=0,tqPrev=0;
const touchEl=$('touch'),topBtns=$('topBtns');
let VW=320,VH=200,SC=2,vig=null,HSC=1;
const SLOT_KEY=n=>'pixelAbyssV2s'+n,SET_KEY='pixelAbyssV2set',OLD_KEY='pixelAbyssV1';
let slot=-1;
let saveDirty=false,saveTimer=0;
const NAMES=Object.keys(ACT);
for(let i=0;i<NAMES.length;i++){const cs=ACT[NAMES[i]];for(let j=0;j<cs.length;j++)codeMap[cs[j]]=NAMES[i]}
for(let i=0;i<NAMES.length;i++){held[NAMES[i]]=false;edge[NAMES[i]]=false;tHeld[NAMES[i]]=false}
for(let i=0;i<NAMES.length;i++){padNow[NAMES[i]]=false;padPrev[NAMES[i]]=false}
let padStart=false,padOk=true;
window.addEventListener('keydown',e=>{
 audioInit();
 if(state==='title'&&$('scTitle').classList.contains('show')&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();$('bStart').click();return}
 const a=codeMap[e.code];
 if(a){
  e.preventDefault();
  if(!keyState[e.code]&&!e.repeat)edge[a]=true;
  keyState[e.code]=true;
 }else if(e.code==='Escape'||e.code==='KeyP'){
  if(state==='play')pauseGame();else if(state==='pause')resumeGame();
 }else if(e.code==='KeyM'){setMute(!SET.mute)}
});
window.addEventListener('keyup',e=>{keyState[e.code]=false});
window.addEventListener('blur',()=>{for(const k in keyState)keyState[k]=false;if(state==='play')pauseGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pauseGame()});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{const t=e.target;if(t&&t.closest&&t.closest('.scr'))return;e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
let touchOn=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const tbs=document.querySelectorAll('.tb');
const padEl=$('dpad'),padBtns=[...padEl.querySelectorAll('.tb')];
function padSlide(e){
 let l=false,r=false,u=false,d=false;
 if(e){
  const q=padEl.getBoundingClientRect(),dx=(e.clientX-q.left)/q.width-.5,dy=(e.clientY-q.top)/q.height-.5;
  l=dx<-.14;r=dx>.14;u=dy<-.2;d=dy>.2;
 }
 for(const b of padBtns){const k=b.dataset.a,v=k==='left'?l:k==='right'?r:k==='up'?u:d;if(v&&!tHeld[k])edge[k]=true;tHeld[k]=v;b.classList.toggle('on',v)}
}
tbs.forEach(el=>{
 const a=el.dataset.a;
 el.addEventListener('pointerdown',e=>{
  e.preventDefault();
  try{el.setPointerCapture(e.pointerId)}catch(x){}
  tHeld[a]=true;edge[a]=true;el.classList.add('on');audioInit();
  if(SET.vib&&navigator.vibrate){try{navigator.vibrate(8)}catch(x){}}
 });
 const dir=el.parentElement.id==='dpad';
 const up=()=>{tHeld[a]=false;el.classList.remove('on');if(dir)padSlide(null)};
 if(dir)el.addEventListener('pointermove',e=>{if(el.hasPointerCapture(e.pointerId))padSlide(e)});
 el.addEventListener('pointerup',up);
 el.addEventListener('pointercancel',up);
 el.addEventListener('lostpointercapture',up);
});
const joyEl=$('joy'),joyK=$('joyK');
let joyId=-1;
joyEl.addEventListener('pointerdown',e=>{e.preventDefault();joyId=e.pointerId;try{joyEl.setPointerCapture(e.pointerId)}catch(x){}audioInit();joyMove(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
joyEl.addEventListener('pointerup',joyEnd);
joyEl.addEventListener('pointercancel',joyEnd);
joyEl.addEventListener('lostpointercapture',joyEnd);
window.addEventListener('pointerdown',e=>{
 audioInit();
 if(e.pointerType==='touch'&&!touchOn){touchOn=true;setState(state);layout()}
});
window.addEventListener('resize',layout);
window.addEventListener('orientationchange',()=>{setTimeout(layout,120)});
let grid=new Uint8Array(1),LW=0,lv=null;
let curStage=0;
let run=null,state='title',shopFrom='scTitle',lockInput=false,hitstop=0,shake=0,slowT=0,endT=0,flashRed=0,fade=0,fadeDir=0,pendingStage=false,camX=0,camY=0,camRX=0,camRY=0,camSnap=true,coreAcc=0,hidCtr=1,tAnim=0,hintShown=false,bossRef=null,lastBossPct=-1;
run=newRun();
for(let i=0;i<8;i++)bubs.push({on:false,o:null,s:'',w:0,l:0,m:1});
let barkCd=0,giftT=0,dayMsg='';
for(let i=0;i<26;i++)MOTES.push({x:Math.random(),y:Math.random(),f:0.4+Math.random(),ph:Math.random()*6.28,par:0.3+Math.random()*0.5,s:Math.random()<0.25?2:1});
for(let i=0;i<420;i++)parts.push({on:false,x:0,y:0,vx:0,vy:0,l:0,m:1,s:1,g:0,c:'#fff'});
for(let i=0;i<28;i++)texts.push({on:false,x:0,y:0,v:0,l:0,c:'#fff',big:false});
for(let i=0;i<18;i++)arrows.push({on:false,x:0,y:0,vx:0,vy:0,l:0,dmg:0});
for(let i=0;i<48;i++)ebolts.push({on:false,x:0,y:0,vx:0,vy:0,w:5,h:5,dmg:0,l:0,k:0});
for(let i=0;i<4;i++)bombs.push({on:false,x:0,y:0,vx:0,vy:0,t:0});
for(let i=0;i<90;i++)picks.push({on:false,kind:0,x:0,y:0,vx:0,vy:0,age:0,v:1,mag:false});
let pi=0,ti=0;
let helpFrom='scTitle';
let hubDay=false;
bind('bStart',()=>{buildSlots();showScr('scSlots')});
bind('bSlotBack',toTitle);
bind('bGo',startRun);
bind('bShop',()=>openShop('scHub'));
bind('bShopBack',()=>{showScr(shopFrom);if(shopFrom==='scHub')buildHub();else updateTitleInfo()});
bind('bHelp',()=>{helpFrom='scTitle';showScr('scHelp')});
bind('bHelpBack',()=>showScr(helpFrom));
bind('bTSet',()=>DPSettings.open());
bind('bHSet',()=>DPSettings.open());
bind('bPSet',()=>DPSettings.open());
bind('bHSlot',()=>{buildSlots();showScr('scSlots')});
bind('bHTitle',toTitle);
bind('btnSnd',()=>setMute(!SET.mute));
bind('btnPause',()=>{if(state==='play')pauseGame();else if(state==='pause')resumeGame()});
bind('bResume',resumeGame);
bind('bQuit',quitRun);
bind('bRetry',startRun);
bind('bDShop',()=>openShop('scDead'));
bind('bDTitle',toHub);
bind('bWRetry',startRun);
bind('bWShop',()=>openShop('scWin'));
bind('bWTitle',toHub);
bind('bRot',()=>DPRotate.toggle());
$('bRot').style.display=DPRotate.can?'':'none';
bind('bFull',()=>{
 const el=document.documentElement;
 if(document.fullscreenElement){const p=document.exitFullscreen();if(p&&p.catch)p.catch(()=>{})}
 else if(el.requestFullscreen){const p=el.requestFullscreen();if(p&&p.catch)p.catch(()=>{})}
});
const BUFFS=[
 {t:'급한 마음 (공격력 +12%)',f:()=>{run.atk+=0.12}},
 {t:'유산균 과다복용 (체력 +15)',f:()=>{run.hp+=15;P.mhp+=15;P.hp+=15}},
 {t:'빠른 걸음 (이동 +6%)',f:()=>{run.spd+=0.06}},
 {t:'빈 칸 감지 (치명타 +8%)',f:()=>{run.crit+=0.08}},
 {t:'잠깐 앉기 (체력 회복)',f:()=>{P.hp=Math.min(P.mhp,P.hp+Math.round(P.mhp*0.4))}},
 {t:'생수 +1',f:()=>{P.heals++}},
 {t:'두루마리 리필 (재충전 +20%)',f:()=>{run.arrow+=0.2}},
 {t:'세제 즉시 충전',f:()=>{P.kcd=0}},
 {t:'청소 용역비 (획득 +25%)',f:()=>{run.coreb+=0.25}}
];
let hintDone={},hintCd=0;
let cf=false;
const GM=GX.m,GA=new Image();
let GOK=false,GAF=null,GW=null,GWF=null,GAW=1024,GAH=1;
GA.onload=gbuild;
GA.src=GX.a;
for(let i=0;i<3;i++){const f=new Image(),n=new Image();f.onload=()=>{if(bgs[i])bgs[i].far=f};n.onload=()=>{if(bgs[i])bgs[i].near=n};f.src=GX.b[i][0];n.src=GX.b[i][1]}
const GL=FONT.map(s=>parseInt(s,2));
let tBG=null,tW=null,tMon=null,tCop=null,tClk=null,tPost=null;
let last=0,acc=0;
setInterval(()=>{if(state==='title')$('tLine').textContent=pick(TLINES)},3500);
loadSet();
for(let i=0;i<PAL.length;i++){bgs.push(makeBG(PAL[i],i*17+3));glows.push(makeGlow(PAL[i]))}
setMute(SET.mute);
layout();
setState('title');
setTrack(0);
$('tLine').textContent=TLINES[0];
window.addEventListener('beforeunload',()=>{if(saveDirty)writeSave()});
requestAnimationFrame(frame);
