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

// ── 새판 전용 ──
// 틈 너머: 오른쪽 깊이 눈금 (지금 보고 있는 층까지 불이 들어옴)
(function(){
  const fl=document.querySelectorAll('.floor[data-n]'), m=document.querySelector('.fmeter');
  if(!fl.length||!m||!('IntersectionObserver' in window)) return;
  const ticks=[...m.querySelectorAll('i')], lab=m.querySelector('span');
  const io=new IntersectionObserver(es=>{ es.forEach(e=>{ if(!e.isIntersecting) return;
    const n=+e.target.dataset.n; ticks.forEach((t,i)=>t.classList.toggle('on',i<n)); if(lab) lab.textContent=n+'층'; }); },{rootMargin:'-45% 0px -45% 0px'});
  fl.forEach(f=>io.observe(f));
})();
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
      : lamp ? '빛과 어둠이라 서로 지워져요. 아무 능력도 생기지 않고, 깜빡거리는 전등이 돼요.'
      : '이 두 속성과 캐릭터 설정을 조합해서 관리진이 술식을 만들어 드려요.';
  }));
})();
// 지도: 처음에는 한 화면에 전체가 들어오게 맞춘다. 한 번 누르면 설명, 같은 곳을 한 번 더 누르면 안쪽 지도(있으면)나 그 페이지로 이동. ＋/－ 로 확대, 끌어서 이동
document.querySelectorAll('.cmap').forEach(map=>{
  const info=map.querySelector('.minfo'), D=JSON.parse(map.querySelector('script[type="application/json"]').textContent);
  const sc=map.querySelector('.mscroll'), st=sc.querySelector('.mstage')||sc.querySelector('svg'), img=sc.querySelector('.mimg');
  const VW=+map.dataset.w||1400, VH=+map.dataset.h||940;
  const els=[...map.querySelectorAll('.mspot,.mzone')], chips=[...map.querySelectorAll('.mchip')], zb=[...map.querySelectorAll('.mzoom button')];
  let cur=null, z=1, base=0, drag=null, moved=false;
  function pick(el,go){
    const k=el.dataset.k, d=D[k]; if(!d) return;
    if(go&&cur===k){ if(d.in){ inner(d.in); return; } if(d.href){ location.href=d.href; return; } }
    cur=k; els.forEach(x=>x.classList.toggle('on',x===el)); chips.forEach(c=>c.classList.toggle('on',c.dataset.k===k));
    info.innerHTML='<b>'+d.t+'</b>'+(d.z?'<span class="mz">'+d.z+'</span>':'')+'<p>'+d.d+'</p>'+(d.in?'<button type="button" class="min" data-in="'+d.in+'">'+(d.inlabel||'안쪽 보기')+'</button>':'')
      +(d.href?'<a href="'+d.href+'">'+d.go+' →</a>':'')+(d.href2?'<a href="'+d.href2+'">'+d.go2+' →</a>':'');
  }
  // 안쪽 지도: 같은 묶음(.dmaps) 안에서 도시 지도 자리에 바꿔 보여 준다
  const box=map.closest('.dmaps');
  function show(target){ if(!box||!target) return; [...box.children].forEach(m=>{ if(m.classList.contains('cmap')) m.hidden=m!==target; });
    target.dispatchEvent(new Event('mapshow')); const r=target.getBoundingClientRect(); if(r.top<56||r.top>innerHeight*.5) window.scrollTo({top:r.top+window.scrollY-64,behavior:'smooth'}); }
  function inner(name){ show(box&&box.querySelector('.cmap[data-d="'+name+'"]')); }
  info.addEventListener('click',e=>{ const b=e.target.closest('.min'); if(b) inner(b.dataset.in); });
  map.querySelector('.mback')?.addEventListener('click',e=>{ const up=e.currentTarget.dataset.in; if(up) inner(up); else show(box&&box.querySelector('.cmap:not([data-d])')); });   // 위 지도로 (없으면 도시 지도로)
  map.querySelectorAll('.mfl').forEach(b=>b.addEventListener('click',()=>{ if(!b.classList.contains('on')) inner(b.dataset.in); }));          // 위 막대의 층 버튼
  if(map.dataset.d&&new URLSearchParams(location.search).get('in')===map.dataset.d) setTimeout(()=>show(map),0);
  els.forEach(el=>{
    el.addEventListener('click',e=>{ e.stopPropagation(); pick(el,true); });
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); pick(el,true); } });
  });
  chips.forEach(c=>c.addEventListener('click',()=>{
    const el=els.find(x=>x.dataset.k===c.dataset.k); if(!el) return; pick(el,false);
    if(z>1&&el.dataset.x){ const s=st.clientWidth/VW; sc.scrollTo({left:el.dataset.x*s-sc.clientWidth/2, top:el.dataset.y*s-sc.clientHeight/2, behavior:'smooth'}); }
    const r=map.getBoundingClientRect(); if(r.top<0) map.scrollIntoView({behavior:'smooth',block:'start'});
  }));
  function size(keep){
    if(!sc.clientWidth) return;
    const cx=(sc.scrollLeft+sc.clientWidth/2)/(sc.scrollWidth||1), cy=(sc.scrollTop+sc.clientHeight/2)/(sc.scrollHeight||1);
    base=Math.min(sc.clientWidth, Math.round(Math.max(230,innerHeight*.76)*VW/VH));      // 가로·세로 모두 화면 안에 들어오는 크기
    const w=Math.round(base*z); st.style.width=w+'px';
    const f=Math.max(1,Math.min(2.6,11.5/(19*w/VW)));                                   // 지도가 작게 보일수록 글자와 표시를 키운다
    map.style.setProperty('--f',f.toFixed(3)); map.classList.toggle('ov',z===1); map.classList.toggle('sm',f>1.4);
    if(zb[1]) zb[1].disabled=z===1; if(zb[0]) zb[0].disabled=z>=zmax()-.01;
    if(img&&img.dataset.hi&&(z>1.05||(w>=1000&&devicePixelRatio>=1.5))){ img.src=img.dataset.hi; delete img.dataset.hi; }   // 크게 볼 때만 큰 그림을 받는다
    if(keep){ sc.scrollLeft=cx*sc.scrollWidth-sc.clientWidth/2; sc.scrollTop=cy*sc.scrollHeight-sc.clientHeight/2; }
  }
  const zmax=()=>Math.min(6,Math.max(2.4,1600/(base||1)));
  zb.forEach(b=>b.addEventListener('click',()=>{ z=+b.dataset.z>0?Math.min(zmax(),z*1.5):z/1.5; if(z<1.08) z=1; size(true); }));
  sc.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0) return; drag={x:e.clientX,y:e.clientY,l:sc.scrollLeft,t:sc.scrollTop}; moved=false; });
  window.addEventListener('pointermove',e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>5){ moved=true; sc.classList.add('grab'); }
    if(moved){ sc.scrollLeft=drag.l-dx; sc.scrollTop=drag.t-dy; } });
  window.addEventListener('pointerup',()=>{ drag=null; sc.classList.remove('grab'); });
  sc.addEventListener('click',e=>{ if(moved){ e.stopPropagation(); e.preventDefault(); moved=false; } },true);
  const fit=()=>size(true);
  fit(); window.addEventListener('resize',fit); map.addEventListener('mapshow',fit);
});
// 층 지도: 층 고르기
document.querySelectorAll('.fmaps').forEach(box=>{
  const tabs=[...box.querySelectorAll('.ftabs button')], maps=[...box.querySelectorAll('.cmap')];
  tabs.forEach(b=>b.addEventListener('click',()=>{
    tabs.forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-selected',x===b); });
    maps.forEach(m=>{ m.hidden=m.dataset.f!==b.dataset.f; if(!m.hidden) m.dispatchEvent(new Event('mapshow')); });
  }));
  const want=new URLSearchParams(location.search).get('map'); if(want){ const t=tabs.find(x=>x.dataset.f===want); if(t) t.click(); }
});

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
