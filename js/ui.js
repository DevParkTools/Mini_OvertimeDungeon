'use strict';
function showScr(id){for(let i=0;i<SCR.length;i++)$(SCR[i]).classList.toggle('show',SCR[i]===id)}
function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
function toTitle(){document.body.style.background='#06080a';setState('title');showScr('scTitle');setTrack(0);$('bossBar').classList.remove('on');lockInput=false}
function segBtn(par,label,sub,on,dis,fn){
 const b=mkEl('button',on?'on':'');b.textContent=label;
 if(sub){const sm=mkEl('small','',sub);b.appendChild(sm)}
 b.disabled=!!dis;
 b.addEventListener('click',()=>{audioInit();sfx('select');fn()});
 par.appendChild(b);
}
function updateTitleInfo(){
 $('hubInfo').innerHTML=chipsHtml([['◆',save.cores,'용역비'],['💼',rankOf(save),'직급'],['🏆',save.wins,'클리어'],['🏁',save.best,'최고 STAGE']])+dayMsg;
 $('bShop').classList.toggle('badge',upgradeReady());
 $('bDShop').classList.toggle('badge',upgradeReady());
 $('bWShop').classList.toggle('badge',upgradeReady());
}
function buildShop(){
 const box=$('upList');
 box.innerHTML='';
 $('shopCores').textContent=save.cores;
 for(let i=0;i<UPS.length;i++){
  const u=UPS[i],lvl=save.up[i],maxed=lvl>=u.max,cost=upCost(i);
  const row=document.createElement('div');row.className='up';
  const nm=document.createElement('div');nm.className='nm';
  const ico=mkEl('div','ki',UP_IC[i]);ico.style.fontSize='24px';ico.style.width='32px';ico.style.textAlign='center';
  row.appendChild(ico);
  const a=document.createElement('div');a.textContent=u.n;
  const b=document.createElement('div');b.textContent=u.d;
  nm.appendChild(a);nm.appendChild(b);
  const lv2=document.createElement('div');lv2.className='lv';lv2.textContent='Lv '+lvl+'/'+u.max;
  const btn=document.createElement('button');
  btn.textContent=maxed?'MAX':cost;
  btn.disabled=maxed||save.cores<cost;
  btn.addEventListener('click',()=>{
   audioInit();
   if(save.up[i]>=UPS[i].max||save.cores<upCost(i))return;
   save.cores-=upCost(i);save.up[i]++;writeSave();sfx('buy');buildShop();updateTitleInfo();
  });
  row.appendChild(nm);row.appendChild(lv2);row.appendChild(btn);box.appendChild(row);
 }
}
function openSet(from){
 setFrom=from;
 const sc0=$('scSet').scrollTop;
 const box=$('setList');box.innerHTML='';
 for(let i=0;i<SETUI.length;i++){
  const c=SETUI[i];
  if(c.a&&!DPRotate.can)continue;
  if(c.h){box.appendChild(mkEl('div','sech',c.h));continue}
  const row=mkEl('div','srow');
  const l=mkEl('div','l',c.l);
  if(c.s)l.appendChild(mkEl('small','',c.s));
  row.appendChild(l);
  if(c.a){
   const seg=mkEl('div','seg');
   segBtn(seg,c.v(),'',false,false,()=>{c.a();openSet(setFrom)});
   row.appendChild(seg);
  }else if(c.o){
   const seg=mkEl('div','seg');
   for(let j=0;j<c.o.length;j++){
    const ov=c.o[j];
    segBtn(seg,ov[1],'',SET[c.k]===ov[0],false,()=>{SET[c.k]=ov[0];onSetChange(c.k);openSet(setFrom)})
   }
   row.appendChild(seg);
  }else{
   const inp=document.createElement('input');inp.type='range';inp.min=c.r[0];inp.max=c.r[1];inp.step=c.r[2];inp.value=SET[c.k];
   const vl=mkEl('span','',Math.round(SET[c.k]*100)+'%');vl.style.minWidth='42px';
   inp.addEventListener('input',()=>{SET[c.k]=parseFloat(inp.value);vl.textContent=Math.round(SET[c.k]*100)+'%';if(c.k==='mus'||c.k==='sfx')applyVol()});
   inp.addEventListener('change',()=>{onSetChange(c.k);if(c.k==='sfx')sfx('hit')});
   row.appendChild(inp);row.appendChild(vl);
  }
  box.appendChild(row);
 }
 showScr('scSet');
 $('scSet').scrollTop=sc0;
}
function openShop(from){shopFrom=from;buildShop();showScr('scShop')}
function updateRoomLogic(){
 const px=P.x/TS;
 let r=P.rm>=0?rooms[P.rm]:null;
 if(r===null||px<r.x0||px>=r.x0+r.w){
  for(let i=0;i<rooms.length;i++){if(px>=rooms[i].x0&&px<rooms[i].x0+rooms[i].w){P.rm=i;r=rooms[i];if(!r.visited){r.visited=true;run.rooms++}break}}
 }
 if(r!==null&&r.lockable&&!r.locked&&!r.cleared&&px>r.x0+3.5&&px<r.x0+r.w-3.5&&!P.dead)lockRoom(r,P.rm);
}
function openChoice(bonus,mid){
 $('chSub').textContent=mid?'첫 방 통과 선물입니다':'하나만 가져갈 수 있습니다';
 const box=$('chList');box.innerHTML='';
 const pool=BUFFS.slice(),opts=[];
 while(opts.length<3&&pool.length)opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 for(let i=0;i<opts.length;i++){
  const b=opts[i],el=mkEl('button','');
  const mm=/^(.*?) \((.*)\)$/.exec(b.t);
  el.innerHTML='<i>'+BIC[BUFFS.indexOf(b)]+'</i><span><b>'+(mm?mm[1]:b.t)+'</b><small>'+(mm?mm[2]:'')+'</small></span>';
  el.addEventListener('click',()=>{
   audioInit();sfx('chest');
   b.f();calcStats();P.mhp=S.mhp;
   hideScr();setState('play');
   if(mid){toast('룬 장착 완료 '+b.t);return}
   loadStage(curStage+1);
   toast('용역비 +'+bonus+' 획득. 룬: '+b.t);
  });
  box.appendChild(el);
 }
 pendingStage=false;
 setState('choice');showScr('scChoice');
}
function openChest(c){
 c.open=true;
 const b=pick(BUFFS);
 b.f();calcStats();
 P.mhp=S.mhp;
 toast('보물 상자: '+b.t);say(P,'휴지 세 칸 발견',1.4);
 sfx('chest');
 burst(c.x,c.y-8,18,100,0.7,'#ffd36b',2,200);
 dropCores(c.x,c.y-10,10,1);
}
function drawHUD(){
 const x=28,y=6,bw=84;
 {
  const lo=P.hp<P.mhp*0.3&&!P.dead,hu=P.hurt>0,bl=lo&&(((tAnim*4)|0)&1);
  R(4,4,21,21,'#000');R(5,5,19,19,hu?'#c83a3a':lo?(bl?'#7a2430':'#4a1a2a'):'#315369');R(5,5,19,2,'rgba(255,255,255,0.18)');
  if(!gdraw('port'+(hu?1:lo?2:0),14,38,1,false)){
  R(9,10,11,10,'#f2c9a0');R(9,8,11,4,'#232a2f');R(8,10,2,3,'#232a2f');
  if(hu||lo){R(11,14,3,1,'#232a2f');R(16,14,3,1,'#232a2f');R(13,18,5,1,'#8a3a3a')}
  else{R(11,13,3,3,'#fff');R(12,14,2,2,'#232a2f');R(16,13,3,3,'#fff');R(17,14,2,2,'#232a2f');R(11,17,3,1,'#b08aa8');R(16,17,3,1,'#b08aa8');R(13,19,5,1,'#c0786a')}
  R(13,21,3,3,'#e9f0f4');R(14,21,1,3,'#d63c3c');
  if(lo){R(21,9,2,3,'#7fd8ff');R(21,12,2,1,'#bfeeff')}
  }
 }
 R(x-2,y-2,bw+4,10,'#000');R(x-1,y-1,bw+2,8,'#3d4d57');R(x,y,bw,6,'#2a0a0a');
 R(x,y,Math.round(bw*clamp(P.dh/P.mhp,0,1)),6,'#ffffff');
 R(x,y,Math.round(bw*clamp(P.hp/P.mhp,0,1)),6,'#e0392b');R(x,y,Math.round(bw*clamp(P.hp/P.mhp,0,1)),2,'#ff7a6e');
 for(let k=1;k<4;k++)R(x+Math.round(bw*k/4),y,1,6,'rgba(0,0,0,0.4)');
 drawNum(Math.max(0,Math.ceil(P.hp)),x+bw+6,y+1,'#ffffff',1);
 for(let i=0;i<S.heals;i++){
  const fx=x+i*8,on=i<P.heals;
  R(fx+1,y+11,4,2,on?'#cbdbe5':'#3d4d57');R(fx,y+13,6,6,on?'#4dff9a':'#2d3941');R(fx+1,y+14,2,2,on?'#b6ffd6':'#3d4d57');
 }
 for(let i=0;i<S.ammoMax;i++){
  const ax=x+i*7,on=i<P.ammo;
  R(ax,y+23,6,1,on?'#f5e6b0':'#3d4d57');R(ax+5,y+22,1,3,on?'#ffffff':'#3d4d57');
  if(i===P.ammo&&P.ammo<S.ammoMax)R(ax,y+23,Math.round(6*P.ammoT),1,'#8a8470');
 }
 const cs=run.cores;
 let dg=1,t=cs;while(t>=10){t=(t/10)|0;dg++}
 const cw=dg*4+10,cxp=VW-cw-6-(parseFloat(cv.style.top)<50?Math.round(96/(SC*HSC)):0);
 R(cxp+1,y,3,5,'#ffe066');R(cxp,y+1,5,3,'#ffe066');R(cxp+2,y+1,1,1,'#fff');
 drawNum(cs,cxp+8,y,'#ffe066',1);
 const rw=7,tot=rooms.length*rw,rx=Math.round((VW-tot)/2),ry=VH-8;
 if(!touchShown()||VW>=280){
  for(let i=0;i<rooms.length;i++){
   const r=rooms[i];
   const col=r.t==='boss'?'#ff4d4d':r.t==='exit'?'#ffd36b':i===P.rm?'#ffffff':r.cleared&&r.visited?'#4dff9a':'#4d5d67';
   R(rx+i*rw,ry,5,3,col);
   if(i===P.rm)R(rx+i*rw+1,ry-3,3,2,'#ffffff');
  }
 }
 {
  const by=y+31,rdy=P.kcd<=0;
  R(x,by,10,8,rdy?'#2c3338':'#1b2125');R(x+1,by-1,8,1,rdy?'#4c575e':'#2c3338');R(x+4,by-3,1,2,rdy?'#ffb347':'#4a3a2a');R(x+2,by+2,2,2,rdy?'#ff4d4d':'#3a2a2a');
  if(!rdy)R(x+12,by+3,Math.round(24*(1-P.kcd/6)),2,'#ff9f3a');
  if(P.pd>0){R(x+12,by,Math.round(24*P.pd/3),2,'#7ff6ff')}
 }
if(state==='play'&&!P.dead&&P.rm>=0){
  const gr=rooms[P.rm];
  if(gr&&gr.t!=='boss'&&(gr.cleared||!gr.lockable)&&!lockInput){
   const dirA=(gr.t==='exit'&&portal.on)?(portal.x>=P.x?1:-1):1;
   const ay=touchShown()&&VW>VH?Math.round(VH*0.34):Math.round(clamp((P.y-camRY-30)/HSC,24,VH-24)),bob=Math.round(Math.sin(tAnim*6)*2);
   const ax=dirA>0?VW-8+bob:8-bob;
   const col=((tAnim*3)|0)&1?'#ffd36b':'#fff3b0';
   for(let i=-4;i<=4;i++){
    const w=5-Math.abs(i),x0=dirA>0?ax-10:ax+10-w*2;
    R(x0-1,ay+i*2-1,w*2+2,4,'#000');
   }
   for(let i=-4;i<=4;i++){
    const w=5-Math.abs(i),x0=dirA>0?ax-10:ax+10-w*2;
    R(x0,ay+i*2,w*2,2,col);
   }
  }
 }
 if(run.combo>=3&&run.comboT>0){
  const cxx=VW-30;
  glyph(10,cxx,y+14,'#ffd36b',2);
  drawNum(run.combo,cxx+8,y+14,'#ffd36b',2);
  const cl=run.combo>=15?COMBOC[3]:run.combo>=10?COMBOC[2]:run.combo>=6?COMBOC[1]:COMBOC[0];
  ptext(cl,(VW-6)*HSC,(y+27)*HSC,8*HSC,run.combo>=10?'#ff9f3a':'#ffd36b','right','top',2*HSC,1);
 }
}
function buildTitleBG(){
 const c=document.createElement('canvas');c.width=VW;c.height=VH;
 const g=c.getContext('2d');
 const q=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w,h)};
 const por=VH>VW,gy=Math.round(VH*(por?0.76:0.7));
 TWIN.length=0;
 const wall=g.createLinearGradient(0,0,0,gy);wall.addColorStop(0,'#091116');wall.addColorStop(1,'#1d384a');
 g.fillStyle=wall;g.fillRect(0,0,VW,gy);
 for(let x=0;x<VW;x+=48){q(x,0,1,gy,'rgba(255,255,255,0.04)');q(x+24,Math.round(gy*0.12),1,gy,'rgba(0,0,0,0.14)')}
 const ch=Math.max(6,Math.round(gy*0.07));
 q(0,0,VW,ch,'#050a0d');
 const lw=Math.round(VW*0.16);
 for(let x=Math.round(VW*0.08);x<VW-lw;x+=Math.round(VW*0.3)){q(x,ch,lw,3,'#d8ecff');q(x,ch+3,lw,1,'#506f84')}
 const ww=Math.round(VW*(por?0.8:0.4)),wh=Math.round(gy*(por?0.26:0.36)),wx=Math.round((VW-ww)/2),wy=Math.round(gy*(por?0.46:0.34));
 tW={x:wx,y:wy,w:ww,h:wh};tPost=null;
 const sky=g.createLinearGradient(0,wy,0,wy+wh);sky.addColorStop(0,'#122634');sky.addColorStop(0.62,'#304f64');sky.addColorStop(1,'#d27a6a');
 g.fillStyle=sky;g.fillRect(wx,wy,ww,wh);
 for(let i=0;i<18;i++)q(wx+hash(i,3)*ww,wy+hash(i,5)*wh*0.5,1,1,'#ffffff');
 const mr=Math.max(5,Math.round(wh*0.14)),mx=Math.round(wx+ww*0.78),my=Math.round(wy+wh*0.26);
 for(let dy=-mr;dy<=mr;dy++){const hw=Math.round(Math.sqrt(mr*mr-dy*dy));q(mx-hw,my+dy,hw*2,1,'#fff3c8')}
 for(let dy=-mr;dy<=mr-3;dy++){const hw=Math.round(Math.sqrt(mr*mr-dy*dy));q(mx-hw-mr*0.5,my+dy-1,Math.max(0,hw*1.1),1,'#304f64')}
 for(let L=0;L<2;L++){
  let bx=wx;
  while(bx<wx+ww){
   const bw=6+Math.floor(hash(bx,L+11)*9),bh=Math.round(wh*(L?0.18:0.3)+hash(bx,L+21)*wh*(L?0.3:0.35));
   const bw2=Math.min(bw,wx+ww-bx),by=wy+wh-bh;
   q(bx,by,bw2,bh,L?'#0c171e':'#1b2c38');
   if(L)for(let yy=by+3;yy<wy+wh-3;yy+=4)for(let xx=bx+2;xx<bx+bw2-2;xx+=3){if(hash(xx,yy)<0.38)TWIN.push({x:xx,y:yy,ph:hash(yy,xx)*6})}
   bx+=bw2+(L?1:0);
  }
 }
 q(wx+ww/2-1,wy,2,wh,'#050a0d');q(wx,wy+Math.round(wh/2),ww,2,'#050a0d');
 q(wx-3,wy-3,ww+6,3,'#050a0d');q(wx-3,wy,3,wh,'#050a0d');q(wx+ww,wy,3,wh,'#050a0d');
 q(wx-6,wy+wh,ww+12,4,'#315369');q(wx-6,wy+wh+4,ww+12,2,'#0c171e');
 g.fillStyle='rgba(196,228,248,0.06)';g.beginPath();g.moveTo(wx+4,wy+wh+6);g.lineTo(wx+ww-4,wy+wh+6);g.lineTo(wx+ww*1.25,VH);g.lineTo(wx-ww*0.25,VH);g.fill();
 const cr=por?7:9,ccx=por?VW-cr-8:Math.round(wx-cr-Math.max(14,VW*0.06)),ccy=por?Math.round(wy-cr-10):Math.round(wy+cr+2);
 tClk={x:ccx,y:ccy,r:cr};
 for(let dy=-cr-2;dy<=cr+2;dy++){const hw=Math.round(Math.sqrt((cr+2)*(cr+2)-dy*dy));q(ccx-hw,ccy+dy,hw*2,1,'#182a36')}
 for(let dy=-cr;dy<=cr;dy++){const hw=Math.round(Math.sqrt(cr*cr-dy*dy));q(ccx-hw,ccy+dy,hw*2,1,'#efe9d4')}
 for(let k=0;k<12;k++){const a=k*0.5236;q(ccx+Math.round(Math.sin(a)*(cr-2)),ccy-Math.round(Math.cos(a)*(cr-2)),1,1,'#2c3338')}
 if(!por){
  const px=Math.round(VW*0.03),py=Math.round(gy*0.3),pw=Math.round(VW*0.1),ph=Math.round(pw*1.25);
  q(px-2,py-2,pw+4,ph+4,'#0c171e');q(px,py,pw,ph,'#f2e7c8');q(px,py,pw,Math.round(ph*0.4),'#e0483a');
  tPost={x:px,y:py,w:pw,h:ph};
 }
 const fl=g.createLinearGradient(0,gy,0,VH);fl.addColorStop(0,'#213b4d');fl.addColorStop(1,'#0d1d27');
 g.fillStyle=fl;g.fillRect(0,gy,VW,VH-gy);
 for(let x=0;x<VW;x+=28)q(x,gy+4,1,VH-gy,'rgba(0,0,0,0.25)');
 for(let y=gy+14;y<VH;y+=14)q(0,y,VW,1,'rgba(0,0,0,0.2)');
 q(0,gy,VW,3,'#436c87');q(0,gy+3,VW,2,'#0c171e');
 const dx=Math.round(VW*(por?0.02:0.05)),dw=Math.round(VW*(por?0.2:0.13));
 q(dx,gy-16,dw,3,'#8a6238');q(dx+2,gy-13,3,13,'#3a2614');q(dx+dw-5,gy-13,3,13,'#3a2614');q(dx+2,gy-13,dw-4,5,'#5a3e22');
 const mw=Math.max(16,Math.round(dw*0.5)),mxx=dx+Math.round(dw*0.2),myy=gy-16-mw*0.7|0;
 q(mxx-1,myy-1,mw+2,Math.round(mw*0.7)+2,'#050a0d');q(mxx+mw/2-2,gy-18,4,3,'#274050');
 tMon={x:mxx,y:myy,w:mw,h:Math.round(mw*0.7)};
 q(dx+dw-10,gy-24,9,8,'#ece6d2');q(dx+dw-10,gy-21,9,1,'#9a94a0');q(dx+dw-9,gy-26,9,3,'#fff');
 const cpx=Math.round(VW*(por?0.76:0.56)),cw=34,chh=26;
 q(cpx,gy-chh,cw,chh,'#5e717e');q(cpx,gy-chh,cw,5,'#8fa5b3');q(cpx+3,gy-chh+8,cw-6,8,'#1e303c');q(cpx+4,gy-5,cw-8,4,'#3e515e');q(cpx+cw-9,gy-chh+17,5,5,'#ff5d4a');
 tCop={x:cpx+4,y:gy-chh+9,w:cw-8};
 const plx=Math.round(VW*(por?0.64:0.46));
 q(plx,gy-9,10,9,'#8a4a32');q(plx,gy-9,10,2,'#a85a3c');
 for(const [ox,oy,w2,h2] of [[1,-18,3,9],[4,-22,3,13],[7,-17,3,8],[-1,-14,3,5],[8,-13,3,5]])q(plx+ox,gy+oy,w2,h2,'#3fa66a');
 q(plx+2,gy-18,2,2,'#7de0a0');
 c._gy=gy;
 return c;
}
function drawTitleScene(){
 const por=VH>VW;
 if(tBG===null||tBG.width!==VW||tBG.height!==VH){tBG=buildTitleBG();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{tBG=null})}
 const gy=tBG._gy,t=tAnim,gl=glows[0];
 camRX=0;camRY=0;
 cx.drawImage(tBG,0,0);
 if(tPost){const o=tPost,z=Math.max(8,Math.round(o.w*0.22));ptext('미끄럼',o.x+o.w/2,o.y+o.h*0.14,z,'#fff','center','middle',0,1);ptext('주의',o.x+o.w/2,o.y+o.h*0.29,z,'#fff','center','middle',0,1);ptext('(점검 중)',o.x+o.w/2,o.y+o.h*0.64,Math.max(6,Math.round(o.w*0.11)),'#3d4d57','center','middle',0,1)}
 for(let i=0;i<TWIN.length;i++){const w=TWIN[i];if(((t*0.6+w.ph)%4)<2.6)R(w.x,w.y,2,2,((t*3+w.ph)|0)%7===0?'#8a7a5a':'#ffd88a')}
 {
  const sc=((t*18)|0),m=tMon;
  R(m.x,m.y,m.w,m.h,'#0f3a2a');
  for(let k=0;k<5;k++){const lw2=3+((hash(k,((t*2)|0)%5)*(m.w-6))|0);R(m.x+2,m.y+2+k*2,lw2,1,k&1?'#7dffb0':'#3dff9a')}
  R(m.x+2+(sc&7),m.y+m.h-3,2,1,'#fff');
  cx.globalCompositeOperation='lighter';drawGlow(m.x+m.w/2,m.y+m.h/2,2.6,0.28+0.05*Math.sin(t*9),gl);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
  const c=tCop,sw=Math.round((Math.sin(t*2.2)*0.5+0.5)*(c.w-6));
  R(c.x+sw,c.y,6,1,'#ffffff');R(c.x+sw,c.y+1,6,1,'#8ae0ff');
 }
 {
  const k=tClk,a2=t*6,a1=-0.1+Math.sin(t*0.3)*0.02;
  for(let r=0;r<=k.r-3;r++)R(k.x+Math.sin(a1)*r,k.y-Math.cos(a1)*r,1,1,'#182a36');
  for(let r=0;r<=k.r-1;r++)R(k.x+Math.sin(0.1)*r,k.y-Math.cos(0.1)*r,1,1,'#182a36');
  for(let r=0;r<=k.r-1;r++)R(k.x+Math.sin(a2)*r,k.y-Math.cos(a2)*r,1,1,'#d02a2a');
 }
 const sc=Math.max(1,Math.min(Math.round(VH/95),Math.round(VW/(por?100:70)),4));
 const pos=por?[0.3,0.66,0.84,0.84]:[0.2,0.7,0.82,0.93];
 const n=por?3:4;
 const sv={x:P.x,y:P.y,dead:P.dead,inv:P.inv,roll:P.roll,atk:P.atk,hurt:P.hurt,ground:P.ground,vx:P.vx,face:P.face,sq:P.sq,shanim:P.shanim};
 for(let i=n-1;i>=0;i--){
  const bx=Math.round(VW*pos[i]+(i>0?Math.sin(t*0.7+i*2)*2:0));
  cx.setTransform(1,0,0,1,0,0);
  R(bx-8*sc*0.7,gy+1,16*sc*0.7,2,'rgba(0,0,0,0.4)');
  const by=gy+Math.round(Math.sin(t*2+i)*0.5);
  cx.setTransform(sc,0,0,sc,bx,by);
  if(i===0){
   P.x=0;P.y=0;P.dead=false;P.inv=0;P.roll=0;P.atk=0;P.hurt=0;P.ground=true;P.vx=0;P.face=1;P.sq=0;P.shanim=0;
   drawPlayer();
  }else{
   const e=TCH[i];e.t=t;
   if(e.type===0)drawHusk(e,0,0,1);else if(e.type===3)drawBrute(e,0,0,-1);else drawArcher(e,0,0,-1);
  }
 }
 cx.setTransform(1,0,0,1,0,0);
 P.x=sv.x;P.y=sv.y;P.dead=sv.dead;P.inv=sv.inv;P.roll=sv.roll;P.atk=sv.atk;P.hurt=sv.hurt;P.ground=sv.ground;P.vx=sv.vx;P.face=sv.face;P.sq=sv.sq;P.shanim=sv.shanim;
 if(VH>VW){
  const L=TSCRIPT.length,si=Math.floor(t/2.6)%L,ph=t%2.6,who=TSCRIPT[si][0]%n,txt=TSCRIPT[si][1];
  const bx=Math.round(VW*pos[who]),h=TCH[who].h||22,by=gy-h*sc-18;
  tx.font=BFONT;
  const w=Math.ceil(tx.measureText(txt).width)+8,x0=Math.round(clamp(bx-w/2,3,VW-w-3));
  cx.globalAlpha=ph<0.15?ph/0.15:ph>2.35?(2.6-ph)/0.25:1;
  R(x0-1,by-1,w+2,14,'#000');R(x0,by,w,12,'#fff');R(bx-2,by+12,5,3,'#fff');R(bx-3,by+12,1,2,'#000');R(bx+3,by+12,1,2,'#000');R(bx-1,by+15,3,1,'#000');
  ptext(txt,x0+w/2,by+6.5,BS,'#111','center','middle',0,cx.globalAlpha);cx.globalAlpha=1;
 }
 for(let i=0;i<16;i++){
  const h1=hash(i,7),h2=hash(i,13),spd=10+h1*18;
  const yy=(h2*VH+t*spd*0.6)%VH,xx=((h1*VW*1.3+t*spd*(0.4+h2))%(VW+20))-10,fl2=((t*3+i)|0)&1;
  cx.globalAlpha=0.55;R(xx,yy,fl2?3:2,fl2?2:3,'#f4f0e0');cx.globalAlpha=1;
 }
 if((t%7)>6.75&&((t*30)|0)%2===0){cx.globalAlpha=0.3;R(0,0,VW,gy,'#000');cx.globalAlpha=1}
 cx.drawImage(vig,0,0);
}
