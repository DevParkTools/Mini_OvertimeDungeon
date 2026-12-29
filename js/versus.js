let raceDeaths=0,raceBonus=0,raceSeed=0;
const baseRaceStep=stepGame,baseRaceLoad=loadStage,baseRaceKill=killPlayer,baseRaceEnemy=killEnemy,baseRacePause=pauseGame,baseRaceWin=onWin;
stepGame=dt=>{if(!Match.frozen)baseRaceStep(dt)};
loadStage=si=>{
 if(Match.playing)DPMulti.withSeed(raceSeed+si,()=>baseRaceLoad(si));
 else baseRaceLoad(si);
};
killPlayer=()=>{
 if(!Match.playing){baseRaceKill();return}
 raceDeaths++;P.hp=P.mhp;P.inv=2.5;shake=10;sfx('pdie');
 toast('새치기를 당했습니다. -150점');
};
killEnemy=(e,silent)=>{
 if(Match.live&&!e.dead&&!silent)raceBonus+=e.type===4?1500:e.elite?200:e.type===3?150:100;
 baseRaceEnemy(e,silent);
};
pauseGame=()=>{if(Match.playing)Match.askQuit();else baseRacePause()};
onWin=()=>{if(Match.playing)MP.match.finish();else baseRaceWin()};
const MP=Match.setup({
 game:'Mini_OvertimeDungeon',title:'화장실 선착순',desc:'같은 복도를 120초 동안 돌파합니다. 줄 선 사람을 많이 보낸 쪽이 이깁니다. 500점마다 상대 앞에 새치기를 보냅니다.',
 rule:'score',time:120,aiScore:[900,1900,3200],aiStep:100,attackEvery:500,attackText:'상대가 새치기를 보냈습니다',
 theme:{accent:'#ffd23f',accentInk:'#1d1630',bg:'#eaf6ff',ink:'#1d1630',line:'#1d1630',font:'"Noto Sans KR",system-ui,sans-serif'},hudTop:58
},{
 prepare(m){
  raceDeaths=0;raceBonus=0;raceSeed=m.seed;
  save.up.fill(0);save.diff=0;save.wpn=0;hintShown=true;
  startRun();
 },
 score:()=>Math.max(0,raceBonus+run.stage*500-raceDeaths*150),
 attacked(n){
  if(P.dead||!rooms.length)return;
  for(let i=0;i<Math.min(n*2,5);i++){
   const e=mkEnemy(2,P.x+(i%2?70:-70),P.y-60-i*8,-1,curStage);
   e.awake=true;enemies.push(e);
  }
 }
});
$('bVersus').addEventListener('click',()=>{audioInit();Match.open()});
