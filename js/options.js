const setSwitch=(tab,label,k,hint)=>({tab,type:'toggle',label,hint,key:k,get:()=>SET[k],set:v=>{SET[k]=v}});
const setRange=(tab,label,k,min,max)=>({tab,type:'range',label,key:k,min,max,step:.05,get:()=>SET[k],set:v=>{SET[k]=v}});
const setChoice=(tab,label,k,options,hint)=>({tab,type:'choice',label,options,hint,key:k,get:()=>SET[k],set:v=>{SET[k]=v}});
DPQuality.onChange(layout);
DPSettings.setup({
theme:{bg:'#eaf6ff',text:'#1d1630',accent:'#ffd23f',accentText:'#1d1630',line:'#1d1630',off:'#a6bccb'},
onChange:r=>{if(r.key)onSetChange(r.key)},
rows:[
setSwitch('sound','소리 끄기','mute'),
setRange('sound','배경음','mus',0,1),
setRange('sound','효과음','sfx',0,1),
DPFX.row,
setChoice('screen','화면 배율','res',[['max','넓게'],['std','보통'],['low','크게']]),
setChoice('screen','글자 크기','hud',[[0,'자동'],[1,'작게'],[2,'보통'],[3,'크게']]),
setRange('screen','화면 흔들림','shake',0,1.5),
setSwitch('screen','데미지 숫자','dmg'),
setChoice('control','조이스틱과 버튼','touch',[['auto','자동'],['on','항상 표시'],['off','숨김']]),
setChoice('control','이동 방식','joy',[[false,'방향 버튼'],[true,'조이스틱']]),
setRange('control','버튼 크기','ts',.7,1.5),
setRange('control','버튼 진하기','op',.2,1),
setSwitch('control','왼손 모드','lefty'),
setSwitch('control','조작 보조','assist','자동으로 조준하고, 공격을 누르고 있으면 이어서 공격합니다'),
setSwitch('control','진동','vib')
]
});
