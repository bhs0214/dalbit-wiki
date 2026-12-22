// 노잣돈 · 애니풍 얼굴: 머리 모양, 가닥 머리카락, 그려 넣은 눈과 입
'use strict';
// 높이마다의 반너비, 앞, 뒤 (머리 가운데에서 잰 값, 미터)
const HT=[[-.108,0,.052,.040],[-.106,.012,.066,.028],[-.099,.0225,.0735,.012],[-.086,.0375,.0765,-.012],[-.066,.0545,.0775,-.04],[-.04,.0695,.0785,-.066],[-.008,.0775,.0785,-.09],[.025,.0795,.0815,-.104],[.06,.0805,.082,-.107],[.09,.0735,.0725,-.095],[.112,.057,.053,-.073],[.126,.035,.029,-.045],[.132,0,-.008,-.012]];
function htab(y){const T=HT;if(y<=T[0][0])return T[0].slice(1);if(y>=T[T.length-1][0])return T[T.length-1].slice(1);let i=0;while(y>T[i+1][0])i++;const a=T[Math.max(0,i-1)],b=T[i],c=T[i+1],d=T[Math.min(T.length-1,i+2)],h=c[0]-b[0],t=(y-b[0])/h;const o=[];
  for(let k=1;k<4;k++){const m=(c[k]-b[k])/h;let m0=(c[k]-a[k])/Math.max(1e-6,c[0]-a[0]),m1=(d[k]-b[k])/Math.max(1e-6,d[0]-b[0]);if(i===0)m0=m*2;if(i===T.length-2)m1=m*2.5;const t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*c[k]+(t3-t2)*h*m1);}return o;}
// 머리 겉의 한 점. u: 0 이 앞, + 가 왼쪽(x+). off: 겉에서 띄우기
function hp(u,y,off,jaw=1){const q=htab(y);const jw=y<-.02?lerp(1,jaw,sat((-.02-y)/.05)):1;const W=q[0]*jw,s=Math.sin(u),c=Math.cos(u),zc=(q[1]+q[2])/2,D=(q[1]-q[2])/2;const x=W*Math.sign(s)*Math.pow(Math.abs(s),.92),z=zc+D*Math.sign(c)*Math.pow(Math.abs(c),c>0?.84:.95);
  if(!off)return[x,y,z];const e=V.norm([s*1.05,Math.max(0,(y-.02)*9),c]);return[x+e[0]*off,y+e[1]*off,z+e[2]*off];}
const gau=(d,s)=>Math.exp(-(d*d)/(s*s));
class Head{
  constructor(B,o,hy,s){this.B=B;this.o=o;this.hy=hy;this.k=o.hs||(o.hood?1.13:1.21);this.lod=o.hh>.009?1:0;}
  P(p){const k=this.k;if(p[1]<-.02)p=[p[0],-.02+(p[1]+.02)*(this.o.cl||.78),p[2]];return[p[0]*k,this.hy-.1+(p[1]+.1)*k,p[2]*k];}
  put(p,n,c,m,bn,fx,fy){const B=this.B,q={c,m,bn,rigid:1};const i=B.vert(this.P(p),n,q,null);B.fv[i*2]=fx;B.fv[i*2+1]=fy;return i;}
  tri(a,b,c){const B=this.B,P=B.pos,N=B.nrm;const g=(A,i)=>[A[i*3],A[i*3+1],A[i*3+2]];const n=V.cross(V.sub(g(P,b),g(P,a)),V.sub(g(P,c),g(P,a)));const m=V.add(V.add(g(N,a),g(N,b)),g(N,c));if(V.dot(n,m)>=0)B.idx.push(a,b,c);else B.idx.push(a,c,b);}
  skull(sk,jaw){const nu=this.lod?30:60,nv=this.lod?26:52,id=[];
    const S=(u,y)=>{const p=hp(u,y,0,jaw);if(Math.cos(u)>0){const a=Math.abs(p[0]);const ny=y+.029;p[2]+=.0095*gau(p[0],.006)*gau(ny,ny>0?.013:.006);p[2]-=.0032*gau(a-.033,.017)*gau(y-.004,.016);p[2]+=.0022*gau(p[0],.013)*gau(y+.066,.011);p[2]-=.002*gau(p[0],.016)*gau(y+.079,.006);}return p;};
    for(let j=0;j<=nv;j++){const t=j/nv,y=-.108+.24*(.5-.5*Math.cos(Math.PI*lerp(t,.5+(t-.5)*.92,1)))/(1);const row=[];for(let i=0;i<=nu;i++){let a=i/nu*2-1;const u=Math.PI*(a*.62+a*a*a*.38);const p=S(u,y),e=.002;const pu=V.sub(S(u+e*4,y),S(u-e*4,y)),pv=V.sub(S(u,Math.min(.1319,y+e)),S(u,Math.max(-.1079,y-e)));let n=V.norm(V.cross(pv,pu));const el=V.norm([p[0]/.0066,(p[1]-.012)/.0142,(p[2]+.008)/.0088]);if(V.dot(n,el)<0)n=V.mul(n,-1);n=V.norm(V.lerp(n,el,Math.cos(u)>0?.72:.5));
        const back=Math.cos(u)<.12;row.push(this.put(p,n,sk,SKIN,3,back?0:sat(p[0]/.184+.5),back?0:sat((.092-p[1])/.2)));}id.push(row);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){this.tri(id[j][i],id[j][i+1],id[j+1][i]);this.tri(id[j][i+1],id[j+1][i+1],id[j+1][i]);}
    if(!this.o.noear)for(const g of[-1,1]){const R=[],a=8,b=6;for(let j=0;j<=b;j++){const v=j/b*Math.PI,r=[];for(let i=0;i<=a;i++){const w=i/a*TAU;const n=[Math.sin(v)*Math.cos(w),Math.cos(v),Math.sin(v)*Math.sin(w)];const dent=n[0]*g>.5?.6:1;r.push(this.put([g*(.0765+Math.max(0,n[2]*-.006))+n[0]*.0075*dent,-.012+n[1]*.0245-n[2]*.004,-.016+n[2]*.0135],V.norm([n[0]*1.6+g*.6,n[1],n[2]]),sk,SKIN,3,0,0));}R.push(r);}for(let j=0;j<b;j++)for(let i=0;i<a;i++){this.tri(R[j][i],R[j][i+1],R[j+1][i]);this.tri(R[j][i+1],R[j+1][i+1],R[j+1][i]);}}}
  // 두피: 머리선 위로만 살짝 뜬 껍데기
  cap(hr,off=.007,line){const nu=this.lod?26:44,nv=this.lod?14:22,id=[];line=line||(a=>a<.75?.079-.012*sstep(.35,.75,a):a<1.25?lerp(.067,.0,sstep(.75,1.25,a)):a<1.8?lerp(0,-.018,sstep(1.25,1.45,a)):lerp(-.018,-.062,sstep(1.8,2.3,a)));
    for(let j=0;j<=nv;j++){const row=[];for(let i=0;i<=nu;i++){const u=(i/nu*2-1)*Math.PI,y0=line(Math.abs(u)),y=y0+(.1318-y0)*Math.sin(j/nv*Math.PI/2);const o=j===0?-.004:off;const p=hp(u,y,o);if(j===nv)p[1]+=off;const n=V.norm([p[0]/.0066,(p[1]-.02)/.0125,(p[2]+.01)/.01]);const c=V.mul(hr,.93);row.push(this.put(p,n,c,.62,3,-2-(1-j/nv)*.9,.5+.5*Math.sin(u*23)));}id.push(row);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){this.tri(id[j][i],id[j][i+1],id[j+1][i]);this.tri(id[j][i+1],id[j+1][i+1],id[j+1][i]);}}
  // 머리 한 가닥. pts: [u,y,off] 나 {p:[x,y,z]}. w 너비, th 두께, o.blunt 끝을 자르듯, o.sw 흔들림
  lock(pts,w,th,hr,o={}){const C=pts.map(q=>q.p?q.p:q[1]<0&&!o.hug?(()=>{const p=hp(q[0],0,q[2]);p[1]=q[1];return p;})():hp(q[0],q[1],q[2]));const n=o.n||(this.lod?6:11),m=this.lod?5:7;const cr=(t)=>{const f=t*(C.length-1),i=Math.min(C.length-2,Math.floor(f)),x=f-i;const a=C[Math.max(0,i-1)],b=C[i],c=C[i+1],d=C[Math.min(C.length-1,i+2)];return[0,1,2].map(k=>.5*((2*b[k])+(-a[k]+c[k])*x+(2*a[k]-5*b[k]+4*c[k]-d[k])*x*x+(-a[k]+3*b[k]-3*c[k]+d[k])*x*x*x));};
    const sd=Math.abs(Math.sin(pts.length*7.1+w*913+(C[0][0]+C[C.length-1][0])*517))%1,col=V.mul(hr,.95+.09*sd),sdi=Math.floor(sd*9);const id=[];
    for(let j=0;j<=n;j++){const t=j/n,p=cr(t),q=cr(Math.min(1,t+.03)),r=cr(Math.max(0,t-.03));const T=V.norm(V.sub(q,r));let O=V.norm([p[0]*1.1,Math.max(.0,(p[1]-.03))*1.4,p[2]+.012]);O=V.norm(V.mad(O,T,-V.dot(O,T)));const X=V.norm(V.cross(T,O));
      let ww=o.blunt?(.72+.28*sstep(0,.3,t))*(1-.35*sstep(.9,1,t)):(.55+.45*sstep(0,.3,t))*Math.pow(Math.max(0,1-Math.pow(t,1.75)),.95);ww=Math.max(ww,j===n?(o.blunt?.55:.02):.02)*w*.5;const hh=th*(o.blunt?1:Math.min(1,ww/(w*.5)*1.4))*.5;const row=[];
      for(let i=0;i<=m;i++){const a=i/m*TAU,cx=Math.cos(a),sy=Math.sin(a);const y=sy>0?sy*hh*1.25:sy*hh*.7;const v=V.add(V.mad(p,X,cx*ww),V.mul(O,y));const N=V.norm(V.add(V.mul(V.norm([p[0],Math.max(0,p[1]-.02),p[2]+.015]),.62),V.add(V.mul(X,cx*.62),V.mul(O,sy*.35))));const s=o.sw?t*t*o.sw:0;row.push(this.put(v,N,col,.62,s>.02?[[3,1-s],[13,s]]:3,-2-(o.t0||0)-t*(1-(o.t0||0))*.95,sdi+.5+cx*.47));}id.push(row);}
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){this.tri(id[j][i],id[j][i+1],id[j+1][i]);this.tri(id[j][i+1],id[j+1][i+1],id[j+1][i]);}
    const e=this.put(cr(1),V.norm(V.sub(cr(1),cr(.9))),col,.62,3,-2.9,sdi+.5);for(let i=0;i<m;i++)this.tri(id[n][i],id[n][i+1],e);}
  ball(c,r,col,m=.62){const R=[],a=this.lod?10:16,b=this.lod?7:11;for(let j=0;j<=b;j++){const v=j/b*Math.PI,q=[];for(let i=0;i<=a;i++){const w=i/a*TAU,n=[Math.sin(v)*Math.cos(w),Math.cos(v),Math.sin(v)*Math.sin(w)];q.push(this.put([c[0]+n[0]*r[0],c[1]+n[1]*r[1],c[2]+n[2]*r[2]],n,col,m,3,-2-j/b*.8,.5+.5*Math.sin(w*9)));}R.push(q);}for(let j=0;j<b;j++)for(let i=0;i<a;i++){this.tri(R[j][i],R[j][i+1],R[j+1][i]);this.tri(R[j][i+1],R[j+1][i+1],R[j+1][i]);}}
  rod(a,b,r,col,m=LEATHER){const T=V.norm(V.sub(b,a)),X=V.norm(V.cross(T,Math.abs(T[1])>.9?[1,0,0]:[0,1,0])),Y=V.cross(T,X),I=[];for(const p of[a,b]){const q=[];for(let i=0;i<=6;i++){const w=i/6*TAU,n=V.add(V.mul(X,Math.cos(w)),V.mul(Y,Math.sin(w)));q.push(this.put(V.mad(p,n,r),n,col,m,3,0,0));}I.push(q);}for(let i=0;i<6;i++){this.tri(I[0][i],I[0][i+1],I[1][i]);this.tri(I[0][i+1],I[1][i+1],I[1][i]);}}
  hair(st,hr,o){const L=(p,w,t,q)=>this.lock(p,w,t,q&&q.col||hr,q);const rs=RNG(o.seed||7);const j=(a)=>(rs()-.5)*2*a;const D=this.lod?.7:1;
    // 앞머리: u 자리마다 끝 높이를 달리
    const bangs=(ends,o2={})=>{for(const[u0,u1,y,w]of ends)L([[u0*.55,.124,.006],[lerp(u0,u1,.35),.1,.0165],[lerp(u0,u1,.75),.066,.0185],[u1,y,.0125]],(w||.034)*1.14,.013,{t0:.08,...o2});};
    const crown=(n,y,off,w,flip=0)=>{for(let i=0;i<n;i++){const u=1.05+(TAU-2.1)*(i+.5)/n+j(.06),v=u>Math.PI?u-TAU:u;L([[v,.129,.004],[v,.095,.018],[v,.04,.021+flip*.2],[v+j(.08),y+j(.012),off+flip]],w,.016,{hug:y>-.07,sw:y<-.1?.5:0});}};
    if(st==='short'){this.cap(hr,.009);bangs([[-.98,-1.16,.0,.034],[-.68,-.9,.02,.038],[-.4,-.46,.008,.036],[-.16,-.3,.026,.03],[.02,.12,.004,.036],[.3,.36,.028,.032],[.52,.72,.01,.038],[.84,1.08,.0,.034]]);crown(Math.round(13*D),-.05,.008,.046);
      for(const g of[-1,1]){L([[g*1.1,.1,.012],[g*1.24,.05,.016],[g*1.32,.0,.011],[g*1.26,-.036,.006]],.026,.012,{hug:1});L([[g*.5,.13,.006],[g*.9,.1,.018],[g*1.3,.06,.026],[g*1.5,.03,.036]],.036,.014,{hug:1});}
      const n=Math.round(17*D);for(let i=0;i<n;i++){const u=(i+.5)/n*TAU-Math.PI+j(.2),a=Math.abs(u),e=a<1?.075:.035;L([{p:[Math.sin(u)*.012,.137,-.02+Math.cos(u)*.012]},[u,.122,.013],[u+j(.12),lerp(.122,e,.6),.02],[u+j(.22),e+j(.014),.02+rs()*.012]],.034,.013,{hug:1});}}
    if(st==='long'){this.cap(hr);bangs([[-.62,-.95,.018,.036],[-.36,-.62,.03,.036],[-.1,-.3,.022,.034],[.1,.02,.034,.03],[.26,.34,.022,.034],[.5,.66,.03,.036],[.7,.98,.016,.036]]);
      for(const g of[-1,1]){L([[g*1.0,.1,.012],[g*1.12,.05,.019],[g*1.12,-.02,.02],[g*1.06,-.1,.018],[g*1.0,-.19,.024]],.034,.016,{sw:.5});L([[g*1.25,.1,.012],[g*1.35,.04,.021],[g*1.38,-.06,.024],[g*1.3,-.16,.026],[g*1.24,-.25,.03]],.044,.02,{sw:.5});}
      const n=Math.round(13*D);for(let i=0;i<n;i++){const u=1.45+(TAU-2.9)*(i+.5)/n,v=u>Math.PI?u-TAU:u;L([[v,.129,.004],[v,.09,.018],[v,.02,.022],[v,-.08,.018],[v+j(.05),-.19,.018],[v+j(.08),-.3+j(.025),.026]],.05,.022,{sw:.6});}}
    if(st==='bun'){this.cap(hr,.009);bangs([[-.2,-.62,.03,.036],[-.05,-.95,.012,.038],[-.34,-.36,.036,.03],[.12,-.04,.04,.028],[.22,.5,.03,.034],[.36,.88,.008,.038]]);
      for(const g of[-1,1]){L([[g*1.02,.09,.012],[g*1.16,.04,.017],[g*1.16,-.03,.013],[g*1.05,-.088,.018]],.022,.011,{sw:.35});L([[g*1.2,.06,.01],[g*1.32,.02,.015],[g*1.3,-.05,.012]],.015,.009,{sw:.3});}
      const n=Math.round(16*D);for(let i=0;i<n;i++){const u=1.0+(TAU-2)*(i+.5)/n,v=u>Math.PI?u-TAU:u;const y0=Math.abs(v)<1.4?.03:-.05;L([[v,y0,.004],[lerp(v,Math.sign(v)*Math.PI,.35),lerp(y0,.1,.5),.016],{p:[Math.sin(v)*.02,.108,-.088]}],.036,.013,{blunt:1});}
      this.ball([0,.122,-.098],[.047,.043,.043],hr);for(let i=0;i<7;i++){const a=i/7*TAU;L([{p:[Math.cos(a)*.02,.122+Math.sin(a)*.02,-.146]},{p:[Math.cos(a+.7)*.043,.122+Math.sin(a+.7)*.04,-.118]},{p:[Math.cos(a+1.3)*.047,.122+Math.sin(a+1.3)*.043,-.084]}],.026,.014,{blunt:1,n:6});}
      this.rod([-.088,.152,-.09],[.09,.108,-.1],.0032,[.74,.5,.2]);this.ball([.094,.107,-.1],[.009,.009,.009],[.8,.16,.1],LEATHER);}
    if(st==='bob'){this.cap(hr);bangs([[-.78,-.9,.018,.032],[-.52,-.6,.02,.032],[-.26,-.3,.021,.032],[0,0,.022,.032],[.26,.3,.021,.032],[.52,.6,.02,.032],[.78,.9,.018,.032]],{blunt:1});
      const n=Math.round(17*D);for(let i=0;i<n;i++){const u=1.02+(TAU-2.04)*(i+.5)/n,v=u>Math.PI?u-TAU:u;L([[v,.128,.004],[v,.09,.017],[v,.02,.025],[v,-.05,.026],[v*(Math.abs(v)<1.6?.93:1),-.098,.013]],.046,.02,{blunt:1,sw:.25});}}
    if(st==='top'){this.cap(hr,.008);const n=Math.round(20*D);for(let i=0;i<n;i++){const v=(i+.5)/n*TAU-Math.PI,a=Math.abs(v);const y0=a<.8?.077:a<1.4?.03:-.05;L([[v,y0,.003],[v,lerp(y0,.128,.55),.015],{p:[Math.sin(v)*.02,.144,-.02+Math.cos(v)*.018]}],a<1?.03:.042,.011,{blunt:1});}
      this.ball([0,.166,-.02],[.024,.03,.024],hr);this.rod([-.012,.146,-.02],[.012,.146,-.02],.027,[.3,.2,.1]);
      bangs([[-.12,-.42,.028,.016],[.14,.5,.018,.018],[.05,.2,.045,.012]]);for(const g of[-1,1])L([[g*1.16,.05,.006],[g*1.2,.0,.012],[g*1.1,-.055,.012]],.015,.008,{hug:1});}
    // ── 받은 그림을 보고 만든 머리 여섯 ──
    const wrap=(n,u0,ys,offs,w,th,q)=>{for(let i=0;i<9;i++){const a=i/9*TAU;L([{p:[Math.sin(a+2.6)*.012,.142,-.016+Math.cos(a+2.6)*.012]},{p:[Math.sin(a)*.03,.1435,-.018+Math.cos(a)*.03]},{p:[Math.sin(a)*.066,.128,-.02+Math.cos(a)*.07]}],.05,.012,{t0:.02});}for(let i=0;i<n;i++){const u=u0+(TAU-u0*2)*(i+.5)/n,v=u>Math.PI?u-TAU:u;L([[v,.129,.004],...ys.map((y,k)=>[v+j(.05),y+(k===ys.length-1?j(.03):0),offs[k]])],w,th,q);}};
    const flower=(c,r,col)=>{const g=Math.sign(c[0]);for(let k=0;k<3;k++){const m=[6,5,3][k],q=r*[.62,.4,.17][k],z=r*[.5,.62,.5][k];for(let i=0;i<m;i++){const a=i/m*TAU+k*.6;this.ball([c[0]+g*k*r*.26,c[1]+Math.sin(a)*q,c[2]+Math.cos(a)*q],[r*.17,z*.8,z*.8],V.mul(col,1+k*.55));}}};
    const tassel=(p,len,col,r=.0065)=>{this.ball([p[0],p[1]-.006,p[2]],[r,r,r],[.12,.09,.1],LEATHER);this.ball([p[0],p[1]-.02,p[2]],[r*1.15,r*1.15,r*1.15],col,LEATHER);for(let i=0;i<5;i++){const a=i/5*TAU;L([{p:[p[0],p[1]-.024,p[2]]},{p:[p[0]+Math.cos(a)*r,p[1]-.03-len*.5,p[2]+Math.sin(a)*r]},{p:[p[0]+Math.cos(a)*r*.9,p[1]-.03-len,p[2]+Math.sin(a)*r]}],r*1.5,r*1.2,{blunt:1,n:4,sw:.6,col});}};
    if(st==='nabun'){ // 틀어 올린 머리, 붉은 구슬 비녀, 가슴까지 내린 옆머리
      this.cap(hr,.011);bangs([[.02,-.3,.03,.036],[-.02,-.62,.008,.042],[-.14,-.92,-.012,.042],[.12,.3,.042,.032],[.14,.62,.024,.04],[.26,.96,.0,.04]]);L([[.03,.128,.008],[.0,.106,.021],[-.1,.07,.024],[-.2,.026,.017]],.018,.01);
      for(const g of[-1,1]){L([[g*.95,.105,.014],[g*1.12,.05,.021],[g*1.13,-.03,.02],[g*1.02,-.12,.022],[g*.94,-.22,.032],[g*.9,-.3,.036]],.034,.015,{sw:.4});L([[g*1.2,.07,.012],[g*1.28,.0,.02],[g*1.22,-.09,.024],[g*1.12,-.17,.03]],.018,.01,{sw:.4});}
      const n=Math.round(18*D);for(let i=0;i<n;i++){const u=1.0+(TAU-2)*(i+.5)/n,v=u>Math.PI?u-TAU:u,a=Math.abs(v),y0=a<1.4?.03:-.055;L([[v,y0,.004],[lerp(v,Math.sign(v)*Math.PI,.3),lerp(y0,.11,.5),.02],{p:[Math.sin(v)*.02,.128,-.074]}],.038,.014,{blunt:1});}
      for(let i=0;i<9;i++){const a=(i-4)*.32;L([{p:[Math.sin(a)*.07,-.045,-.09]},{p:[Math.sin(a+.25)*.075,-.07,-.112]},{p:[Math.sin(a+.6)*.055,-.088,-.1]}],.034,.018,{blunt:1,n:6});}
      this.ball([0,.143,-.086],[.044,.036,.042],hr);for(let i=0;i<8;i++){const a=i/8*TAU;L([{p:[Math.cos(a)*.022,.176,-.086+Math.sin(a)*.02]},{p:[Math.cos(a+.8)*.048,.156,-.086+Math.sin(a+.8)*.045]},{p:[Math.cos(a+1.6)*.043,.122,-.086+Math.sin(a+1.6)*.04]}],.03,.016,{blunt:1,n:6});}
      for(let i=0;i<Math.round(13*D);i++){const a=i/13*TAU+j(.2),r=.05+rs()*.04,h=.018+rs()*.05;L([{p:[Math.cos(a)*.012,.168,-.09+Math.sin(a)*.012]},{p:[Math.cos(a)*r*.55,.186+h*.5,-.095+Math.sin(a)*r*.5]},{p:[Math.cos(a+.3)*r*1.15,.168+h,-.1+Math.sin(a+.3)*r]}],.02,.01);}
      const jade=[.16,.52,.44],red=[.8,.09,.1];for(const[h,x]of[[.152,.128],[.128,.122]]){this.rod([-.05,h-.02,-.09],[x,h+(h>.14?.028:.004),-.062],.0042,jade);this.ball([x+.004,h+(h>.14?.03:.004),-.061],[.0105,.0105,.0105],red,LEATHER);this.ball([.052,h,-.08],[.0075,.0075,.0075],red,LEATHER);}tassel([.126,.122,-.061],.062,red);}
    if(st==='twin'){ // 양쪽으로 말아 올린 머리에 검은 장미, 허리까지 긴 머리
      this.cap(hr,.011);bangs([[.05,-.24,.03,.034],[.0,-.55,.012,.04],[-.12,-.86,-.004,.04],[.1,.28,.034,.034],[.16,.58,.008,.042],[.3,.9,-.006,.04]]);L([[.06,.128,.01],[.06,.1,.024],[.0,.06,.024],[-.08,.004,.016]],.022,.011);
      for(const g of[-1,1]){L([[g*.95,.105,.014],[g*1.13,.05,.022],[g*1.15,-.04,.022],[g*1.06,-.13,.026],[g*1.02,-.24,.034]],.032,.015,{sw:.45});L([[g*1.25,.08,.012],[g*1.36,.0,.024],[g*1.36,-.1,.03],[g*1.28,-.2,.036],[g*1.3,-.32,.044]],.044,.02,{sw:.5});
        const C=[g*.094,.128,-.05];this.ball(C,[.042,.042,.042],hr);for(let i=0;i<9;i++){const a=i/9*TAU;L([{p:[C[0]+g*.041,C[1]+Math.sin(a)*.008,C[2]+Math.cos(a)*.008]},{p:[C[0]+g*.029,C[1]+Math.sin(a+.7)*.036,C[2]+Math.cos(a+.7)*.036]},{p:[C[0]-g*.006,C[1]+Math.sin(a+1.4)*.043,C[2]+Math.cos(a+1.4)*.043]}],.024,.013,{blunt:1,n:6});}
        flower([g*.112,.1,.014],.034,[.1,.09,.12]);for(const q of[0,1])L([{p:[g*.112,.08,.008]},{p:[g*(.128+q*.012),.03,.0-q*.014]},{p:[g*(.12+q*.02),-.04-q*.03,-.006-q*.022]}],.013,.004,{sw:.4,col:[.13,.42,.38]});}
      for(let i=0;i<18;i++){const f=t=>hp(lerp(-1.25,1.25,t),.094+.016*Math.cos((t-.5)*3),.0215);this.rod(f(i/18),f((i+1)/18),.0034,[.15,.5,.45]);}
      wrap(Math.round(15*D),1.35,[.09,.02,-.09,-.2,-.32,-.47],[.02,.027,.028,.034,.042,.05],.054,.024,{sw:.55});}
    if(st==='wolf'){ // 어깨에 닿는 단발, 한쪽으로 넘긴 앞머리
      this.cap(hr,.012);bangs([[-.1,-.95,.0,.044],[-.05,-.7,.022,.042],[.02,-.42,.03,.042],[.1,-.12,.034,.04],[.2,.16,.024,.042],[.28,.48,.008,.044],[.42,.82,-.004,.042]]);
      for(const g of[-1,1]){L([[g*.8,.121,.006],[g*.98,.095,.019],[g*1.1,.05,.025],[g*1.12,-.03,.025],[g*1.0,-.1,.02],[g*.9,-.135,.022]],.036,.017,{sw:.3});L([[g*1.1,.122,.006],[g*1.27,.092,.02],[g*1.33,.03,.03],[g*1.35,-.06,.032],[g*1.25,-.125,.022],[g*1.2,-.165,.034]],.046,.02,{sw:.3});}
      wrap(Math.round(16*D),1.3,[.09,.02,-.06,-.125,-.175],[.02,.031,.032,.022,.04],.05,.022,{sw:.3});L([[.2,.128,.012],[.1,.1,.027],[-.02,.075,.027]],.014,.008);}
    if(st==='hime'){ // 일자 앞머리, 턱에서 자른 옆머리, 흰 가닥
      const wh=o.streak||[.86,.84,.78];this.cap(hr,.01);bangs([[-.8,-.9,.012,.036],[-.55,-.62,.015,.036],[-.3,-.34,.017,.036],[-.05,-.06,.017,.036],[.44,.5,.016,.036],[.7,.78,.013,.036]],{blunt:1});L([[.1,.127,.008],[.15,.1,.0185],[.18,.066,.0205],[.21,.016,.0145]],.03,.014,{blunt:1,col:wh});L([[-.3,.125,.01],[-.34,.1,.021],[-.37,.06,.022],[-.38,.014,.016]],.008,.008,{blunt:1,col:wh});
      for(const g of[-1,1]){L([[g*.92,.1,.012],[g*1.08,.05,.02],[g*1.08,-.02,.02],[g*1.0,-.078,.016]],.036,.015,{blunt:1});L([[g*1.18,.1,.012],[g*1.26,.04,.024],[g*1.26,-.06,.026],[g*1.16,-.17,.03],[g*1.1,-.29,.036]],.034,.017,{sw:.4,blunt:1,col:g>0?wh:hr});L([[g*1.4,.1,.012],[g*1.46,.02,.026],[g*1.44,-.1,.03],[g*1.36,-.22,.036],[g*1.32,-.34,.042]],.042,.019,{sw:.5,blunt:1});}
      wrap(Math.round(14*D),1.5,[.09,.02,-.09,-.2,-.31,-.41],[.018,.024,.026,.032,.038,.044],.052,.022,{sw:.5,blunt:1});}
    if(st==='half'){ // 반은 달빛, 반은 먹빛. 한쪽만 길게 내린 머리
      const mo=o.moon||[.84,.85,.9],cl=g=>g>0?mo:hr;this.cap(hr,.011);bangs([[-.12,-.98,-.004,.04],[-.08,-.7,.014,.04],[-.04,-.42,.02,.038],[.0,-.14,.026,.036]]);bangs([[.02,.14,.018,.038],[.06,.42,.01,.04],[.1,.72,-.004,.042],[.2,1.0,-.02,.042]],{col:mo});
      L([[-1.08,.1,.013],[-1.2,.05,.021],[-1.2,-.02,.018],[-1.1,-.07,.018]],.032,.014,{hug:1});
      L([[.95,.1,.013],[1.1,.05,.022],[1.12,-.04,.024],[1.02,-.15,.028],[.96,-.29,.036]],.036,.016,{sw:.45,col:mo});L([[1.25,.1,.013],[1.34,.03,.027],[1.36,-.08,.031],[1.28,-.2,.036],[1.24,-.34,.044]],.044,.019,{sw:.5,col:mo});
      const n=Math.round(15*D);for(let i=0;i<n;i++){const u=1.35+(TAU-2.7)*(i+.5)/n,v=u>Math.PI?u-TAU:u,q=v>0?sat((v-1.35)/1.8):1;const e=lerp(-.3,-.095,Math.sqrt(q));L([[v,.127,.007],[v,.085,.022],[v,.02,.031],[v+j(.05),lerp(.02,e,.6),.026],[v+j(.08),e+j(.012),.03]],.054,.021,{sw:e<-.15?.4:0,col:cl(v)});}
      for(let i=0;i<Math.round(12*D);i++){const a=(i+.5)/12*TAU-Math.PI;L([{p:[Math.sin(a)*.008,.139,-.02+Math.cos(a)*.008]},[a,.124,.012],[a+j(.1),.09,.021],[a+j(.15),.055+j(.012),.022]],.044,.013,{hug:1,col:cl(a)});}
      this.rod([.076,-.03,-.008],[.078,-.062,-.008],.0011,[.7,.72,.78]);this.ball([.0785,-.07,-.008],[.0035,.0085,.0085],[.86,.87,.9],LEATHER);}
    if(st==='spiky'){ // 바깥으로 뻗치는 짧은 머리
      this.cap(hr,.013);bangs([[.1,-.98,-.018,.04],[.0,-.72,.004,.042],[.05,-.44,.0,.038],[.1,-.16,.02,.036],[.16,.14,.006,.034],[.2,.42,.024,.038],[.3,.7,.004,.04],[.5,1.02,-.016,.038]]);
      for(const g of[-1,1]){L([[g*1.0,.1,.014],[g*1.16,.05,.026],[g*1.2,-.01,.022],[g*1.12,-.058,.022]],.03,.014,{hug:1});L([[g*1.2,.09,.016],[g*1.36,.04,.032],[g*1.5,.0,.044],[g*1.56,-.012,.07]],.036,.016,{hug:1});}
      for(const[y0,y1,m,of]of[[.09,.045,9,.075],[.05,-.005,10,.082],[.005,-.055,10,.072],[-.035,-.1,9,.045]])for(let i=0;i<m;i++){const u=1.42+(TAU-2.84)*(i+.5)/m,v=(u>Math.PI?u-TAU:u)+j(.07),d=Math.sign(v);L([[v,Math.min(.128,y0+.055),.012],[v+d*.06,y0+.014,.03],[v+d*.14,(y0+y1)/2-.004,.04],[v+d*.24,y1+.004+j(.01),of+j(.014)]],.068,.02,{hug:1});}
      for(let i=0;i<Math.round(11*D);i++){const a=i/11*TAU+j(.2);L([{p:[Math.sin(a)*.01,.14,-.02]},{p:[Math.sin(a)*.045,.142,-.022+Math.cos(a)*.045]},{p:[Math.sin(a+.2)*.085,.112+rs()*.016,-.026+Math.cos(a+.2)*.085]}],.034,.014);}L([{p:[0,.138,-.02]},{p:[.012,.176,-.03]},{p:[.04,.182,-.012]},{p:[.056,.164,.0]}],.012,.007);}
    if(st==='veil'){ // 눈을 스치는 앞머리와 허리까지 늘어진 검은 머리, 보랏빛 술 귀걸이
      this.cap(hr,.011);bangs([[-.82,-1.02,-.012,.034],[-.55,-.74,.006,.036],[-.32,-.46,-.002,.034],[-.12,-.2,.012,.032],[.05,.0,.002,.03],[.2,.26,.014,.032],[.4,.52,.0,.034],[.62,.8,.008,.036],[.84,1.04,-.014,.034]]);
      for(const g of[-1,1]){L([[g*.95,.1,.012],[g*1.1,.05,.021],[g*1.12,-.04,.022],[g*1.04,-.14,.028],[g*.98,-.26,.036]],.03,.014,{sw:.45});L([[g*1.25,.1,.012],[g*1.34,.03,.026],[g*1.36,-.09,.032],[g*1.26,-.21,.04],[g*1.26,-.38,.052]],.044,.02,{sw:.55});
        const E=[g*.082,-.042,-.008];this.rod([E[0],-.03,E[2]],[E[0]+g*.004,-.05,E[2]],.0014,[.7,.55,.3]);for(const[x,y]of[[0,.009],[0,-.009],[.007,0],[-.007,0]])this.ball([E[0]+g*.004,-.057+y,E[2]+x],[.0022,.0045,.0045],[.74,.58,.32],LEATHER);tassel([E[0]+g*.005,-.062,E[2]],.05,[.38,.24,.56],.0045);}
      wrap(Math.round(16*D),1.35,[.09,.02,-.09,-.21,-.34,-.5],[.02,.026,.028,.036,.044,.054],.052,.022,{sw:.6});}
    if(st==='under'){bangs([[-.62,-.8,.02,.036],[-.36,-.46,.03,.036],[-.08,-.16,.016,.036],[.16,.18,.032,.034],[.4,.46,.018,.036],[.66,.8,.026,.036]]);for(const g of[-1,1])L([[g*1.0,.09,.008],[g*1.08,.04,.012],[g*1.04,-.03,.01],[g*.98,-.075,.012]],.026,.012);}
  }
}
// 얼굴 그림. 가로 네 칸: 위쪽(눈) 0 뜬눈 1 감은눈 2 반쯤 3 크게 / 아래쪽(입) 0 다문 1 조금 2 크게 3 웃는
function faceAtlas(){const C=MOB?RUN.lite>1?160:256:512,x=document.createElement('canvas').getContext('2d');x.canvas.width=C*5;x.canvas.height=C*13;
  // i 눈동자(어두움·가운데·밝음), b 눈썹·속눈썹, w 반너비, h 높이, t 눈꼬리, l 속눈썹 길이, bl 볼 홍조, by 눈썹 높이, ba 눈썹 기울기, bw 눈썹 두께, m 입 너비
  // sh 눈두덩 빛깔, lp 입술 빛깔, dr 눈꺼풀 내려앉음, nb 콧등 홍조, sk 한쪽만 올라간 웃음
  const F=[{i:['#1d1a22','#4a4652','#9d98a6'],b:'#241a18',w:14.4,h:7,t:1.2,ro:2,l:.32,by:16.6,ba:1.6,bw:3.7,m:10.4},
    // 1 하루: 보랏빛 눈, 치켜 올라간 짙은 눈썹, 눈가의 붉은 기
    {i:['#2c1840','#7d55a8','#e2c4f4'],b:'#1c1220',w:16.8,h:11.8,t:3.2,ro:4,l:1.35,bl:.42,by:20.6,ba:1,bw:2,m:8,sh:'rgba(196,72,92,.42)',lp:'rgba(214,96,98,.55)'},
    // 2 저울: 일자 앞머리 아래 내리깐 금빛 눈
    {i:['#4a2a04','#c08a18','#ffe68a'],b:'#14161e',w:16.8,h:11,t:2.6,ro:3,l:1.45,bl:.26,by:20.4,ba:-.4,bw:1.6,m:8,dr:.32,sh:'rgba(120,52,70,.5)',lp:'rgba(176,64,62,.8)',gl:1},
    // 3 소이: 옅은 하늘빛 둥근 눈, 처진 눈썹
    {i:['#4c6c86','#94bcd2','#e8f8ff'],b:'#3a3550',w:15.4,h:13.4,t:-2,ro:-5,l:.85,bl:.34,by:24,ba:-3.6,bw:1.8,m:5.6,dn:1},
    // 4 빈손: 은빛 머리, 날 선 보랏빛 눈, 흉터
    {i:['#2e1250','#7a3cc0','#dcb0ff'],b:'#4a4456',w:15.4,h:5.9,t:2.6,ro:5,l:.3,by:14.4,ba:4.4,bw:4.2,m:11,sc:1,dn:1},
    // 5 무영: 앞머리 그늘 아래 반쯤 감은 보랏빛 눈
    {i:['#2a1c44','#6e58a4','#cbb8f0'],b:'#141018',w:16,h:7,t:1.6,ro:4,l:.38,by:15.6,ba:2.4,bw:3.7,m:10.2,dr:.22,dn:1,sh:'rgba(92,60,120,.36)'},
    {i:['#2a160c','#6d4426','#c79a63'],b:'#33221a',w:14,h:7.8,t:.4,l:.34,by:18,ba:.2,bw:3.6,m:10.6},
    // 7 셈이: 금빛 눈, 한쪽만 올라가는 웃음
    {i:['#6a3c04','#dc9c12','#fff08c'],b:'#6a4620',w:16.6,h:12,t:3,ro:5,l:1.4,bl:.5,by:21,ba:.8,bw:1.7,m:9.4,sk:1,dr:.3,sh:'rgba(226,120,84,.34)',lp:'rgba(226,104,96,.5)'},
    // 8, 9 덤비는 사람: 눈썹이 안쪽으로 처지고 눈이 가늘다
    {i:['#17110f','#4a3222','#8e6b48'],b:'#120d0c',w:14.8,h:5.4,t:3,ro:7,l:.45,by:12,ba:6,bw:3.6,m:12,dn:1},
    {i:['#14181c','#3c4a50','#8b9a98'],b:'#171214',w:15.2,h:6.4,t:3,ro:7,l:.55,by:13,ba:5.4,bw:3.2,m:10.5,dn:1},
    // 10 초록 눈에 붉은 눈꼬리, 11 붉은 눈
    {i:['#0c4a34','#3fae7c','#c8ffe2'],b:'#22142c',w:16,h:13.4,t:2.6,l:1.35,bl:.4,by:23.5,ba:-.6,bw:2.1,m:7.6,red:1,sh:'rgba(214,60,60,.4)',lp:'rgba(200,44,50,.85)'},
    {i:['#4a0a0c','#b8322a','#ff9c86'],b:'#4a3a40',w:15.4,h:11.6,t:2,l:1.1,bl:.3,by:22,ba:.2,bw:2,m:8.6,sm:1},
    // 12 반달: 달빛 같은 잿빛 눈. 어느 쪽으로도 읽히지 않게 가운데 값으로
    {i:['#2b3038','#8791a0','#f2f5fa'],b:'#2c2c36',w:15.6,h:9.4,t:1.8,ro:2,l:.72,bl:.14,by:18.8,ba:.4,bw:2.5,m:8.8,dr:.12,sm:1}];
  const E=34.5,EY=5;
  const dims=(f,st)=>{const HU=(4.6+f.h*1.32)*(1-(st===3?0:f.dr||0)*.72)*(st===2?.62:st===3?1.1:1),Lo=(3+f.h*.72)*(st===2?.86:1);return{W:f.w*1.27,HU,Lo};};
  const irisR=f=>{const d=dims({...f,dr:0},0);return{RX:Math.min(14.6,d.W*.45+4.6),RY:(d.HU+d.Lo)*.545,CY:(d.Lo-d.HU)*.5+.6};};
  F.forEach((f,row)=>{for(let st=0;st<5;st++){x.save();x.beginPath();x.rect(st*C+2,row*C+2,C-4,C-4);x.clip();x.translate(st*C+C/2,row*C);x.scale(C/184,C/200);x.translate(0,92);x.lineCap='round';x.lineJoin='round';
    // 다섯째 칸: 눈동자만 (눈길에 따라 움직인다)
    if(st===4){for(const g of[-1,1]){x.save();x.translate(g*E,EY);let gr;const{RX,RY,CY}=irisR(f);const el=(a,b,rx,ry,c,al=1)=>{x.globalAlpha=al;x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill();x.globalAlpha=1;};
        const X0=-g*.8;gr=x.createLinearGradient(0,CY-RY,0,CY+RY);gr.addColorStop(0,f.i[0]);gr.addColorStop(.3,f.i[0]);gr.addColorStop(.58,f.i[1]);gr.addColorStop(1,f.i[2]);el(X0,CY,RX,RY,gr);
        x.save();x.beginPath();x.ellipse(X0,CY,RX,RY,0,0,7);x.clip();
        el(X0,CY+RY*.66,RX*.78,RY*.42,f.i[2],.62);el(X0,CY+RY*.8,RX*.5,RY*.2,'#ffffff',.38);
        x.strokeStyle=f.i[1];x.globalAlpha=.55;x.lineWidth=1;for(let q=0;q<15;q++){const a=.25+q/14*(Math.PI-.5);x.beginPath();x.moveTo(X0+Math.cos(a)*RX*.5,CY+Math.sin(a)*RY*.5);x.lineTo(X0+Math.cos(a)*RX*(q%2?.8:.92),CY+Math.sin(a)*RY*(q%2?.8:.92));x.stroke();}x.globalAlpha=1;
        el(X0,CY-RY*.02,RX*.47,RY*.47,f.i[0]);el(X0,CY-RY*.05,RX*.36,RY*.38,'#0d0710',.92);
        gr=x.createLinearGradient(0,CY-RY,0,CY-RY*.25);gr.addColorStop(0,'rgba(16,8,24,.72)');gr.addColorStop(1,'rgba(16,8,24,0)');x.fillStyle=gr;x.fillRect(-30,CY-RY,60,RY);x.restore();
        x.strokeStyle=f.i[0];x.lineWidth=2.1;x.beginPath();x.ellipse(X0,CY,RX-.9,RY-.9,0,0,7);x.stroke();
        // 빛 받은 자리: 두 눈 모두 같은 쪽
        x.fillStyle='#fff';x.beginPath();x.ellipse(X0-RX*.36,CY-RY*.4,RX*.33,RY*.255,-.35,0,7);x.fill();x.beginPath();x.ellipse(X0+RX*.44,CY+RY*.4,RX*.17,RY*.12,-.3,0,7);x.fill();x.beginPath();x.arc(X0-RX*.5,CY+RY*.18,1.1,0,7);x.fill();x.restore();}x.restore();continue;}
    // 앞머리 그늘
    let gr=x.createLinearGradient(0,-90,0,-14);gr.addColorStop(0,'rgba(196,104,112,.5)');gr.addColorStop(.75,'rgba(206,112,116,.36)');gr.addColorStop(1,'rgba(214,120,120,.24)');x.fillStyle=gr;x.beginPath();x.moveTo(-90,-90);x.lineTo(90,-90);x.lineTo(90,6);x.quadraticCurveTo(76,0,70,-22);for(let k=1;k<=9;k++){const X=70-k*140/9;x.quadraticCurveTo(X+7.8,k%2?-20:-23,X,-27);}x.quadraticCurveTo(-76,0,-90,6);x.closePath();x.fill();
    if(f.bl)for(const g of[-1,1]){gr=x.createRadialGradient(g*45,27,1,g*45,27,17);gr.addColorStop(0,`rgba(240,96,84,${f.bl})`);gr.addColorStop(1,'rgba(240,96,84,0)');x.fillStyle=gr;x.fillRect(g*45-20,8,40,38);x.strokeStyle='rgba(205,70,62,.45)';x.lineWidth=.9;for(const q of[-4,0,4]){x.beginPath();x.moveTo(g*46+q+1.5,26);x.lineTo(g*46+q-1.5,30.6);x.stroke();}}
    const{W,HU,Lo}=dims(f,st);
    for(const g of[-1,1]){x.save();x.translate(g*E,EY);x.scale(g,1);x.rotate(-(f.ro||0)*Math.PI/180);const t=f.t*1.25;
      const up=()=>{x.moveTo(-W,Lo*.42);x.bezierCurveTo(-W*.98,-HU*.5,-W*.62,-HU*1.0,-W*.08,-HU*1.01);x.bezierCurveTo(W*.5,-HU*1.02,W*.92,-HU*.62,W,-t);};
      const lo=()=>{x.bezierCurveTo(W*.94,Lo*.62,W*.66,Lo*1.0,W*.16,Lo);x.bezierCurveTo(-W*.4,Lo*1.02,-W*.86,Lo*.86,-W,Lo*.42);};
      const lash=x.createLinearGradient(-W,0,W*1.2,0);lash.addColorStop(0,f.lc||'#7a3a34');lash.addColorStop(.26,f.b);lash.addColorStop(.86,f.b);lash.addColorStop(1,f.lc||'#7a3a34');
      if(f.sh){x.save();x.fillStyle=f.sh;x.filter=`blur(${6*C/512}px)`;x.beginPath();x.moveTo(-W*.3,-HU);x.quadraticCurveTo(W*.6,-HU*1.1-6,W+8,-t-7);x.quadraticCurveTo(W+6,4,W*.7,Lo*.8+2);x.quadraticCurveTo(W*.8,0,W*.3,-HU*.8);x.closePath();x.fill();x.restore();}
      if(st!==1){x.save();x.beginPath();up();lo();x.closePath();x.clip();x.fillStyle='#fbf7f8';x.fillRect(-40,-50,80,100);
        // 속눈썹이 드리운 그늘: 경계가 또렷한 한 겹
        x.fillStyle='rgba(128,96,140,.36)';x.beginPath();x.moveTo(-40,-60);x.lineTo(40,-60);x.lineTo(40,-HU*.2);x.quadraticCurveTo(W*.5,-HU*.6,-W*.05,-HU*.62);x.quadraticCurveTo(-W*.7,-HU*.56,-40,HU*.1);x.closePath();x.fill();x.restore();
        const k=f.l;x.fillStyle=lash;x.beginPath();up();
        x.lineTo(W+5.4*k,-t-4.4*k);x.quadraticCurveTo(W+1.4,-t-5.4-k,W*.93,-HU*.62-3.4*k);x.bezierCurveTo(W*.56,-HU*1.06-4.4*k,-W*.02,-HU*1.03-4.2*k,-W*.36,-HU*.98-3.2*k);x.bezierCurveTo(-W*.78,-HU*.86-1.6,-W*1.04,-HU*.36,-W-1,Lo*.42+.6);x.closePath();x.fill();
        if(k>.75){for(const[a,b,c]of[[.74,.9,5.8],[.9,.62,5.2]]){x.beginPath();x.moveTo(W*a-3.6,-HU*b-2);x.quadraticCurveTo(W*a+2,-HU*b-4*k,W*a+c*k,-HU*b-5.6*k);x.quadraticCurveTo(W*a+3,-HU*b,W*a+1.8,-HU*b+3.4);x.closePath();x.fill();}}
        if(f.red){x.strokeStyle='rgba(206,44,40,.85)';x.lineWidth=2;x.beginPath();x.moveTo(W*.9,Lo*.4);x.quadraticCurveTo(W*1.12,-t+2,W+6.4,-t-2.6);x.stroke();}
        // 아랫눈꺼풀: 바깥 반만
        x.strokeStyle=lash;x.lineWidth=1.7;x.beginPath();x.moveTo(W*.95,Lo*.34);x.bezierCurveTo(W*.86,Lo*.8,W*.58,Lo*1.04,W*.12,Lo*1.03);x.stroke();if(k>.75){x.lineWidth=1.4;for(const[a,b]of[[.86,.66],[.66,.9]]){x.beginPath();x.moveTo(W*a,Lo*b);x.lineTo(W*a+3.2,Lo*b+2.8);x.stroke();}}
        // 쌍꺼풀
        x.strokeStyle='rgba(150,70,66,.8)';x.lineWidth=1.35;x.beginPath();x.moveTo(-W*.56,-HU*1.0-6.4*k**.5-1);x.quadraticCurveTo(W*.12,-HU*1.1-8-1.6*k,W*.86,-HU*.74-6.4*k);x.stroke();}
      else{const Y=Lo*.5;x.strokeStyle=lash;x.lineWidth=3.6;x.beginPath();x.moveTo(-W*.96,Y-3);x.quadraticCurveTo(W*.02,Y+6.4,W*1.04,Y-4.6);x.stroke();if(f.l>.75){x.lineWidth=2;for(const q of[.5,.78,1]){x.beginPath();x.moveTo(W*q,Y+1.6-q*5+(1-q)*4);x.lineTo(W*q+3.8,Y+5.4-q*5+(1-q)*4);x.stroke();}}x.strokeStyle='rgba(150,70,66,.5)';x.lineWidth=1.2;x.beginPath();x.moveTo(-W*.55,Y-9);x.quadraticCurveTo(0,Y-4.6,W*.8,Y-10);x.stroke();}
      // 눈썹: 가늘고 길게
      const HB=dims(f,0).HU,by=-HB-9.5-(f.by-20)*.55-(st===3?4:st===2?-2.4:0),ba=f.ba*1.25;x.fillStyle=f.b;x.globalAlpha=.92;x.beginPath();x.moveTo(-W*.8,by+ba+2);x.quadraticCurveTo(W*.24,by-4.2,W*1.08,by-ba*.5+3);x.quadraticCurveTo(W*.3,by-4.2+f.bw*1.75,-W*.78,by+ba+2+f.bw*1.6);x.closePath();x.fill();x.globalAlpha=1;
      if(f.old){x.strokeStyle='rgba(120,60,50,.5)';x.lineWidth=1;for(const q of[0,1]){x.beginPath();x.moveTo(w+4,2+q*3);x.lineTo(w+10,1+q*6);x.stroke();}x.beginPath();x.moveTo(-14,12);x.quadraticCurveTo(-4,18,6,16);x.stroke();}x.restore();}
    // 코: 콧날 그늘 하나
    x.fillStyle='rgba(196,96,84,.8)';x.beginPath();x.moveTo(-1.4,37.6);x.quadraticCurveTo(1,39.6,3.4,37.2);x.quadraticCurveTo(1.2,38.2,-1.4,37.6);x.fill();x.fillStyle='rgba(214,120,104,.3)';x.beginPath();x.moveTo(.6,29);x.lineTo(5,37.4);x.quadraticCurveTo(2,39,-.4,38);x.closePath();x.fill();x.fillStyle='rgba(255,252,248,.9)';x.beginPath();x.ellipse(-.9,32.4,1.1,1.7,0,0,7);x.fill();
    if(f.old){x.strokeStyle='rgba(150,80,66,.42)';x.lineWidth=1.1;for(const g of[-1,1]){x.beginPath();x.moveTo(g*13,36);x.quadraticCurveTo(g*19,44,g*18,53);x.stroke();}}
    if(f.nb){gr=x.createLinearGradient(-34,0,34,0);gr.addColorStop(0,'rgba(236,96,96,0)');gr.addColorStop(.5,'rgba(236,96,96,.2)');gr.addColorStop(1,'rgba(236,96,96,0)');x.fillStyle=gr;x.beginPath();x.ellipse(0,20,34,6,0,0,7);x.fill();}
    if(f.gl){x.fillStyle='rgba(255,240,214,.95)';for(const[a,b,r]of[[33,19,1.5],[37.5,17.4,1.05],[29,18.6,1]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}}
    // 입
    const m=f.m*.95,my=61;x.strokeStyle='#8a2f2c';
    if(st===0||st===3){const u=st===3?2:0;x.fillStyle=f.lp?f.lp.replace(/[\d.]+\)$/,'.42)'):'rgba(222,118,108,.3)';x.beginPath();x.moveTo(-m*.62,my+1+u);x.quadraticCurveTo(0,my+7.6+u,m*.62,my+1+u);x.closePath();x.fill();x.fillStyle='rgba(255,244,238,.75)';x.beginPath();x.ellipse(1.2,my+3.2+u,m*.2,.75,0,0,7);x.fill();}
    if(st===0&&f.sk){x.lineWidth=1.8;x.beginPath();x.moveTo(-m*.9,my+.6);x.quadraticCurveTo(-m*.1,my+3.4,m*1.12,my-3.4);x.stroke();x.lineWidth=1.1;x.beginPath();x.moveTo(m*1.12-1,my-4.8);x.lineTo(m*1.12+1.6,my-2.4);x.stroke();}
    else if(st===0){x.lineWidth=1.7;x.beginPath();x.moveTo(-m,my+(f.dn?1.4:-.4));x.quadraticCurveTo(-m*.4,my+(f.sm?2:.6),0,my+(f.sm?2.2:.2));x.quadraticCurveTo(m*.4,my+(f.sm?2:.6),m,my+(f.dn?1.4:-.6));x.stroke();}
    else if(st===3){x.lineWidth=1.8;x.beginPath();x.moveTo(-m*1.15,my-2.6);x.quadraticCurveTo(0,my+6.4,m*1.15,my-2.6);x.stroke();x.lineWidth=1.2;for(const g of[-1,1]){x.beginPath();x.moveTo(g*m*1.15,my-2.6);x.lineTo(g*(m*1.15+1.6),my-4);x.stroke();}}
    else{const k=st===1?.62:1,mw=m*(st===1?.72:.98),mh=st===1?5.4:11;x.fillStyle='#7a1e22';x.beginPath();x.moveTo(-mw,my-1.6);x.quadraticCurveTo(0,my-3.4,mw,my-1.6);x.bezierCurveTo(mw*.95,my+mh*.8,mw*.45,my+mh,0,my+mh);x.bezierCurveTo(-mw*.45,my+mh,-mw*.95,my+mh*.8,-mw,my-1.6);x.closePath();x.fill();x.save();x.clip();x.fillStyle='#e2726a';x.beginPath();x.ellipse(0,my+mh*1.02,mw*.7,mh*.5,0,0,7);x.fill();if(st===2){x.fillStyle='#fff8f2';x.fillRect(-mw,my-4,mw*2,4.4);}x.restore();x.lineWidth=1.3;x.stroke();}
    if(st!==2){x.strokeStyle='rgba(206,110,96,.5)';x.lineWidth=1.3;x.beginPath();x.moveTo(-2.8,my+10.5);x.quadraticCurveTo(0,my+11.8,2.8,my+10.5);x.stroke();}
    if(f.sc){x.strokeStyle='#a8483e';x.lineWidth=2;x.beginPath();x.moveTo(27,-36);x.quadraticCurveTo(40,-4,42,36);x.stroke();x.lineWidth=1.1;for(const[a,b]of[[31,-26],[41,20],[42,28]]){x.beginPath();x.moveTo(a-3.4,b+1);x.lineTo(a+3.4,b-1);x.stroke();}}x.restore();}});
  const t=tex(1,1,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,{});gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,x.canvas);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);x.canvas.width=x.canvas.height=1;gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);R.aniso(gl.TEXTURE_2D);return t;}
