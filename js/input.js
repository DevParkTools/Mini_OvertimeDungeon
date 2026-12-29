'use strict';
function pollPad(){
 let gps=null;
 if(padOk){try{gps=navigator.getGamepads?navigator.getGamepads():null}catch(e){padOk=false}}
 for(let i=0;i<NAMES.length;i++){padPrev[NAMES[i]]=padNow[NAMES[i]];padNow[NAMES[i]]=false}
 let st=false;
 if(gps){
  for(let g=0;g<gps.length;g++){
   const pd=gps[g];
   if(!pd||!pd.connected)continue;
   const ax=pd.axes,b=pd.buttons;
   const bt=k=>!!(b[k]&&b[k].pressed);
   if((ax[0]||0)<-0.4||bt(14))padNow.left=true;
   if((ax[0]||0)>0.4||bt(15))padNow.right=true;
   if((ax[1]||0)<-0.5||bt(12))padNow.up=true;
   if((ax[1]||0)>0.5||bt(13))padNow.down=true;
   if(bt(0))padNow.jump=true;
   if(bt(2))padNow.atk=true;
   if(bt(3)||bt(7))padNow.shoot=true;
   if(bt(1))padNow.roll=true;
   if(bt(4))padNow.heal=true;
   if(bt(5))padNow.skill=true;
   if(bt(9))st=true;
  }
 }
 for(let i=0;i<NAMES.length;i++){const n=NAMES[i];if(padNow[n]&&!padPrev[n])edge[n]=true}
 if(st&&!padStart){if(state==='play')pauseGame();else if(state==='pause')resumeGame()}
 padStart=st;
}
function touchShown(){return SET.touch==='on'||(SET.touch==='auto'&&touchOn)}
function joySet(n,v){if(v&&!tHeld[n])edge[n]=true;tHeld[n]=v}
function joyMove(e){
 const r=joyEl.getBoundingClientRect();
 let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
 const rad=r.width/2,m=Math.hypot(dx,dy);
 if(m>rad){dx*=rad/m;dy*=rad/m}
 joyK.style.transform='translate('+dx+'px,'+dy+'px)';
 const th=rad*0.28;
 joySet('left',dx<-th);joySet('right',dx>th);joySet('up',dy<-th*1.5);joySet('down',dy>th*1.5);
}
function joyEnd(){joyId=-1;joyK.style.transform='';joySet('left',false);joySet('right',false);joySet('up',false);joySet('down',false)}
function onDeath(quit){
 save.runs++;save.kills+=run.kills;save.best=Math.max(save.best,run.stage+1);writeSave();saveDirty=false;
 updateTitleInfo();
 $('deadStamp').textContent=pick(STAMPS);$('deadH').textContent=pick(DEADH);$('deadSub').textContent=pick(DEADS);
 $('deadInfo').innerHTML=chipsHtml([['🏁','STAGE '+(run.stage+1),quit?'포기':'도달'],['☠',run.kills,'처치'],['⏱',fmtTime(run.time),'시간'],['◆','+'+run.cores,'획득 용역비']])+progHtml();
 setState('dead');showScr('scDead');setTrack(0);$('bossBar').classList.remove('on');
}
function onWin(){
 const bonus=120;
 coreAcc=0;save.cores+=bonus;run.cores+=bonus;
 save.runs++;save.wins++;save.kills+=run.kills;save.best=Math.max(save.best,4);writeSave();saveDirty=false;
 updateTitleInfo();
 $('winInfo').innerHTML=chipsHtml([['☠',run.kills,'처치'],['⏱',fmtTime(run.time),'시간'],['◆','+'+run.cores,'획득 용역비 (보너스 '+bonus+')']])+progHtml();
 setState('win');showScr('scWin');setTrack(0);
}
function onSetChange(k){writeSet();if(k==='mute'||k==='mus'||k==='sfx')applyVol();if(k==='mute')$('btnSnd').textContent=SET.mute?'✕':'♪';layout();setState(state)}
function bind(id,fn){$(id).addEventListener('click',()=>{audioInit();sfx('select');fn()})}
function pollInput(){
 pollHeld();
 if(edge.jump)P.jb=0.16;
 if(edge.atk)P.ab=0.18;
 if(edge.roll)P.rlb=0.15;
 if(edge.shoot)P.sb=0.15;
 if(edge.heal)P.hb=0.15;
 if(edge.skill)P.kb=0.15;
 edgeClear();
}
