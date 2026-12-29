'use strict';
const AD=[0.24,0.24,0.36],LU=[95,95,190],AW=[26,26,38],AH=[22,22,30],DM=[1,1,1.7],KB=[90,90,230],STN=[0.2,0.2,0.4],HS=[0.045,0.045,0.095],SK=[1.5,1.5,4],WIN=[[0.18,0.6],[0.18,0.6],[0.22,0.62]];
const TQ=[];
const FNT={};
const UPS=[
{n:'유산균 정기구독',d:'최대 체력 +12',max:10,c:12},
{n:'휴지심 단련',d:'공격력 +8%',max:10,c:20},
{n:'편한 운동화',d:'이동 속도 +3%',max:6,c:25},
{n:'정수기 위치 암기',d:'생수 +1',max:3,c:60},
{n:'빈 칸 감지',d:'치명타 확률 +4%',max:8,c:25},
{n:'청소 용역비',d:'용역비 획득량 +12%',max:6,c:35},
{n:'두루마리 리필',d:'휴지 재충전 속도 +12%',max:6,c:25},
{n:'강력 세제',d:'폭탄 재사용 시간 -8%',max:5,c:30}
];
const SET={mute:false,mus:0.7,sfx:0.8,shake:1,res:'max',touch:'auto',ts:1,op:0.55,joy:false,lefty:false,hud:0,dmg:true,vib:true,assist:true};
const DIFF=[{n:'보통',hp:1,dmg:1,core:1,req:0},{n:'어려움',hp:1.4,dmg:1.3,core:1.4,req:1},{n:'지옥',hp:1.9,dmg:1.7,core:2,req:2}];
const WP=[{n:'대걸레',d:'균형형',sp:1,dm:1,rc:1,kb:1,req:1,c0:'#7ddc6a',c1:'#f5ffe0'},{n:'화장실 솔',d:'빠르고 가볍다',sp:0.72,dm:0.7,rc:0.85,kb:0.8,req:2,c0:'#b08a4a',c1:'#f1d9a8'},{n:'변기 뚜껑',d:'느리지만 묵직하다',sp:1.45,dm:1.9,rc:1.25,kb:1.4,req:3,c0:'#ff6b9a',c1:'#ffffff'}];
const save={cores:0,up:[0,0,0,0,0,0,0,0],runs:0,wins:0,best:0,diff:0,wpn:0,kills:0,day:''};
const AU={ctx:null,master:null,sfx:null,mus:null,noise:null,last:{},track:-1,step:0,next:0,lead:null};
const TRACKS=[
{bpm:72,root:38,sc:[0,2,3,5,7,8,10],bass:[0,-1,-1,-1,0,-1,-1,-1,2,-1,-1,-1,4,-1,-1,-1],kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],snare:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],hat:4,lead:0.4,seed:5,wave:'triangle'},
{bpm:100,root:40,sc:[0,2,3,5,7,8,10],bass:[0,-1,0,-1,0,-1,0,2,0,-1,0,-1,4,-1,3,-1],kick:[1,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:2,lead:0.5,seed:11,wave:'sawtooth'},
{bpm:112,root:43,sc:[0,1,3,5,7,8,10],bass:[0,-1,0,0,-1,0,-1,1,0,-1,0,0,-1,3,-1,1],kick:[1,0,0,0,0,0,1,0,1,0,0,1,0,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1],hat:2,lead:0.55,seed:23,wave:'sawtooth'},
{bpm:120,root:41,sc:[0,2,3,5,7,8,11],bass:[0,0,-1,0,0,-1,0,-1,3,3,-1,3,3,-1,4,-1],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,1],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:2,lead:0.6,seed:37,wave:'sawtooth'},
{bpm:144,root:38,sc:[0,1,3,5,6,8,10],bass:[0,0,-1,0,0,-1,0,0,1,1,-1,1,1,-1,3,-1],kick:[1,0,0,0,1,0,0,0,1,0,0,1,1,0,0,0],snare:[0,0,0,0,1,0,0,1,0,0,0,0,1,0,1,0],hat:1,lead:0.7,seed:51,wave:'sawtooth'}
];
const ACT={left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],jump:['Space','KeyZ'],atk:['KeyJ','KeyX'],shoot:['KeyK','KeyC'],roll:['KeyL','ShiftLeft','ShiftRight'],heal:['KeyH','KeyQ'],skill:['KeyU','KeyE']};
const codeMap={};
const keyState={},tHeld={},held={},edge={};
const padNow={},padPrev={};
const PAL=[
{name:'지하 1층 고장 난 화장실',bg0:'#07120f',bg1:'#0d2a24',far:'#123a30',near:'#0a241e',wall:'#2c4a42',wallD:'#1f3832',wallL:'#4f7d6c',top:'#7fe0a2',acc:'#58f2a8',plat:'#8a6b3c',back:'#0f1f1b',glow:'#6dffc0'},
{name:'12층 줄 서는 화장실',bg0:'#0b1217',bg1:'#192e3c',far:'#203b4d',near:'#12232e',wall:'#3f5665',wallD:'#2c3d48',wallL:'#618399',top:'#a5d5f5',acc:'#97cef3',plat:'#6f5a4a',back:'#141f26',glow:'#94cdf3'},
{name:'임원 전용 화장실',bg0:'#14070a',bg1:'#3a0f18',far:'#4d1420',near:'#2a0a12',wall:'#5c3438',wallD:'#40242a',wallL:'#8a4f55',top:'#ff7a6e',acc:'#ff5a4a',plat:'#7a5a40',back:'#240d12',glow:'#ff7a50'}
];
const bgs=[],glows=[];
const rooms=[],props=[],chests=[],enemies=[],barrels=[],portal={on:false,x:0,y:0};
const ET=[
{w:10,h:16,hp:30,spd:42,dmg:12,val:3,armor:0,fly:0},
{w:10,h:18,hp:22,spd:48,dmg:9,val:4,armor:0,fly:0},
{w:10,h:8,hp:14,spd:70,dmg:10,val:2,armor:0,fly:1},
{w:16,h:24,hp:90,spd:26,dmg:22,val:9,armor:1,fly:0},
{w:26,h:36,hp:850,spd:0,dmg:16,val:40,armor:1,fly:0}
];
const WT=[[50,30,20,0],[35,25,20,20],[25,25,20,30]];
const HPM=[1,1.35,1.8],DMM=[1,1.2,1.45];
const P={x:0,y:0,vx:0,vy:0,w:10,h:18,face:1,ground:false,coy:0,jb:0,ab:0,rlb:0,sb:0,hb:0,jcut:false,drop:0,hp:100,mhp:100,dh:100,inv:0,rinv:0,hurt:0,roll:0,rcd:0,atk:0,adur:0.24,combo:0,ct:0,hid:0,shcd:0,shanim:0,ammo:5,ammoT:0,heals:2,anim:0,dead:false,sq:0,safeX:0,safeY:0,safeT:0,rm:-1,dustT:0,wpn:0,kb:0,kcd:0,pd:0,pdc:0};
const S={mhp:100,atk:1,spd:1,heals:2,crit:0.05,core:1,reg:1,ammoMax:5};
const parts=[],texts=[],arrows=[],ebolts=[],picks=[],bombs=[],bubs=[];
const BS=8,BFONT='700 8px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const MOTES=[];
const CONF=['#ffffff','#f4f0e0','#ffe066','#7fb8ff','#ff8aa0'];
const LINES=[['여기 점검 중입니다','아래층으로 가세요','줄 서세요','제가 먼저 왔어요','휴지… 휴지 있어요?'],['똑똑','안에 계세요?','멀었어요?','저도 급해요','똑똑똑똑'],['띠링','대기 인원 99명','앞에 42명 있습니다'],['신문 아직 덜 읽었네','여긴 임원 전용이야','사원증 찍고 들어가','노크 했나?'],['12층은 가 봤어?','3면 다 읽고 나갈게','비데 점검 중이야']];
const HURTL=[['바닥 미끄러워요','청소 중인데요','어이쿠','물 튀었어요'],['아직 안 나왔어요','잠깐만요','어, 휴지 떨어졌다']];
const KILLL=['먼저 가세요…','칸 비었습니다…','휴지는 두고 갈게…','물은 내리고 갈게요…','손은 씻고 가세요…'];
const PHURT=['참을 수 있다','아직 괜찮다','배가 아니라 등이다','다리 꼬면 된다','방금 위험했다'];
const MOCK=['비켜요!','바닥 젖었어요','노크 먼저요','줄 서라니까요','점검 중!'];
const COMBOC=['연속 노크!','길이 열린다','거의 다 왔다','다리가 빨라진다'];
const DEADH=['☠ 늦었습니다','☠ 바지를 갈아입는 중','☠ 화장실까지 3m 남았습니다','☠ 다음 층은 열려 있었습니다','☠ 관리실에서 안내 방송을 했습니다'];
const DEADS=['돌진하는 동안에는 맞지 않습니다','체력이 줄면 생수를 마시세요','적이 번쩍일 때 돌진하면 피할 수 있습니다','모은 용역비로 능력을 올릴 수 있습니다','세제 통 근처로 적을 모으면 편합니다'];
const CLRL=['길 비켜 주세요','급하면 다 된다','화장실이 보인다','한 층만 더','노크는 끝났다'];
const STAMPS=['다음 분','여기도 고장','옆 건물로 가세요','바닥 청소 완료','내일 다시 오세요','점검 연장합니다'];
const TLINES=['전 층 화장실이 오늘 동시에 점검에 들어갔다','다리를 꼬면 3분은 버틸 수 있다','정수기 옆에 화장실이 있다는 소문이 있다','12층 화장실에는 줄이 42명 있다','임원 화장실에는 비데가 세 대 있다','마지막 칸에는 아직 누가 있다'];
const RANKS=['인턴','사원','대리','과장','차장','부장'];
const SCR=['scTitle','scSlots','scHub','scSet','scChoice','scShop','scHelp','scPause','scDead','scWin'];
const UP_IC=['❤','⚔','👢','☕','🎯','◆','📄','💣'];
const SETUI=[
{h:'소리'},
{k:'mute',l:'소리',o:[[false,'켜짐'],[true,'꺼짐']]},
{k:'mus',l:'배경음 볼륨',r:[0,1,0.05]},
{k:'sfx',l:'효과음 볼륨',r:[0,1,0.05]},
{h:'화면'},
{k:'res',l:'해상도',s:'도트가 촘촘할수록 선명하고 넓게 보입니다',o:[['max','최대'],['std','표준'],['low','크게']]},
{k:'shake',l:'화면 흔들림',r:[0,1.5,0.1]},
{k:'dmg',l:'데미지 숫자',o:[[true,'표시'],[false,'숨김']]},
{k:'hud',l:'HUD 크기',o:[[0,'자동'],[1,'작게'],[2,'보통'],[3,'크게']]},
{k:'vib',l:'진동 (모바일)',o:[[true,'켜짐'],[false,'꺼짐']]},
{l:'화면 회전',a:()=>DPRotate.toggle(),v:()=>DPRotate.on?'켜짐':'꺼짐'},
{h:'조작 보조'},
{k:'assist',l:'조작 보조',s:'자동 조준 · 공격 꾹 누르면 연속 공격 (모바일 추천)',o:[[true,'켜짐'],[false,'꺼짐']]},
{h:'터치 조작'},
{k:'touch',l:'터치 버튼 표시',s:'자동: 터치 기기에서만 표시',o:[['auto','자동'],['on','항상'],['off','숨김']]},
{k:'joy',l:'이동 방식',o:[[false,'방향 버튼'],[true,'조이스틱']]},
{k:'lefty',l:'왼손 배치',o:[[false,'기본'],[true,'좌우 반전']]},
{k:'ts',l:'버튼 크기',r:[0.7,1.5,0.05]},
{k:'op',l:'버튼 투명도',r:[0.2,1,0.05]}
];
const BIC=['💪','💊','👟','🎯','🍱','☕','📄','🌶','💰'];
const MC=[{ag:130,rg:26,wu:0.42,sw:0.14,rc:0.45,cd:1.1,lu:60,jmp:300},null,null,{ag:160,rg:38,wu:0.72,sw:0.2,rc:0.85,cd:1.6,lu:90,jmp:0}];
const FONT=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001010010','111101111101111','111101111001111','000101010101000'];
const TWIN=[];
const TSCRIPT=[[0,'화장실 어디예요'],[1,'여기 점검 중입니다'],[2,'여기도 점검 중'],[0,'휴지 있는 사람?'],[3,'똑똑'],[2,'아래층으로 가세요'],[0,'12층은 열려 있대요'],[1,'미끄럼 주의']];
const TCH=[{type:-1},{type:0,state:0,vx:12,t:0,f:1,h:22},{type:3,state:0,vx:10,t:0,f:-1,h:29},{type:1,state:0,vx:10,t:0,f:-1,h:22}];
