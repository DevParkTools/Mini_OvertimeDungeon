'use strict';
function audioInit(){
 if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 try{
  const c=new AC();
  AU.ctx=c;
  AU.master=c.createGain();AU.master.gain.value=SET.mute?0:0.85;AU.master.connect(c.destination);
  AU.sfx=c.createGain();AU.sfx.connect(AU.master);
  AU.mus=c.createGain();AU.mus.connect(AU.master);
  applyVol();
  const len=c.sampleRate;
  const b=c.createBuffer(1,len,c.sampleRate);
  const d=b.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  AU.noise=b;
  AU.next=c.currentTime+0.05;
  setInterval(musicTick,25);
 }catch(e){AU.ctx=null}
}
function tone(type,f0,f1,dur,vol,t,dest){
 const c=AU.ctx;
 const o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f0,t);
 if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(dest||AU.sfx);o.start(t);o.stop(t+dur+0.02);
}
function sfx(n,p){
 const c=AU.ctx;
 if(!c||SET.mute)return;
 const t=c.currentTime;
 const l=AU.last[n];
 if(l!==undefined&&t-l<0.035)return;
 AU.last[n]=t;
 switch(n){
  case'swing':noiseHit(0.13,0.3,1800+p*500,t,null,'bandpass');tone('triangle',420+p*60,140,0.12,0.1,t);break;
  case'hit':noiseHit(0.09,0.5,3000,t,null,'bandpass');tone('square',200,70,0.08,0.18,t);break;
  case'crit':noiseHit(0.14,0.6,4000,t,null,'bandpass');tone('square',520,110,0.14,0.2,t);tone('sawtooth',130,50,0.18,0.2,t);break;
  case'shoot':tone('sawtooth',700,200,0.09,0.12,t);noiseHit(0.05,0.15,5000,t,null,'highpass');break;
  case'abreak':tone('square',300,100,0.05,0.1,t);break;
  case'jump':tone('square',240,480,0.1,0.07,t);break;
  case'land':noiseHit(0.06,0.2,500,t);break;
  case'roll':noiseHit(0.2,0.25,900,t,null,'bandpass');break;
  case'hurt':tone('sawtooth',260,60,0.25,0.25,t);noiseHit(0.15,0.35,1200,t);break;
  case'pdie':tone('sawtooth',300,30,0.9,0.3,t);noiseHit(0.5,0.4,700,t);break;
  case'pickup':tone('square',880,1320,0.07,0.06,t);tone('square',1320,1760,0.07,0.05,t+0.05);break;
  case'heal':tone('sine',440,880,0.3,0.2,t);tone('sine',660,1320,0.3,0.15,t+0.1);break;
  case'chest':tone('triangle',523,523,0.1,0.2,t);tone('triangle',659,659,0.1,0.2,t+0.1);tone('triangle',784,784,0.2,0.2,t+0.2);break;
  case'gate':tone('square',110,60,0.35,0.2,t);noiseHit(0.3,0.3,400,t);break;
  case'roar':tone('sawtooth',90,40,1.0,0.35,t);noiseHit(0.8,0.4,500,t);break;
  case'slam':noiseHit(0.35,0.7,300,t);tone('sine',90,30,0.3,0.5,t);break;
  case'die':noiseHit(0.2,0.4,1500,t);tone('square',300,60,0.2,0.15,t);break;
  case'windup':tone('square',300,600,0.15,0.06,t);break;
  case'eswing':noiseHit(0.1,0.25,1500,t,null,'bandpass');break;
  case'bdash':tone('sawtooth',500,200,0.2,0.1,t);break;
  case'ebolt':tone('square',520,260,0.15,0.07,t);break;
  case'bjump':tone('square',120,300,0.25,0.15,t);break;
  case'boom':noiseHit(0.5,0.8,350,t);tone('sine',120,30,0.4,0.5,t);tone('square',200,50,0.2,0.15,t);break;
  case'throw':tone('triangle',300,500,0.1,0.1,t);break;
  case'perfect':tone('sine',880,1760,0.25,0.2,t);tone('triangle',1320,1320,0.2,0.12,t+0.06);break;
  case'select':tone('square',660,990,0.06,0.08,t);break;
  case'buy':tone('square',660,660,0.07,0.1,t);tone('square',990,990,0.12,0.1,t+0.07);break;
  case'portal':tone('sine',220,880,0.6,0.25,t);tone('sine',330,1320,0.6,0.15,t);break;
  case'fanfare':tone('square',523,523,0.15,0.15,t);tone('square',659,659,0.15,0.15,t+0.15);tone('square',784,784,0.15,0.15,t+0.3);tone('square',1046,1046,0.5,0.15,t+0.45);break;
 }
}
function playStep(step,t,T,sd){
 const st=step&15,bar=(step>>4)&3;
 const b=T.bass[st];
 if(b>=0){const f=mtof(T.root+deg(T.sc,b));tone(T.wave,f,f,sd*1.8,0.45,t,AU.mus)}
 if(T.kick[st])tone('sine',150,40,0.18,0.9,t,AU.mus);
 if(T.snare[st])noiseHit(0.14,0.3,2200,t,AU.mus,'bandpass');
 if(T.hat&&st%T.hat===0)noiseHit(0.04,0.1,8000,t,AU.mus,'highpass');
 const ln=AU.lead[bar*16+st];
 if(ln!==-99){const f=mtof(T.root+24+ln);tone('square',f,f,sd*1.5,0.09,t,AU.mus);tone('square',f,f,sd*1.5,0.035,t+sd*3,AU.mus)}
}
function musicTick(){
 const c=AU.ctx;
 if(AU.track<0||c.state!=='running'||SET.mute)return;
 const T=TRACKS[AU.track],sd=15/T.bpm;
 if(AU.next<c.currentTime-0.2)AU.next=c.currentTime+0.05;
 while(AU.next<c.currentTime+0.16){playStep(AU.step,AU.next,T,sd);AU.next+=sd;AU.step++}
}
function applyVol(){
 if(AU.master)AU.master.gain.value=SET.mute?0:0.85;
 if(AU.sfx)AU.sfx.gain.value=0.9*SET.sfx;
 if(AU.mus)AU.mus.gain.value=0.45*SET.mus;
}
function setMute(m){
 SET.mute=m;writeSet();
 applyVol();
 $('btnSnd').textContent=m?'✕':'♪';
}
