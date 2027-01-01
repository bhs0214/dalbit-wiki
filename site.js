var PICV={"art-dex-1.webp":"bdb493","art-dex-2.webp":"daf330","art-dex-3.webp":"22b664","art-dex-4.webp":"9a2ebb","art-dex-5.webp":"a50b6f","map-chasm-2x.jpg":"739ab3","map-chasm.jpg":"a9e843","map-city-2x.jpg":"798143","map-city.jpg":"1db6bc","map-depart-2x.jpg":"8df586","map-depart.jpg":"e6db5b","map-f1-2x.jpg":"de9f49","map-f1.jpg":"e149fe","map-f2-2x.jpg":"d68fae","map-f2.jpg":"9745ba","map-f3-2x.jpg":"ba577a","map-f3.jpg":"8fbdc2","map-fog-2x.jpg":"36e7f4","map-fog.jpg":"d3298a","map-harbor-2x.jpg":"b42acf","map-harbor.jpg":"a55fbe","map-hospital-2x.jpg":"cd21c3","map-hospital.jpg":"4081d6","map-inn-2x.jpg":"7c7e57","map-inn.jpg":"bc286a","map-inn2-2x.jpg":"426c0e","map-inn2.jpg":"3e6063","map-inn3-2x.jpg":"60e141","map-inn3.jpg":"63bae8","map-kelp-2x.jpg":"a2b513","map-kelp.jpg":"4da3a4","map-library-2x.jpg":"6be868","map-library.jpg":"8b8d7a","map-market-2x.jpg":"d9b7c8","map-market.jpg":"8575c6","map-meadow-2x.jpg":"3113b5","map-meadow.jpg":"34b0cd","map-paper-2x.jpg":"9eefbe","map-paper.jpg":"2dc964","map-post-2x.jpg":"83b91d","map-post.jpg":"08125d","map-pub-2x.jpg":"2230dc","map-pub.jpg":"e13034","map-rift-2x.jpg":"dfdc90","map-rift.jpg":"77a2e9","map-room-2x.jpg":"8122c8","map-room.jpg":"a41d6b","map-shore-2x.jpg":"be3546","map-shore.jpg":"a081cf","map-station-2x.jpg":"dde654","map-station.jpg":"cf2938","map-train-2x.jpg":"8b5f33","map-train.jpg":"b37050","map-village-2x.jpg":"b77644","map-village.jpg":"7fca1e","map-wreck-2x.jpg":"9cdf0d","map-wreck.jpg":"1fe38c"};
// 사이드바 열고 닫기 (모바일)
const side=document.querySelector('.side'), scrim=document.querySelector('.scrim');
function toggleSide(on){ side.classList.toggle('open',on); scrim.classList.toggle('on',on); }
document.querySelector('.top .menu')?.addEventListener('click',()=>toggleSide(!side.classList.contains('open')));
scrim?.addEventListener('click',()=>toggleSide(false));

// 다크/라이트 전환 (기본은 기기 설정을 따름)
const tbtn=document.querySelector('.top .theme');
function curTheme(){ const t=document.documentElement.dataset.theme; if(t) return t; return matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'; }
function paintTheme(){ if(tbtn&&!tbtn.querySelector('svg')) tbtn.textContent=curTheme()==='dark'?'☀︎':'☾'; }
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
  b.onclick=()=>{ navigator.clipboard.writeText(pre.innerText.replace(/^복사\n?/,'').replace(/\n?복사됨$/,'')).then(()=>{ b.textContent='복사됨'; setTimeout(()=>b.textContent='복사',1500); }).catch(()=>{}); };
  pre.appendChild(b);
});
/* 그림 주소: 빌더가 적어 둔 내용 표시(PICV)를 붙여서, 같은 이름으로 바꿔 올린 그림이 옛것으로 보이지 않게 한다 */
const picUrl=n=>'img/'+(typeof PICV==='object'&&PICV[n]?n+'?v='+PICV[n]:n);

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
  const up=document.createElement('button'); up.type='button'; up.className='totop'; up.setAttribute('aria-label','맨 위로'); up.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 11.3c2.5-2 4.5-4.3 6.7-7 1.9 2.7 4 4.8 6.6 6.800M12 5.200c.3 4.700-.2 9.500.1 14.500"/></svg>'; document.body.appendChild(up);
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

// 주소 뒤에 #제목 이 붙어서 들어왔을 때 (찾아보기 결과, 다른 페이지의 링크): 글꼴이 늦게 와서 밀려도 그 제목에 다시 맞춘다. 도감은 dex.js 가 따로 맞춘다
(()=>{ let e=null; try{ e=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1))); }catch(x){}
  if(!e||/^dx-/.test(e.id)) return;
  addEventListener('load',()=>settle(()=>{ const y=e.getBoundingClientRect().top; if(e.offsetParent&&Math.abs(y-64)>6) window.scrollTo({top:y+window.scrollY-64,behavior:'instant'}); })); })();

// ── 지도 (2026-12-23 새로 씀) ─────────────────────────────
// 이름표를 누르면 설명 쪽지가 나온다. 같은 곳을 한 번 더 누르면 안쪽 지도(있으면)나 그 페이지로 간다.
// 넓은 화면: 처음부터 전체가 보인다. 좁은 화면: 글씨를 읽을 수 있는 크기로 깔고 옆으로 밀어서 둘러본다.
// 주소로 바로 왔을 때: 글꼴과 그림이 뒤늦게 와서 자리가 밀리면 다시 맞춘다. 그사이 손을 댔으면 그대로 둔다 (도감도 같이 쓴다)
function settle(fix){ let hand=false; ['wheel','touchstart','pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{ hand=true; },{once:true,passive:true}));
  const go=()=>{ if(!hand) fix(); }, ro=new ResizeObserver(go); ro.observe(document.body); setTimeout(()=>ro.disconnect(),7000); setTimeout(go,650); }
function mapSettle(el,aim){ settle(()=>{ const y=el.getBoundingClientRect().top; if(el.offsetParent&&Math.abs(y-64)>6) window.scrollTo({top:y+window.scrollY-64,behavior:'instant'}); aim&&aim(); }); }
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
    show(map); const el=at&&els.find(x=>x.dataset.k===at); if(el) pick(el,false);
    const aim=()=>{ if(el&&cur===at&&(narrow||mode!=='base')) look(+el.dataset.x,+el.dataset.y,false); };      // 좁은 화면에서는 크기를 다시 재면서 자리가 가운데로 돌아가니, 다 잰 뒤에 한 번 더 그 자리로 민다
    if(ev) setTimeout(aim,420); else mapSettle(map,aim); };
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
    const whole=w<=full+1, px=w/VW, f=Math.max(.72,Math.min(2.2,(narrow?13:15.2)/(19*px)));    // 지도에 쓴 이름이 언제나 비슷한 크기로 보이게
    st.style.width=Math.round(w)+'px'; sc.style.height=Math.round(Math.min(narrow?H:full*VH/VW,w*VH/VW))+'px';
    map.style.setProperty('--f',f.toFixed(3)); map.style.setProperty('--fa',Math.max(1,Math.min(1.7,13/(20*px))).toFixed(3));
    map.classList.toggle('narrow',narrow); map.classList.toggle('whole',whole); map.classList.toggle('tiny',narrow&&whole);
    if(zb['1']) zb['1'].disabled=w>=most()-1; if(zb['-1']) zb['-1'].disabled=whole; if(zb['0']) zb['0'].textContent=whole&&narrow?'크게':'전체';
    if(hint) hint.textContent=map.dataset.d?'':narrow?'옆으로 밀어서 둘러보세요':'장소를 누르면 설명이 나와요. 안으로 들어가 볼 수 있는 곳도 많아요';
    if(near&&img.dataset.hi&&w*Math.min(2,devicePixelRatio)>1180){ const hi=new Image(), u=img.dataset.hi; delete img.dataset.hi; hi.onload=()=>{ img.src=u; }; hi.src=u; }   // 크게 볼 때만 큰 그림을 받는다
    if(keep!==false) { sc.scrollLeft=cx*w-cw/2; sc.scrollTop=cy*w*VH/VW-sc.clientHeight/2; }
  }
  // 이름 켜고 끄기: 모든 지도가 같이 바뀌고, 다음에 와도 그대로다
  const bare=on=>document.querySelectorAll('.cmap').forEach(m=>{ m.classList.toggle('bare',on); const b=m.querySelector('.mnm'); if(b) b.innerHTML=on?'이름 <br>켜기':'이름 <br>끄기'; });
  zb.n?.addEventListener('click',()=>{ const on=!map.classList.contains('bare'); bare(on); try{ localStorage.setItem('mapbare',on?'1':''); }catch(e){} });
  try{ if(localStorage.getItem('mapbare')) bare(true); }catch(e){}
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
  const SH=['','dex-1','dex-2','dex-3','dex-3','dex-4','dex-4','book','herb','dex-5'];                                                       // 장마다 쓰는 그림 묶음
  let cur=-1;
  function open(i,turn){
    if(i===cur) return; cur=i;
    P[i].classList.add('on');                                                                                                                      // 한 번 펼친 장만 그림을 받는다 (dex.css 의 .dxjs)
    P.forEach((p,k)=>{ if(k===i) p.removeAttribute('hidden'); else p.setAttribute('hidden',HID); });
    T.forEach((a,k)=>{ if(k===i) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
    if(bar.scrollWidth>bar.clientWidth) bar.scrollTo({left:T[i].offsetLeft-(bar.clientWidth-T[i].offsetWidth)/2,behavior:turn?'smooth':'auto'});
    paper.classList.remove('turn'); if(turn){ void paper.offsetWidth; paper.classList.add('turn'); }
    const nx=SH[i+1]; if(nx&&nx!==SH[i]&&!(navigator.connection&&navigator.connection.saveData)) setTimeout(()=>{ if(cur===i) new Image().src=picUrl('art-'+nx+'.webp'); },900);                   // 다음 장 그림을 미리 받아 둔다
  }
  const at=id=>{ const el=id&&document.getElementById(id); return el?P.findIndex(p=>p===el||p.contains(el)):-1; };
  function move(id,soft){
    const el=document.getElementById(id), whole=P.includes(el), r=(whole?box:el).getBoundingClientRect();
    if(whole&&r.top>=0&&r.top<innerHeight*.4) return;
    window.scrollTo({top:r.top+scrollY-(innerWidth<1200?(whole?44:100):(whole?62:84)),behavior:soft?'smooth':'instant'});
  }
  box.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#dx-"]'); if(!a||e.ctrlKey||e.metaKey||e.shiftKey) return;
    const id=idOf(a.getAttribute('href')), i=at(id); if(i<0) return;
    e.preventDefault(); const same=i===cur; open(i,true); move(id,same);
    if(!share) history.pushState(null,'','#'+id);
  });
  P.forEach((p,i)=>p.addEventListener('beforematch',()=>open(i)));
  function sync(scroll){ const id=idOf(location.hash), i=at(id); if(i<0){ if(cur<0) open(0); return; } open(i); if(scroll&&!share) requestAnimationFrame(()=>move(id)); }
  // 못 읽는 책의 쪽을 크게 본다
  let V=null,step=0,from=null;
  const fit=()=>{ const b=V.lastChild, i=b.firstChild, r=+i.dataset.r, w0=Math.min(b.clientWidth-24,(b.clientHeight-24)*r), top=Math.max(w0*1.5,1500*Math.min(1,r)), w=[w0,(w0+top)/2,top][step], cx=(b.scrollLeft+b.clientWidth/2)/b.scrollWidth, cy=(b.scrollTop+b.clientHeight/2)/b.scrollHeight;
    i.style.width=Math.round(w)+'px'; b.scrollLeft=cx*b.scrollWidth-b.clientWidth/2; b.scrollTop=cy*b.scrollHeight-b.clientHeight/2; const B=V.querySelectorAll('button'); B[0].disabled=step<1; B[1].disabled=step>1; };
  box.addEventListener('click',e=>{
    const f=e.target.closest('.bk'); if(!f||!window.HTMLDialogElement) return; from=f.querySelector('.bk-z');
    if(!V){ V=document.createElement('dialog'); V.className='bkv'; V.innerHTML='<nav><b></b><button type="button">작게</button><button type="button">더 크게</button><button type="button">닫기</button></nav><div tabindex="0"></div>'; document.body.appendChild(V);
      const B=V.querySelectorAll('button'); B[0].onclick=()=>{ step--; fit(); }; B[1].onclick=()=>{ step++; fit(); }; B[2].onclick=()=>V.close(); V.lastChild.onclick=()=>{ step=step<2?step+1:0; fit(); };
      V.addEventListener('close',()=>{ document.documentElement.style.overflow=''; from&&from.focus({preventScroll:true}); }); addEventListener('resize',()=>{ if(V.open) fit(); }); }
    const i=f.querySelector('.dbk').cloneNode(true), r=i.style.aspectRatio.split('/'); i.dataset.r=r[0]/r[1]; V.querySelector('b').textContent=f.closest('.ent,.herb').querySelector('h4').firstChild.textContent; V.setAttribute('aria-label',V.querySelector('b').textContent+' 크게 보기'); V.lastChild.replaceChildren(i);
    step=0; document.documentElement.style.overflow='hidden'; V.showModal(); fit();
  });
  // 레시피북: 음식을 누르면 그 장이 펼쳐진다. 0은 차례, 1부터 음식
  const D=[...box.querySelectorAll('.fmenu .dish')].filter(d=>d.querySelector('.rc')), done={};
  let K=null,pg=0,back=null,busy=0,lock=null;
  const mk=(c,h)=>{ const e=document.createElement('div'); e.className=c; e.innerHTML=h; return e; };
  const page=(n,right)=>{                                                                            // n번째 펼침의 왼쪽 또는 오른쪽
    let h='';
    if(!n){
      h=right?'<h5>차례</h5><ol class="rb-idx">'+D.map((d,i)=>`<li><button type="button" data-n="${i+1}">${d.querySelector('h4').textContent}<i></i><span>${i*2+3}쪽</span></button></li>`).join('')+'</ol>'
        :'<h4><span>여관 부엌 레시피북</span></h4><p>주방에서 옆에 서서 보고 적은 거야. 간은 내 입에 맞춘 거니까, 만들면서 조금씩 봐 가며 해.</p><i class="rb-pic"></i><p>숟갈은 밥숟갈이고, 컵은 종이컵이야. 재료는 챙긴 것부터 눌러서 표시해 둬.</p><div class="rb-memo"><b>재료가 없을 때</b>틈 너머까지 안 내려가도 돼. 대신 써도 되는 걸 장마다 붙여 뒀어.</div>';
    }else{
      const d=D[n-1], r=d.querySelector('.rc');
      h=right?`<h5>재료</h5><p class="rn">${r.querySelector('.rn').textContent}</p><ul class="ing">`+[...r.querySelectorAll('ul li')].map((l,i)=>`<li><label><input type="checkbox" data-k="${n}-${i}"${done[n+'-'+i]?' checked':''}><span>${l.innerHTML}</span></label></li>`).join('')+`</ul><h5>순서</h5><ol class="how">${r.querySelector('ol').innerHTML}</ol>`
        :`<h4><span>${d.querySelector('h4').textContent}</span></h4><i class="rb-pic"></i><p class="say">${d.querySelector('p').innerHTML}</p><div class="rb-memo"><b>재료가 없을 때</b>${r.querySelector('.ro').innerHTML}</div>`;
    }
    const e=mk('rb-pg '+(right?'rb-r':'rb-l'),`${n%3===(right?1:2)?'<i class="rb-st"></i>':''}<div class="rb-in"${right?' tabindex="0"':''}>${h}</div><span class="rb-no">${n*2+(right?2:1)}</span>`), q=e.querySelector('.rb-pic');
    if(q){ const o=(n?D[n-1]:D[3]||D[0]).querySelector('.dk>i').cloneNode(true); o.classList.add('rb-pic'); if(!n){ o.removeAttribute('role'); o.removeAttribute('aria-label'); } q.replaceWith(o); }
    return e;
  };
  function lay(n){
    pg=n; const b=K.querySelector('.rb-book'); b.replaceChildren(page(n,0),page(n,1)); b.scrollTop=0;
    K.setAttribute('aria-label',n?D[n-1].querySelector('h4').textContent+' 레시피':'레시피북 차례'); const B=K.querySelectorAll('nav button'); B[0].disabled=n<1; B[1].disabled=n<1; B[2].disabled=n>=D.length;
  }
  function flip(n){
    n=Math.max(0,Math.min(D.length,n)); if(n===pg||busy) return; const b=K.querySelector('.rb-book'), fw=n>pg, old=pg;
    if(innerWidth<900){ lay(n); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); return; }
    busy=1; lay(n); const leaf=mk('rb-leaf '+(fw?'fw':'bw'),''), z=page(n,fw?0:1); z.classList.add('bk2'); leaf.append(page(old,fw?1:0),z);
    b.children[fw?0:1].replaceWith(page(old,fw?0:1)); b.append(leaf);                                 // 넘어가는 동안 반대쪽에는 옛 장이 남아 있다
    const end=()=>{ if(!busy) return; busy=0; lay(n); }; leaf.addEventListener('animationend',end,{once:true}); setTimeout(end,900);
  }
  function book(n,el){
    back=el; if(!K){
      K=document.createElement('dialog'); K.className='rbk'; K.innerHTML='<div class="rb-book"></div><nav><button type="button">앞 장</button><button type="button">차례</button><button type="button">다음 장</button><button type="button">덮기</button></nav>'; document.body.append(K);
      const B=K.querySelectorAll('nav button'); B[0].onclick=()=>flip(pg-1); B[1].onclick=()=>flip(0); B[2].onclick=()=>flip(pg+1); B[3].onclick=()=>K.close();
      K.addEventListener('click',e=>{ const g=e.target.closest('[data-n]'); if(g) flip(+g.dataset.n); else if(e.target===K) K.close(); });
      K.addEventListener('change',e=>{ const k=e.target.dataset.k; if(k) done[k]=e.target.checked; });
      K.addEventListener('keydown',e=>{ if(e.key==='ArrowRight'){ e.preventDefault(); flip(pg+1); } if(e.key==='ArrowLeft'){ e.preventDefault(); flip(pg-1); } });
      let x=0,y=0; K.addEventListener('touchstart',e=>{ x=e.touches[0].clientX; y=e.touches[0].clientY; },{passive:true});
      K.addEventListener('touchend',e=>{ const t=e.changedTouches[0], dx=t.clientX-x; if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(t.clientY-y)*2) flip(pg+(dx<0?1:-1)); },{passive:true});
      K.addEventListener('close',()=>{ document.documentElement.style.overflow=''; if(lock){ lock.release().catch(()=>{}); lock=null; } back&&back.focus({preventScroll:true}); });
    }
    busy=0; lay(n); document.documentElement.style.overflow='hidden'; K.showModal(); K.querySelector('.rb-r .rb-in').focus({preventScroll:true});
    if(navigator.wakeLock) navigator.wakeLock.request('screen').then(l=>{ if(K.open) lock=l; else l.release(); }).catch(()=>{});      // 요리하는 동안 화면이 꺼지지 않게
  }
  window.addEventListener('popstate',()=>{ if(K&&K.open) K.close(); });
  box.addEventListener('click',e=>{
    const b=e.target.closest('.rcb'), d=e.target.closest('.fmenu .dish'); if(!window.HTMLDialogElement) return;
    if(b&&b.classList.contains('all')) book(0,b); else if(d&&(b||e.target.closest('.dk'))&&D.includes(d)) book(D.indexOf(d)+1,d.querySelector('.rcb'));
  });
  ['hashchange','popstate','routeshow'].forEach(n=>window.addEventListener(n,()=>sync(true)));
  box.classList.add('js'); sync(true);
  const goal=idOf(location.hash); if(!share&&at(goal)>=0) settle(()=>{ if(idOf(location.hash)===goal) move(goal); });
})();

/* 여관 1층 그림: 이름표를 누르면 아래 쪽지가 바뀐다. 좁은 화면에서는 카운터가 먼저 보이게 밀어 둔다 */
(()=>{document.querySelectorAll('.bd').forEach(f=>{const b=f.querySelector('.bd-b'),N=[...f.querySelectorAll('.bd-n')];      // 반디: 불을 끄면 지갑 빛만 남는다
 b.addEventListener('click',()=>{const d=f.classList.toggle('off');b.textContent=d?'불 켜기':'불 끄고 보기';N.forEach((n,k)=>{n.hidden=k!==+d})})})})();
(()=>{document.querySelectorAll('.sc').forEach(f=>{const B=[...f.querySelectorAll('.sc-l')],N=[...f.querySelectorAll('.sc-n')],P=f.querySelector('.sc-p');
 B.forEach((b,i)=>b.addEventListener('click',()=>{B.forEach((c,k)=>c.setAttribute('aria-pressed',k===i));N.forEach((n,k)=>{n.hidden=k!==i})}));
 let done=0;new IntersectionObserver((E,o)=>{if(!done&&E.some(e=>e.isIntersecting)&&P.clientWidth){done=1;P.scrollLeft=(P.scrollWidth-P.clientWidth)*.33;o.disconnect()}}).observe(P)})})();
// ── 찾아보기 (2026-12-25): 이름이나 낱말을 치면 그 자리로 바로 간다. 목록은 빌드할 때 findui.py 가 만든다 ──
(function(){
  const btn=document.querySelector('.findb'); if(!btn) return;
  const RAW=[["어서 와","페이지","guide.html","여관 주인 하루가 처음 온 사람한테 해 주는 설명이에요. 이것만 읽어도 캐릭터를 만들 수 있어요.",5],["여기가 어디냐면","어서 와","guide.html#s-guide-1","\"어서 와. …아, 잠깐만. (오독오독) 미안, 사탕 먹고 있었어. 처음 보는 얼굴이네. 일단 앉아. 여긴 여관이야. 원래는 저승에 온 애들 쉬라고 만든 곳이거든. 근데 세상이 이렇게 돼서, 지금은 의뢰도 같이 받아.\"",4],["세상이 어떻게 변했냐면","어서 와","guide.html#s-guide-2","\"천 년 전 이야기야. 사람들이 말이야, 바다 너머에서 새로운 땅을 발견했대. 그런데 그곳엔 정체를 알 수 없는 거대한 장벽이 있었어. 아무리 두드리고 부수려 해 봐도 흠집 하나 나지 않았지. 그러다 장벽 근처에 터를 잡고 살던 원주민들을 만나게 됐어. 그중 주술사들이 장벽을 여는 방법을 알고 있었던 모양이야. 결국 그 사람들 도움을 받아서, 오랜 의식 끝에 장벽을 열었어. …그게 문제였어. 장벽이 열리자 이승과 저승의 경계까지 함께 무너져 버린 거야. 그 뒤로 세상은 엉망이 됐어. 바깥은 전부 잠식에 덮였고, 간신히 피한 사람들이 이 여관으로 도망쳐 왔대. 그 사람들이 여관 둘레에 모여 살면서 도시가 생긴 거야. 밖에 남은 애들은 싹 다 죽었대. 지금은 이 도시 하나만 멀쩡하게 남았지. 다들 그렇다고 하더라. 아, 참.",4],["영물이 이승을 돌아다니려면","어서 와","guide.html#s-guide-3","\"영물이 이승을 자유롭게 돌아다니는 방법은 두 가지야. 인간과 계약을 맺거나, 저승차사의 패를 받아 정식으로 허가받는 거지. 물론 둘 다 없이 멋대로 돌아다니는 녀석들도 있어. 그런 녀석들은 탈주자, 그러니까 범죄자 취급이야. 저승차사들이 직접 찾아 나서거든.\"",4],["틈 너머는","어서 와","guide.html#s-guide-4","\"도시 한쪽 허공에 틈이 하나 있어. 열차가 그 틈을 드나들지. 패를 들고 서 있으면 와서 태워 가. 틈 너머는 아래로 7층까지 있어. 깊이 내려갈수록 보상도 좋아지지만, 그만큼 치러야 할 대가도 커져. 그리고 한 가지 더. 틈 너머로 가면 힘이 확 줄어. 영물이 사람보다 세긴 한데, 밖에 있을 때만큼 차이가 크지는 않아. 이승에서 얼마나 강했든 별 의미 없거든. 틈 너머에서는 영혼도 육체도 생각보다 불안정해. 틈 너머에 발을 들이는 순간, 평소처럼 몸을 움직이지 못하거나 정신이 멍해지는 경우도 있지. 괜히 이승에서 단련한 몸이나 쌓은 지식만 믿고 덤볐다가 돌아오지 못하는 녀석들도 꽤 많아.\"",4],["대가가 뭐냐면","어서 와","guide.html#s-guide-5","\"사람은 패만 있으면 어느 층에서든 바로 나올 수 있어. 대신 노잣돈을 내야 돼. 기억을 그 층에 두고 나오는 거야. 얕은 층이면 어제 뭐 먹었는지 정도고, 깊은 층이면… 자기 이름까지 잊어. 영물은 노잣돈을 안 내. 대신 내려갈수록 몸이 변해. 배가 고파지고, 이빨이 변하고, 옆에 있는 애가 먹잇감으로 보여. 끝까지 가면 자기가 누군지도 몰라. 그러니까 계약한 사이면 꼭 붙어 다녀. 사람이 나갈 때 계약한 영물 하나는 같이 데리고 나갈 수 있거든. 둘이랑 계약했어도 하나만 돼.\" 층마다 무엇이 다른지는 열차 페이지에 적어 두었어요.",4],["의뢰는","어서 와","guide.html#s-guide-6","\"게시판 보고 골라. 받으면 여기서 그 층으로 바로 보내 줄게. 사탕도 하나 줄 거야. 일 끝나고 그거 먹으면 대가 없이 돌아올 수 있어. 근데 여럿이 가도 사탕은 하나야. 누가 먹을지는 너희가 정해. 아, 지갑은 나한테 맡기고 가. 여기서 쓰는 돈이 반디라는 동전인데, 틈 너머에 닿으면 빛이 꺼져서 못 써. 하나만 손에 쥐고 내려가 봐. 그게 꺼지면 도착한 거야. 실패하면 사탕은 안 녹아. 다 같이 대가를 치르고 돌아와야 돼. …근데 왜 포기했는지는 볼 거야. 동료 구하려고 포기한 거면 사탕은 녹을 거야. 그냥 죽기 싫어서 포기한 거면, 안 녹아. 위험한 건 의뢰서에 다 적혀 있었잖아.\" 의뢰와 사탕 이야기는 여관 페이지에, 지금 붙어 있는 의뢰는 의뢰 게시판에 있어요.",4],["술식은","어서 와","guide.html#s-guide-7","\"음양오행 중에서 두 개를 골라. 불이랑 쇠, 물이랑 나무, 이런 식으로. 그걸로 네 술식을 만들어 줄게. 깊은 층일수록 세지는데, 쓸 수 있는 횟수는 줄어. 1층은 스무 번인데, 6층은 딱 한 번이야. 넘겨서 쓰면 죽어. 진짜로. 아, 음이랑 양을 같이 고르는 애들이 가끔 있는데… 그건 그냥 깜빡거리기만 해. 전등이야, 전등.\" 층마다 술식이 어떻게 달라지는지는 술식 페이지에 있어요.",4],["그래서 뭐부터 하냐면","어서 와","guide.html#s-guide-8","\"이름이랑 몇 가지만 적어 와. 싸울 거면 역할군도 하나 골라. 개척자(開拓者), 투척자(投擲者), 등명자(燈明者), 척후자(斥候者), 주술사(呪術師)가 있어. 앞에서 싸울지, 멀리서 공격할지, 아군을 도울지 정하면 돼. 다 적었으면 카운터에 올려놔. 방 하나 비워 둘게.\" 등록 서류는 캐릭터 만들기에 있고, 신청은 캐릭터 목록에서 할 수 있어요.",4],["캐릭터 만들기","페이지","make.html","캐릭터를 만들 때 내는 서류예요. 아래 네 가지만 정하면 돼요. 서식 제1호 여관 카운터 제출용",5],["종족","캐릭터 만들기","make.html#s-make-h1","영물: 노잣돈을 내지 않는다. 대신 내려갈수록 몸이 변한다. 계약 또는 저승차사의 패가 있어야 돌아다닐 수 있다. 인간: 패가 있으면 어느 층에서든 바로 나올 수 있다. 대신 노잣돈으로 기억을 잃는다. 본래 사는 곳이다. 요괴: 정하는 중. 층마다 무엇을 잃고 어떻게 변하는지는 열차 페이지에 적혀 있다.",4],["역할군","캐릭터 만들기","make.html#s-make-h2","틈 너머에서 쓸 수 있는 능력은 택한 역할군에 따라 정해진다.",4],["속성","캐릭터 만들기","make.html#s-make-h3","음 · 양 · 화 · 수 · 목 · 금 · 토 中 2개를 택한다. 술식은 택한 속성과 캐릭터 설정에 따라 관리진이 작성한다. 층별 단계와 횟수는 술식 페이지에 적혀 있다.",4],["기재 양식","캐릭터 만들기","make.html#s-make-h4","",4],["캐릭터 목록 · 신청","페이지","characters.html","등록된 캐릭터를 볼 수 있어요. 신청도 여기서 해요",5],["하루","등장인물, 여관 주인","characters.html#npc-haru","무심해 보여도, 오늘 누가 안 들어왔는지는 다 알고 있어요. 종족: 영물 (소). 성별: 여성. 성격: 말투는 무뚝뚝한데 필요한 건 다 알려 줘요. 잔소리는 안 해요. 버릇: 이야기하다가도 사탕을 오독오독 깨물어 먹어요. 저녁마다 밥그릇을 세는데, 하나가 남으면 누가 안 내려왔다는 뜻이래요. 가까운 사이: 노을이 생선을 갖다주면 구워서 도로 들려 보내요. 까치가 비를 맞고 오면 아무 말 없이 수건부터 던져 줘요. 이렇게 말해요: “어서 와. 앉아 있어. 의뢰서 어디 뒀더라… 아, 여기 있다. …아니네. 이건 장 볼 거 적어 둔 거네.” 만날 수 있는 곳: 여관 1층 카운터",4],["까치","등장인물, 저승차사","characters.html#npc-kkachi","사람들이 잃어버린 물건을 맡아 두고 있어요. 종족: 영물. 성별: 비밀입니다. 나이: 모름 (겉보기에는 이십 대 중반). 음양오행: 물어봐도 웃기만 해요. 성격: 다정하고 느긋해요. 남의 이야기를 끝까지 들어 주고, 한번 들은 건 잊지 않아요. 버릇: 다친 사람을 보면 이유를 묻기 전에 약통부터 꺼내요. 밤이 늦으면 누구든 집 앞까지 데려다줘요. 가까운 사이: 하루와 오래 알고 지냈어요. 손님을 여관까지 데려다주고 나면, 부엌 문틀에 기대서 한참 떠들다 가요. 이렇게 말해요: “많이 젖으셨네요. 이거 쓰세요. 석 달째 주인이 안 찾아가는 수건인데, 깨끗해요. 제가 두 번 빨았어요.” 만날 수 있는 곳: 저승차사 초소",4],["노을","등장인물, 등대지기","characters.html#npc-noeul","누구를 기다리는지 잊어버린 채로 기다리고 있어요. 종족: 인간. 성별: 남성. 나이: 스물여덟. 키 / 몸무게: 179cm / 65kg. 성격: 다정하고 잘 웃는데, 혼자 있을 때는 창밖만 봐요. 약속을 어긴 적이 없어요. 과거사: 항구 끝 등대에서 혼자 살아요. 누가 오기로 했다면서 찻잔을 늘 두 개 꺼내 놓는데, 누가 오는지는 기억이 안 난대요. 늘 입는 남색 외투도 자기 것이 아니래요. 가까운 사이: 아침에 불을 끄고 나면 여관에 들러 생선을 놓고 가요. 하루가 말투는 무뚝뚝해도, 저녁에 먹을 걸 꼭 같이 싸 준대요. 이렇게 말해요: “왔어요? …아, 미안해요. 아는 사람인 줄 알았어요.” 만날 수 있는 곳: 항구 끝 등대",4],["돌아오지 못한 캐릭터","캐릭터 목록 · 신청","characters.html#s-characters-1","이름은 지우지 않고 남겨 둬요.",4],["등장인물 (MPC)","캐릭터 목록 · 신청","characters.html#s-npc","진행자가 자기 캐릭터처럼 직접 맡아서 연기하는 인물들이에요. 역극하다가 만나면 편하게 말을 걸어 보세요. 신청서와 비슷한 칸으로 적었으니, 프로필을 쓸 때 예시로 봐도 좋아요. 이름과 설정은 아직 초안이에요.",4],["의뢰 게시판","페이지","quests.html","지금 여관에 올라와 있는 의뢰예요",5],["세계","페이지","world.html","천 년 전, 사람들이 바다 너머의 장벽을 여는 바람에 저승과 이승이 뒤섞였어요. 바깥은 잠식에 덮였고, 이야기는 다들 마지막 도시라고 부르는 곳에서 시작돼요. 영물은 숨어 사는 존재가 아니에요. 다만 도시를 돌아다니려면 계약이나 패가 필요해요.",5],["무슨 일이 있었나요?","세계","world.html#s-world-1","모두 천 년 전 일이에요. 그 뒤로 이곳은 우리가 아는 세상과 다르게 흘러왔어요. 지금 도시에는 역도 있고 백화점도 있어요. 아침이면 다들 출근하고, 시장에 가면 인간과 영물이 나란히 장을 봐요. 장벽 근처에 살던 원주민들도 지금은 도시에 섞여 살면서 사람들을 도와요. 바다를 건너온 사람들과 원주민 사이에서 태어난 혼혈도 간혹 있어요.",4],["누가 살고 있나요?","세계","world.html#s-world-2","영물: 저승에서 왔어요. 이제는 사람들도 다 알고 있어서 숨어 살 일이 없어요. 인간: 이 도시에 사는 사람들이에요. 잠식을 피해 온 사람들의 후손이에요. 영물과 계약한 사람은 계약자라고 불러요. 요괴: 틈 너머에서 죽은 인간이 변한 거예요. 본능과 틈의 규칙을 먼저 따라요. 틈에서 빠져나와 도시에 나타나기도 해요. 영물은 원하는 모습으로 살아요. 짐승 모습도, 사람 모습도 될 수 있어요. 그런데 도시의 문이나 의자는 모두 사람 크기에 맞춰져 있어서, 평소에는 사람 모습으로 지내는 영물이 많아요. 영물은 늙어서 죽지 않아요. 누가 죽이지 않는 한 계속 살아요.",4],["죽으면 어떻게 되나요?","세계","world.html#s-world-3","영물 그걸로 끝이에요. 틈 너머에서 죽었다면 자아가 없는 원생생물이 돼요. 인간 보통은 영물이 돼요. 기억도 그대로 남아요. 틈 너머에서 죽으면 요괴가 돼요. 드물게 요괴 말고 다른 게 됐다는 이야기도 있어요.",4],["영물이 이승을 돌아다니려면","세계","world.html#s-world-4","인간과 맺은 계약이나 저승차사가 내준 패, 둘 중 하나가 있어야 해요. 계약: 인간과 계약을 맺어요. 또는 패: 저승차사의 패를 받아 정식으로 허가받아요. 패도 계약도 없이 돌아다니는 영물은 탈주자로 취급돼요. 저승차사들이 직접 찾아 나서요.",4],["계약은 어떻게 맺나요?","세계","world.html#s-world-5","영물과 인간이 계약을 맺는 방법은 세 가지예요. 계약 상대는 많아야 둘이에요. 그보다 많으면 몸이 못 버텨요. 서약서: 서로의 피로 서약서를 쓰고 서명해요. 서약서를 태우면 끝이에요. 그래서 보통은 이 방법을 써요. 말로 하는 계약: 말로 약속하면 돼요. 끊기가 아주 어려워요. 여관이 도와주지만 돈을 따로 받아요. 몸을 엮는 계약: 서로의 몸을 엮어요. 사실상 혼인신고예요. 여관에서도 못 끊어요. 대신 계약으로 얻는 혜택이 아주 많아요. 틈 너머에서 나온 유물을 몸에 달면 셋 이상과도 계약할 수 있다는 말이 있어요. 그만큼 대가가 따를지도 몰라요.",4],["총은 통하나요?","세계","world.html#s-world-6","보통 사람은 총에 맞으면 크게 다치고, 죽기도 해요. 하지만 계약자에게는 총알이 박히지 않아요.",4],["두 가지 플레이","세계","world.html#s-world-7","도시에서는 이야기를 따라가고, 틈 너머에서는 탐험을 해요. 채팅방도 따로 있어요. 도시: 평소에는 도시에서 평범하게 지내요. 가끔 틈에서 빠져나온 요괴를 잡아요. 틈 너머: 열차를 타거나, 여관에서 의뢰를 받아 틈 너머로 내려가요.",4],["예전 대륙은요?","세계","world.html#s-world-8","저승은 원래 대륙과 여러 나라가 있는 세계예요. 틈은 그 안에 따로 생긴 공간이자, 다른 차원으로 이어지는 통로예요. 하지만 지금 플레이하는 곳은 도시와 틈 너머예요.",4],["도시","페이지","city.html","이 페이지는 초안이에요. 구역과 장소 이름은 아직 정하는 중이라 바뀔 수 있어요. 잠식을 피해 온 사람들이 여관 둘레에 모여 살면서 생긴 도시예요. 지금 남은 도시는 여기 하나뿐이라고들 해요. 도시는 세 구역으로 나뉘어요. 틈에 가까울수록 술식이 강해지고, 그만큼 위험해요. 틈의 기운은 조금씩 번지고 있어요. 이걸 잠식이라고 불러요.",5],["지도","도시","city.html#s-city-1","지도에서 장소를 누르면 설명이 나와요. 안쪽 지도가 있는 곳은 한 번 더 누르면 열려요. 붉은 동그라미가 쳐진 ? 에는 숨은 이야기가 있어요.",4],["세 구역","도시","city.html#s-city-2","안전 구역: 술식은 거의 쓸 수 없어요. 잠식이 닿지 않은 곳이에요. 일반인이 모여 살아요. 일반 구역: 1층급 (기본 발현, 20번). 도시의 대부분이에요. 사람들이 평소에 생활하는 곳인데, 옛 공장 쪽은 치안이 별로 안 좋아요. 틈 주변: 2층급 (증폭, 10번). 틈의 기운이 닿는 곳이에요. 요괴가 자주 나와요. 도시에서도 술식 횟수 규칙은 같아요. 넘겨서 쓰면 죽어요. 다 쓴 횟수는 여관에서 쉬면 회복돼요",4],["누가 다스리나요?","도시","city.html#s-city-3","판관이 다스린다고 해요. 그런데 판관이 누구인지 아는 사람은 아무도 없어요. 사람들 사이에 섞여 산다는 소문도 있어요.",4],["돈은 반디라고 불러요","도시","city.html#s-city-4","도시에서 쓰는 돈은 반디예요. 손때 묻은 황동 동전인데, 앞면에는 반딧불이가, 뒷면에는 초승달이 새겨져 있어요. 반딧불이의 배에는 작은 유리가 박혀 있어서 어두운 곳에 가면 옅은 빛이 나요. 장사꾼들은 반디를 받으면 두 손으로 감싸고 엄지 사이로 들여다봐요. 안에서 빛이 보여야 진짜거든요. 반디가 많을수록 지갑도 환해져요. 그래서 돈 많은 사람들은 밤에 나갈 때 지갑을 두꺼운 천으로 몇 겹씩 싸고 다녀요. 틈 너머에서 가져온 것은 여관에서 반디로 바꿔 줘요. 틈 너머에서는 빛이 꺼져요. 반디는 틈 너머에 닿는 순간 빛이 꺼져요. 도시로 도로 가져와도 켜지지 않고, 꺼진 반디는 돈으로 받아 주지 않아요. 그래서 내려가는 사람들은 지갑을 여관에 맡기고, 반디 하나만 손에 쥐고 가요. 손안이 어두워지면 틈 너머에 도착한 거예요.",4],["잠식","도시","city.html#s-city-5","틈의 기운이 도시로 조금씩 번지는 걸 잠식이라고 불러요. 잠식에 닿으면 이렇게 돼요. 건물은 산성 용액에 닿은 것처럼 녹아내려요. 인간은 자기가 누구인지 헷갈리기 시작해요. 수많은 원혼이 머릿속에서 \"난 누구지, 여긴 어디지\" 하고 끝없이 물어 대고, 끝내는 몸도 정신도 녹아내려요. 잠식이 번질수록 틈 주변 구역도 넓어져요. 틈 너머 깊은 층에서 나오는 유물로 막을 수 있는데, 그래서 그런 유물은 아주 비싸게 팔려요.",4],["요즘 도는 소문","도시","city.html#s-city-6","요즘 밤만 되면 옛 공장에 사람들이 모인대요. 문 닫은 지 오래된 건물인데, 골목 입구부터 피비린내가 나요. 고기가 썩는 것 같은 달큼한 냄새도 섞여 있어서, 한번 맡으면 며칠은 밥이 안 넘어간대요. 벽에 귀를 대 본 사람이 있어요. 뼈가 부러지는 소리가 나고, 여러 사람이 신음하고 있었대요. 누가 제발 그만하라고 울면서 비는데, 바로 옆에서는 다들 웃고 있었어요. 그런데 조금 뒤에는, 빌던 그 목소리가 고맙다고, 고맙다고 하면서 같이 웃기 시작했대요. 발밑이 축축해서 내려다보니 문틈으로 피가 흘러나와 신발을 적시고 있었어요. 아직 따뜻했대요. 그때 웃음소리가 한꺼번에 뚝 그쳤어요. 그리고 귀를 대고 있던 벽 바로 너머에서, 누가 작게 물었대요.",4],["도시 밖은요?","도시","city.html#s-city-7","도시 밖은 잠식에 덮였어요. 그때 피하지 못한 사람들은 모두 죽었다고 해요. 밖으로 나가는 길은 끊긴 지 오래예요.",4],["틈 주변","도시 지도","city.html?at=zg","틈의 기운이 닿는 곳이에요. 술식이 2층급으로 강해져요(증폭, 10번). 요괴가 자주 나와서 위험해요.",2],["일반 구역","도시 지도","city.html?at=zc","도시는 거의 다 여기예요. 사람들도 대개 여기서 먹고살아요. 술식은 1층급이에요(기본 발현, 20번).",2],["안전 구역","도시 지도","city.html?at=zs","아직 잠식이 닿지 않아서 일반인이 모여 살아요. 대신 술식은 거의 쓸 수 없어요.",2],["틈","도시 지도","city.html?at=gate","허공이 세로로 갈라진 자리예요. 틈 너머는 아래로 7층까지 이어져요. 이 앞에서 패를 들면 1층으로 가는 열차가 와요. 더 아래층은 여관에서 의뢰를 받고 내려가요.",2],["여관","도시 지도","city.html?at=inn","이 도시의 길드예요. 여기서 의뢰를 받아 내려가고, 다녀와서 쉬어요. 푹 쉬고 나면 다 쓴 술식 횟수가 회복돼요.",2],["저승차사 초소","도시 지도","city.html?at=post","틈 주변을 지키는 저승차사들이 머물러요. 영물에게 패를 내주고, 패도 계약도 없이 돌아다니는 영물을 잡아들여요.",2],["중앙역","도시 지도","city.html?at=station","도시 안을 도는 열차만 다녀요. 밖으로 나가는 열차는 이제 없어요.",2],["시장","도시 지도","city.html?at=market","틈 너머에서 나온 재료와 약재를 사고팔아요. 밥집과 술집도 모여 있어서 늘 시끌벅적해요. 밤에 지갑을 열면 반디 빛이 새어 나와서, 장사꾼들이 먼저 알아보고 불러요.",2],["백화점","도시 지도","city.html?at=depart","중앙역 앞에 있어요. 인간이 쓰는 물건도, 영물이 쓰는 물건도 다 팔아요. 옥상에 올라가면 틈이 한눈에 보여요.",2],["우체국","도시 지도","city.html?at=mail","편지와 짐을 날라 줘요. 도시 밖으로 부친 편지는 갈 데가 없어서 창고에 쌓여요. 그런데 가끔 답장이 와요.",2],["주택가","도시 지도","city.html?at=homes","일반인이 많이 사는 동네라, 아직 영물을 낯설어하는 사람도 있어요.",2],["병원","도시 지도","city.html?at=hospital","틈 너머에서 다친 사람들이 치료를 받아요. 하지만 잃은 기억까지 되찾아 주지는 못해요. 틈 너머 2층에서 난 재료로 만든 인공팔을 들고 오면 달아 줘요.",2],["옛 공장","도시 지도","city.html?at=factory","운하 남쪽은 원래 다 공장이었는데, 지금은 문 닫은 데가 더 많아요. 치안도 별로 안 좋으니까 밤에는 혼자 가지 마세요. 지갑도 꺼내지 마세요. 반디 빛은 골목 끝에서도 보이거든요. 요즘은 밤마다 빈 공장에 사람들이 모인대요. 골목까지 피비린내가 나고, 안에서 신음 소리와 웃음소리가 같이 들린다고 해요. 궁금해도 벽에 귀는 대지 마세요.",2],["항구","도시 지도","city.html?at=port","배와 창고가 모여 있어요. 새벽이면 어시장이 열려요.",2],["등대","도시 지도","city.html?at=lighthouse","바닷가 끝에 혼자 서 있어요. 밤마다 등대지기가 불을 켜요.",2],["카운터","여관 1층 지도","city.html?in=inn&at=desk","하루가 늘 앉아 있는 자리예요. 여기서 등록 서류를 내고 의뢰를 받아요. 사탕 항아리는 언제나 하루 손이 닿는 데 있어요.",1],["게시판","여관 1층 지도","city.html?in=inn&at=board","지금 받을 수 있는 의뢰가 붙어 있어요.",1],["달빛 정원","여관 1층 지도","city.html?in=inn&at=garden","연못에 붉은 다리가 놓여 있어요. 밤이면 달빛이 바로 떨어져서 등을 안 켜도 환해요.",1],["매점","여관 1층 지도","city.html?in=inn&at=shop","밧줄이나 등잔 기름처럼 내려갈 때 필요한 물건을 팔아요.",1],["식당","여관 1층 지도","city.html?in=inn&at=dining","인간과 영물이 한 상에 둘러앉아 밥을 먹어요. 틈 너머에 다녀온 이야기가 가장 많이 오가는 자리이기도 해요.",1],["온천탕","여관 1층 지도","city.html?in=inn&at=bath","틈 너머에 다녀온 사람들이 몸을 담그고 쉬어요. 이 물에 들어가 있으면 다친 데가 더 빨리 나아요.",1],["부엌","여관 1층 지도","city.html?in=inn&at=kitchen","밥때가 되면 복도까지 냄새가 퍼져요. 기웃거리다 걸리면 파라도 다듬고 가야 해요.",1],["창고","여관 1층 지도","city.html?in=inn&at=store","쌀과 장작, 살림살이를 쌓아 두었어요.",1],["휴식 공간","여관 1층 지도","city.html?in=inn&at=lounge","계단 바로 옆에 방석을 깔아 두었어요. 아무나 앉아도 돼요.",1],["계단","여관 1층 지도","city.html?in=inn&at=stairs","2층 객실로 올라가요.",1],["1호실","여관 2층 지도","city.html?in=inn2&at=room","세면장이 바로 옆이라 아침에 편해요. 어느 방에서든 푹 쉬면 다 쓴 술식 횟수가 회복돼요.",1],["2호실","여관 2층 지도","city.html?in=inn2&at=room2","문을 열고 나오면 난간 너머로 달빛 정원이 내려다보여요.",1],["3호실","여관 2층 지도","city.html?in=inn2&at=room3","쉬는 마루가 가까워서, 밤늦게까지 이야기하는 소리가 들릴 때가 있어요.",1],["4호실","여관 2층 지도","city.html?in=inn2&at=room4","동쪽이라 아침 햇빛이 가장 먼저 들어요. 늦잠을 자고 싶으면 다른 방을 달라고 하세요.",1],["5호실","여관 2층 지도","city.html?in=inn2&at=room5","계단 바로 옆이라, 누가 오르내리는지 발소리만 듣고도 알 수 있어요.",1],["달빛 정원","여관 2층 지도","city.html?in=inn2&at=garden","2층은 가운데가 뚫려 있어서 1층 정원이 내려다보여요.",1],["쉬는 마루","여관 2층 지도","city.html?in=inn2&at=lounge","묵는 손님들이 여기 모여서 차를 마셔요. 모르는 사이끼리도 금세 말을 터요.",1],["세면장","여관 2층 지도","city.html?in=inn2&at=wash","아침이면 줄이 길어요. 급하면 조금 일찍 일어나세요.",1],["이불방","여관 2층 지도","city.html?in=inn2&at=linen","이불과 수건을 넣어 둬요. 추우면 카운터에 말하고 하나 더 가져가세요.",1],["화장실","여관 2층 지도","city.html?in=inn2&at=toilet","세면장과 따로 떨어져 있어요.",1],["계단","여관 2층 지도","city.html?in=inn2&at=stairs","1층과 3층으로 이어져요.",1],["특실","여관 3층 지도","city.html?in=inn3&at=suite","문에 쇠사슬이 감겨 있고 커다란 자물쇠까지 걸려 있어요. 열쇠는 하루가 갖고 있는데, 누가 묵는 방이냐고 물으면 못 들은 척 입안의 사탕만 굴려요.",1],["달맞이 마루","여관 3층 지도","city.html?in=inn3&at=moon","여관에서 달이 가장 잘 보이는 자리예요. 잠이 오지 않는 손님들이 차를 들고 올라와 밤늦게까지 앉아 있어요.",1],["짐 보관실","여관 3층 지도","city.html?in=inn3&at=bags","틈 너머로 내려가는 손님들이 여기에 짐과 지갑을 맡기고 가요. 주인이 돌아오지 않은 짐도 버리지 않고, 이름표를 달아 그대로 두었어요.",1],["기록방","여관 3층 지도","city.html?in=inn3&at=book","지금까지 묵은 손님들의 이름이 적힌 장부가 꽂혀 있어요. 자기 이름이 가물가물한 손님이 올라와서 한참 넘겨 보다 가기도 해요.",1],["달빛 정원","여관 3층 지도","city.html?in=inn3&at=garden","여기서 내려다보면 연못에 비친 달이 한눈에 들어와요.",1],["찻자리","여관 3층 지도","city.html?in=inn3&at=tea","누구나 목을 축이고 갈 수 있게 찻잔을 꺼내 두었어요.",1],["계단","여관 3층 지도","city.html?in=inn3&at=stairs","2층으로 내려가요. 붉은 양탄자가 여기서부터 특실 문 앞까지 깔려 있어요.",1],["이부자리","객실 안 지도","city.html?in=room&at=bed","손님이 오기 전에 미리 깔아 둬요. 여기서 푹 쉬면 다 쓴 술식 횟수가 회복돼요.",1],["찻상","객실 안 지도","city.html?in=room&at=tea","차는 식기 전에 드세요. 더 마시고 싶으면 1층 카운터에 말하면 돼요.",1],["창","객실 안 지도","city.html?in=room&at=window","밤이면 달빛이 들어요. 창밖은 여관 마당이에요.",1],["문","객실 안 지도","city.html?in=room&at=door","복도로 나가요.",1],["광장","시장 지도","city.html?in=market&at=plaza","분수 둘레로 노점이 둥글게 늘어서 있어요. 길을 잃으면 다들 일단 여기로 와요.",1],["시장가","시장 지도","city.html?in=market&at=food","배가 고프면 이쪽으로 오세요. 밥집과 찻집이 다 여기 있어요.",1],["주점","시장 지도","city.html?in=market&at=tavern","날이 좋으면 앞마당에 탁자를 내놓고 둘러앉아 마셔요.",1],["노점 골목","시장 지도","city.html?in=market&at=stalls","채소, 과일, 생선은 여기서 사요. 문 닫기 직전에 가면 덤을 잘 줘요.",1],["약재상","시장 지도","city.html?in=market&at=herb","틈 너머에서 캐 온 약재는 대부분 여기로 들어와요. 문 앞에만 서 있어도 약 냄새가 나요.",1],["대장간","시장 지도","city.html?in=market&at=smith","무기와 연장을 만들어요. 틈 너머에서 나온 재료를 들고 가도 다룰 줄 알아요.",1],["종이 가게","시장 지도","city.html?in=market&at=pshop","종이와 붓을 팔아요. 술식을 적어 쓰는 종이는 안쪽에 따로 두었으니 물어보세요.",1],["헌책방","시장 지도","city.html?in=market&at=books","오래된 책 사이에 틈 너머에서 나온 책이 섞여 있기도 해요. 어느 게 그건지는 주인도 다 몰라요.",1],["유물 감정소","시장 지도","city.html?in=market&at=relic","틈 너머에서 나온 유물을 살펴보고, 값을 매겨서 사들여요.",1],["돌계단","시장 지도","city.html?in=market&at=stairs","윗길에서 시장으로 내려올 때 써요. 비 오는 날은 미끄러워요.",1],["다리","시장 지도","city.html?in=market&at=bridge","건너면 바로 시장이에요.",1],["카운터","주점 안 지도","city.html?in=pub&at=counter","여기서 술을 시켜요. 뒤쪽 선반에는 술병과 술독이 가득해요.",1],["화로","주점 안 지도","city.html?in=pub&at=hearth","추운 날에는 이 둘레 자리부터 차요.",1],["무대","주점 안 지도","city.html?in=pub&at=stage","밤이 되면 누군가 올라가서 연주하고 노래해요. 부르고 싶으면 그냥 올라가면 돼요.",1],["마루 자리","주점 안 지도","city.html?in=pub&at=maru","신을 벗고 올라앉아요. 오래 마실 사람은 다들 이쪽으로 와요.",1],["구석방","주점 안 지도","city.html?in=pub&at=booth","칸막이가 있어서, 남이 들으면 안 되는 이야기를 할 때 써요.",1],["문","주점 안 지도","city.html?in=pub&at=door","앞마당으로 나가요.",1],["틈","틈 앞 지도","city.html?in=rift&at=rift","한 번도 닫힌 적이 없어요. 가까이 서면 틈 너머의 기운이 새어 나오는 게 느껴져요.",1],["열차 서는 곳","틈 앞 지도","city.html?in=rift&at=stop","패를 들면 틈에서 열차가 나와 여기에 서요. 선로는 없고, 돌바닥에 그을린 자국만 남아 있어요.",1],["검문소","틈 앞 지도","city.html?in=rift&at=check","저승차사가 패와 계약을 확인해요. 여기를 지나야 틈 앞으로 갈 수 있어요.",1],["기다리는 곳","틈 앞 지도","city.html?in=rift&at=wait","열차를 기다리는 사람들이 앉아 있어요. 떠드는 사람은 별로 없어요.",1],["금줄","틈 앞 지도","city.html?in=rift&at=rope","붉은 등이 켜진 안쪽으로는 허락 없이 들어갈 수 없어요.",1],["끊어진 금줄","틈 앞 지도","city.html?in=rift&at=broken","얼마 전에 요괴가 빠져나간 자리예요. 아직 다 고치지 못했어요.",1],["무너진 거리","틈 앞 지도","city.html?in=rift&at=ruin","잠식이 번지면서 버려진 거리예요. 요괴가 숨어들기 쉬워서, 요괴를 잡으러 올 때는 대개 여기로 와요.",1],["망루","틈 앞 지도","city.html?in=rift&at=tower","저승차사가 밤낮으로 틈을 지켜봐요. 요괴가 나오면 여기서 종을 쳐요.",1],["도시로 가는 길","틈 앞 지도","city.html?in=rift&at=way","이 길로 나가면 일반 구역이에요.",1],["패 내주는 곳","저승차사 초소 지도","city.html?in=post&at=desk","영물이 여기서 패를 받아요. 패가 있으면 계약을 맺지 않아도 도시를 돌아다닐 수 있어요.",1],["기다리는 자리","저승차사 초소 지도","city.html?in=post&at=wait","패를 받으러 온 영물들이 여기서 차례를 기다려요.",1],["붙잡아 둔 곳","저승차사 초소 지도","city.html?in=post&at=cell","패도 계약도 없이 돌아다니다 잡힌 탈주자를 가둬 둬요.",1],["망루","저승차사 초소 지도","city.html?in=post&at=tower","밤에도 불이 켜져 있어요. 누군가는 꼭 틈 쪽을 보고 있어요.",1],["탈주자 알림판","저승차사 초소 지도","city.html?in=post&at=board","쫓고 있는 탈주자의 생김새를 적어서 붙여 둬요.",1],["훈련 마당","저승차사 초소 지도","city.html?in=post&at=yard","아침마다 저승차사들이 여기서 몸을 풀어요. 구경하다가 눈이 마주치면 좀 무서워요.",1],["숙소","저승차사 초소 지도","city.html?in=post&at=dorm","일을 마친 저승차사들이 번갈아 눈을 붙여요.",1],["압수품 창고","저승차사 초소 지도","city.html?in=post&at=store","탈주자에게서 거둔 물건을 넣어 둬요.",1],["대문","저승차사 초소 지도","city.html?in=post&at=gate","일반 구역 쪽으로 나 있어요.",1],["옥상 놀이터","백화점 지도","city.html?in=depart&at=play","작은 회전목마와 그네가 있어요. 해가 지면 줄에 매단 등을 켜요.",1],["망원경","백화점 지도","city.html?in=depart&at=scope","반디 하나를 넣으면 잠깐 볼 수 있어요. 틈까지 꽤 가까이 보여요.",1],["3층 틈 너머 물건","백화점 지도","city.html?in=depart&at=relic","틈 너머에서 건져 온 물건을 팔아요. 비싸서 구경만 하고 가는 손님이 더 많아요.",1],["2층 옷","백화점 지도","city.html?in=depart&at=cloth","인간 옷을 팔아요. 사람 모습으로 지내는 영물도 여기서 옷을 맞춰요.",1],["2층 살림살이","백화점 지도","city.html?in=depart&at=home","냄비, 그릇, 이불 같은 것을 팔아요. 집을 새로 얻은 손님이 많이 와요.",1],["1층 영물 가게","백화점 지도","city.html?in=depart&at=spirit","뿔이 들어가는 모자와 꼬리 구멍이 있는 바지를 팔아요. 뿔이나 꼬리 크기를 재서 고쳐 주기도 해요.",1],["승강기","백화점 지도","city.html?in=depart&at=lift","지하부터 옥상까지 다녀요. 꼬리가 길면 문이 닫히기 전에 꼭 챙겨야 해요.",1],["지하 식품관","백화점 지도","city.html?in=depart&at=food","해초뱀 구이처럼 틈 너머에서 잡은 것으로 만든 음식을 팔아요. 저녁이 되면 남은 음식을 싸게 팔아서 줄이 길어져요.",1],["역 앞 광장","중앙역 지도","city.html?in=station&at=square","신문 가게와 꽃 수레가 있어요. 다들 약속을 잡을 때 「역 앞에서 봐」라고 해요.",1],["매표소","중앙역 지도","city.html?in=station&at=ticket","창구는 여럿인데, 지금은 순환 열차 표를 파는 하나만 열려 있어요.",1],["대합실","중앙역 지도","city.html?in=station&at=hall","천장이 유리라서 밤에는 달빛이 들어요. 갈 곳 없는 사람이 긴 의자에서 자고 가기도 해요.",1],["출발 안내판","중앙역 지도","city.html?in=station&at=board","도시 밖으로 가는 열차는 전부 「운행 안 함」이에요. 그래도 판을 떼지는 않아요.",1],["순환 열차","중앙역 지도","city.html?in=station&at=loop","도시를 한 바퀴 돌아요. 지금도 날마다 다녀요.",1],["승강장","중앙역 지도","city.html?in=station&at=platform","막차가 끊기면 역무원이 등을 하나씩 끄면서 지나가요.",1],["멈춘 열차","중앙역 지도","city.html?in=station&at=stopped","도시 밖으로 가던 열차예요. 멈춘 지 오래됐는데도 칸마다 짐이 그대로 남아 있어요.",1],["선로 끝","중앙역 지도","city.html?in=station&at=end","도시 밖으로 이어지던 선로를 여기서 막아 두었어요. 막은 곳 너머로는 아무도 가지 않아요.",1],["접수","병원 지도","city.html?in=hospital&at=desk","병원에 오면 여기부터 들러서 이름과 다친 곳을 적어요.",1],["병실","병원 지도","city.html?in=hospital&at=ward","틈 너머에서 다쳐 돌아온 사람들이 누워 있어요. 침대 사이에 천을 드리워 두었어요.",1],["기억 병동","병원 지도","city.html?in=hospital&at=memory","노잣돈으로 기억을 많이 낸 사람들이 지내요. 자기 이름을 잊을 때가 있어서 침대마다 이름표를 붙여 두었어요. 잃은 기억을 되돌리는 약은 없어요.",1],["격리 병동","병원 지도","city.html?in=hospital&at=iso","몸이 변해 가는 영물이나 잠식에 오래 시달린 사람을 따로 두는 곳이에요. 고치는 약이 없어서, 곁에서 지켜보는 게 다예요.",1],["뜰","병원 지도","city.html?in=hospital&at=garden","걸을 수 있는 사람은 여기서 바람을 쐬어요. 한쪽에는 약으로 쓰는 풀을 길러요.",1],["약 짓는 곳","병원 지도","city.html?in=hospital&at=pharm","틈 너머 1층에서 모은 달빛 이슬로, 아픈 걸 덜어 주는 물약을 만들어요.",1],["들것 문","병원 지도","city.html?in=hospital&at=bay","다친 사람을 실은 수레가 이리로 들어와요. 밤에도 등을 끄지 않아요.",1],["정문","병원 지도","city.html?in=hospital&at=gate","문 앞에는 누가 꼭 한 명쯤 기다리고 있어요.",1],["창고","항구 지도","city.html?in=harbor&at=store","배로 들어온 짐을 넣어 둬요. 맨 안쪽 칸에는 바다 너머에서 들어온 옛날 짐이 아직 남아 있어요.",1],["어시장","항구 지도","city.html?in=harbor&at=fish","잡아 온 물고기를 그 자리에서 팔아요. 새벽에 와야 좋은 걸 골라요.",1],["항구 관리소","항구 지도","city.html?in=harbor&at=office","들어오고 나가는 배를 빠짐없이 적어 둬요. 밤에는 등대와 불빛으로 신호를 주고받아요.",1],["부두","항구 지도","city.html?in=harbor&at=quay","아침마다 고깃배가 들어와서 짐을 내려요.",1],["고깃배","항구 지도","city.html?in=harbor&at=boats","고깃배는 등대 불빛이 닿는 데까지만 나가요. 그 너머로 나간 배가 돌아왔다는 이야기는 없어요.",1],["등대","항구 지도","city.html?in=harbor&at=light","등대지기 한 사람이 혼자 지키면서 밤새 불을 돌려요.",1],["방파제","항구 지도","city.html?in=harbor&at=break","등대까지 걸어갈 수 있어요. 파도가 높은 날에는 가지 마세요.",1],["열차","페이지","gate.html","도시 한쪽 허공에 틈이 있어요. 열차가 그 틈을 드나들어요. 틈 너머는 아래로 7층까지 이어져요. 깊이 내려갈수록 보상이 좋아지고, 대가도 커져요. 틈 너머에서는 누구나 약해져요. 영물이 인간보다 강하긴 해도 차이가 많이 줄어요. 인간은 나올 때 기억을 잃고, 영물은 내려갈수록 몸이 변해요.",5],["1층","열차","gate.html#f1","인간 (노잣돈): 없어요. 영물: 약간 어지럽고 속이 울렁거려요. 술식: 기본 발현. 두 속성을 있는 그대로 써요. 20번까지. 보상: 영력의 기본 재료, 술식을 적어 쓰는 종이",5],["2층","열차","gate.html#f2","인간 (노잣돈): 최근 며칠의 기억. 어제 먹은 밥, 방금 한 약속. 영물: 구역질이 심해지고, 배가 고프고, 머리가 아파요. 술식: 증폭. 위력 · 범위 · 지속 시간이 늘어나요. 10번까지. 보상: 고급 약재, 특수 무기 재료",5],["3층","열차","gate.html#f3","인간 (노잣돈): 몸에 익은 것 하나. 자전거 타는 법, 즐겨 부르던 노래, 오래 배운 기술. 영물: 균형을 잡기 힘들고, 환각이나 환청이 생겨요. 눈빛 · 이빨 · 손톱이 변해요. 술식: 정밀화. 세밀하게 조절하고 응용해요. 6번까지. 보상: 지식. 이론이나 뒤틀린 물리법칙이 적힌 책",5],["유령 열차","열차","gate.html#s-gate-1","도시와 틈 너머 사이에는 열차가 다녀요. 선로도 없고 역도 없어요. 차원과 공간을 넘나들면서 허공에서 불쑥 나타난다고 유령 열차라고 불러요. 패가 곧 열차표예요. 도시의 틈 앞에서 패를 들면 열차가 와요. 갈 때는 1층까지만 가요. 더 아래층은 여관에서 의뢰를 받아야 갈 수 있어요. 인간은 돌아올 때 어느 층에서든 패를 들면 돼요. 그 자리에서 허공이 갈라지고 열차가 나와요. 도시에서 쓰는 돈인 반디를 손에 쥐고 타면, 틈을 넘는 순간 손안에서 빛이 꺼져요. 누가 만들었는지, 누가 모는지는 아무도 몰라요. 창가에는 늘 그림자들이 서 있어요. 타는 걸 본 사람도, 내리는 걸 본 사람도 없어요. 열차 안은 열차 안 지도에서 볼 수 있어요. 칸 구성은 예시예요.",4],["틈","열차","gate.html#s-gate-2","도시 동쪽에 허공이 세로로 갈라진 자리가 있어요. 그게 틈이에요. 한 번도 닫힌 적이 없어요. 틈 너머의 기운이 여기서 새어 나와 도시로 번져요. 이걸 잠식이라고 불러요. 요괴도 가끔 이 틈으로 빠져나와요. 그래서 틈 둘레를 「틈 주변」 구역으로 정해 두고, 저승차사들이 지켜요. 잠식과 구역 이야기는 도시 페이지에 있어요.",4],["7층 구조","열차","gate.html#s-gate-3","1층만 열려 있어요. 영물들이 평소에 지내는 곳이에요. 2층부터는 깊은 바다 같은 곳이에요. 6층에서 「???」를 얻으면 세계가 평화로워진다고 해요. 옛 주술사들이 남긴 예언이에요. 7층에 무엇이 있는지는 아무도 몰라요",4],["들어가면 모두 약해져요","열차","gate.html#s-gate-4","틈 너머로 가면 몸이 약해져요. 영물은 그래도 보통 인간보다 강하지만, 밖에 있을 때만큼 차이가 크지는 않아요. 역할군을 고르면 맡은 일에 맞는 능력이 조금 더해져요. 틈 너머에서는 영혼도 육체도 불안정해요. 평소처럼 몸을 움직이지 못하거나, 정신이 멍해지기도 해요. 이승에서 단련한 몸이나 쌓은 지식만 믿고 덤볐다가 돌아오지 못한 사람이 많아요.",4],["층별 정리","열차","gate.html#s-gate-5","1층: 열려 있음. 인간 (노잣돈): 없어요. 영물: 약간 어지럽고 속이 울렁거려요. 술식: 기본 발현. 두 속성을 있는 그대로 써요. 20번까지. 보상: 영력의 기본 재료, 술식을 적어 쓰는 종이. 1층 지도 펼치기. 2층. 인간 (노잣돈): 최근 며칠의 기억. 어제 먹은 밥, 방금 한 약속. 영물: 구역질이 심해지고, 배가 고프고, 머리가 아파요. 술식: 증폭. 위력 · 범위 · 지속 시간이 늘어나요. 10번까지. 보상: 고급 약재, 특수 무기 재료. 2층 지도 펼치기. 3층. 인간 (노잣돈): 몸에 익은 것 하나. 자전거 타는 법, 즐겨 부르던 노래, 오래 배운 기술. 영물: 균형을 잡기 힘들고, 환각이나 환청이 생겨요. 눈빛 · 이빨 · 손톱이 변해요. 술식: 정밀화. 세밀하게 조절하고 응용해요. 6번까지. 보상: 지식.",4],["1~3층 지도","열차","gate.html#s-gate-6","층을 고르고, 가 보고 싶은 곳을 눌러 보세요. 안쪽 지도가 있는 곳은 한 번 더 누르면 열려요. 붉은 동그라미가 쳐진 ? 에는 숨은 이야기가 있어요. 층마다 원생생물이 있고, 아래로 내려갈수록 사나워져요. 1층에서는 대체로 먼저 덤비지 않지만, 2층에서는 가까이 가면 덤비고, 3층에서는 눈에 띄면 쫓아와요. 가끔은 아래층의 위험한 것이 위층으로 올라오기도 해요. 지도에 그려진 것은 일부예요. 알려지지 않은 것이 훨씬 많아요. 만나는 것들은 도감에 따로 적어 뒀어요.",4],["나오는 방법","열차","gate.html#s-gate-7","인간: 패로 열차를 부르면 어느 층에서든 바로 나올 수 있어요. 노잣돈을 내요. 기억을 그 층에 두고 나와요. 영물: 보통은 바로 나올 수 없어요. 노잣돈은 없어요. 대신 내려갈수록 몸이 변해요. 인간이 열차를 타고 나올 때, 계약한 영물 하나는 같이 태울 수 있어요. 계약한 영물이 둘이어도 태울 수 있는 건 하나예요. 영물의 몸은 한번 변하면 위로 올라와도 원래대로 돌아오지 않아요. 거의 평생 가요. 특수한 유물이 있다면 돌아올지도 몰라요.",4],["의뢰로 내려갈 때","열차","gate.html#s-gate-8","여관에서 의뢰를 받고 내려가면 규칙이 조금 달라져요. 여관에서 그 층으로 바로 이동해요. 여관에서 사탕을 하나 줘요. 의뢰를 끝내고 그 사탕을 먹은 한 명만 대가 없이 돌아올 수 있어요. 이유는 모르지만, 그 층에서 위층이나 아래층으로는 갈 수 없어요. 의뢰와 사탕 이야기는 여관 페이지에 있어요.",4],["보상","열차","gate.html#s-gate-9","깊은 층을 탐색하다 보면 유물이 나와요. 세상의 잠식을 막는 유물: 아주 비싸게 팔려요. 돈과 명예를 얻을 수 있어요. 기억을 되찾아 주는 유물: 노잣돈으로 잃은 기억을 되돌려 줘요",4],["도착하는 곳","틈 너머 1층 지도","gate.html?in=f1&at=arrive","열차로 와도, 여관에서 의뢰를 받고 와도 여기에 내려요.",2],["영물 마을","틈 너머 1층 지도","gate.html?in=f1&at=village","영물들이 모여 살아요. 큰 나무에 열린 혼불 덕분에 밤에도 환해요.",2],["재료 밭","틈 너머 1층 지도","gate.html?in=f1&at=field","영력의 기본 재료를 여기서 길러요.",2],["종이 숲","틈 너머 1층 지도","gate.html?in=f1&at=forest","나무에 종이가 열려요. 술식을 적어 쓰는 종이가 다 여기서 나요.",2],["얕은 물가","틈 너머 1층 지도","gate.html?in=f1&at=water","물이 얕고 맑아요. 잠깐 쉬기 좋아요.",2],["아래로 가는 길","틈 너머 1층 지도","gate.html?in=f1&at=hole","2층으로 이어지는데 지금은 막혀 있어요. 더 아래층은 여관을 통해서만 갈 수 있어요.",2],["원생생물 풀밭","틈 너머 1층 지도","gate.html?in=f1&at=beast","자아를 잃은 원생생물이 떠돌아요. 원래는 영물이었던 것들이라 짐승의 모습이 남아 있어요. 먼저 덤비지는 않아도 가까이 가면 위험하니까, 붉은 등 너머로는 가지 마세요.",2],["달토끼 들판","틈 너머 1층 지도","gate.html?in=f1&at=rabbit","달토끼가 굴을 파고 무리 지어 살아요. 달이 밝은 밤에는 얌전한데, 흐린 밤에는 절대 들어가지 마세요.",2],["빛풀 들판","틈 너머 1층 지도","gate.html?in=f1&at=glow","밤이 되면 풀잎이 은은하게 빛나요. 잎에서 서늘한 향이 나서 향신료로 써요.",2],["노래가 들리는 물가","틈 너머 1층 지도","gate.html?in=f1&at=song","매일 같은 시간에 개굴거리는 노랫소리가 들려와요. 시계가 없는 영물은 그 소리로 시간을 안대요.",2],["안개 산","틈 너머 1층 지도","gate.html?in=f1&at=mount","꼭대기가 늘 안개에 가려져 있어요. 올라가 본 영물들도 중간에 길을 잃고 내려왔다고 해요.",2],["땅끝 절벽","틈 너머 1층 지도","gate.html?in=f1&at=cliff","땅이 여기서 끝나요. 아래는 그냥 허공이에요.",2],["도착하는 곳","틈 너머 2층 지도","gate.html?in=f2&at=arrive","여관에서 의뢰를 받고 오면 여기에 내려요.",2],["해초 숲","틈 너머 2층 지도","gate.html?in=f2&at=kelp","고급 약재가 자라요. 그걸 캐러 깊이 들어갔다가 길을 잃는 사람이 많아요.",2],["가라앉은 배","틈 너머 2층 지도","gate.html?in=f2&at=wreck","큰 배가 두 동강 난 채 가라앉아 있어요. 그 안에 특수 무기를 만드는 재료가 남아 있어요.",2],["산호 언덕","틈 너머 2층 지도","gate.html?in=f2&at=coral","산호가 희미하게 빛나요. 이 어두운 층에서는 멀리서도 눈에 띄어요.",2],["물살이 센 곳","틈 너머 2층 지도","gate.html?in=f2&at=current","휩쓸리면 어디로 떠내려갈지 몰라요.",2],["깊은 골짜기","틈 너머 2층 지도","gate.html?in=f2&at=trench","아래층과 이어져 있다고 해요. 이 둘레에서는 큰입을 조심하세요.",2],["큰입","틈 너머 2층 지도","gate.html?in=f2&at=beast","큰 물고기를 닮은 원생생물이에요. 골짜기 둘레를 돌다가, 가까이 가면 먼저 덤벼요.",2],["해초뱀","틈 너머 2층 지도","gate.html?in=f2&at=beast2","뱀장어를 닮은 원생생물이에요. 해초 사이에 숨어서 기다리다가 지나가는 것을 덮쳐요.",2],["등불이 끊긴 들","틈 너머 2층 지도","gate.html?in=f2&at=dark","길잡이 등불이 여기서 끊겨요. 불빛을 보고 달려드는 것이 있다고 해서, 들고 있는 등불도 가리고 지나가요.",2],["따뜻한 물이 솟는 곳","틈 너머 2층 지도","gate.html?in=f2&at=vent","바닥에서 따뜻한 물이 올라와요. 이 추운 층에서 몸을 녹일 수 있는 몇 안 되는 자리예요.",2],["큰 뼈","틈 너머 2층 지도","gate.html?in=f2&at=bone","집채만 한 뼈가 모래에 반쯤 묻혀 있어요. 갈비뼈 사이로 사람이 서서 지나갈 수 있을 만큼 커요. 근처에 흰 천이 떨어져 있으면 줍지 말고 돌아가세요.",2],["조개밭","틈 너머 2층 지도","gate.html?in=f2&at=shell","사람만 한 조개가 입을 벌리고 모여 있어요. 안에서 빛이 나는 것도 있어요.",2],["구멍 난 돌담","틈 너머 2층 지도","gate.html?in=f2&at=wall","뭐가 뚫고 지나갔는지 구멍이 줄줄이 나 있어요. 이 근처에서는 발소리도 죽이세요.",2],["도착하는 곳","틈 너머 3층 지도","gate.html?in=f3&at=arrive","여관에서 의뢰를 받고 오면 여기에 내려요.",2],["가라앉은 도서관","틈 너머 3층 지도","gate.html?in=f3&at=library","책과 기록이 그대로 남아 있어요. 뒤틀린 물리법칙을 적은 책도 여기서 나와요.",2],["기울어진 탑","틈 너머 3층 지도","gate.html?in=f3&at=tower","탑도 기울고 땅도 기울어서, 똑바로 서 있기가 힘들어요.",2],["안개 지대","틈 너머 3층 지도","gate.html?in=f3&at=fog","안개 속에 오래 있을수록 환각과 환청이 심해져요.",2],["어긋난 땅","틈 너머 3층 지도","gate.html?in=f3&at=warp","방향도 거리도 맞지 않아요. 돌아보면 걸어온 길이 바뀌어 있기도 해요.",2],["깊은 균열","틈 너머 3층 지도","gate.html?in=f3&at=hole","들여다봐도 끝이 안 보여요. 아래층으로 이어진다고 해요.",2],["누더기새","틈 너머 3층 지도","gate.html?in=f3&at=beast","큰 새를 닮은 원생생물이에요. 부서진 땅 위를 날다가, 눈에 띄면 쫓아와요.",2],["안개 속 그림자","틈 너머 3층 지도","gate.html?in=f3&at=beast2","안개 속에 사람 그림자가 서 있다는 이야기가 있어요. 아는 사람의 모습과 목소리를 흉내 내다가, 가까이 가면 숨겨 둔 촉수로 붙잡아 가슴의 빛 안으로 집어넣는다고 해요.",2],["거꾸로 솟는 폭포","틈 너머 3층 지도","gate.html?in=f3&at=fall","물이 아래에서 위로 솟아올라요. 가까이 서면 젖은 옷자락도 위로 떠올라요.",2],["끊긴 계단","틈 너머 3층 지도","gate.html?in=f3&at=stair","하늘로 올라가다 중간에 끊겼어요. 끝까지 올라갔더니 맨 아래 칸에 서 있었다는 사람도 있어요. 요즘은 계단 밑에서 빗자루로 바닥 쓰는 소리가 난대요.",2],["줄 쳐진 골짜기","틈 너머 3층 지도","gate.html?in=f3&at=web","부서진 땅 사이에 하얀 줄이 쳐져 있어요. 건드리면 줄을 친 줄지기가 바로 알아채요. 줄이 단단해서 쇠로는 끊기지 않아요.",2],["그을린 둥지","틈 너머 3층 지도","gate.html?in=f3&at=nest","땅이 갈라진 곳에 검게 그을린 둥지가 있어요. 깨진 알 껍데기만 남아 있고, 주인은 보이지 않아요.",2],["같은 집 골목","틈 너머 3층 지도","gate.html?in=f3&at=alley","똑같이 생긴 집이 줄지어 서 있어요. 셀 때마다 집의 수가 달라요.",2],["중앙 광장","영물 마을 지도","gate.html?in=village&at=yard","돌을 둥글게 깔고 둘레에 긴 의자를 놓았어요. 저녁이면 다들 나와서 앉아 있어요.",1],["큰 나무","영물 마을 지도","gate.html?in=village&at=bigtree","잎 사이에 혼불이 열려요. 멀리서도 이 나무만 보면 마을을 찾아올 수 있어요.",1],["공동 우물","영물 마을 지도","gate.html?in=village&at=well","온 마을이 같이 써요. 물을 길으러 왔다가 수다만 떨고 빈 통으로 돌아가는 영물도 있어요.",1],["시장","영물 마을 지도","gate.html?in=village&at=snack","천막을 친 노점이 모여 있어요. 빛나는 풀로 빚은 떡, 숯불에 구운 꼬치 같은 먹거리와 이승에서 못 보는 자잘한 물건을 팔아요. 여기서는 빛이 꺼진 반디를 안 받아요. 대신 단추나 성냥 같은 이승 물건을 내밀면 좋아하면서 바꿔 줘요.",1],["살림집","영물 마을 지도","gate.html?in=village&at=home","집마다 굴뚝과 텃밭이 있어요. 문 크기가 다 다른 건, 사는 영물 덩치가 다 달라서예요.",1],["살림집","영물 마을 지도","gate.html?in=village&at=home2","집마다 굴뚝과 텃밭이 있어요. 문 크기가 다 다른 건, 사는 영물 덩치가 다 달라서예요.",1],["마을 밭","영물 마을 지도","gate.html?in=village&at=farm","마을에서 먹을 곡식과 채소를 길러요.",1],["풍차","영물 마을 지도","gate.html?in=village&at=mill","밭에서 거둔 곡식을 여기서 빻아요.",1],["마을 입구","영물 마을 지도","gate.html?in=village&at=way","도착하는 곳으로 이어지는 길이에요.",1],["종이 나무","종이 숲 지도","gate.html?in=paper&at=ptree","흰 잎이 겹겹이 피고, 그 사이에 술식을 적어 쓰는 종이가 열려요.",1],["말리는 곳","종이 숲 지도","gate.html?in=paper&at=rack","거둔 종이를 줄에 널어 말려요. 바람이 불면 온 숲에서 종이 소리가 나요.",1],["종이 헛간","종이 숲 지도","gate.html?in=paper&at=shed","다 마른 종이를 묶어서 쌓아 둬요.",1],["알림판","종이 숲 지도","gate.html?in=paper&at=board","숲을 오가는 이들이 쪽지를 적어 붙여 둬요.",1],["쉼터","종이 숲 지도","gate.html?in=paper&at=hut","종이를 거두다가 쉬어 가는 집이에요. 지붕에도 종이가 수북이 쌓였어요.",1],["다듬는 곳","종이 숲 지도","gate.html?in=paper&at=trim","거둔 종이를 씻어서 가장자리를 다듬어요.",1],["냇물","종이 숲 지도","gate.html?in=paper&at=stream","떨어진 종이가 물에 떠내려가요. 그걸 아래쪽에서 건져 쓰는 영물도 있어요.",1],["숲 입구","종이 숲 지도","gate.html?in=paper&at=way","다리를 건너면 숲이에요.",1],["나무 부두","얕은 물가 지도","gate.html?in=shore&at=pier","물 위로 길게 뻗어 있어요. 매어 둔 작은 배 두 척은 빌려 탈 수 있어요.",1],["낚시터","얕은 물가 지도","gate.html?in=shore&at=fish","나무 부두 끝이에요. 은빛 물고기가 잘 잡혀요. 꼬치로 구워 먹으면 살이 달아요.",1],["노래 바위","얕은 물가 지도","gate.html?in=shore&at=rock","매일 같은 시간에 노래꾼이 여기 올라앉아서 개굴개굴 노래를 불러요.",1],["가재 돌밭","얕은 물가 지도","gate.html?in=shore&at=crab","물이 얕고 돌이 많아요. 돌을 들추면 가재가 나와서, 잡아다 가재탕을 끓여요.",1],["이슬 풀숲","얕은 물가 지도","gate.html?in=shore&at=dew","달이 밝은 밤이면 풀잎마다 달빛 이슬이 맺혀요. 물약 재료라서 다들 빈 병을 들고 와요.",1],["쉬는 자리","얕은 물가 지도","gate.html?in=shore&at=fire","모닥불 둘레에 통나무를 놓아두었어요. 앉아서 쉬어 가세요.",1],["맑은 웅덩이","얕은 물가 지도","gate.html?in=shore&at=pool","물이 유난히 맑고 고요한 웅덩이예요. 도감에 적힌 「웅덩이」는 깨끗한 물에서 나온대요. 물이 맑을수록 조심하세요.",1],["냇물 끝","얕은 물가 지도","gate.html?in=shore&at=mouth","종이 숲에서 흘러온 냇물이 여기서 물가와 만나요. 갈대가 우거져 있어요.",1],["도착하는 곳으로","얕은 물가 지도","gate.html?in=shore&at=way","도착하는 곳으로 이어지는 길이에요.",1],["붉은 등","원생생물 풀밭 지도","gate.html?in=meadow&at=line","풀밭을 가로질러 말뚝을 박고 붉은 등을 달아 두었어요. 이 줄 너머로는 가지 마세요.",1],["망보는 움막","원생생물 풀밭 지도","gate.html?in=meadow&at=hut","영물 마을 사람들이 번갈아 지키는 움막이에요. 원생생물이 붉은 등을 넘어오면 종을 쳐요.",1],["큰 바위","원생생물 풀밭 지도","gate.html?in=meadow&at=rock","올라서면 붉은 등 너머가 잘 보여요. 구경은 여기까지만 하세요.",1],["가지뿔","원생생물 풀밭 지도","gate.html?in=meadow&at=deer","사슴을 닮은 원생생물이 무리 지어 다녀요. 뿔이 나뭇가지처럼 뻗어 있어요. 먼저 덤비지는 않아요.",1],["실꼬리","원생생물 풀밭 지도","gate.html?in=meadow&at=fox","여우를 닮은 원생생물이에요. 꼬리가 실처럼 여러 갈래로 풀려 있어요. 키 큰 풀 사이에 숨어 있어요.",1],["달토끼 굴","원생생물 풀밭 지도","gate.html?in=meadow&at=burrow","흙더미에 구멍이 여럿 뚫려 있어요. 달이 밝을 때는 얌전하지만, 달이 가려지면 굴에서 나와요.",1],["떨어진 뿔","원생생물 풀밭 지도","gate.html?in=meadow&at=horn","가지뿔이 떨군 뿔 조각이 흩어져 있어요. 주워다 빻으면 뿔 가루가 돼요. 다만 붉은 등 바로 너머라 위험해요.",1],["도착하는 곳으로","원생생물 풀밭 지도","gate.html?in=meadow&at=way","도착하는 곳으로 이어지는 길이에요.",1],["뱃머리","가라앉은 배 지도","gate.html?in=wreck&at=bow","산호와 따개비가 잔뜩 붙어 있어요.",1],["화물칸","가라앉은 배 지도","gate.html?in=wreck&at=hold","갑판이 무너져서 안이 다 드러나 있어요. 특수 무기 재료가 아직 남아 있어요.",1],["갑판","가라앉은 배 지도","gate.html?in=wreck&at=deck","널빤지가 군데군데 빠져 있어요. 밟으면 꺼질 수 있어요.",1],["선장실","가라앉은 배 지도","gate.html?in=wreck&at=cabin","지붕이 반쯤 내려앉았어요. 길잡이 나침반이 여기서 나온 적이 있대요.",1],["쓰러진 돛대","가라앉은 배 지도","gate.html?in=wreck&at=mast","부러진 돛대가 바닥에 누워 있어요. 찢어진 돛이 물결에 흔들려요.",1],["닻","가라앉은 배 지도","gate.html?in=wreck&at=anchor","뱃머리에서 늘어진 닻줄 끝에 큰 닻이 박혀 있어요.",1],["흩어진 짐","가라앉은 배 지도","gate.html?in=wreck&at=cargo","배가 부러질 때 쏟아진 상자와 통이에요. 아직 열지 않은 것도 있어요.",1],["골짜기 가장자리","가라앉은 배 지도","gate.html?in=wreck&at=edge","큰입이 이 둘레를 돌아요. 가까이 가면 먼저 덤벼요.",1],["도착하는 곳으로","가라앉은 배 지도","gate.html?in=wreck&at=way","도착하는 곳으로 이어지는 길이에요.",1],["도착하는 곳으로","해초 숲 지도","gate.html?in=kelp&at=way","도착하는 곳으로 이어지는 길이에요.",1],["길잡이 등불","해초 숲 지도","gate.html?in=kelp&at=path","길을 따라 등불을 걸고 줄을 매어 두었어요. 등불이 있는 데까지는 길을 잃지 않아요.",1],["약초 터","해초 숲 지도","gate.html?in=kelp&at=herb","고급 약재가 모여 자라요. 빛나는 잎만 따 가세요. 뿌리째 뽑으면 다시 안 자라요.",1],["해초뱀","해초 숲 지도","gate.html?in=kelp&at=eel","바위틈에 숨어 있다가 덮쳐요. 해초가 이유 없이 흔들리면 멀리 돌아가세요.",1],["쉬는 바위","해초 숲 지도","gate.html?in=kelp&at=rest","약초 따는 사람들이 쉬어 가는 넓적한 바위예요. 등불이 하나 걸려 있어요.",1],["짓밟힌 길","해초 숲 지도","gate.html?in=kelp&at=trample","해초가 넓게 짓밟혀 있어요. 밤소가 지나간 자리예요. 여기서는 소리를 내지 마세요.",1],["어두운 안쪽","해초 숲 지도","gate.html?in=kelp&at=dark","길잡이 등불이 여기서 끝나요. 세꼬리가 있을지 모르니 불빛을 가리고 지나가세요.",1],["서가","가라앉은 도서관 지도","gate.html?in=library&at=stacks","책장이 줄지어 서 있어요. 이론이나 뒤틀린 물리법칙을 적은 책이 섞여 있어요.",1],["책 읽는 자리","가라앉은 도서관 지도","gate.html?in=library&at=hall","긴 책상에 촛불이 켜져 있어요. 책을 펴 볼 수 있어요.",1],["둥근 방","가라앉은 도서관 지도","gate.html?in=library&at=dome","천장이 뚫려 있어서 빛이 들어요. 책을 들고 여기로 나와서 읽는 사람이 많아요.",1],["뒤틀린 서가","가라앉은 도서관 지도","gate.html?in=library&at=twist","이 칸만 방향이 돌아가 있어요. 들어가면 어느 쪽이 위인지 헷갈려요.",1],["뜬 계단","가라앉은 도서관 지도","gate.html?in=library&at=stairs","무너진 귀퉁이에서 허공으로 이어져요. 올라갈수록 칸 사이가 벌어져서, 나중에는 뛰어 건너야 해요.",1],["금서 칸","가라앉은 도서관 지도","gate.html?in=library&at=cage","쇠창살로 막아 두었어요. 안에 사슬로 묶인 책이 보여요.",1],["사서 자리","가라앉은 도서관 지도","gate.html?in=library&at=desk","등이 늘 켜져 있어요. 찻잔에서 김이 오를 때도 있는데, 자리는 늘 비어 있어요.",1],["도착하는 곳으로","가라앉은 도서관 지도","gate.html?in=library&at=way","도착하는 곳으로 이어지는 길이에요.",1],["도착하는 곳으로","안개 지대 지도","gate.html?in=fog&at=way","도착하는 곳으로 이어지는 길이에요.",1],["길잡이 줄","안개 지대 지도","gate.html?in=fog&at=rope","말뚝마다 방울을 단 줄을 쳐 두었어요. 이 줄을 손에서 놓지 마세요. 줄을 놓은 사람은 대개 돌아오지 못해요.",1],["돌기둥 쉼터","안개 지대 지도","gate.html?in=fog&at=ring","돌을 둥글게 세워 두었어요. 이 안은 안개가 조금 옅어서 쉬어 가기 좋아요.",1],["안개 속 그림자","안개 지대 지도","gate.html?in=fog&at=shadow","안개 속에 사람 모양 그림자가 서 있어요. 아는 사람처럼 보여도 다가가지 마세요.",1],["떨어진 등불","안개 지대 지도","gate.html?in=fog&at=lamp","누가 떨어뜨린 등불이 켜진 채 놓여 있어요. 주우러 가지 마세요. 줄에서 너무 멀어요.",1],["끊어진 땅","안개 지대 지도","gate.html?in=fog&at=cliff","안개 때문에 땅이 끊어진 게 잘 안 보여요. 모르고 걷다가 떨어지기 쉬워요.",1],["건너편","안개 지대 지도","gate.html?in=fog&at=far","줄은 안개 건너편까지 이어져요. 건너편에 무엇이 있는지는 다녀온 사람마다 말이 달라요.",1],["도착하는 곳으로","깊은 균열 지도","gate.html?in=chasm&at=way","도착하는 곳으로 이어지는 길이에요.",1],["누더기새","깊은 균열 지도","gate.html?in=chasm&at=bird","눈에 띄면 쫓아와요. 그래도 균열 위로는 잘 오지 않아요.",1],["줄지기의 줄","깊은 균열 지도","gate.html?in=chasm&at=web","균열 위로 줄지기의 줄이 하얗게 쳐져 있어요. 건드리면 그 떨림을 느끼고 줄지기가 와요.",1],["매달린 고치","깊은 균열 지도","gate.html?in=chasm&at=cocoon","줄에 고치가 여럿 매달려 있어요. 줄지기한테 잡힌 사람은 이렇게 고치가 돼요. 아직 살아 있을 수도 있어요.",1],["그을린 자리","깊은 균열 지도","gate.html?in=chasm&at=burnt","누군가 불로 줄을 끊고 지나간 자리예요. 줄지기의 줄은 쇠로는 안 끊어지고, 불이 있어야 끊어져요.",1],["돌다리","깊은 균열 지도","gate.html?in=chasm&at=bridge","균열이 가장 좁은 곳에 쓰러진 돌기둥이 걸쳐 있어요. 건너기 전에 둘레의 줄부터 살피세요.",1],["불씨 둥지","깊은 균열 지도","gate.html?in=chasm&at=nest","균열 가장자리의 움푹한 곳에 둥지가 있어요. 반짝이는 것들이 잔뜩 모여 있고, 알 껍데기도 있어요.",1],["깊은 균열","깊은 균열 지도","gate.html?in=chasm&at=chasm","돌을 떨어뜨려도 닿는 소리가 안 나요. 아래층으로 이어진다고 해요.",1],["운전실","열차 안 지도","gate.html?in=train&at=cab","불은 켜져 있는데 아무도 없어요. 손잡이가 혼자 움직여요.",1],["불 때는 칸","열차 안 지도","gate.html?in=train&at=fire","열차를 움직이는 불을 여기서 때요. 그런데 불빛이 푸른색이에요.",1],["타고 내리는 문","열차 안 지도","gate.html?in=train&at=door","1호차 앞쪽 양옆에 있어요. 패를 들면 열려요.",1],["패 대는 판","열차 안 지도","gate.html?in=train&at=plate","패를 대면 안쪽 문이 열려요. 틈 너머에서 나올 때는 여기서 노잣돈을 내요.",1],["1호차","열차 안 지도","gate.html?in=train&at=seat","사람이 타는 칸이에요. 긴 의자가 마주 보고 있어요. 계약한 영물 하나는 같이 탈 수 있어요.",1],["그림자 칸","열차 안 지도","gate.html?in=train&at=shadow","얼굴 없는 승객들이 창가에 서서 밖을 봐요. 지나갈 수는 있는데, 말은 걸지 마세요.",1],["잠긴 문","열차 안 지도","gate.html?in=train&at=locked","3호차로 가는 문인데 늘 잠겨 있어요. 가끔 안에서 소리가 나요.",1],["틈 안","열차 안 지도","gate.html?in=train&at=tail","여기서부터는 틈 안이에요. 창문으로 내다봐도 열차의 끝이 보이지 않아요.",1],["여관","페이지","inn.html","여관은 이 도시의 길드예요. 여기서 의뢰를 받아 틈 너머로 내려가고, 일이 끝나면 여기로 돌아와요. 의뢰를 받으면 일행에게 사탕 하나를 줘요. 의뢰를 끝내고 그 사탕을 먹은 한 명만 대가 없이 돌아올 수 있어요.",5],["1층 둘러보기","여관","inn.html#s-inn-1","이름표를 누르면 설명이 나와요.",4],["온천탕","여관","inn.html#s-inn-2","1층 안쪽, 달빛 정원 옆에 있어요. 틈 너머에 다녀온 사람들이 여기서 몸을 담그고 쉬어요. 이 물에 들어가 있으면 다친 데가 더 빨리 나아요.",4],["여관은 어떤 곳인가요?","여관","inn.html#s-inn-3","지금은 다들 길드라고 생각하지만, 이름은 여전히 여관이에요. 여관은 원래 저승에 온 이들이 쉬어 가던 곳이에요. 세계가 뒤틀리기 전부터 있었어요. 천 년 전 사람들이 잠식을 피해 이곳으로 모여들었고, 여관 둘레에 도시가 생겼어요. 세상이 이렇게 뒤틀린 뒤에도, 여관은 틈 너머의 어머니 같은 곳이에요. 그래서 틈 너머도 여관의 뜻을 존중해요.",4],["의뢰를 받으면","여관","inn.html#s-inn-4","의뢰를 받아요: 게시판을 보고 골라요. 몇 층에서 무엇을 구해 와야 하는지 적혀 있어요. 사탕을 받아요: 하루가 항아리에서 하나 꺼내 줘요. 돌아올 때 써요. 그 층으로 내려가요: 여관에서 그 층으로 바로 보내 줘요. 걸어서 내려가지 않아요. 끝내고 돌아와요: 사탕을 먹은 한 명은 대가 없이, 나머지는 대가를 치르고 돌아와요. 이유는 모르지만, 의뢰로 간 층에서는 위층이나 아래층으로 갈 수 없어요.",4],["지갑은 맡기고 가요","여관","inn.html#s-inn-5","도시에서 쓰는 돈인 반디는 틈 너머에 닿으면 빛이 꺼져서 돈으로 쓸 수 없어요. 그래서 내려가기 전에 지갑을 여관에 맡겨요. 맡긴 지갑은 이름표를 달아 3층 짐 보관실에 두었다가, 돌아오면 돌려줘요. 틈 너머에서 가져온 것은 여관에서 반디로 바꿔 줘요. 돌아오지 않은 사람의 지갑도 버리지 않아요. 짐 보관실 불을 꺼도, 그 선반은 밤새 환해요.",4],["술은 다녀와서 마셔요","여관","inn.html#s-inn-6","1층 카운터 뒤에 술장이 있어요. 내려가기 전에 한 병을 사서 이름표를 달아 두고, 무사히 돌아온 날 저녁에 따요. 값은 반디로 먼저 내요. 여럿이 같이 산 병은 다 모였을 때만 따요. 제일 잘 나가는 건 감술이에요. 등불감으로 담가서 병 속이 등불처럼 환하고, 한 잔 마시면 볼도 같이 환해져요. 술은 어른한테만 팔아요. 나이를 모르겠으면 하루가 식혜를 내줘요. 찾으러 오지 않은 병은 맨 위 칸에 올려 두어요. 버리지 않고, 하루가 가끔 먼지를 닦아요.",4],["사탕은 하나예요","여관","inn.html#s-inn-7","의뢰를 끝내고 먹으면 사탕이 녹아요. 먹은 한 명만 대가 없이 돌아오고, 나머지는 대가를 치러요. 누가 먹을지는 일행이 정해요.",4],["의뢰에 실패하면","여관","inn.html#s-inn-8","사탕이 녹지 않아요. 일행 모두가 대가를 치르고 돌아와야 해요. 인간은 그 층에 기억을 두고 나오고, 영물은 몸이 변해요. 층마다 무엇을 잃는지는 열차 페이지에 적어 두었어요.",4],["여관은 의미를 중요하게 여겨요","여관","inn.html#s-inn-9","여관은 왜 포기했는지를 봐요. 동료를 구하려고 포기했다면 의뢰를 못 끝냈어도 사탕이 녹아요. 동료를 구하려고 의뢰를 포기했을 때. 그냥 죽기 싫어서 의뢰를 포기했을 때. 더 큰 일을 위해 의뢰를 포기했을 때. 얼마나 위험한지는 의뢰서에 처음부터 적혀 있어요. 그걸 알고도 받은 의뢰라서, 죽기 싫어서 포기한 건 봐주지 않아요.",4],["계약을 끊고 싶을 때","여관","inn.html#s-inn-10","말로 맺은 계약은 혼자서 끊기 어려워요. 여관에 부탁하면 도와주지만 돈을 따로 받아요. 몸을 엮는 계약은 여관에서도 끊을 수 없어요. 계약 이야기는 세계 페이지에 있어요.",4],["의뢰가 없는 날에는","여관","inn.html#s-inn-11","틈 너머로 가지 않는 날도 있어요. 틈에서 빠져나온 요괴를 잡으러 나가기도 하고, 그냥 도시에서 평범하게 지내기도 해요. 지금 붙어 있는 의뢰는 의뢰 게시판에서 볼 수 있어요.",4],["술식","페이지","skill.html","술식은 영혼의 힘인 영력으로 써요. 음양오행 중에서 속성 두 개를 골라요. 술식의 세기는 층에 따라서만 달라져요. 깊은 층일수록 세지만, 그만큼 쓸 수 있는 횟수는 줄어요. 횟수를 넘겨서 쓰면 죽어요.",5],["속성 두 개 고르기","술식","skill.html#s-skill-1","음 · 양 · 화(불) · 수(물) · 목(나무) · 금(쇠) · 토(흙) 중에서 두 개를 골라요. 아래에서 눌러 보세요. 두 개를 골라 보세요. 술식은 관리진이 직접 만들어 드려요. 캐릭터 설정과 고른 속성 두 개를 조합해서 만들어요. \"이렇게 쓰고 싶어요\" 하고 말해 주시면 반영해 드려요. 음과 양을 같이 고를 수는 있어요. 하지만 음은 어둠이고 양은 빛이라서, 둘이 만나면 아무 능력도 생기지 않아요. 고장 난 전등처럼 깜빡거리기만 해요.",4],["층별 단계","술식","skill.html#s-skill-2","같은 불이라도 층이 깊어지면 이렇게 달라져요. 4층부터는 아직 공개하지 않았어요.",4],["쓸 수 있는 횟수","술식","skill.html#s-skill-3","깊은 층일수록 강해지지만, 쓸 수 있는 횟수는 이만큼 줄어요. 1층: 기본 발현 20번. 2층: 증폭 10번. 3층: 정밀화 6번",4],["주의할 점","술식","skill.html#s-skill-4","정해진 횟수까지는 괜찮아요. 넘겨서 쓰면 죽어요. 깊이 내려갈수록 영력이 훨씬 많이 들어요. 그래서 횟수가 줄어요. 다 쓴 횟수는 여관에 돌아와서 쉬면 회복돼요. 어느 층에 있든 그 층의 술식만 쓸 수 있어요. 3층까지 다녀왔어도 1층에서는 1층 술식밖에 못 써요",4],["종이는 보조바퀴예요","술식","skill.html#s-skill-5","술식은 종이가 없어도 쓸 수 있어요. 술식을 적어 쓰는 종이는 자전거의 보조바퀴 같은 거예요. 처음에는 술식을 머릿속에 또렷하게 그리기가 어려워요. 그래서 종이에 적어 두고, 그걸 들고 써요. 익숙해지면 종이 없이 맨손으로 써요. 종이는 틈 너머 1층의 종이 숲에서 나요.",4],["도감","페이지","dex.html","초안이에요. 이름과 생김새는 예시라서 바뀔 수 있어요. 여관 주인 하루가 손으로 그리고 적어 둔 공책이에요. 틈 너머에서 만나는 것과 그 약점, 유물, 거기서 나고 자라는 것, 그걸로 만든 음식까지 적혀 있어요. 아래로 내려갈수록 위험한 것이 많아져요. 빈칸은 의뢰를 다녀온 사람들의 이야기로 한 칸씩 채워져요. 다 읽지 않아도 괜찮아요. 다만 일행 중에 이걸 잘 아는 사람이 한 명 있으면 도움이 돼요. 틈 너머로 내려가는 애들 보라고 적어 둔다.",5],["가지뿔","도감, 1층","dex.html#dx-deer","사슴을 닮았어. 뿔이 나뭇가지처럼 마구 뻗어 있고, 몸은 군데군데 연기처럼 풀려 있어. 그 속에서 빛이 비쳐.",3],["실꼬리","도감, 1층","dex.html#dx-fox","이쪽은 여우를 닮았어. 꼬리가 여러 갈래로 풀려 있지.",3],["달토끼","도감, 1층","dex.html#dx-rabbit","토끼를 닮았어. 작고 귀가 길어서, 처음 온 애들은 귀엽다고 다가가.",3],["잠보","도감, 1층","dex.html#dx-bear","곰을 닮았어. 하도 오래 자서 등에 이끼랑 풀이 자랐고, 작은 나무까지 서 있어. 숨을 쉴 때마다 옆구리에서 빛이 천천히 밝아졌다 어두워져.",3],["노래꾼","도감, 1층","dex.html#dx-frog","개구리를 닮았어. 그런데 사람처럼 옷을 입고 있어.",3],["빈칸","도감, 1층","dex.html#dx-b1","여긴 비워 뒀어. 1층에서 여기 없는 걸 만나면 알려 줘.",3],["큰입","도감, 2층","dex.html#dx-fish","큰 물고기를 닮았대. 지느러미랑 꼬리가 실처럼 풀려 있고, 벌린 입에는 이빨이 보여.",3],["해초뱀","도감, 2층","dex.html#dx-eel","뱀장어를 닮았대. 몸을 따라 점이 줄지어 빛나.",3],["세꼬리","도감, 2층","dex.html#dx-lion","사자를 닮았대. 그런데 꼬리가 셋이고, 셋 다 뱀이야.",3],["밤소","도감, 2층","dex.html#dx-bull","황소를 닮았는데 훨씬 커. 키가 2미터에서 3미터쯤 된대.",3],["이사꾼","도감, 2층","dex.html#dx-crab","소라게를 닮았대. 그런데 소라 껍데기 대신 버려진 물건을 지고 다녀. 항아리를 진 애도 있고, 궤짝을 진 애도 있어.",3],["올가미","도감, 2층","dex.html#dx-mop","온몸이 은백색 긴 머리카락으로 덮여 있대. 그 사이로 까만 몸이랑 가느다란 팔다리가 언뜻 보여. 눈이랑 코는 어디 있는지 본 애가 없어.",3],["빈칸","도감, 2층","dex.html#dx-b2","여긴 비워 뒀어. 2층에서 여기 없는 걸 만나면 알려 줘.",3],["누더기새","도감, 3층","dex.html#dx-bird","큰 새를 닮았대. 깃이 실처럼 풀려서 너덜너덜 늘어져 있어.",3],["따라쟁이","도감, 3층","dex.html#dx-mimic","다른 사람이나 영물의 모습을 그대로 따라 한대. 목소리까지 똑같아.",3],["줄지기","도감, 3층","dex.html#dx-spider","거미를 닮았는데 아주 커. 다리를 펴면 집 한 채만 하대.",3],["불씨","도감, 3층","dex.html#dx-dragon","용의 새끼를 닮았대. 크기는 개만 하고, 날개는 아직 작아서 못 날아.",3],["허물","도감, 3층","dex.html#dx-shed","멀리서 보면 길 잃은 남자애 같대. 그런데 가까이서 보면 얼굴에 핏기가 하나도 없고, 얼굴부터 손발까지 까만 비늘이 돋아 있어.",3],["빈칸","도감, 3층","dex.html#dx-b3","여긴 비워 뒀어. 3층에서 여기 없는 걸 만나면 알려 줘.",3],["웅덩이","도감, 그 밖에","dex.html#dx-slime","얘는 원생생물이 아니야. 깨끗한 물이 모여서 만들어진 거래.",3],["요괴","도감, 그 밖에","dex.html#dx-yokai","틈 너머에서 죽은 사람이 변한 거라고 해.",3],["변해 가는 영물","도감, 그 밖에","dex.html#dx-change","3층부터는 눈빛이랑 이빨, 손톱이 변하기 시작해.",3],["잠재우는 종","도감, 유물","dex.html#dx-bell","잠식을 잠깐 재워 준대. 그래서 잠재우는 종이야.",3],["되비추는 거울","도감, 유물","dex.html#dx-mirror","노잣돈으로 잃은 기억을 되돌려 준대. 잃은 걸 다시 비춰 줘서 되비추는 거울이라고 불러.",3],["길잡이 나침반","도감, 유물","dex.html#dx-compass","바늘이 늘 도시 쪽을 가리켜. 틈 너머 어디서 꺼내 봐도 그래.",3],["메아리 소라","도감, 유물","dex.html#dx-conch","입구에 대고 말하면 그 소리가 안에 담겨. 귀에 대면 담긴 소리가 들려.",3],["찬불 등잔","도감, 유물","dex.html#dx-lamp","기름을 안 넣어도 꺼지지 않는 등잔이야. 불빛이 희고, 손을 대도 뜨겁지 않아.",3],["마지막 시계","도감, 유물","dex.html#dx-watch","뚜껑을 열면 바늘이 멈춰 있어. 주인이 마지막으로 시계를 본 시각에 멈춘 거래.",3],["겉표지","도감, 못 읽는 책","dex.html#dx-cover","제목도 없고, 누가 썼는지도 없어. 안에는 그렇게 빽빽하게 써 놓고 겉에는 한 글자도 안 썼어.",3],["별바퀴","도감, 못 읽는 책","dex.html#dx-wheel","사람 열다섯이 통 안에 한 명씩 서서 별을 들고 있어. 가운데에서는 염소가 풀을 뜯고 있어. 이런 그림이 달마다 있어.",3],["아홉 섬","도감, 못 읽는 책","dex.html#dx-isles","접힌 장을 다 펴면 밥상만 해. 둥근 섬 아홉 개가 길로 이어져 있어.",3],["약통과 뿌리","도감, 못 읽는 책","dex.html#dx-roots","빨간 통이 네 개 있고, 통마다 옆에 뿌리가 놓여 있어. 책에는 뿌리마다 이름도 적혀 있어. 한 통에 들어갈 걸 모아 둔 것 같아.",3],["잎 모음","도감, 못 읽는 책","dex.html#dx-leaves","여기는 잎이랑 풀이야. 뿌리째 그린 것도 있고, 잎만 그린 것도 있어.",3],["잠꽃","도감, 자라는 것","dex.html#dx-sleep","1층에 피는데, 잠보 등에서만 볼 수 있어.",3],["짝짝이풀","도감, 자라는 것","dex.html#dx-odd","1층 빛풀 들판에서 드문드문 자라.",3],["기는뿌리","도감, 자라는 것","dex.html#dx-crawl","1층 종이 숲 가장자리에서 자라. 뿌리가 꼭 엎드린 짐승 같아. 발톱도 있고 꼬리도 있어.",3],["우산잎","도감, 자라는 것","dex.html#dx-umbrella","잎이 머리보다 커서, 비가 오면 하나 꺾어 쓰고 와. 다 쓰고 땅에 꽂아 두면 거기서 또 자라. 여관 문 앞에 서 있는 것도 누가 꽂아 두고 간 거야.",3],["휘파람풀","도감, 자라는 것","dex.html#dx-whistle","바람이 불면 꽃 네 송이가 저마다 다른 소리로 휘파람을 불어. 시끄러울 때는 마음 놓아도 돼. 바람이 부는데 조용하면 그때가 위험한 거야.",3],["기와풀","도감, 자라는 것","dex.html#dx-tile","잎이 기와처럼 겹쳐 있어서 비가 안으로 안 들어가. 잎을 베인 데 붙이면 물에 젖어도 안 떨어져. 약재상에서는 반창고라고 팔아.",3],["속눈썹풀","도감, 자라는 것","dex.html#dx-lash","밑에 달린 잎 두 장은 해가 지기 조금 전에 스르르 감겨. 시계가 멈췄을 때 이걸 보면 돌아갈 때를 알 수 있어. 달인 물로 눈을 씻으면 침침한 게 나아.",3],["가마풀","도감, 자라는 것","dex.html#dx-litter","뿌리가 다리 달린 짐승처럼 생겨서, 풀을 등에 태우고 다녀. 볕 드는 데만 찾아다니니까 어제 본 자리에 가면 없어. 길을 잃어서 추우면 얘 옆에 앉아 있어.",3],["이웃풀","도감, 자라는 것","dex.html#dx-neighbor","여러 포기 같아도 땅속에서 다 이어져 있어. 이쪽 끝을 밟으면 저쪽 끝이 움찔해. 그래서 멀리 있는 동료한테 신호를 보낼 때 써. 나물로 무쳐도 맛있어.",3],["짝뿌리","도감, 자라는 것","dex.html#dx-twin","둘이 하나씩 나눠 가지면, 뿌리가 서로 있는 쪽으로 기울어. 그래서 내려가기 전에 파트너끼리 많이 나눠 가져. 여관 서랍에 한 짝만 남은 게 꽤 있어. 아직도 다 아래쪽으로 기울어 있어.",3],["도망배추","도감, 자라는 것","dex.html#dx-run","뿌리가 다리라서 뽑으려고 하면 뛰어서 도망가. 뒤에서 쫓으면 절대 못 잡아. 한 명이 몰고 한 명이 앞에서 기다려. 김치를 담그면 아삭해.",3],["줄다리기풀","도감, 자라는 것","dex.html#dx-tug","뿌리가 짐승 두 마리처럼 갈라져서, 서로 반대쪽으로 가겠다고 버텨. 힘이 똑같아서 평생 그 자리야. 불쌍하다고 한쪽을 잘라 주지는 마. 남은 쪽도 며칠 못 가.",3],["모자풀","도감, 자라는 것","dex.html#dx-cap","노란 모자처럼 생긴 게 꽃이야. 말려서 쓰면 진짜 모자가 되고, 쓰고 있으면 머리 아픈 게 가라앉아. 영물 마을에 가면 쓰고 다니는 사람이 많아.",3],["헤엄풀","도감, 자라는 것","dex.html#dx-swim","2층 해초 숲 가장자리에서 자란대. 잎이 꼭 올챙이처럼 생겼어.",3],["빨판풀","도감, 자라는 것","dex.html#dx-sucker","뿌리에 빨판이 줄줄이 달려서 바위에 붙으면 안 떨어져. 물살이 세지면 이걸 붙잡고 버텨. 맨손으로 잡으면 손에도 붙으니까 장갑을 껴.",3],["땋은풀","도감, 자라는 것","dex.html#dx-braid","아무도 안 만졌는데 저 혼자 머리를 땋으면서 자라. 다 자란 건 말려서 끈으로 쓰고, 어린 건 냉국에 넣어. 머리끈으로 하고 다니는 애도 봤어.",3],["문어뿌리","도감, 자라는 것","dex.html#dx-octo","위는 그냥 풀인데 뿌리가 문어야. 뽑으면 먹물부터 뿜으니까 얼굴을 돌리고 뽑아. 그 먹물로 쓴 글씨는 물에 젖어도 안 번져.",3],["숨주머니풀","도감, 자라는 것","dex.html#dx-breath","커다란 주머니에 공기가 가득 들어 있어. 놀라면 그걸 한꺼번에 뿜으면서 위로 솟구쳐. 큰입한테 쫓기면 이걸 꽉 끌어안고 한 대 때려. 어디로 튈지는 나도 몰라.",3],["말미잘풀","도감, 자라는 것","dex.html#dx-anemone","물살이 없어도 잎이 혼자 흔들려. 닿으면 따끔하고, 그다음에는 아무 느낌이 없어져. 약재상이 상처를 꿰매기 전에 바르는 약이 이거야.",3],["뱀뿌리","도감, 자라는 것","dex.html#dx-snake","뿌리만 보고 해초뱀인 줄 알고 달아나는 애가 많아. 진짜는 빛나는 점이 있으니까 그걸 보면 돼. 달여 마시면 뱀독이 빠져. 세꼬리를 만나러 갈 거면 챙겨 가.",3],["부채풀","도감, 자라는 것","dex.html#dx-fan","펴져 있으면 물살이 잔잔한 거야. 접히기 시작하면 곧 거세지니까 바위 뒤로 들어가. 뱃일하던 사람이 가르쳐 줬는데, 한 번도 안 틀렸대.",3],["잡풀","도감, 자라는 것","dex.html#dx-grab","3층 어긋난 땅에서 자라. 잎이 꼭 손가락처럼 생겼대.",3],["불씨풀","도감, 자라는 것","dex.html#dx-ember","3층 갈라진 땅 가장자리에서 자라. 불씨 둥지 옆에는 꼭 있대.",3],["얼굴뿌리","도감, 자라는 것","dex.html#dx-face","3층에서 자라. 위에서 보면 그냥 꽃이라서, 뽑아 봐야 알아.",3],["보는꽃","도감, 자라는 것","dex.html#dx-eye","지나가면 꽃이 고개를 돌려서 쳐다봐. 기분은 나쁜데 해치지는 않아. 지나간 사람이 없는데 다 같이 한쪽을 보고 있으면, 그쪽으로는 가지 마.",3],["톱니꽃","도감, 자라는 것","dex.html#dx-saw","붉은 꽃 네 송이가 톱니바퀴처럼 생겼어. 천천히 돌기 시작하면 곧 땅이 어긋난다는 뜻이야. 멈출 때까지 기다리지 말고 바로 뭐든 붙잡아.",3],["염주풀","도감, 자라는 것","dex.html#dx-bead","뿌리에 달린 붉은 알은 어두운 데서 빛나. 안개에 들어갈 때 하나씩 떨어뜨리고 가면 돌아오는 길을 찾을 수 있어. 떨어뜨린 적 없는 데에도 알이 놓여 있으면, 따라가지 마.",3],["등뼈풀","도감, 자라는 것","dex.html#dx-spine","뿌리가 꼭 등뼈처럼 생겼어. 찧어서 붙이면 부러진 뼈가 훨씬 빨리 붙어. 3층에 다녀온 애들이 제일 많이 찾아. 뽑을 때 우두둑 소리가 나는 건 아직도 싫어.",3],["닻풀","도감, 자라는 것","dex.html#dx-anchor","뿌리가 닻처럼 박혀 있어서 땅이 뒤집혀도 안 빠져. 발밑이 꺼지면 이걸 잡아. 한 사람 무게는 버텨 줘. 두 사람은 안 돼.",3],["심장뿌리","도감, 자라는 것","dex.html#dx-heart","캐고 나서도 며칠은 쿵쿵 뛰어. 쥐고 있으면 어느새 내 심장이랑 똑같이 뛰고 있어. 심장이 약한 사람한테 약으로 비싸게 팔려. 멈추면 약도 못 되니까 서둘러 가져와.",3],["구멍잎","도감, 자라는 것","dex.html#dx-hole","잎에 난 구멍으로 내다보면 없던 길이 보여. 안개가 걷힌 것처럼 또렷하대. 그 길로 간 애가 둘 있는데, 둘 다 아직 안 왔어.",3],["송충이잎","도감, 자라는 것","dex.html#dx-grub","잎이 꿈틀거려서 다들 벌레인 줄 알아. 만지면 사흘은 가려워. 그래도 말려서 태우면 진짜 벌레가 안 꼬여서, 밤을 새울 때는 꼭 챙겨 가.",3],["등불감","도감, 자라는 것","dex.html#dx-persimmon","1층 영물 마을 담장마다 열려. 해가 지면 속에 불이 켜진 것처럼 빛나. 잘 익은 홍시 맛이 나.",3],["종이배","도감, 자라는 것","dex.html#dx-pear","종이 숲에서 나는 배야. 껍질이 종이라서, 먹고 나면 다들 배를 접어 물에 띄워. 그래서 종이배야.",3],["방울포도","도감, 자라는 것","dex.html#dx-grape","2층 산호 언덕에 열려. 송이가 위로 떠 있어서 줄기를 놓치면 그대로 떠올라 버려. 씹으면 톡 터져.",3],["진주살구","도감, 자라는 것","dex.html#dx-apricot","2층 조개밭에서 조개가 입을 벌렸을 때만 딸 수 있어. 욕심내서 두 개 집다가 손을 물린 애도 있어.",3],["거꾸로사과","도감, 자라는 것","dex.html#dx-apple","3층 거꾸로 솟는 폭포 옆에서 자라. 꼭지를 떼면 위로 올라가니까 그물을 머리 위에 쳐 놓고 따.",3],["안개딸기","도감, 자라는 것","dex.html#dx-strawberry","3층 안개 지대에 있어. 눈으로 보고 집으면 자꾸 헛손질을 해. 눈을 감고 더듬으면 잡혀.",3],["종이잎 주먹밥","도감, 먹는 것","dex.html#dx-riceball","내려가는 애들이 제일 많이 싸 가. 종이잎에 이름을 적어 두면 남의 거랑 안 섞여.",3],["해초뱀 구이","도감, 먹는 것","dex.html#dx-eelgrill","해초뱀은 고소해서 구워 먹어. 빛나는 점은 씹으면 톡 터져.",3],["실꼬리 탕","도감, 먹는 것","dex.html#dx-stew","실꼬리는 질기고 누린내가 나. 그래서 오래 삶아서 탕으로 먹어.",3],["가지뿔 수육","도감, 먹는 것","dex.html#dx-boiled","담백하고 쫄깃해. 풀 냄새가 살짝 나고, 먹고 나면 입안이 서늘해져.",3],["달토끼 만두","도감, 먹는 것","dex.html#dx-dumpling","살이 연하고 달아서 만두로 빚어. 잡기는 쉬운데 무리가 쫓아오니까, 한 마리만 잡고 바로 나와.",3],["조개밭 조개탕","도감, 먹는 것","dex.html#dx-clam","입을 벌릴 때까지 끓이면 돼. 끝까지 안 벌리는 건 버려. 억지로 열어 본 애가 그 뒤로 조개를 안 먹어.",3],["큰입 구이","도감, 먹는 것","dex.html#dx-fishgrill","큰입은 기름진 흰 살이야. 구우면 입에서 녹는대. 나도 아직 못 먹어 봤어.",3],["세꼬리 꼬리 구이","도감, 먹는 것","dex.html#dx-snakegrill","세꼬리는 몸통이 질기고 맛이 진해. 뱀 꼬리는 따로 굽는데, 닭고기랑 비슷하대.",3],["밤소 전골","도감, 먹는 것","dex.html#dx-hotpot","얇게 썬 밤소를 국물에 살짝 담갔다 먹어. 잡아 온 애가 있어야 끓이니까, 없는 날이 더 많아.",3],["누더기새 국수","도감, 먹는 것","dex.html#dx-noodle","누더기새는 살이 적어서 국물을 내. 맑은데 맛은 깊어. 두 그릇은 먹지 마. 헛것이 보인대.",3],["어린 줄지기 튀김","도감, 먹는 것","dex.html#dx-spiderfry","다리만 튀겨. 겉은 바삭하고 속은 찐 감자처럼 포슬포슬해. 생긴 건… 그냥 눈 감고 먹어.",3],["도망배추 김치","도감, 먹는 것","dex.html#dx-kimchi","도망 다니던 배추라 아삭해. 덜 절이면 밤에 항아리에서 기어 나오니까 꼭 돌로 눌러 둬.",3],["이웃풀 비빔밥","도감, 먹는 것","dex.html#dx-bibim","이웃풀 나물을 넣고 비벼. 한 포기로 두 그릇을 만들면, 한쪽을 비빌 때 옆 그릇도 같이 비벼져.",3],["땋은풀 냉국","도감, 먹는 것","dex.html#dx-coldsoup","덜 자란 땋은풀을 썰어 넣어. 오독오독하고 시원해서, 더운 날에는 다들 이것만 찾아.",3],["웅덩이 화채","도감, 먹는 것","dex.html#dx-punch","멎은 웅덩이 물에 과일을 썰어 넣어. 시원하고 달아. 덜 멎은 걸로 만들면 화채가 너를 먹어.",3],["달떡","도감, 먹는 것","dex.html#dx-mooncake","달빛 이슬로 반죽한 찹쌀떡이야. 속에 등불감을 넣어서, 베어 물면 안이 환해.",3],["등불감 곶감","도감, 먹는 것","dex.html#dx-driedkaki","깎아서 처마에 매달아 두면 마르는 동안 밤마다 환해. 다 마르면 불은 꺼지고 단맛만 남아.",3],["거꾸로사과 파이","도감, 먹는 것","dex.html#dx-pie","식기 전에 접시에 꼭 묶어 둬. 안 묶으면 떠올라. 여관 식당 천장에 있는 얼룩이 그거야.",3]];
  const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const flat=s=>String(s).toLowerCase().replace(/[\s·.,'"「」()?!~…]/g,'');
  const nfd=s=>flat(s).normalize('NFD').replace(/[ㄱ-ㅎ]/g,c=>{ const i=CHO.indexOf(c); return i<0?c:String.fromCharCode(0x1100+i); });      // 치는 도중의 글자(달ㅌ)도 걸리게
  const cho=s=>[...flat(s)].map(c=>{ const k=c.charCodeAt(0)-0xAC00; return k>=0&&k<11172?CHO[Math.floor(k/588)]:c; }).join('');
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let box,inp,list,DB,sel=-1,last=null;
  function make(){
    DB=RAW.map(([t,g,h,d,w])=>({t,g,h,d,w,a:nfd(t),b:nfd(d),c:cho(t)}));
    box=document.createElement('div'); box.className='find'; box.hidden=true;
    box.innerHTML='<div class="fd" role="dialog" aria-modal="true" aria-label="찾아보기"><label class="fd-q"><span>뭐 찾아?</span><input type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="노잣돈, 달토끼, 시장"></label>'
      +'<div class="fd-s">자주 찾는 것 '+['사탕','노잣돈','횟수','계약','패','역할군'].map(x=>'<button type="button">'+x+'</button>').join(' ')+'</div><p class="fd-n" aria-live="polite"></p><ul class="fd-l"></ul><button type="button" class="fd-x">닫기</button></div>';
    document.body.append(box); inp=box.querySelector('input'); list=box.querySelector('.fd-l');
    inp.addEventListener('input',()=>draw());
    box.addEventListener('click',e=>{ const s=e.target.closest('.fd-s button'); if(s){ inp.value=s.textContent; draw(); inp.focus(); } else if(e.target===box||e.target.closest('.fd-x')) shut(); else if(e.target.closest('.fd-l a')) setTimeout(()=>shut(true),0); });
    box.addEventListener('keydown',e=>{
      if(e.key==='Escape'){ e.preventDefault(); shut(); return; }
      const A=[...list.querySelectorAll('a')];
      if((e.key==='ArrowDown'||e.key==='ArrowUp')&&A.length){ e.preventDefault(); sel=(sel+(e.key==='ArrowDown'?1:-1)+A.length)%A.length; A.forEach((a,i)=>a.classList.toggle('on',i===sel)); A[sel].scrollIntoView({block:'nearest'}); }
      else if(e.key==='Enter'&&e.target===inp&&!e.isComposing&&A.length){ e.preventDefault(); A[Math.max(0,sel)].click(); }
      else if(e.key==='Tab'){ const F=[inp,...box.querySelectorAll('button,a')], i=F.indexOf(document.activeElement); if(e.shiftKey&&i<=0){ e.preventDefault(); F[F.length-1].focus(); } else if(!e.shiftKey&&i===F.length-1){ e.preventDefault(); F[0].focus(); } }
    });
  }
  function score(x,ws,jamo){
    let s=0;
    for(const w of ws){
      let v=0;
      if(jamo) v=x.c.startsWith(w)?80:x.c.includes(w)?55:0;
      else if(w.length===1){ const r=new RegExp('(^|[\\s"\'「“(,])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')); v=x.t===w?120:r.test(x.t)?85:r.test(x.d)?30:0; }      // 한 글자는 낱말 첫머리만 (「패」에 「실패」가 걸리지 않게)
      else { const n=nfd(w); v=x.a===n?120:x.a.startsWith(n)?90:x.a.includes(n)?70:x.b.includes(n)?30:0; }
      if(!v) return 0; s+=v;
    }
    return s/ws.length+x.w*4;
  }
  const mark=(s,ws)=>{ let h=esc(s); for(const w of ws) if(w.length>1||h.length<14) h=h.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),m=>'<mark>'+m+'</mark>'); return h; };
  // 찾는 낱말이 든 문장부터 보여 준다
  const bit=(d,ws)=>{ const S=d.match(/…*[^.!?…]+[.!?…]*["”」)]*\s*/g)||[d], n=ws.map(nfd); let i=S.findIndex(x=>{ const k=nfd(x); return n.some(w=>k.includes(w)); }); if(i<0) i=0; let o=''; while(i<S.length&&(o+S[i]).length<64||!o) o+=S[i++]; return o.trim(); };
  function draw(){
    const q=inp.value.trim(); sel=-1; box.querySelector('.fd-s').hidden=!!q; if(!q){ list.innerHTML=''; box.querySelector('.fd-n').textContent=''; return; }
    const ws=q.split(/\s+/), jamo=/^[ㄱ-ㅎ\s]+$/.test(q)&&flat(q).length>1;
    const R=DB.map(x=>[score(x,ws,jamo),x]).filter(r=>r[0]).sort((a,b)=>b[0]-a[0]||a[1].t.length-b[1].t.length), top=R.slice(0,12);
    list.innerHTML=top.length?top.map(([,x])=>'<li><a href="'+esc(x.h)+'"><b>'+mark(x.t,ws)+'</b><span>'+esc(x.g)+'</span><p>'+mark(bit(x.d,ws),ws)+'</p></a></li>').join('')+(R.length>12?'<li class="fd-m">'+(R.length-12)+'개가 더 있어요. 낱말을 하나 더 적으면 줄어들어요.</li>':'')
      :'<li class="fd-m">그건 아직 적어 둔 게 없어.</li>';
    list.scrollTop=0; box.querySelector('.fd-n').textContent=R.length?R.length+'개 찾았어요':'';
  }
  function openIt(){ if(!box) make(); last=document.activeElement; box.hidden=false; document.documentElement.classList.add('finding'); inp.value=''; draw(); inp.focus(); }
  function shut(go){ box.hidden=true; document.documentElement.classList.remove('finding'); if(!go&&last&&last.focus) last.focus(); }
  btn.addEventListener('click',openIt);
  document.addEventListener('keydown',e=>{ if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!e.target.isContentEditable&&(!box||box.hidden)){ e.preventDefault(); openIt(); } });
  window.addEventListener('pageshow',e=>{ if(e.persisted&&box&&!box.hidden) shut(true); });
})();
