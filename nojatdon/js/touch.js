// 노잣돈 · 휴대폰: 손가락으로 걷고, 둘러보고, 누르기
'use strict';
const MOB=/touch/.test(location.hash)||matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0;
// 지난번에 갑자기 꺼졌으면 어디까지 갔는지 남아 있다. 그럴 때마다 한 단계씩 가볍게 연다
const RUN={k:'nojatdon-run',on:!/test/.test(location.hash),last:'',lite:0,at:'',
  mark(t){if(!this.on)return;this.at=t;try{localStorage.setItem(this.k,t);}catch(e){}},
  clear(){if(this.on)try{localStorage.removeItem(this.k);}catch(e){}}};
if(RUN.on){try{RUN.last=localStorage.getItem(RUN.k)||'';RUN.lite=+localStorage.getItem('nojatdon-lite')||0;if(RUN.last){RUN.lite=Math.min(3,RUN.lite+1);localStorage.setItem('nojatdon-lite',RUN.lite);}}catch(e){}
  addEventListener('pagehide',()=>{if(!RUN.lost)RUN.clear();});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(!RUN.lost)RUN.clear();}else if(RUN.at)RUN.mark(RUN.at);});}
// 휴대폰에서는 사람을 조금 덜 촘촘하게 빚는다
const MH=MOB?1.3+RUN.lite*.15:1;
const TS={on:false,x:0,y:0,run:false,f:null,look:null,held:{},safe:[0,0]};
if(MOB)document.documentElement.classList.add('touch');
// 걷는 방향. 오토바이에서는 옆으로만 밀어도 앞으로 간다
function axes(){if(!TS.on)return[(K.KeyD?1:0)-(K.KeyA?1:0),(K.KeyW?1:0)-(K.KeyS?1:0)];
  if(P.bike)return[Math.abs(TS.x)<.14?0:clamp(TS.x*1.15,-1,1),TS.y<-.55?-1:TS.y>.12||Math.abs(TS.x)>.3?1:0];return[TS.x,TS.y];}
const PDL=[['atk','베기'],['grd','막기'],['KeyQ','피하기'],['Space','뛰기'],['KeyG',''],['KeyF',''],['KeyV','살피기'],['KeyT','주먹밥'],['KeyC','낮추기'],['wp','권총'],['KeyR','장전'],['KeyB','탈것'],['Tab','기억'],['menu','멈춤']];
const PDB={};
function padInit(){if(!MOB)return;const el=document.createElement('div');el.id='pad';el.innerHTML=`<div id="stk"><i></i></div><button id="act"></button><button id="mm" data-k="KeyM" aria-label="지도"></button>${PDL.map(([k,t])=>`<button data-k="${k}" class="b-${k}"><span>${t}</span></button>`).join('')}`;document.body.insertBefore(el,$('#talk'));
  const rot=document.createElement('div');rot.id='rot';rot.textContent='휴대폰을 가로로 돌려 주세요';document.body.appendChild(rot);
  el.querySelectorAll('[data-k]').forEach(b=>PDB[b.dataset.k]=b);PDB.act=$('#act');const stk=$('#stk'),nub=stk.firstChild,RD=54;
  const pdPress=(k,b)=>{b.classList.add('on');if(k==='act'){if(G.act){const a=G.act;G.act=null;a.f();}}else if(k==='atk')MS.q=1;else if(k==='grd'){if(P.wp===2){MS.r=!MS.r;}else MS.r=true;}else if(k==='menu')menu();else if(k==='wp')key({code:P.wp===1?'Digit2':'Digit1',preventDefault(){}});else if(k==='KeyC'){K.KeyC=!K.KeyC;}else{key({code:k,preventDefault(){}});if(k!=='Space')K[k]=false;}};
  const rel=(k,b)=>{b.classList.remove('on');if(k==='grd'&&P.wp===1)MS.r=false;if(k==='Space')K.Space=false;};
  const move=(t)=>{const dx=t.clientX-TS.ox,dy=t.clientY-TS.oy,l=Math.hypot(dx,dy)||1,c=Math.min(l,RD);nub.style.transform=`translate(${dx/l*c}px,${dy/l*c}px)`;const q=l<8?0:Math.min(1,(l-8)/(RD-14));TS.x=dx/l*q;TS.y=-dy/l*q;TS.run=l>RD*1.25&&TS.y>.4;K.ShiftLeft=TS.run;stk.classList.toggle('run',TS.run);};
  el.addEventListener('touchstart',e=>{e.preventDefault();if(G.mode!=='play')return;for(const t of e.changedTouches){const b=t.target.closest("button");const k=b&&(b.id==='act'?'act':b.dataset.k);
      if(b){TS.held[t.identifier]=[k,b];pdPress(k,b);if(k==='atk'||k==='grd'){if(TS.look===null){TS.look=t.identifier;TS.lx=t.clientX;TS.ly=t.clientY;}}}
      else if(t.clientX<innerWidth*.44&&TS.f===null){TS.f=t.identifier;TS.on=true;TS.ox=clamp(t.clientX,RD+10,innerWidth*.4);TS.oy=clamp(t.clientY,RD+30,innerHeight-RD-10);stk.style.left=TS.ox+'px';stk.style.top=TS.oy+'px';stk.classList.add('on');move(t);}
      else if(TS.look===null){TS.look=t.identifier;TS.lx=t.clientX;TS.ly=t.clientY;}}},{passive:false});
  el.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===TS.f)move(t);else if(t.identifier===TS.look){const dx=clamp(t.clientX-TS.lx,-90,90),dy=clamp(t.clientY-TS.ly,-90,90);TS.lx=t.clientX;TS.ly=t.clientY;if(G.mode!=='play')continue;const s=.0056*G.sens*(1-P.aim*.5);P.yaw+=dx*s;P.pitch=clamp(P.pitch-dy*s*.8,-1.45,1.45);P.sx=clamp(P.sx-dx*.0004,-.05,.05);P.sy=clamp(P.sy+dy*.0004,-.05,.05);}}},{passive:false});
  const end=e=>{e.preventDefault();for(const t of e.changedTouches){const h=TS.held[t.identifier];if(h){rel(...h);delete TS.held[t.identifier];}if(t.identifier===TS.f)stickOff();if(t.identifier===TS.look)TS.look=null;}};
  el.addEventListener('touchend',end,{passive:false});el.addEventListener('touchcancel',end,{passive:false});
  // 이야기 넘기기: 빈 곳을 톡 치면 된다
  document.addEventListener('touchend',e=>{if(T.adv&&!e.target.closest('button,input')){e.preventDefault();T.adv();}},{passive:false});
  $('#map').addEventListener('click',()=>{if(T.close){const f=T.close;T.close=null;f();}});
  $('#title').addEventListener('click',e=>{if(e.target.closest('[data-a=n],[data-a=l]'))wide();},true);
  document.addEventListener('visibilitychange',()=>{const h=document.visibilityState==='hidden';if(h){padOff();if(G.mode==='play')menu();}if(A.on)h?A.x.suspend():A.x.resume();});
  const tall=()=>{if(innerHeight>innerWidth&&G.mode==='play')menu();};addEventListener('resize',tall);
  document.addEventListener('gesturestart',e=>e.preventDefault());padSafe();}
function padSafe(){const p=$("#pad");if(!p)return;const c=getComputedStyle(p);TS.safe=[parseFloat(c.paddingLeft)||0,parseFloat(c.paddingRight)||0];}
function stickOff(){TS.f=null;TS.on=false;TS.x=TS.y=0;TS.run=false;K.ShiftLeft=false;const s=$('#stk');s.classList.remove('on','run');s.style.left=s.style.top='';s.firstChild.style.transform='';}
function padOff(){if(!MOB)return;stickOff();TS.look=null;for(const k in TS.held){TS.held[k][1].classList.remove('on');}TS.held={};MS.r=false;K.Space=false;}
// 온 화면으로, 가로로. 안 되는 휴대폰에서는 그냥 넘어간다
function wide(){try{const d=document.documentElement;const p=d.requestFullscreen&&d.requestFullscreen({navigationUI:'hide'});if(p)p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>0)).catch(()=>0);}catch(e){}}
// 단추 글자와 보일 것 맞추기
function padSync(){const c=[P.bike?'bike':'foot',P.wp===2?'gun':'blade',G.sp.length?'':'nosp'].join(' ')+(G.act?' can':'');const el=$('#pad');if(el.className!==c)el.className=c;const t=(k,s)=>{const b=PDB[k].firstChild;if(b.textContent!==s)b.textContent=s;};const on=(k,v)=>PDB[k].classList.toggle('hold',!!v);
  const a=G.act?G.act.t:'';if(PDB.act.textContent!==a)PDB.act.textContent=a;t('atk',P.wp===2?'쏘기':'베기');t('grd',P.wp===2?'겨누기':'막기');t('Space',P.bike?'브레이크':'뛰기');t('KeyB',P.bike?'내리기':'탈것');t('wp',P.wp===2?'칼':'권총');t('KeyT',has('num')?`주먹밥 ${G.food}`:'주먹밥');t('KeyR',P.rel>0?'넣는 중':has('num')?`장전 ${G.ammo}/${G.mag}`:'장전');
  const n=has('num')?` ${G.left}`:'';['KeyG','KeyF'].forEach((k,i)=>{if(G.sp[i])t(k,EL[G.sp[i]][0]);});if(PDB.KeyG.dataset.n!==n)PDB.KeyG.dataset.n=PDB.KeyF.dataset.n=n;on('KeyC',K.KeyC);on('grd',MS.r);on('KeyG',G.left<4);on('KeyF',G.left<4);}
// 손가락으로는 겨누기 어려우니, 가까운 적 쪽으로 몸을 조금 돌려 준다
function assist(){if(!MOB||P.bike)return;let b=null,bk=9;for(const m of mobs){if(m.dead)continue;const d=V.dist(m.p,P.p),gun=P.wp===2;if(d>(gun?38:4.4))continue;const a=Math.abs(angDiff(Math.atan2(m.p[0]-P.p[0],-(m.p[2]-P.p[2])),P.yaw));if(a>(gun?.2:1.3))continue;const k=a+d*(gun?.004:.12);if(k<bk){bk=k;b=m;}}if(b)TS.as=[b,isGun()?.09:.16];}
const isGun=()=>P.wp===2;
function assistTick(dt){if(!TS.as)return;const m=TS.as[0];TS.as[1]-=dt;if(TS.as[1]<=0||m.dead){TS.as=null;return;}const s=m.T.s||1,q=[m.p[0],m.p[1]+1.25*s,m.p[2]],e=eye(),k=1-Math.exp(-dt*22);P.yaw+=angDiff(Math.atan2(q[0]-e[0],-(q[2]-e[2])),P.yaw)*k;if(P.wp===2)P.pitch+=(Math.atan2(q[1]-e[1],Math.hypot(q[0]-e[0],q[2]-e[2]))-P.pitch)*k;}
