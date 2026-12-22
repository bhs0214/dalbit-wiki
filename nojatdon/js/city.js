// 노잣돈 · 도시 짓기
'use strict';
const W={lights:[],cols:[],chunks:[],poi:{},lanterns:[],sheets:[]};
const C={ver:[1,.27,.13],amb:[1,.66,.26],jade:[.22,.86,.62],ice:[.58,.8,1],milk:[1,.9,.74],plum:[.86,.3,.62],red:[.9,.12,.08]};
const hexc=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
// ── 간판 그림: 0번 장은 글, 1번 장은 글 읽는 법을 잃었을 때 보이는 글자
const SIGN={r:{},h:[],v:[],p:[]};
SIGN.make=function(){
  const S=2048,mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,S,S);return x;};const A=[mk(),mk()];
  const F='"Noto Serif KR","Nanum Myeongjo","Batang",serif',G='"Malgun Gothic","Noto Sans KR",sans-serif';let px=4,py=4,row=0;
  const place=(w,h)=>{if(px+w+6>S){px=4;py+=row+6;row=0;}const r=[px,py,w,h];px+=w+6;row=Math.max(row,h);if(py+h>S)console.warn('간판 자리 모자람');return r;};
  const glyph=(x,ch,cx,cy,s,ill,font,wt)=>{if(ch===' ')return;if(!ill){x.font=wt+' '+s+'px '+font;x.textAlign='center';x.textBaseline='middle';x.fillText(ch,cx,cy+s*.04);return;}
    const r=RNG(ch.charCodeAt(0)*977+13);x.save();x.translate(cx,cy);x.lineWidth=s*.085;x.lineCap='round';x.strokeStyle=x.fillStyle;const n=r.i(4,6);for(let i=0;i<n;i++){x.beginPath();const a=r.r(-.36,.36)*s,b=r.r(-.4,.4)*s;x.moveTo(a,b);if(r.p(.4))x.quadraticCurveTo(r.r(-.4,.4)*s,r.r(-.4,.4)*s,r.r(-.36,.36)*s,r.r(-.4,.4)*s);else if(r.p(.5))x.lineTo(a+r.r(-.6,.6)*s*.8,b+r.r(-.1,.1)*s);else x.lineTo(a+r.r(-.1,.1)*s,b+r.r(-.6,.6)*s*.8);x.stroke();}x.restore();};
  const both=(r,f)=>A.forEach((x,i)=>{x.save();x.beginPath();x.rect(...r);x.clip();x.translate(r[0],r[1]);f(x,i===1);x.restore();});
  const uv=r=>[(r[0]+1)/S,(r[1]+r[3]-1)/S,(r[0]+r[2]-1)/S,(r[1]+1)/S];
  const line=(x,t,cx,cy,s,ill,font,wt,sp=1.04)=>{const n=[...t];const w=n.reduce((a,c)=>a+(c===' '?.45:1)*s*sp,0);let p=cx-w/2;for(const c of n){const k=(c===' '?.45:1)*s*sp;glyph(x,c,p+k/2,cy,s,ill,font,wt);p+=k;}};
  const H=(key,t,fg,bg,st=0,sub)=>{const s=66,w=Math.round([...t].length*s*1.05+54),r=place(w,100);both(r,(x,ill)=>{x.fillStyle=bg;x.fillRect(0,0,w,100);
      if(st===0){x.strokeStyle=fg;x.lineWidth=4;x.strokeRect(9,9,w-18,82);x.shadowColor=fg;x.shadowBlur=16;}x.fillStyle=fg;line(x,t,w/2,sub?42:50,sub?52:s,ill,st===2?F:G,st===2?'700':'800');x.shadowBlur=0;if(sub)line(x,sub,w/2,80,19,ill,G,'600');});
    const o={uv:uv(r),as:w/100,c:hexc(st===1?bg:fg),t};SIGN.r[key]=o;return o;};
  const Vt=(t,fg,bg,st=0)=>{const n=[...t],s=66,h=n.length*s*1.12+44,r=place(96,Math.round(h));both(r,(x,ill)=>{x.fillStyle=bg;x.fillRect(0,0,96,h);if(st===0){x.strokeStyle=fg;x.lineWidth=4;x.strokeRect(8,8,80,h-16);x.shadowColor=fg;x.shadowBlur=16;}x.fillStyle=fg;n.forEach((c,i)=>glyph(x,c,48,22+(i+.5)*s*1.12,s,ill,st===2?F:G,'800'));});
    const o={uv:uv(r),as:96/h,c:hexc(st===1?bg:fg),n:n.length};SIGN.v.push(o);return o;};
  for(const[t,fg,bg,st]of[['국밥','#ff4b2a','#140504',0],['여관','#ffcf7a','#1a0a04',0],['전당포','#40dca4','#04130d',0],['부적','#fff1d6','#b3200f',1],['약재','#eaffee','#0f6a48',1],['다방','#ffb64a','#160a02',0],['사주','#e8e2ff','#4a1d4d',1],['세탁','#cfe6ff','#07111c',0],['목욕','#ff7a48','#160603',0],['당구','#38d69c','#03100b',0],['이발','#ffffff','#a51c12',1],['환전','#ffc65a','#170c02',0],['냉면','#bfe0ff','#060d16',0],['철물점','#ffe9c8','#3a2412',1],['기억삽니다','#ffd9b0','#7a1408',1],['숙박','#ff5a36','#120403',0],['술','#ffcf7a','#150802',0],['국수','#fff0d2','#8a2a10',1],['장의사','#dfe7ee','#11161c',1],['점집','#ff6c50','#140403',0]])Vt(t,fg,bg,st);
  for(const[t,fg,bg,st,sub]of[['할매 국밥','#ff5230','#130403',0],['달빛 다방','#ffc25e','#150902',0],['만물상','#fff3dc','#8c2212',1],['등잔 가게','#ffb24a','#140801',0],['서른 약방','#eafff2','#0c5c3f',1],['패 대행 · 서류','#dfeaf5','#1a2c3e',1],['계약 상담소','#ffe0b0','#4b1712',1],['우산 고침','#a9d6ff','#050c15',0],['기름집','#ffd48a','#2c1a08',1],['새벽 이발관','#ff6242','#120403',0],['노래방','#ff78b4','#15040c',0],['전파사','#54e0ae','#03120c',0],['종이 가게','#2a1c12','#f0dfbc',1],['한밤 식당','#ffb860','#140801',0],['영물 환영','#3fe0a8','#03120c',0],['기억 전당포','#ffcaa0','#6d1108',1,'사고팝니다 · 되돌려 드리지 않습니다'],['유물 감정소','#ffe3a8','#1d120a',2],['떡집','#fff4e0','#6b3a5c',1],['얼음 창고','#c4e4ff','#06101c',0],['인력 사무소','#f2f2ea','#3b4a2a',1]])SIGN.h.push(H(t,t,fg,bg,st,sub));
  H('달빛여관','달빛여관','#ffdf9c','#1c0b05',2);H('중앙역','마지막 도시 중앙역','#fff0cf','#11151c',1);H('병원','도시 병원','#eafcff','#14506a',1);H('공장','동해 방직 제이공장','#c9b48a','#231c14',1);H('운행안함','도시 밖  운행 안 함','#ff4a30','#0c0302',0);H('출입금지','틈 주변 출입 금지','#fff2dc','#a0160a',1);H('초소','저승차사 초소','#e8edf5','#0d1016',2);H('부두','남쪽 부두','#dbe9f5','#152a3a',1);
  // 벽보
  const Ps=(t,ls,bg,fg)=>{const r=place(150,210);both(r,(x,ill)=>{x.fillStyle=bg;x.fillRect(0,0,150,210);const q=RNG(t.length*31+ls.length);x.fillStyle='rgba(60,30,10,.10)';for(let i=0;i<40;i++)x.fillRect(q()*150,q()*210,q()*30,q()*3);x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=3;x.strokeRect(7,7,136,196);[...t].forEach((c,i)=>0);const s=Math.min(40,126/([...t].length));line(x,t,75,40,s,ill,F,'800');ls.forEach((l,i)=>line(x,l,75,84+i*24,Math.min(17,122/([...l].length*.95)),ill,G,'600'));if(t==='찾습니다'){x.fillRect(40,146,70,50);x.fillStyle=bg;x.beginPath();x.arc(75,166,12,0,7);x.fill();x.fillRect(57,180,36,16);}});SIGN.p.push({uv:uv(r),as:150/210});};
  Ps('찾습니다',['딸 이름은 압니다','얼굴이 기억나지','않습니다'],'#e8d9b4','#2a1a10');Ps('탈주자',['패 없는 영물을 보면','초소로 알려 주세요','저승차사 초소'],'#d9d3c4','#1a1a1f');Ps('요괴 주의',['밤에 이름을 부르면','대답하지 마세요'],'#8f1c10','#f7e6c8');Ps('기억은 돈',['비싸게 삽니다','어린 시절 우대'],'#e6c37a','#3a0d06');Ps('노잣돈',['다 내고 나면','누가 돌아옵니까'],'#1b1a1e','#d8cbb0');Ps('의뢰',['달빛여관 게시판','밤낮 없음'],'#ead9ac','#5a140a');Ps('대피 안내',['종이 세 번 울리면','서쪽으로 가세요'],'#d8dcd4','#20342c');
  // 시계판·종이 쪽지
  const ck=place(200,200);both(ck,(x)=>{x.fillStyle='#000';x.fillRect(0,0,200,200);x.fillStyle='#f4e6c4';x.beginPath();x.arc(100,100,96,0,7);x.fill();x.strokeStyle='#23150c';x.lineWidth=7;x.beginPath();x.arc(100,100,90,0,7);x.stroke();for(let i=0;i<12;i++){const a=i/12*TAU;x.lineWidth=i%3?4:9;x.beginPath();x.moveTo(100+Math.sin(a)*72,100-Math.cos(a)*72);x.lineTo(100+Math.sin(a)*84,100-Math.cos(a)*84);x.stroke();}const hd=(a,l,w)=>{x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(100,100);x.lineTo(100+Math.sin(a)*l,100-Math.cos(a)*l);x.stroke();};hd((4+17/60)/12*TAU,46,10);hd(17/60*TAU,70,6);});SIGN.r.clock={uv:uv(ck),as:1};
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);const Z=MOB?1024:S;gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,Z,Z,2);A.forEach((x,i)=>{let c=x.canvas;if(Z<S){c=document.createElement('canvas');c.width=c.height=Z;const y=c.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(x.canvas,0,0,Z,Z);x.canvas.width=x.canvas.height=1;}gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,Z,Z,1,gl.RGBA,gl.UNSIGNED_BYTE,c);c.width=c.height=1;});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);R.aniso(gl.TEXTURE_2D_ARRAY);return t;
};
// ── 도우미
const L=(p,r,c,k=1,o={})=>{const l=Object.assign({p,r,c:[c[0]*k,c[1]*k,c[2]*k]},o);W.lights.push(l);return l;};
const col=(x0,y0,z0,x1,y1,z1,f)=>{W.cols.push({x0:Math.min(x0,x1),y0,z0:Math.min(z0,z1),x1:Math.max(x0,x1),y1,z1:Math.max(z0,z1),f:f||0});};
const solid=(b,x0,y0,z0,x1,y1,z1,c,m,faces,uo)=>{b.box(x0,y0,z0,x1,y1,z1,c,m,faces,uo);col(x0,y0,z0,x1,y1,z1);};
const FACE=(x0,z0,x1,z1,s)=>s==='S'?{o:[x0,z1],t:[1,0],n:[0,1],L:x1-x0}:s==='N'?{o:[x1,z0],t:[-1,0],n:[0,-1],L:x1-x0}:s==='E'?{o:[x1,z1],t:[0,-1],n:[1,0],L:z1-z0}:{o:[x0,z0],t:[0,1],n:[-1,0],L:z1-z0};
const fp=(F,u,y,d)=>[F.o[0]+F.t[0]*u+F.n[0]*d,y,F.o[1]+F.t[1]*u+F.n[1]*d];
const fbox=(b,F,u0,u1,y0,y1,d0,d1,c,m,faces,cl)=>{const p=fp(F,u0,y0,d0),q=fp(F,u1,y1,d1);const a=[Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2])];b.box(...a,c,m,faces);if(cl)col(...a);};
const fquad=(b,F,u0,u1,y0,y1,d,c,m,uv)=>b.quad(fp(F,u0,y0,d),fp(F,u1,y0,d),fp(F,u1,y1,d),fp(F,u0,y1,d),c,m,uv,[F.n[0],0,F.n[1]]);
function hsign(b,F,uc,y,h,s,d,k,r){const w=h*s.as;const sd=r?r():.2;fbox(b,F,uc-w/2-.06,uc+w/2+.06,y-.06,y+h+.06,d-.22,d-.02,[.05,.045,.05],[8,0,.5]);fquad(b,F,uc-w/2,uc+w/2,y,y+h,d,[1,1,1],[4,Math.floor(sd*255),.3,k*.16],s.uv);L(fp(F,uc,y+h*.4,d+1.1),7+w,s.c,1.5*k,sd>.86?{fl:1.3}:{});}
function vsign(b,F,u,y,w,s,k,r){const h=w/s.as,sd=r();const p=fp(F,u,0,.35),q=fp(F,u,0,.35+w);const ax=Math.abs(F.n[0])>.5;const x0=Math.min(p[0],q[0]),x1=Math.max(p[0],q[0]),z0=Math.min(p[2],q[2]),z1=Math.max(p[2],q[2]);const t=.11;const m=[4,Math.floor(sd*255),.3,k*.16];
  b.box(x0-(ax?.05:t),y-.05,z0-(ax?t:.05),x1+(ax?.05:t),y+h+.05,z1+(ax?t:.05),[.05,.045,.05],[8,0,.5]);const e=t+.012;
  if(ax){b.quad([x0,y,z1+e],[x1,y,z1+e],[x1,y+h,z1+e],[x0,y+h,z1+e],[1,1,1],m,s.uv,[0,0,1]);b.quad([x1,y,z0-e],[x0,y,z0-e],[x0,y+h,z0-e],[x1,y+h,z0-e],[1,1,1],m,s.uv,[0,0,-1]);}
  else{b.quad([x1+e,y,z1],[x1+e,y,z0],[x1+e,y+h,z0],[x1+e,y+h,z1],[1,1,1],m,s.uv,[1,0,0]);b.quad([x0-e,y,z0],[x0-e,y,z1],[x0-e,y+h,z1],[x0-e,y+h,z0],[1,1,1],m,s.uv,[-1,0,0]);}
  b.rod(fp(F,u,y+h*.85,0),fp(F,u,y+h*.85,.4),.03,[.1,.1,.1],[8]);b.rod(fp(F,u,y+h*.15,0),fp(F,u,y+h*.15,.4),.03,[.1,.1,.1],[8]);L(fp(F,u,y+h*.5,.35+w*.5),9+h*.7,s.c,1.5*k,sd>.86?{fl:1.3}:{});}
// 기와지붕: 처마는 휘어 오르고 네 귀가 들린다
function giwa(b,x0,z0,x1,z1,y,rise,ov=1.2,c=[.2,.215,.25]){x0-=ov;x1+=ov;z0-=ov;z1+=ov;const w=x1-x0,d=z1-z0,sx=w>d;const rl=Math.max(0,(sx?w-d:d-w)/2*1.15);const cx=(x0+x1)/2,cz=(z0+z1)/2;const NU=12,NT=6;
  const prof=t=>rise*(t*.42+t*t*.58),lift=(s,t)=>.95*Math.pow(Math.abs(s),3.2)*(1-t)*(1-t);
  const side=(a,b2,ra,rb)=>{const pt=(i,j)=>{const s=i/NU*2-1,t=j/NT,u=i/NU;const e=[lerp(a[0],b2[0],u),lerp(a[1],b2[1],u)],r=[lerp(ra[0],rb[0],u),lerp(ra[1],rb[1],u)];return[lerp(e[0],r[0],t),y+prof(t)+lift(s,t),lerp(e[1],r[1],t)];};const len=Math.hypot(b2[0]-a[0],b2[1]-a[1]);
    for(let j=0;j<NT;j++)for(let i=0;i<NU;i++){const p=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];b.quad(p[0],p[1],p[2],p[3],c,[5,0,.5],[i/NU*len,j*.7,(i+1)/NU*len,j*.7+.7]);if(j===0){b.quad([p[0][0],p[0][1]-.2,p[0][2]],[p[1][0],p[1][1]-.2,p[1][2]],p[1],p[0],[.33,.1,.07],[6,30,.5]);b.quad([p[1][0],p[1][1]-.2,p[1][2]],[p[0][0],p[0][1]-.2,p[0][2]],[cx+(p[0][0]-cx)*.7,y-.1,cz+(p[0][2]-cz)*.7],[cx+(p[1][0]-cx)*.7,y-.1,cz+(p[1][2]-cz)*.7],[.26,.09,.06],[6,30,.6]);}}};
  const A=[x0,z1],B=[x1,z1],D=[x1,z0],E=[x0,z0],R0=sx?[cx-rl,cz]:[cx,cz-rl],R1=sx?[cx+rl,cz]:[cx,cz+rl];
  if(sx){side(A,B,R0,R1);side(B,D,R1,R1);side(D,E,R1,R0);side(E,A,R0,R0);b.box(cx-rl-.4,y+rise-.12,cz-.22,cx+rl+.4,y+rise+.4,cz+.22,[.14,.145,.165],[0,0,.5]);}
  else{side(A,B,R1,R1);side(B,D,R1,R0);side(D,E,R0,R0);side(E,A,R0,R1);b.box(cx-.22,y+rise-.12,cz-rl-.4,cx+.22,y+rise+.4,cz+rl+.4,[.14,.145,.165],[0,0,.5]);}}
function lantern(b,p,s=.22,c=[1,.42,.16],k=.42,light=1.2,rad=8){b.sph(p[0],p[1],p[2],s,c,[10,Math.floor((p[0]*13+p[2]*7&255)),.6,k],1.25,10,7);b.cyl(p[0],p[2],p[1]+s*1.15,p[1]+s*1.35,s*.45,s*.45,[.08,.05,.03],[6],8);b.cyl(p[0],p[2],p[1]-s*1.35,p[1]-s*1.15,s*.45,s*.45,[.08,.05,.03],[6],8);if(light)L([p[0],p[1]-.05,p[2]],rad,c,light);}
function cable(b,a,c,sag,r=.02,n=8){let p=a;for(let i=1;i<=n;i++){const t=i/n,q=V.lerp(a,c,t);q[1]-=sag*4*t*(1-t);b.rod(p,q,r,[.03,.03,.035],[0,0,.6],4);p=q;}}
function lampPost(b,x,z,dx,dz,warm){b.cyl(x,z,0,5.4,.085,.06,[.1,.11,.12],[8,0,.45],7);const e=[x+dx*1.5,5.55,z+dz*1.5];b.rod([x,5.35,z],e,.04,[.1,.11,.12],[8,0,.45]);b.box(e[0]-.22,5.42,e[2]-.22,e[0]+.22,5.56,e[2]+.22,[.1,.1,.1],[8]);const c=warm?[1,.62,.28]:[.68,.84,1];b.quad([e[0]-.17,5.41,e[2]-.17],[e[0]+.17,5.41,e[2]-.17],[e[0]+.17,5.41,e[2]+.17],[e[0]-.17,5.41,e[2]+.17],c,[9,20,.4,.75],0,[0,-1,0]);L([e[0],5.3,e[2]],17,c,8,{d:[0,-1,0],cone:.32,v:.55});col(x-.12,0,z-.12,x+.12,5,z+.12,1);}
function crate(b,x,y,z,s,r){const c=r.pick([[.34,.22,.12],[.28,.19,.12],[.2,.24,.2]]);solid(b,x-s/2,y,z-s/2,x+s/2,y+s*.9,z+s/2,c,[6,r.i(0,250),.6],'xXyYzZ');}
function vending(b,F,u,r){const c=r.pick([[.6,.12,.08],[.1,.25,.32],[.75,.7,.6]]);fbox(b,F,u-.5,u+.5,0.15,2,.02,.75,c,[8,3,.4],undefined,1);const k=r.pick([C.milk,C.ice,C.amb]);fquad(b,F,u-.4,u+.28,.95,1.85,.76,k,[9,r.i(0,255),.3,.22]);for(let i=0;i<8;i++)fbox(b,F,u-.36+(i%4)*.16,u-.27+(i%4)*.16,1.05+(i>>2)*.4,1.27+(i>>2)*.4,.7,.775,r.pick([C.red,C.jade,C.amb,[.2,.3,.6]]),[0,0,.4]);L(fp(F,u,1.4,1.5),5,k,1.6);}
function container(b,x0,z0,x1,z1,y,c){solid(b,x0,y,z0,x1,y+2.6,z1,c,[16,Math.floor(Math.abs(x0*7+z0*3)%250),.4]);b.box(x0-.04,y,z0-.04,x0+.1,y+2.6,z0+.1,c,[8]);b.box(x1-.1,y,z1-.1,x1+.04,y+2.6,z1+.04,c,[8]);}
function tree(b,x,z,h,r,c=[.1,.17,.09]){b.cyl(x,z,0,h*.6,.2,.12,[.14,.1,.07],[6,9,.8],7);for(let i=0;i<9;i++)b.sph(x+r.r(-1.5,1.5),h*.62+r.r(-.2,1.9),z+r.r(-1.5,1.5),r.r(.7,1.35),[c[0]*r.r(.7,1.3),c[1]*r.r(.7,1.3),c[2]],[11,0,.6],.8,9,6);col(x-.2,0,z-.2,x+.2,h*.6,z+.2,1);}
function poster(b,F,u,y,r,h=.95){const s=r.pick(SIGN.p);fquad(b,F,u-h*s.as/2,u+h*s.as/2,y,y+h,.025+r()*.012,[1,1,1],[15],s.uv);}
// 벽 (문 자리를 비운다): 문 [시작, 끝, 위, 아래]
function wall(b,x0,z0,x1,z1,y0,y1,th,c,m,op=[]){const ax=Math.abs(x1-x0)>Math.abs(z1-z0),a0=ax?x0:z0,a1=ax?x1:z1;const put=(p,q,ya,yb)=>{if(q-p<.01||yb-ya<.01)return;ax?solid(b,p,ya,z0-th/2,q,yb,z0+th/2,c,m):solid(b,x0-th/2,ya,p,x0+th/2,yb,q,c,m);};let p=a0;for(const o of op.slice().sort((a,b)=>a[0]-b[0])){put(p,o[0],y0,y1);put(o[0],o[1],o[2],y1);if(o[3]>y0)put(o[0],o[1],y0,o[3]);p=o[1];}put(p,a1,y0,y1);}

const BW=60,PT=76,blk=(i,j)=>({x0:(i-3.5)*PT+8,z0:(j-3.5)*PT+8,x1:(i-3.5)*PT+68,z1:(j-3.5)*PT+68});
const WALLC=[[.42,.4,.37],[.34,.33,.34],[.45,.38,.32],[.3,.34,.35],[.4,.33,.3],[.26,.27,.3],[.36,.38,.33],[.5,.46,.4]];
function shopFront(b,F,r,rich){let u=.5;const n=Math.max(1,Math.round((F.L-1)/r.r(5.5,8.5))),w=(F.L-1)/n;for(let i=0;i<n;i++,u+=w){const a=u+.25,e=u+w-.25;const open=r.p(rich);
    fbox(b,F,a-.25,a,.15,3.6,0,.12,[.2,.15,.12],[0,5,.6]);
    if(open){const c=r.pick([C.milk,C.amb,[1,.55,.25],C.ice,[1,.75,.5]]);fquad(b,F,a,e,.55,3.05,.03,c,[7,r.i(0,255),.05,Math.min(.99,(w-2)/20)],[0,0,e-a,2.5]);fbox(b,F,a,e,.15,.55,0,.1,[.22,.17,.14],[0,8,.6]);L(fp(F,(a+e)/2,2,1.7),8.5,c,3,{v:.5});
      const cl=r.pick([[.5,.1,.06],[.08,.24,.2],[.55,.42,.24],[.16,.16,.22]]);if(r.p(.75)){const y=3.15,d=r.r(1,1.5);b.quad(fp(F,a,y-.35,d),fp(F,e,y-.35,d),fp(F,e,y+.25,.05),fp(F,a,y+.25,.05),cl,[17,0,.8,1],[0,0,e-a,1]);b.quad(fp(F,e,y-.36,d),fp(F,a,y-.36,d),fp(F,a,y+.24,.05),fp(F,e,y+.24,.05),cl,[17,0,.8,1],[0,0,e-a,1]);b.quad(fp(F,a,y-.6,d),fp(F,e,y-.6,d),fp(F,e,y-.35,d),fp(F,a,y-.35,d),cl,[17,0,.8,1],[0,0,e-a,.25]);}
      if(r.p(.92)){const s=r.pick(SIGN.h);const h=Math.min(.85,(w-1)/s.as);hsign(b,F,(a+e)/2,3.55,h,s,.42,1,r);}
      if(r.p(.35))lantern(b,fp(F,a+.3,2.4,.7),.2,[1,.36,.14],.4,.8,5);
    }else{fbox(b,F,a,e,.15,3.05,-.05,.06,r.pick([[.24,.27,.28],[.32,.24,.18],[.2,.2,.22]]),[16,r.i(0,250),.5]);if(r.p(.6))poster(b,F,a+w*r.r(.2,.7),1.1,r);if(r.p(.4))poster(b,F,a+w*r.r(.2,.7),1.3,r);}
    if(r.p(.13))vending(b,F,e-.6,r);
    if(r.p(.22)){const q=fp(F,a+r.r(.5,2),.15,r.r(.4,.7));crate(b,q[0],.15,q[2],r.r(.5,.75),r);}}}
function tower(b,x0,z0,x1,z1,h,r,sides,o={}){const c=o.c||r.pick(WALLC),sd=r.i(0,255),lit=o.lit===undefined?r.r(.18,.5):o.lit;const gh=4.55;
  b.box(x0,0,z0,x1,gh,z1,[c[0]*.55,c[1]*.52,c[2]*.5],[0,sd,.7],'xXzZ');b.box(x0-.12,gh-.1,z0-.12,x1+.12,gh+.18,z1+.12,[c[0]*.7,c[1]*.7,c[2]*.7],[0,sd,.7],'xXyYzZ');
  let y=gh+.18,X0=x0,X1=x1,Z0=z0,Z1=z1,left=h-gh;const tiers=h>30&&r.p(.6)?2:1;for(let t=0;t<tiers;t++){const hh=tiers===2?(t?left*.45:left*.55):left;b.box(X0,y,Z0,X1,y+hh,Z1,c,[1,sd,.7,lit],'xXzZ');b.box(X0-.18,y+hh,Z0-.18,X1+.18,y+hh+.5,Z1+.18,[c[0]*.6,c[1]*.6,c[2]*.6],[0,sd,.8],'xXyzZ');b.box(X0,y+hh+.2,Z0,X1,y+hh+.21,Z1,[.16,.16,.17],[0,0,.8],'Y');y+=hh;if(t<tiers-1){X0+=3;X1-=3;Z0+=3;Z1-=3;}}
  col(x0,0,z0,x1,tiers===2?gh+left*.55:h,z1);if(tiers===2)col(X0,0,Z0,X1,h,Z1);
  for(const s of 'NSEW'){const F=FACE(x0,z0,x1,z1,s);const st=sides.includes(s);
    if(st&&!o.noshop)shopFront(b,F,r,o.rich===undefined?.66:o.rich);
    // 실외기·관·홈통
    const na=Math.floor(F.L*h/(st?120:70));for(let i=0;i<na&&i<16;i++){const u=r.r(1,F.L-1),yy=gh+.6+Math.floor(r()*Math.max(1,(Math.min(h,30)-gh-2)/3.3))*3.3;fbox(b,F,u-.42,u+.42,yy,yy+.6,.02,.42,[.42,.42,.4],[8,r.i(0,255),.6,.8]);}
    if(r.p(.7)){const u=r.r(.3,F.L-.3);fbox(b,F,u-.07,u+.07,.2,Math.min(h,y),.02,.17,[.22,.2,.19],[8,r.i(0,255),.5,.9]);}
    if(st&&!o.noshop){const nv=Math.max(1,Math.round(F.L/6.5+r.r(-.6,1)));for(let i=0;i<nv;i++){const s2=r.pick(SIGN.v),w=r.r(.8,1.25),hh=w/s2.as;const y0=r.r(4.9,Math.max(5,Math.min(h-hh-1,13)));if(y0+hh<h)vsign(b,F,(i+.5)/nv*F.L+r.r(-1.5,1.5),y0,w,s2,r.r(.8,1.15),r);}
      if(h>18&&r.p(.6)){const s2=r.pick(SIGN.h);const hh=r.r(1.6,2.6),w=hh*s2.as;if(w<F.L-1)hsign(b,F,F.L/2,Math.min(h-4,r.r(12,20)),hh,s2,.5,1.25,r);}
      if(r.p(.4))for(let k=0;k<r.i(1,3);k++){const yy=gh+.2+k*3.3,u=r.r(2,F.L-4);fbox(b,F,u,u+2.6,yy,yy+.1,0,.95,[.2,.2,.21],[0,0,.7]);for(let q=0;q<=6;q++)fbox(b,F,u+q*.43,u+q*.43+.03,yy,yy+1,.92,.95,[.12,.12,.12],[8]);fbox(b,F,u,u+2.6,yy+.97,yy+1.02,.9,.96,[.12,.12,.12],[8]);if(r.p(.5)){const cc=r.pick([[.6,.55,.48],[.4,.14,.1],[.2,.3,.36]]);fquad(b,F,u+.5,u+1.3,yy+.1,yy+.95,.97,cc,[17,0,.8,0]);}}}}
  // 지붕
  const top=y;if(o.giwa||(!o.nogiwa&&h<44&&r.p(.34))){const e=1.6;b.box(X0+e,top,Z0+e,X1-e,top+3.4,Z1-e,[.62,.55,.44],[12,sd,.7,.03],'xXzZ');giwa(b,X0+e,Z0+e,X1-e,Z1-e,top+3.4,Math.min(X1-X0,Z1-Z0)*.26,1.5);col(X0+e,top,Z0+e,X1-e,top+5,Z1-e);if(r.p(.7))for(const q of[[X0+e,Z1-e],[X1-e,Z1-e],[X1-e,Z0+e],[X0+e,Z0+e]])lantern(b,[q[0]+(q[0]>x0+5?.8:-.8),top+2.9,q[1]+(q[1]>z0+5?.8:-.8)],.3,[1,.38,.14],.5,h<26?1.4:0,8);}
  else{const n=r.i(1,3);for(let i=0;i<n;i++){const x=r.r(X0+1.8,X1-1.8),z=r.r(Z0+1.8,Z1-1.8);if(r.p(.5)){b.cyl(x,z,top,top+2.6,1.1,1.1,[.26,.3,.3],[16,r.i(0,255),.5],12);col(x-1,top,z-1,x+1,top+2.6,z+1);}else{b.box(x-1.3,top,z-1,x+1.3,top+1.5,z+1,[.3,.3,.3],[8,r.i(0,255),.6,.7]);col(x-1.3,top,z-1,x+1.3,top+1.5,z+1);}}
    if(h>26){const x=(X0+X1)/2,z=(Z0+Z1)/2,a=r.r(5,12);b.rod([x,top,z],[x,top+a,z],.07,[.15,.15,.15],[8]);b.sph(x,top+a,z,.16,C.red,[9,240,.4,.9],1,6,4);L([x,top+a,z],14,C.red,2.4,{fl:.4,far:260});}}
}
function block(b,i,j,r){const B=blk(i,j);const m=4,x0=B.x0+m,z0=B.z0+m,x1=B.x1-m,z1=B.z1-m;const cd=Math.hypot(i-3,j-2.6);const H=()=>clamp(r.r(12,30)+Math.max(0,3.4-cd)*r.r(3,13)+(r.p(.14)?22:0),9,78);
  const al=r.r(2.6,3.6),mx=lerp(x0,x1,r.r(.4,.6)),mz=lerp(z0,z1,r.r(.4,.6));const k=r();
  if(k<.55){tower(b,x0,z0,mx-al/2,mz-al/2,H(),r,'NW');tower(b,mx+al/2,z0,x1,mz-al/2,H(),r,'NE');tower(b,x0,mz+al/2,mx-al/2,z1,H(),r,'SW');tower(b,mx+al/2,mz+al/2,x1,z1,H(),r,'SE');alley(b,x0,mz,x1,mz,r);alley(b,mx,z0,mx,z1,r);}
  else if(k<.8){tower(b,x0,z0,mx-al/2,z1,H(),r,'NSW');tower(b,mx+al/2,z0,x1,mz-al/2,H(),r,'NE');tower(b,mx+al/2,mz+al/2,x1,z1,H(),r,'SE');alley(b,mx,z0,mx,z1,r);alley(b,mx,mz,x1,mz,r);}
  else{tower(b,x0,z0,x1,mz-al/2,H(),r,'NEW');tower(b,x0,mz+al/2,mx-al/2,z1,H(),r,'SW');tower(b,mx+al/2,mz+al/2,x1,z1,H(),r,'SE');alley(b,x0,mz,x1,mz,r);alley(b,mx,mz,mx,z1,r);}}
function alley(b,xa,za,xb,zb,r){const n=5,ax=Math.abs(xb-xa)>1;for(let i=0;i<n;i++){const t=(i+.5)/n+r.r(-.06,.06),x=lerp(xa,xb,t),z=lerp(za,zb,t),s=r.p(.5)?1:-1,o=1.15*s;if(r.p(.7))lantern(b,[x+(ax?0:o),2.7,z+(ax?o:0)],.18,r.p(.7)?[1,.4,.15]:C.jade,.42,1.6,7.5);else if(r.p(.5))crate(b,x+(ax?0:o*.8),.15,z+(ax?o*.8:0),r.r(.5,.8),r);if(r.p(.5))cable(b,[x+(ax?0:-1.3),r.r(4,9),z+(ax?-1.3:0)],[x+(ax?1:1.3),r.r(4,9),z+(ax?1.3:1)],.3,.015,5);}W.poi.alleys=(W.poi.alleys||[]).concat([[lerp(xa,xb,.5),lerp(za,zb,.5)]]);}
