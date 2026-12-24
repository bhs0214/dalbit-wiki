var PICV={"art-dex-0.webp":"14d0cc","art-dex-1.webp":"9f09df","art-dex-2.webp":"6ee347","art-dex-3.webp":"e8a839","art-dex-4.webp":"5ee54d","art-dex-5.webp":"a4f076","art-dex-6.webp":"ea3c0a","art-dex-7.webp":"fa6edc","map-chasm-2x.jpg":"739ab3","map-chasm.jpg":"a9e843","map-city-2x.jpg":"798143","map-city.jpg":"1db6bc","map-depart-2x.jpg":"8df586","map-depart.jpg":"e6db5b","map-f1-2x.jpg":"de9f49","map-f1.jpg":"e149fe","map-f2-2x.jpg":"d68fae","map-f2.jpg":"9745ba","map-f3-2x.jpg":"ba577a","map-f3.jpg":"8fbdc2","map-fog-2x.jpg":"36e7f4","map-fog.jpg":"d3298a","map-harbor-2x.jpg":"b42acf","map-harbor.jpg":"a55fbe","map-hospital-2x.jpg":"cd21c3","map-hospital.jpg":"4081d6","map-inn-2x.jpg":"7c7e57","map-inn.jpg":"bc286a","map-inn2-2x.jpg":"426c0e","map-inn2.jpg":"3e6063","map-inn3-2x.jpg":"60e141","map-inn3.jpg":"63bae8","map-kelp-2x.jpg":"a2b513","map-kelp.jpg":"4da3a4","map-library-2x.jpg":"6be868","map-library.jpg":"8b8d7a","map-market-2x.jpg":"d9b7c8","map-market.jpg":"8575c6","map-meadow-2x.jpg":"3113b5","map-meadow.jpg":"34b0cd","map-paper-2x.jpg":"9eefbe","map-paper.jpg":"2dc964","map-post-2x.jpg":"83b91d","map-post.jpg":"08125d","map-pub-2x.jpg":"2230dc","map-pub.jpg":"e13034","map-rift-2x.jpg":"dfdc90","map-rift.jpg":"77a2e9","map-room-2x.jpg":"8122c8","map-room.jpg":"a41d6b","map-shore-2x.jpg":"be3546","map-shore.jpg":"a081cf","map-station-2x.jpg":"dde654","map-station.jpg":"cf2938","map-train-2x.jpg":"8b5f33","map-train.jpg":"b37050","map-village-2x.jpg":"b77644","map-village.jpg":"7fca1e","map-wreck-2x.jpg":"9cdf0d","map-wreck.jpg":"1fe38c"};
// 사이드바 열고 닫기 (모바일)
const side=document.querySelector('.side'), scrim=document.querySelector('.scrim');
function toggleSide(on){ side.classList.toggle('open',on); scrim.classList.toggle('on',on); }
document.querySelector('.top .menu')?.addEventListener('click',()=>toggleSide(!side.classList.contains('open')));
scrim?.addEventListener('click',()=>toggleSide(false));

// 다크/라이트 전환 (기본은 기기 설정을 따름)
const tbtn=document.querySelector('.top .theme');
function curTheme(){ const t=document.documentElement.dataset.theme; if(t) return t; return matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'; }
function paintTheme(){ if(tbtn) tbtn.textContent=curTheme()==='dark'?'☀︎':'☾'; }
tbtn?.addEventListener('click',()=>{ const n=curTheme()==='dark'?'light':'dark'; document.documentElement.dataset.theme=n; try{localStorage.setItem('dalbit-theme',n);}catch(e){} paintTheme(); });
paintTheme();

// ← → 키로 이전·다음 페이지 (글자 입력 중이거나 Ctrl/Alt 같이 누르면 무시)
document.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return;
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey) return;
  const t=e.target, tag=(t.tagName||'').toLowerCase();
  if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
  const a=(document.querySelector('.route:not([hidden])')||document).querySelector(e.key==='ArrowRight'?'.pager a.next':'.pager a.prev');
  if(a) location.href=a.getAttribute('href');
});

// 페이지 안 위치로 이동 (#city-aria 같은 주소). 위쪽 고정 막대만큼 띄움
function jumpTo(hash){
  const el=hash&&hash.length>1&&document.getElementById(decodeURIComponent(hash.slice(1))); if(!el) return false;
  window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-64, behavior:'instant'}); return true;   // 'auto' 는 CSS 의 smooth 를 따라가서 연속 이동 때 꼬임
}
window.addEventListener('load',()=>{ if(location.hash) setTimeout(()=>jumpTo(location.hash),60); });   // 다른 페이지에서 #도시 로 들어왔을 때

// 지도 위 도시 버튼: 한 번 누르면 말풍선, 같은 도시를 한 번 더(또는 「자세히 보기」) 누르면 이동
document.querySelectorAll('.mapwrap').forEach(wrap=>{
  const pop=wrap.querySelector('.mappop'); let cur=null;
  const close=()=>{ pop.hidden=true; if(cur) cur.classList.remove('on'); cur=null; };
  const go=href=>{ if(href.startsWith('#')){ history.replaceState(null,'',href); jumpTo(href); close(); } else location.href=href; };
  wrap.querySelectorAll('.hot').forEach(b=>b.addEventListener('click',e=>{
    e.stopPropagation();
    if(cur===b){ go(b.dataset.href); return; }          // 두 번째 누름 → 이동
    if(cur) cur.classList.remove('on'); cur=b; b.classList.add('on');
    pop.innerHTML=`<b>${b.dataset.name}</b><span>${b.dataset.desc}</span><a href="${b.dataset.href}">자세히 보기 →</a>`;
    pop.hidden=false;
    // 말풍선 위치: 버튼 아래, 지도 밖으로 안 나가게
    const W=wrap.clientWidth, x=parseFloat(b.style.left)/100*W, y=parseFloat(b.style.top)/100*wrap.clientHeight;
    const pw=Math.min(260, W-16); pop.style.width=pw+'px';
    pop.style.left=Math.max(8, Math.min(W-pw-8, x-pw/2))+'px';
    pop.style.top=(y+22)+'px';
    if(y+22+pop.offsetHeight>wrap.clientHeight-4) pop.style.top=Math.max(4, y-22-pop.offsetHeight)+'px';   // 아래 공간이 없으면 위로
  }));
  pop.addEventListener('click',e=>{ e.stopPropagation(); const a=e.target.closest('a'); if(a&&a.getAttribute('href').startsWith('#')){ e.preventDefault(); go(a.getAttribute('href')); } });
  document.addEventListener('click',close);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
});

// 코드 상자 복사 버튼
document.querySelectorAll('pre').forEach(pre=>{
  const b=document.createElement('button'); b.className='copy'; b.textContent='복사';
  b.onclick=()=>{ navigator.clipboard.writeText(pre.innerText.replace(/^복사\n?/,'').replace(/\n?복사됨 ✓$/,'')).then(()=>{ b.textContent='복사됨 ✓'; setTimeout(()=>b.textContent='복사',1500); }).catch(()=>{}); };
  pre.appendChild(b);
});
/* 그림 주소: 빌더가 적어 둔 내용 표시(PICV)를 붙여서, 같은 이름으로 바꿔 올린 그림이 옛것으로 보이지 않게 한다 */
const picUrl=n=>typeof PICV==='object'&&PICV[n]?n+'?v='+PICV[n]:n;

// ── 새판 전용 ──
// 술식: 속성 둘 골라 보기 (음+양이면 전등이 깜빡임)
(function(){
  const box=document.querySelector('.elpick'); if(!box) return;
  const out=box.querySelector('.el-msg'), pair=box.querySelector('.el-pair'); let sel=[];
  box.querySelectorAll('.el').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.k;
    if(sel.includes(k)) sel=sel.filter(x=>x!==k); else { sel.push(k); if(sel.length>2) sel.shift(); }
    box.querySelectorAll('.el').forEach(x=>{ const on=sel.includes(x.dataset.k); x.classList.toggle('on',on); x.setAttribute('aria-pressed',on); });
    const lamp=sel.includes('음')&&sel.includes('양'); box.classList.toggle('lamp',lamp);
    if(pair) pair.innerHTML=sel.map(k=>{ const x=box.querySelector('.el[data-k="'+k+'"]'); return '<i style="--c0:'+x.style.getPropertyValue('--c0')+'">'+k+'</i>'; }).join('<em>+</em>');
    out.textContent = sel.length===0 ? '두 개를 골라 보세요.'
      : sel.length===1 ? '하나 더 골라 보세요.'
      : lamp ? '빛과 어둠이라 서로 지워져요. 아무 능력도 생기지 않고, 고장 난 전등처럼 깜빡거리기만 해요.'
      : '이 두 속성과 캐릭터 설정을 조합해서 관리진이 술식을 만들어 드려요.';
  }));
})();
// ── 2026-12-10 다듬기 ──
// 사이드바에 지금 보는 페이지의 목차를 펼치고 읽는 위치를 표시한다. 위 막대에는 읽은 만큼 차는 줄, 오른쪽 아래에는 '맨 위로' 버튼
(function(){
  const nav=document.querySelector('.nav'), top=document.querySelector('.top'); if(!nav||!top) return;
  const share=!!document.querySelector('.route');                       // 한 장짜리 미리보기인지
  const scope=()=>document.querySelector('.route:not([hidden])')||document;
  let heads=[], links=[], sub=null;
  function build(){
    if(sub){ sub.remove(); sub=null; } heads=[]; links=[];
    const on=nav.querySelector('a.on'); if(!on) return;
    heads=[...scope().querySelectorAll('.doc > h2[id]')]; if(heads.length<3){ heads=[]; return; }
    sub=document.createElement('div'); sub.className='subnav';
    heads.forEach(h=>{ const a=document.createElement('a'); a.href='#'+h.id; a.textContent=h.textContent.trim();
      a.addEventListener('click',e=>{ e.preventDefault();
        window.scrollTo({top:h.getBoundingClientRect().top+window.scrollY-62,behavior:'smooth'});
        if(!share) history.replaceState(null,'','#'+h.id);
        toggleSide(false); });
      sub.appendChild(a); links.push(a); });
    on.after(sub);
  }
  const bar=document.createElement('div'); bar.className='rprog'; bar.innerHTML='<i></i>'; top.appendChild(bar);
  const up=document.createElement('button'); up.type='button'; up.className='totop'; up.setAttribute('aria-label','맨 위로'); up.textContent='↑'; document.body.appendChild(up);
  up.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  let tick=false;
  function paint(){ tick=false;
    const max=document.documentElement.scrollHeight-window.innerHeight, y=window.scrollY;
    bar.firstChild.style.transform='scaleX('+(max>40?Math.min(1,y/max):0)+')';
    up.classList.toggle('on',y>window.innerHeight*.9);
    if(links.length){ let cur=-1; heads.forEach((h,i)=>{ if(h.getBoundingClientRect().top<=96) cur=i; }); links.forEach((a,i)=>a.classList.toggle('cur',i===cur)); }
  }
  const req=()=>{ if(!tick){ tick=true; requestAnimationFrame(paint); } };
  window.addEventListener('scroll',req,{passive:true}); window.addEventListener('resize',req);
  window.addEventListener('routeshow',()=>setTimeout(()=>{ build(); paint(); },0));
  build(); paint();
})();

// ── 첫 화면 (2026-12-22): 떠도는 소문 하나, 여관 게시판에 붙은 의뢰 몇 개 ──────────────
(function(){
  const box=document.querySelector('.rumor'); if(!box) return;
  let list=[]; try{ list=JSON.parse(box.querySelector('.rm-data').textContent); }catch(e){ return; }
  if(!list.length) return;
  const t=box.querySelector('.rm-t'), d=box.querySelector('.rm-d'), a=box.querySelector('.rm-at a'), next=box.querySelector('.rm-next'), pic=box.querySelector('.rm-pic'), art=pic.firstElementChild, q=pic.lastElementChild; let seen=false;
  // 지도에서 그 이야기가 있는 자리를 잘라 보여 준다 (그림 1000×640, 칸 3:2)
  const Z=2.3, cut=(f,z)=>{ const p=Math.min(1,Math.max(0,(f*z-.5)/(z-1))); return [p*100, (f*z-p*(z-1))*100]; };
  function draw(r){ const [px,mx]=cut(r.x/1000,Z), [py,my]=cut(r.y/640,Z*.64*1.5); pic.href=r.h; q.style.left=mx+'%'; q.style.top=my+'%';
    art.style.cssText='background-image:url('+picUrl('map-'+r.m+(innerWidth>900||devicePixelRatio>1.4?'-2x':'')+'.jpg')+');background-size:'+Z*100+'% auto;background-position:'+px+'% '+py+'%'; }
  let i=Math.floor(Math.random()*list.length);
  function put(){ const r=list[i]; t.textContent=r.t; d.textContent=r.d; a.href=r.h; a.textContent=r.at+' 지도에서 보기'; if(seen) draw(r); }
  if(list.length<2) next.hidden=true;
  next.addEventListener('click',()=>{ i=(i+1+Math.floor(Math.random()*(list.length-1)))%list.length; put(); });
  put();
  // 가까이 내려왔을 때 그림을 받는다
  if('IntersectionObserver' in window){ const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ seen=true; draw(list[i]); io.disconnect(); } },{rootMargin:'500px'}); io.observe(pic); } else { seen=true; draw(list[i]); }
})();
(function(){
  const box=document.querySelector('.iboard[data-src]'); if(!box||!box.dataset.src) return;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bare=t=>String(t||'').replace(/^\s*\[[^\]]{1,10}\]\s*/,'');
  function meta(b){ const m=/^\[의뢰\]\s*([^\n]*)/.exec(String(b||'').replace(/\r/g,'')); const q={floor:'',status:'모집 중'};
    if(m) m[1].split(';').forEach(p=>{ const [k,...v]=p.split('='); const val=v.join('=').trim(); const key={등급:'floor',층:'floor',상태:'status'}[(k||'').trim()]; if(key&&val) q[key]=val; }); return q; }
  fetch(box.dataset.src+'?news=1&t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(all=>{
    const qs=(all||[]).filter(n=>n.section==='의뢰'&&String(n.date)>='2026-12-03'&&meta(n.body).status!=='완료').slice(0,3);
    box.querySelector('.ib-list').innerHTML=qs.length
      ? qs.map(n=>{ const q=meta(n.body); return '<li><a href="quests.html"><span class="ib-f">'+esc(q.floor||'여관')+'</span><b>'+esc(bare(n.title))+'</b><span class="ib-s">'+esc(q.status)+'</span></a></li>'; }).join('')
      : '<li class="ib-none">지금은 붙어 있는 의뢰가 없어요. 새 의뢰가 올라오면 여기에도 보여요.</li>';
    box.hidden=false;
  }).catch(()=>{});
})();

// 화면 밖에 있는 그림과 지도는 움직임을 쉬게 한다
(function(){
  if(!('IntersectionObserver' in window)) return;
  const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('rest',!e.isIntersecting)),{rootMargin:'80px'});
  document.querySelectorAll('.lwrap,.hcover,.cover2,.comic .cp,.cmap,.trainart').forEach(e=>io.observe(e));
})();

// ── 지도 (2026-12-23 새로 씀) ─────────────────────────────
// 이름표를 누르면 설명 쪽지가 나온다. 같은 곳을 한 번 더 누르면 안쪽 지도(있으면)나 그 페이지로 간다.
// 넓은 화면: 처음부터 전체가 보인다. 좁은 화면: 글씨를 읽을 수 있는 크기로 깔고 옆으로 밀어서 둘러본다.
// 주소로 바로 왔을 때: 글꼴과 그림이 뒤늦게 와서 자리가 밀리면 다시 맞춘다. 그사이 손을 댔으면 그대로 둔다 (도감도 같이 쓴다)
function settle(fix){ let hand=false; ['wheel','touchstart','pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{ hand=true; },{once:true,passive:true}));
  const go=()=>{ if(!hand) fix(); }, ro=new ResizeObserver(go); ro.observe(document.body); setTimeout(()=>ro.disconnect(),7000); setTimeout(go,650); }
function mapSettle(el){ settle(()=>{ const y=el.getBoundingClientRect().top; if(el.offsetParent&&Math.abs(y-64)>6) window.scrollTo({top:y+window.scrollY-64,behavior:'instant'}); }); }
document.querySelectorAll('.cmap').forEach(map=>{
  const note=map.querySelector('.minfo'), first=note.innerHTML, D=JSON.parse(map.querySelector('script[type="application/json"]').textContent);
  const sc=map.querySelector('.mscroll'), st=sc.querySelector('.mstage'), img=sc.querySelector('.mimg'), hint=map.querySelector('.mhint');
  const VW=+map.dataset.w, VH=+map.dataset.h, home=(map.dataset.c||VW/2+','+VH/2).split(',').map(Number);
  const els=[...map.querySelectorAll('.mspot,.mzone')], chips=[...map.querySelectorAll('.mchip')];
  const zb={}; map.querySelectorAll('.mzoom button').forEach(b=>zb[b.dataset.z]=b);
  const box=map.closest('.dmaps');
  let cur=null, full=0, base=0, w=0, mode='base', H=0, narrow=false, drag=null, moved=false, near=false;
  const top0=()=>box&&(box.querySelector('.cmap:not([data-d])')||box.querySelector('.cmap'));

  function drop(){ cur=null; els.forEach(x=>x.classList.remove('on')); chips.forEach(c=>c.classList.remove('on')); note.innerHTML=first; map.classList.remove('has'); }
  function pick(el,go){
    const k=el.dataset.k, d=D[k]; if(!d) return;
    if(go&&cur===k){ if(d.in){ inner(d.in); return; } if(d.href){ location.href=d.href; return; } }
    cur=k; els.forEach(x=>x.classList.toggle('on',x===el)); chips.forEach(c=>c.classList.toggle('on',c.dataset.k===k));
    if(el.classList.contains('mspot')) el.parentNode.appendChild(el);                       // 누른 이름표를 맨 위로
    const go1=(d.in?'<button type="button" class="min" data-in="'+d.in+'">'+(d.inlabel||'안쪽 보기')+'</button>':'')+(d.in2?'<button type="button" class="min" data-in="'+d.in2+'">'+d.in2label+'</button>':'')+(d.href?'<a href="'+d.href+'">'+d.go+'</a>':'')+(d.href2?'<a href="'+d.href2+'">'+d.go2+'</a>':'');
    note.innerHTML='<div class="mnote'+(el.classList.contains('s-hook')?' hk':'')+'"><button type="button" class="mclose">닫기</button><b>'+d.t+'</b>'+(d.z?'<span class="mz">'+d.z+'</span>':'')+'<p>'+d.d+'</p>'+(go1?'<div class="mgo">'+go1+'</div>':'')+'</div>';
    const x=+el.dataset.x*w/VW-sc.scrollLeft, L=x>sc.clientWidth/2; note.classList.toggle('l',L); note.classList.toggle('r',!L);
    map.classList.remove('has'); void note.offsetWidth; map.classList.add('has');
    if(narrow||mode!=='base') look(+el.dataset.x,+el.dataset.y,true);
  }
  function look(x,y,soft){ const s=w/VW; sc.scrollTo({left:x*s-sc.clientWidth/2, top:y*s-sc.clientHeight/2, behavior:soft?'smooth':'auto'}); }

  // 안쪽 지도: 같은 묶음(.dmaps) 안에서 자리를 바꿔 보여 준다
  function show(target){ if(!box||!target) return; const was=[...box.children].find(m=>m.classList.contains('cmap')&&!m.hidden);
    if(was&&was!==target){ box._prev=was; (box._from=box._from||new Map()).set(target,was); }   // 「돌아가기」가 쓸 바로 앞 지도
    [...box.children].forEach(m=>{ if(m.classList.contains('cmap')) m.hidden=m!==target; });
    trail(target); target.classList.remove('menter'); void target.offsetWidth; target.classList.add('menter');
    target.dispatchEvent(new Event('mapshow')); const r=target.getBoundingClientRect(); if(r.top<56||r.top>innerHeight*.5) window.scrollTo({top:r.top+window.scrollY-64,behavior:'smooth'}); }
  function inner(name){ show(box&&box.querySelector('.cmap[data-d="'+name+'"]')); }
  // 지나온 길: 앞 칸을 누르면 그 지도로 돌아간다
  function trail(m){ const el=m&&m.querySelector(':scope > .mbar .mtrail'); if(!el) return; const path=[m]; let c=m, g=0;
    while(c&&g++<6){ const b=c.querySelector(':scope > .mbar .mback'), up=b&&b.dataset.in; let par=null;
      if(up==='@prev') par=box._from&&box._from.get(c); else if(up) par=box.querySelector('.cmap[data-d="'+up+'"]'); else if(c.dataset.d) par=box.querySelector('.cmap:not([data-d])');
      if(!par||path.includes(par)) break; path.unshift(par); c=par; }
    el.innerHTML=path.length<2?'':path.map((p,i)=>i<path.length-1?'<button type="button" data-i="'+i+'">'+(p.dataset.title||'')+'</button><i aria-hidden="true">/</i>':'<b>'+(p.dataset.title||'')+'</b>').join('');
    el.onclick=e=>{ const b=e.target.closest('button[data-i]'); if(b) show(path[+b.dataset.i]); }; }
  map.querySelector('.mback')?.addEventListener('click',e=>{ const up=e.currentTarget.dataset.in;
    if(up==='@prev') show(box&&box._prev&&box._prev!==map?box._prev:top0());               // 여러 곳에서 들어오는 지도(열차 안)는 왔던 곳으로
    else if(up) inner(up); else show(top0()); });
  map.querySelectorAll('.mfl').forEach(b=>b.addEventListener('click',()=>{ if(!b.classList.contains('on')) inner(b.dataset.in); }));
  note.addEventListener('click',e=>{ const b=e.target.closest('.min'); if(b) inner(b.dataset.in); else if(e.target.closest('.mclose')) drop(); });
  map.addEventListener('keydown',e=>{ if(e.key==='Escape'&&cur) drop(); });
  // 주소에 적힌 지도(?in=이름&at=자리)를 펼친다
  const ask=(q,ev)=>{ const Q=new URLSearchParams(q), at=Q.get('at'), d=Q.get('in'); if(!box||(ev&&map.closest('.route')?.hidden)) return;
    if(map.dataset.d?d!==map.dataset.d:(d||!at||map!==top0())) return;
    show(map); const el=at&&els.find(x=>x.dataset.k===at); if(el) pick(el,false); if(!ev) mapSettle(map); };
  setTimeout(()=>ask(location.search),0); window.addEventListener('mapquery',e=>ask(e.detail,true));

  els.forEach(el=>{
    el.addEventListener('click',e=>{ e.stopPropagation(); pick(el,true); });
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); pick(el,true); } });
  });
  st.addEventListener('click',()=>{ if(cur&&!narrow) drop(); });
  chips.forEach(c=>c.addEventListener('click',()=>{
    const el=els.find(x=>x.dataset.k===c.dataset.k); if(!el) return; pick(el,false);
    const r=map.getBoundingClientRect(); if(r.top<0) window.scrollTo({top:r.top+window.scrollY-64,behavior:'smooth'});
  }));

  // 크기: full = 전체가 들어오는 너비, base = 처음 보여 주는 너비
  const most=()=>Math.max(base*1.05,Math.min(base*4,2600));
  function size(keep){
    const cw=sc.clientWidth; if(!cw) return;
    const cx=w?(sc.scrollLeft+cw/2)/w:home[0]/VW, cy=w?(sc.scrollTop+sc.clientHeight/2)/(w*VH/VW):home[1]/VH, rate=base?w/base:1;
    narrow=map.offsetWidth<720; H=narrow?Math.max(300,Math.min(470,innerHeight*.58)):Math.max(320,innerHeight*.82);
    full=narrow?cw:Math.min(cw,H*VW/VH); base=narrow?Math.max(cw,H*VW/VH):full;
    w=mode==='base'?base:mode==='full'?full:Math.max(full,Math.min(most(),base*rate));
    const whole=w<=full+1, px=w/VW, f=Math.max(.72,Math.min(2.2,(narrow?14.5:17.5)/(19*px)));    // 이름표 글씨가 언제나 비슷한 크기로 보이게
    st.style.width=Math.round(w)+'px'; sc.style.height=Math.round(Math.min(narrow?H:full*VH/VW,w*VH/VW))+'px';
    map.style.setProperty('--f',f.toFixed(3)); map.style.setProperty('--fa',Math.max(1,Math.min(1.7,13/(20*px))).toFixed(3));
    map.classList.toggle('narrow',narrow); map.classList.toggle('whole',whole); map.classList.toggle('tiny',narrow&&whole);
    if(zb['1']) zb['1'].disabled=w>=most()-1; if(zb['-1']) zb['-1'].disabled=whole; if(zb['0']) zb['0'].textContent=whole&&narrow?'크게':'전체';
    if(hint) hint.textContent=map.dataset.d?'':narrow?'옆으로 밀어서 둘러보세요':'이름표를 누르면 설명이 나와요. 안쪽 지도가 있는 곳이 많아요';
    if(near&&img.dataset.hi&&w*Math.min(2,devicePixelRatio)>1180){ const hi=new Image(), u=img.dataset.hi; delete img.dataset.hi; hi.onload=()=>{ img.src=u; }; hi.src=u; }   // 크게 볼 때만 큰 그림을 받는다
    if(keep!==false) { sc.scrollLeft=cx*w-cw/2; sc.scrollTop=cy*w*VH/VW-sc.clientHeight/2; }
  }
  zb['1']?.addEventListener('click',()=>{ w=Math.min(most(),w*1.5); mode='free'; size(); });
  zb['-1']?.addEventListener('click',()=>{ w=w/1.5; mode=w<=full*1.04?(narrow?'full':'base'):'free'; size(); });
  zb['0']?.addEventListener('click',()=>{ mode=narrow?(mode==='full'?'base':'full'):'base'; size(); if(narrow&&mode==='base') look(...home,false); });
  sc.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0) return; drag={x:e.clientX,y:e.clientY,l:sc.scrollLeft,t:sc.scrollTop}; moved=false; });
  window.addEventListener('pointermove',e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>5){ moved=true; sc.classList.add('grab'); }
    if(moved){ sc.scrollLeft=drag.l-dx; sc.scrollTop=drag.t-dy; } });
  window.addEventListener('pointerup',()=>{ drag=null; sc.classList.remove('grab'); });
  sc.addEventListener('click',e=>{ if(moved){ e.stopPropagation(); e.preventDefault(); moved=false; } },true);
  new IntersectionObserver((v,o)=>{ if(v.some(e=>e.isIntersecting)){ near=true; o.disconnect(); size(); } },{rootMargin:'300px'}).observe(map);
  size(); window.addEventListener('resize',()=>size()); map.addEventListener('mapshow',()=>size());
});
// 층 지도: 층 고르기
document.querySelectorAll('.fmaps').forEach(box=>{
  const tabs=[...box.querySelectorAll('.ftabs button')], maps=[...box.querySelectorAll('.cmap')];
  tabs.forEach(b=>b.addEventListener('click',()=>{
    tabs.forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-selected',x===b); });
    maps.forEach(m=>{ m.hidden=m.dataset.f!==b.dataset.f; if(!m.hidden) m.dispatchEvent(new Event('mapshow')); });
  }));
  const ask=(q,ev)=>{ const t=tabs.find(x=>x.dataset.f===new URLSearchParams(q).get('map')); if(!t||(ev&&box.closest('.route')?.hidden)) return; t.click(); requestAnimationFrame(()=>window.scrollTo({top:box.getBoundingClientRect().top+scrollY-64,behavior:'instant'})); if(!ev) mapSettle(box); };
  ask(location.search); window.addEventListener('mapquery',e=>ask(e.detail,true));
});

// ── 도감: 하루의 수첩 (2026-12-23) ─────────────────────────
// 색인표를 누르면 그 장만 펼친다. 이 코드가 돌지 않으면 모든 장이 이어서 보인다.
(function(){
  const box=document.getElementById('dx'); if(!box) return;
  const P=[...box.querySelectorAll('.dx-p')], T=[...box.querySelectorAll('.dx-tabs a')], bar=box.querySelector('.dx-tabs'), paper=box.querySelector('.letter');
  const share=!!document.querySelector('.route'), HID='onbeforematch' in document.body?'until-found':'';          // 접힌 장도 「페이지에서 찾기」에 걸리게 한다
  const idOf=h=>{ try{ h=decodeURIComponent(h||''); }catch(e){} h=h.replace('#',''); return h.startsWith('dex-')?h.slice(4):h; };
  let cur=-1;
  function open(i,turn){
    if(i===cur) return; cur=i;
    P.forEach((p,k)=>{ if(k===i) p.removeAttribute('hidden'); else p.setAttribute('hidden',HID); });
    T.forEach((a,k)=>{ if(k===i) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
    if(bar.scrollWidth>bar.clientWidth) bar.scrollTo({left:T[i].offsetLeft-(bar.clientWidth-T[i].offsetWidth)/2,behavior:turn?'smooth':'auto'});
    paper.classList.remove('turn'); if(turn){ void paper.offsetWidth; paper.classList.add('turn'); }
    if(i+1<P.length) setTimeout(()=>{ if(cur===i) new Image().src=picUrl('art-dex-'+(i+1)+'.webp'); },900);                   // 다음 장 그림을 미리 받아 둔다
  }
  const at=id=>{ const el=id&&document.getElementById(id); return el?P.findIndex(p=>p===el||p.contains(el)):-1; };
  function move(id,soft){
    const el=document.getElementById(id), whole=P.includes(el), r=(whole?box:el).getBoundingClientRect();
    if(whole&&r.top>=0&&r.top<innerHeight*.4) return;
    window.scrollTo({top:r.top+scrollY-(whole?(innerWidth<=700?44:62):84),behavior:soft?'smooth':'instant'});
  }
  box.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#dx-"]'); if(!a||e.ctrlKey||e.metaKey||e.shiftKey) return;
    const id=idOf(a.getAttribute('href')), i=at(id); if(i<0) return;
    e.preventDefault(); const same=i===cur; open(i,true); move(id,same);
    if(!share) history.pushState(null,'','#'+id);
  });
  P.forEach((p,i)=>p.addEventListener('beforematch',()=>open(i)));
  function sync(scroll){ const id=idOf(location.hash), i=at(id); if(i<0){ if(cur<0) open(0); return; } open(i); if(scroll&&!share) requestAnimationFrame(()=>move(id)); }
  ['hashchange','popstate','routeshow'].forEach(n=>window.addEventListener(n,()=>sync(true)));
  box.classList.add('js'); sync(true);
  const goal=idOf(location.hash); if(!share&&at(goal)>=0) settle(()=>{ if(idOf(location.hash)===goal) move(goal); });
})();

/* 여관 1층 그림: 이름표를 누르면 아래 쪽지가 바뀐다. 좁은 화면에서는 카운터가 먼저 보이게 밀어 둔다 */
(()=>{document.querySelectorAll('.sc').forEach(f=>{const B=[...f.querySelectorAll('.sc-l')],N=[...f.querySelectorAll('.sc-n')],P=f.querySelector('.sc-p');
 B.forEach((b,i)=>b.addEventListener('click',()=>{B.forEach((c,k)=>c.setAttribute('aria-pressed',k===i));N.forEach((n,k)=>{n.hidden=k!==i})}));
 let done=0;new IntersectionObserver((E,o)=>{if(!done&&E.some(e=>e.isIntersecting)&&P.clientWidth){done=1;P.scrollLeft=(P.scrollWidth-P.clientWidth)*.33;o.disconnect()}}).observe(P)})})();
