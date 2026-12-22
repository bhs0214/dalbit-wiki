// 노잣돈 · 그리기: 지연 셰이딩, 빗길 반사, 안개빛, 번짐
'use strict';
const R={scale:1,ssr:true,ao:true,shadow:true,rainN:9000,stats:{}};
R.init=function(cv){
  gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',desynchronized:false});if(!gl)throw new Error('WebGL2');
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw new Error('float buffer');gl.getExtension('OES_texture_float_linear');
  const P=R.P={};const fs=SH.fs_vs;
  P.st=program(SH.static_vs,SH.static_fs,'static');P.sk=program(SH.skin_vs,SH.skin_fs,'skin');P.std=program(SH.static_vs,SH.depth_fs,'static depth');P.skd=program(SH.skin_vs,SH.depth_fs,'skin depth');
  P.ao=program(fs,SH.ao_fs,'ao');P.blur=program(fs,SH.blur_fs,'blur');P.amb=program(fs,SH.amb_fs,'ambient');P.light=program(SH.light_vs,SH.light_fs,'light');P.ssr=program(fs,SH.ssr_fs,'ssr');P.part=program(SH.part_vs,SH.part_fs,'particle');
  P.rain=program(SH.rain_vs,SH.rain_fs,'rain');P.down=program(fs,SH.down_fs,'down');P.up=program(fs,SH.up_fs,'up');P.fin=program(fs,SH.final_fs,'final');P.fxaa=program(fs,SH.fxaa_fs,'fxaa');P.copy=program(fs,SH.copy_fs,'copy');
  R.empty=gl.createVertexArray();R.noise=R.mkNoise();
  const S=R.SM=MOB?RUN.lite?512:1024:2048;R.shT=tex(S,S,gl.DEPTH_COMPONENT32F,gl.DEPTH_COMPONENT,gl.FLOAT,{filter:gl.LINEAR});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);R.shF=fbo([],R.shT);
  // 빛·알갱이 묶음
  R.maxL=MOB?[260,180,120,90][RUN.lite]:420;R.lb=new Float32Array(R.maxL*12);R.lvao=gl.createVertexArray();gl.bindVertexArray(R.lvao);R.lvb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,R.lvb);gl.bufferData(gl.ARRAY_BUFFER,R.lb.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1);}
  R.maxP=6000;R.pb=new Float32Array(R.maxP*12);R.pvao=gl.createVertexArray();gl.bindVertexArray(R.pvao);R.pvb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,R.pvb);gl.bufferData(gl.ARRAY_BUFFER,R.pb.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1);}
  gl.bindVertexArray(null);R.pn=0;
};
R.mkNoise=function(){const n=512,r=RNG(77),d=new Uint8Array(n*n*4);
  const vn=(per)=>{const g=new Float32Array(per*per).map(()=>r());return(x,y)=>{x*=per;y*=per;const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>g[((j%per+per)%per)*per+((i%per+per)%per)];return lerp(lerp(q(a,b),q(a+1,b),u),lerp(q(a,b+1),q(a+1,b+1),u),v);};};
  const f1=[4,8,16,32,64].map(vn),f2=[12,24,48,96].map(vn);const G=new Float32Array(n*n),B=new Float32Array(n*n);let g0=9,g1=-9,b0=9,b1=-9;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;let a=0,w=.5;for(const f of f1){a+=f(x/n,y/n)*w;w*=.5;}let b=0;w=.5;for(const f of f2){b+=f(x/n,y/n)*w;w*=.55;}G[i]=a;B[i]=b;g0=Math.min(g0,a);g1=Math.max(g1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);}
  for(let i=0;i<n*n;i++){d[i*4]=r()*255;d[i*4+1]=(G[i]-g0)/(g1-g0)*255;d[i*4+2]=(B[i]-b0)/(b1-b0)*255;d[i*4+3]=255;}
  const t=tex(n,n,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,{data:d,wrap:gl.REPEAT});gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);R.aniso(gl.TEXTURE_2D);return t;};
R.aniso=function(t){const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(t,e.TEXTURE_MAX_ANISOTROPY_EXT,8);};
R.resize=function(){const cv=gl.canvas,dpr=Math.min(window.devicePixelRatio||1,1.5);const cw=Math.max(320,Math.round(cv.clientWidth*dpr)),ch=Math.max(180,Math.round(cv.clientHeight*dpr));const mk=R.scale*(R.mk||1),w=Math.round(cw*mk),h=Math.round(ch*mk);
  if(R.w===w&&R.h===h&&cv.width===cw&&cv.height===ch)return;cv.width=cw;cv.height=ch;R.w=w;R.h=h;
  if(R.T){for(const k in R.T)gl.deleteTexture(R.T[k].tex);for(const k in R.F)gl.deleteFramebuffer(R.F[k].f);}
  const T=R.T={},F=R.F={},HF=[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT];
  T.depth=tex(w,h,gl.DEPTH_COMPONENT32F,gl.DEPTH_COMPONENT,gl.FLOAT,{filter:gl.NEAREST});T.alb=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,{filter:gl.NEAREST});T.nrm=tex(w,h,...HF,{filter:gl.NEAREST});T.hdr=tex(w,h,...HF);T.hdr2=tex(w,h,...HF);
  const w2=w>>1,h2=h>>1;T.ao=tex(w2,h2,gl.R8,gl.RED,gl.UNSIGNED_BYTE);T.ao2=tex(w2,h2,gl.R8,gl.RED,gl.UNSIGNED_BYTE);T.half=tex(w2,h2,gl.RGBA16F,0,0,{mips:6});T.ldr=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);
  F.g=fbo([T.alb,T.nrm,T.hdr],T.depth);F.hdr=fbo([T.hdr]);F.hdr2=fbo([T.hdr2]);F.ao=fbo([T.ao]);F.ao2=fbo([T.ao2]);F.half=fbo([T.half]);F.ldr=fbo([T.ldr]);
  R.BL=6;for(let i=0;i<R.BL;i++){const a=Math.max(2,w>>(i+1)),b=Math.max(2,h>>(i+1));T['b'+i]=tex(a,b,...HF);F['b'+i]=fbo([T['b'+i]]);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,F.ao2.f);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
};
R.tri=()=>{gl.bindVertexArray(R.empty);gl.drawArrays(gl.TRIANGLES,0,3);};
R.part=function(p,size,col,a,kind=0,d){if(R.pn>=R.maxP)return;const i=R.pn++*12,b=R.pb;b[i]=p[0];b[i+1]=p[1];b[i+2]=p[2];b[i+3]=size;if(d){if(d.length){b[i+4]=d[0];b[i+5]=d[1];b[i+6]=d[2];}else{b[i+4]=d;b[i+5]=b[i+6]=0;}}else b[i+4]=b[i+5]=b[i+6]=0;b[i+7]=kind;b[i+8]=col[0];b[i+9]=col[1];b[i+10]=col[2];b[i+11]=a;};
const I4=M.id();
R.camMats=function(c){const cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);const f=[sy*cp,sp,-cy*cp];const r0=[cy,0,sy],u0=V.cross(r0,f);const cr=Math.cos(c.roll||0),sr=Math.sin(c.roll||0);
  const r=V.add(V.mul(r0,cr),V.mul(u0,sr)),u=V.add(V.mul(u0,cr),V.mul(r0,-sr));const e=c.pos;const v=new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-V.dot(r,e),-V.dot(u,e),V.dot(f,e),1]);
  c.f=f;c.r=r;c.u=u;c.view=v;c.proj=M.persp(c.fov*Math.PI/180,R.w/R.h,.06,1600);c.vp=M.mul(c.proj,v);c.ivp=M.inv(c.vp);return c;};
R.frame=function(S){
  const c=R.camMats(S.cam),T=R.T,F=R.F,P=R.P,time=S.time;const fr=frustum(c.vp);let tris=0,dc=0;
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
  // 그림자
  const kd=S.keyDir;let svp=I4;
  if(R.shadow){const H=62,cx=c.pos[0]+c.f[0]*34,cz=c.pos[2]+c.f[2]*34,ctr=[cx,4,cz];let v=M.look(V.mad(ctr,kd,170),ctr,[0,1,0]);const pr=M.ortho(-H,H,-H,H,1,420);svp=M.mul(pr,v);const o=M.pt(svp,[0,0,0]),st=2/R.SM;pr[12]-=o[0]%st;pr[13]-=o[1]%st;svp=M.mul(pr,v);const sf=frustum(svp);
    bindF(R.shF);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);gl.disable(gl.CULL_FACE);use(P.std,{uVP:svp,uModel:I4});
    for(const m of S.chunks)if(boxIn(sf,m.b)){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);}
    for(const d of S.dyn){setU(P.std,'uModel',d.m);gl.bindVertexArray(d.g.vao);gl.drawElements(gl.TRIANGLES,d.g.n,gl.UNSIGNED_INT,0);}
    use(P.skd,{uVP:svp});for(const h of S.chars){if(h.noShadow||V.dist(h.p,c.pos)>45)continue;setU(P.skd,'uBones',h.bones);gl.bindVertexArray(h.g.vao);gl.drawElements(gl.TRIANGLES,h.g.n,gl.UNSIGNED_INT,0);}
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);}
  // 겉면
  bindF(F.g);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  use(P.st,{uVP:c.vp,uModel:I4,uCam:c.pos,uTime:time,uWetIn:S.wet,uRoof:S.roof,uRoofB:S.roofB,uIllit:S.illit?1:0,uNoise:R.noise,uSigns:{tex:S.signs,target:gl.TEXTURE_2D_ARRAY}});
  const vis=S.chunks.filter(m=>boxIn(fr,m.b));vis.sort((a,b)=>R.bd(a.b,c.pos)-R.bd(b.b,c.pos));for(const m of vis){gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);tris+=m.n/3;dc++;}
  for(const d of S.dyn){if(d.r&&!sphIn(fr,d.m[12],d.m[13],d.m[14],d.r))continue;setU(P.st,'uModel',d.m);gl.bindVertexArray(d.g.vao);gl.drawElements(gl.TRIANGLES,d.g.n,gl.UNSIGNED_INT,0);tris+=d.g.n/3;dc++;}
  gl.disable(gl.CULL_FACE);use(P.sk,{uVP:c.vp,uTime:time,uNoise:R.noise,uFaces:S.faces,uWet:S.wet,uCam:c.pos,uInk:0});
  for(const h of S.chars){if(!h.always&&!sphIn(fr,h.p[0],h.p[1]+1,h.p[2],h.r||2))continue;setU(P.sk,'uBones',h.bones);setU(P.sk,'uTint',h.tint||[1,1,1]);setU(P.sk,'uGlow',h.glow||[1,1,1]);setU(P.sk,'uHit',h.hit||0);setU(P.sk,'uHair',h.hair||[1,1,1]);setU(P.sk,'uFace',h.face===undefined?-1:h.face);setU(P.sk,'uFaceSt',h.faceSt||[0,0]);setU(P.sk,'uGaze',h.gaze||[0,0]);setU(P.sk,'uVn',h.g.vn||[0,0,0]);if(h.g.vn){setU(P.sk,'uVc',h.g.vc);setU(P.sk,'uVs',h.g.vs);}setU(P.sk,'uDis',h.dis||0);
    gl.bindVertexArray(h.g.vao);gl.drawElements(gl.TRIANGLES,h.g.n,gl.UNSIGNED_INT,0);tris+=h.g.n/3;dc++;}
  // 먹선: 겉을 조금 부풀려 뒷면만 그린다
  if(R.ink!==false){gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);setU(P.sk,'uInk',1);for(const h of S.chars){const d=V.dist(h.p,c.pos);if(h.noInk||(!h.always&&(d>22||!sphIn(fr,h.p[0],h.p[1]+1,h.p[2],h.r||2))))continue;setU(P.sk,'uBones',h.bones);setU(P.sk,'uTint',h.tint||[1,1,1]);setU(P.sk,'uDis',h.dis||0);setU(P.sk,'uFace',-1);setU(P.sk,'uVn',[0,0,0]);gl.bindVertexArray(h.g.vao);gl.drawElements(gl.TRIANGLES,h.g.n,gl.UNSIGNED_INT,0);dc++;}setU(P.sk,'uInk',0);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);}
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  if(R.ao){bindF(F.ao);use(P.ao,{uDepth:T.depth,uNrm:T.nrm,uIVP:c.ivp,uVP2:c.vp,uCam:c.pos});R.tri();bindF(F.ao2);use(P.blur,{uT:T.ao});R.tri();}
  // 빛
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);bindF(F.hdr);
  use(P.amb,{uDepth:T.depth,uIVP:c.ivp,uAlb:T.alb,uNrm:T.nrm,uAO:T.ao2,uShadow:R.shT,uSVP:svp,uCam:c.pos,uKeyDir:kd,uKeyCol:S.keyCol,uIndoor:S.indoor});R.tri();
  const L=R.pick(S,c,fr);gl.bindBuffer(gl.ARRAY_BUFFER,R.lvb);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.lb.subarray(0,L*12));
  use(P.light,{uVP:c.vp,uCam:c.pos,uDepth:T.depth,uIVP:c.ivp,uAlb:T.alb,uNrm:T.nrm,uFog:S.fogLight});gl.bindVertexArray(R.lvao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L);
  gl.disable(gl.BLEND);bindF(F.half);use(P.copy,{uT:T.hdr});R.tri();gl.bindTexture(gl.TEXTURE_2D,T.half.tex);gl.generateMipmap(gl.TEXTURE_2D);
  bindF(F.hdr2);use(P.ssr,{uDepth:T.depth,uIVP:c.ivp,uVPm:c.vp,uCam:c.pos,uTime:time,uNoise:R.noise,uRift:S.rift,uScene:T.hdr,uSceneB:T.half,uAlb:T.alb,uNrm:T.nrm,uSSR:R.ssr?1:0,uFogD:S.fog,uIndoor:S.indoor});R.tri();
  // 비 · 알갱이
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  if(S.rain>0){use(P.rain,{uVP:c.vp,uCam:c.pos,uTime:time,uRoof:S.roof,uRoofB:S.roofB,uDepth:T.depth,uIVP:c.ivp,uRes:[R.w,R.h],uSceneB:T.half});gl.bindVertexArray(R.empty);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Math.floor(R.rainN*S.rain));}
  if(R.pn){gl.bindBuffer(gl.ARRAY_BUFFER,R.pvb);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.pb.subarray(0,R.pn*12));use(P.part,{uVP:c.vp,uCam:c.pos,uR:c.r,uU:c.u,uDepth:T.depth,uIVP:c.ivp,uRes:[R.w,R.h],uNoise:R.noise});gl.bindVertexArray(R.pvao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.pn);R.pn=0;}
  gl.disable(gl.BLEND);
  let src=T.hdr2;for(let i=0;i<R.BL;i++){bindF(F['b'+i]);use(P.down,{uT:src,uFirst:i?0:1});R.tri();src=T['b'+i];}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=R.BL-2;i>=0;i--){bindF(F['b'+i]);use(P.up,{uT:T['b'+(i+1)],uK:.95});R.tri();}gl.disable(gl.BLEND);
  bindF(F.ldr);use(P.fin,{uDof:S.dof||0,uFoc:S.foc||2,uDepth:T.depth,uIVP:c.ivp,uCam:c.pos,uScene:T.hdr2,uBloom:T.b0,uNoise:R.noise,uTime:time,uHurt:S.hurt||0,uGray:S.gray||0,uFade:S.fade||0,uFadeCol:S.fadeCol||[0,0,0],uVision:S.vision||0,uExp:S.exp||1,uScan:S.scan||0,uSlow:S.slow||0,uRes:[R.w,R.h]});R.tri();
  bindF(null);use(P.fxaa,{uT:T.ldr});R.tri();
  R.stats={tris,dc,lights:L};
};
R.bd=(b,p)=>{const x=Math.max(b[0]-p[0],0,p[0]-b[3]),y=Math.max(b[1]-p[1],0,p[1]-b[4]),z=Math.max(b[2]-p[2],0,p[2]-b[5]);return x*x+y*y+z*z;};
// 보이는 빛만 골라 담는다: {p,r,c,v,d,cone,fl}
R.pick=function(S,c,fr){const o=[],px=c.pos[0],py=c.pos[1],pz=c.pos[2],t=S.time;
  const add=(l,dyn)=>{const p=l.p,dx=p[0]-px,dy=p[1]-py,dz=p[2]-pz,d2=dx*dx+dy*dy+dz*dz,mx=dyn?300:l.far||150;if(d2>mx*mx)return;if(!sphIn(fr,p[0],p[1],p[2],l.r))return;const d=Math.sqrt(d2);let k=dyn?1:1-sstep(mx*.72,mx,d);if(l.fl){const q=Math.sin(t*l.fl*17+l.r*9)+Math.sin(t*l.fl*29+px*0);k*=l.fl>1?(q>-1.1?1:.2):.88+.12*Math.sin(t*7*l.fl+p[0]);}o.push([l,k,dyn?1e6-d:l.r*l.r/(d+4)]);};
  for(const l of S.lights)add(l,false);for(const l of S.dynLights)add(l,true);
  if(o.length>R.maxL){o.sort((a,b)=>b[2]-a[2]);o.length=R.maxL;}
  const b=R.lb;o.forEach((e,i)=>{const l=e[0],k=e[1],j=i*12;b[j]=l.p[0];b[j+1]=l.p[1];b[j+2]=l.p[2];b[j+3]=l.r;b[j+4]=l.c[0]*k;b[j+5]=l.c[1]*k;b[j+6]=l.c[2]*k;b[j+7]=l.v===undefined?1:l.v;const d=l.d;b[j+8]=d?d[0]:0;b[j+9]=d?d[1]:-1;b[j+10]=d?d[2]:0;b[j+11]=d?l.cone:-1;});return o.length;};
