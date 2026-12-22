// 노잣돈 · 바탕: 수학, WebGL2 도우미, 메시 짓기
'use strict';
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sat=v=>v<0?0:v>1?1:v;
const sstep=(a,b,v)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v);};
function RNG(s){s=s>>>0||1;const f=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>Math.floor(f.r(a,b+1));f.pick=a=>a[Math.floor(f()*a.length)];f.p=q=>f()<q;return f;}
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  lerp:(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const M={
  id:()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m;},
  mul(a,b,o){o=o||new Float32Array(16);for(let c=0;c<4;c++){const x=b[c*4],y=b[c*4+1],z=b[c*4+2],w=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*x+a[4+r]*y+a[8+r]*z+a[12+r]*w;}return o;},
  persp(fy,as,n,f){const m=new Float32Array(16),t=1/Math.tan(fy/2);m[0]=t/as;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m;},
  ortho(l,r,b,t,n,f){const m=M.id();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m;},
  look(e,c,u){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]);},
  T:(x,y,z)=>{const m=M.id();m[12]=x;m[13]=y;m[14]=z;return m;},
  S:(x,y,z)=>{const m=M.id();m[0]=x;m[5]=y===undefined?x:y;m[10]=z===undefined?x:z;return m;},
  RX:a=>{const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;},
  RY:a=>{const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;},
  RZ:a=>{const m=M.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;},
  chain(...a){let m=a[0];for(let i=1;i<a.length;i++)m=M.mul(m,a[i]);return m;},
  pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
  inv(a){const o=new Float32Array(16),b=[];const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=a;
    b[0]=a00*a11-a01*a10;b[1]=a00*a12-a02*a10;b[2]=a00*a13-a03*a10;b[3]=a01*a12-a02*a11;b[4]=a01*a13-a03*a11;b[5]=a02*a13-a03*a12;
    b[6]=a20*a31-a21*a30;b[7]=a20*a32-a22*a30;b[8]=a20*a33-a23*a30;b[9]=a21*a32-a22*a31;b[10]=a21*a33-a23*a31;b[11]=a22*a33-a23*a32;
    let d=b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6];d=1/d;
    o[0]=(a11*b[11]-a12*b[10]+a13*b[9])*d;o[1]=(a02*b[10]-a01*b[11]-a03*b[9])*d;o[2]=(a31*b[5]-a32*b[4]+a33*b[3])*d;o[3]=(a22*b[4]-a21*b[5]-a23*b[3])*d;
    o[4]=(a12*b[8]-a10*b[11]-a13*b[7])*d;o[5]=(a00*b[11]-a02*b[8]+a03*b[7])*d;o[6]=(a32*b[2]-a30*b[5]-a33*b[1])*d;o[7]=(a20*b[5]-a22*b[2]+a23*b[1])*d;
    o[8]=(a10*b[10]-a11*b[8]+a13*b[6])*d;o[9]=(a01*b[8]-a00*b[10]-a03*b[6])*d;o[10]=(a30*b[4]-a31*b[2]+a33*b[0])*d;o[11]=(a21*b[2]-a20*b[4]-a23*b[0])*d;
    o[12]=(a11*b[7]-a10*b[9]-a12*b[6])*d;o[13]=(a00*b[9]-a01*b[7]+a02*b[6])*d;o[14]=(a31*b[1]-a30*b[3]-a32*b[0])*d;o[15]=(a20*b[3]-a21*b[1]+a22*b[0])*d;return o;}
};
function frustum(vp){const p=[];const r=i=>[vp[i],vp[4+i],vp[8+i],vp[12+i]];const w=r(3);for(let i=0;i<3;i++){const a=r(i);for(const s of[1,-1]){const q=[w[0]+s*a[0],w[1]+s*a[1],w[2]+s*a[2],w[3]+s*a[3]];const l=Math.hypot(q[0],q[1],q[2]);p.push(q.map(v=>v/l));}}return p;}
function boxIn(fr,b){for(const p of fr){const x=p[0]>0?b[3]:b[0],y=p[1]>0?b[4]:b[1],z=p[2]>0?b[5]:b[2];if(p[0]*x+p[1]*y+p[2]*z+p[3]<0)return false;}return true;}
function sphIn(fr,x,y,z,r){for(const p of fr)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true;}

let gl;
function program(vs,fs,name){
  const mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler2DArray;\n'+s);gl.compileShader(h);
    if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(h);console.error('셰이더 '+name,e);throw new Error('shader '+name+': '+e);}return h;};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link '+name+': '+gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);let unit=0;gl.useProgram(p);
  for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]',''),l=gl.getUniformLocation(p,a.name);
    const smp=a.type===gl.SAMPLER_2D||a.type===gl.SAMPLER_2D_SHADOW||a.type===gl.SAMPLER_2D_ARRAY;u[k]={l,t:a.type,unit:smp?unit++:-1,arr:a.size>1};if(smp)gl.uniform1i(l,u[k].unit);}
  return{p,u,name};
}
function use(pr,vals){gl.useProgram(pr.p);for(const k in vals)setU(pr,k,vals[k]);}
function setU(pr,k,v){const q=pr.u[k];if(!q)return;const l=q.l;
  if(q.unit>=0){gl.activeTexture(gl.TEXTURE0+q.unit);gl.bindTexture(v.target||gl.TEXTURE_2D,v.tex||v);return;}
  switch(q.t){case gl.FLOAT:q.arr?gl.uniform1fv(l,v):gl.uniform1f(l,v);break;case gl.INT:case gl.BOOL:gl.uniform1i(l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l,false,v);break;}}
function tex(w,h,ifmt,fmt,type,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  if(o.mips)gl.texStorage2D(gl.TEXTURE_2D,o.mips,ifmt,w,h);else gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,o.data||null);
  const f=o.filter||gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mips?gl.LINEAR_MIPMAP_LINEAR:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
  const wr=o.wrap||gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return{tex:t,w,h,ifmt};}
function fbo(cols,depth){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);cols.forEach((c,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,c.tex,0));
  if(cols.length)gl.drawBuffers(cols.map((c,i)=>gl.COLOR_ATTACHMENT0+i));else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);}
  if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth.tex,0);
  const st=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(st!==gl.FRAMEBUFFER_COMPLETE)console.error('fbo',st);const r=cols[0]||depth;return{f,w:r.w,h:r.h};}
function bindF(f){gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:gl.canvas.width,f?f.h:gl.canvas.height);}

// ── 고정 메시 짓기: 꼭짓점 32바이트 (자리 12, 법선 4, uv 8, 색 4, 재질 4)
class MB{
  constructor(n=4096){this.cap=n;this.buf=new ArrayBuffer(n*32);this.view();this.n=0;this.idx=new Uint32Array(n*2);this.ni=0;this.b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];}
  view(){this.f=new Float32Array(this.buf);this.u8=new Uint8Array(this.buf);this.i8=new Int8Array(this.buf);}
  v(p,n,u,vv,c,m){if(this.n>=this.cap){const o=this.u8;this.cap*=2;this.buf=new ArrayBuffer(this.cap*32);this.view();this.u8.set(o);}
    const i=this.n*8,j=this.n*32,b=this.b;this.f[i]=p[0];this.f[i+1]=p[1];this.f[i+2]=p[2];this.i8[j+12]=n[0]*127;this.i8[j+13]=n[1]*127;this.i8[j+14]=n[2]*127;this.f[i+4]=u;this.f[i+5]=vv;
    this.u8[j+24]=c[0]*255;this.u8[j+25]=c[1]*255;this.u8[j+26]=c[2]*255;this.u8[j+27]=(c[3]===undefined?0:c[3])*255;this.u8[j+28]=m[0];this.u8[j+29]=m[1]||0;this.u8[j+30]=(m[2]===undefined?.7:m[2])*255;this.u8[j+31]=(m[3]||0)*255;
    if(p[0]<b[0])b[0]=p[0];if(p[1]<b[1])b[1]=p[1];if(p[2]<b[2])b[2]=p[2];if(p[0]>b[3])b[3]=p[0];if(p[1]>b[4])b[4]=p[1];if(p[2]>b[5])b[5]=p[2];return this.n++;}
  tri(a,b,c){if(this.ni+3>this.idx.length){const o=this.idx;this.idx=new Uint32Array(o.length*2);this.idx.set(o);}this.idx[this.ni++]=a;this.idx[this.ni++]=b;this.idx[this.ni++]=c;}
  quad(p0,p1,p2,p3,c,m,uv,n){n=n||V.norm(V.cross(V.sub(p1,p0),V.sub(p3,p0)));uv=uv||[0,0,V.dist(p0,p1),V.dist(p0,p3)];
    const a=this.v(p0,n,uv[0],uv[1],c,m),b=this.v(p1,n,uv[2],uv[1],c,m),d=this.v(p2,n,uv[2],uv[3],c,m),e=this.v(p3,n,uv[0],uv[3],c,m);this.tri(a,b,d);this.tri(a,d,e);}
  // faces: 그릴 면 (x X y Y z Z = 음·양 방향). uv 는 미터
  box(x0,y0,z0,x1,y1,z1,c,m,faces='xXyYzZ',uo=0){const F=s=>faces.includes(s);
    if(F('Z'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c,m,[x0+uo,y0,x1+uo,y1],[0,0,1]);
    if(F('z'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],c,m,[-x1+uo,y0,-x0+uo,y1],[0,0,-1]);
    if(F('X'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],c,m,[-z1+uo,y0,-z0+uo,y1],[1,0,0]);
    if(F('x'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],c,m,[z0+uo,y0,z1+uo,y1],[-1,0,0]);
    if(F('Y'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],c,m,[x0,-z1,x1,-z0],[0,1,0]);
    if(F('y'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],c,m,[x0,z0,x1,z1],[0,-1,0]);}
  cyl(x,z,y0,y1,r0,r1,c,m,seg=10,cap=true){const p=[];for(let i=0;i<=seg;i++){const a=i/seg*TAU,cs=Math.cos(a),sn=Math.sin(a),n=[cs,0,sn];p.push([this.v([x+cs*r0,y0,z+sn*r0],n,a*r0,y0,c,m),this.v([x+cs*r1,y1,z+sn*r1],n,a*r0,y1,c,m)]);}
    for(let i=0;i<seg;i++){this.tri(p[i][0],p[i][1],p[i+1][1]);this.tri(p[i][0],p[i+1][1],p[i+1][0]);}
    if(cap){const o=this.v([x,y1,z],[0,1,0],x,z,c,m),q=[];for(let i=0;i<=seg;i++){const a=i/seg*TAU;q.push(this.v([x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1],[0,1,0],x+Math.cos(a)*r1,z+Math.sin(a)*r1,c,m));}for(let i=0;i<seg;i++)this.tri(o,q[i+1],q[i]);}}
  sph(x,y,z,r,c,m,sy=1,seg=12,rows=8){const g=[];for(let j=0;j<=rows;j++){const t=j/rows*Math.PI,row=[];for(let i=0;i<=seg;i++){const a=i/seg*TAU,n=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];row.push(this.v([x+n[0]*r,y+n[1]*r*sy,z+n[2]*r],n,i/seg,j/rows,c,m));}g.push(row);}
    for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){this.tri(g[j][i],g[j][i+1],g[j+1][i+1]);this.tri(g[j][i],g[j+1][i+1],g[j+1][i]);}}
  // 두 점을 잇는 막대 (전선, 봉)
  rod(a,b,r,c,m,seg=5){const d=V.norm(V.sub(b,a)),u=V.norm(V.cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),w=V.cross(d,u),L=V.dist(a,b),p=[];
    for(let i=0;i<=seg;i++){const t=i/seg*TAU,n=V.add(V.mul(u,Math.cos(t)),V.mul(w,Math.sin(t)));p.push([this.v(V.mad(a,n,r),n,t*r,0,c,m),this.v(V.mad(b,n,r),n,t*r,L,c,m)]);}
    for(let i=0;i<seg;i++){this.tri(p[i][0],p[i+1][1],p[i][1]);this.tri(p[i][0],p[i+1][0],p[i+1][1]);}}
  build(){const g={n:this.ni,b:this.b.slice()};g.vao=gl.createVertexArray();gl.bindVertexArray(g.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.buf,0,this.n*32),gl.STATIC_DRAW);
    const at=(i,s,t,nm,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,t,nm,32,o);};at(0,3,gl.FLOAT,false,0);at(1,3,gl.BYTE,true,12);at(2,2,gl.FLOAT,false,16);at(3,4,gl.UNSIGNED_BYTE,true,24);at(4,4,gl.UNSIGNED_BYTE,false,28);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.idx.subarray(0,this.ni),gl.STATIC_DRAW);gl.bindVertexArray(null);this.buf=this.f=this.u8=this.i8=this.idx=null;return g;}
}
