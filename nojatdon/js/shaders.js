// 노잣돈 · 셰이더
'use strict';
const SH={};
SH.common=`
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h23(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
`;
// 하늘: 비구름, 도시 불빛, 갈라진 틈
SH.sky=`
uniform float uTime;uniform vec3 uCam;uniform sampler2D uNoise;uniform float uRift;
const vec3 RIFT=vec3(560.,118.,-60.);
vec3 riftGlow(vec3 d,out float core){
  core=0.;if(d.x<=.02)return vec3(0);
  float t=(RIFT.x-uCam.x)/d.x;if(t<=0.)return vec3(0);
  vec3 p=uCam+d*t-RIFT;vec2 q=vec2(p.z,p.y);
  float n=texture(uNoise,q*vec2(.004,.0016)+vec2(0,uTime*.004)).g-.5,n2=texture(uNoise,q*vec2(.02,.007)-vec2(0,uTime*.013)).b-.5;
  float hgt=q.y/128.;float w=max(0.,1.-hgt*hgt);w=pow(w,1.35)*(17.+4.*sin(uTime*.21));
  float x=q.x+n*46.*(.3+w*.04)+n2*9.;float e=abs(x)-w;
  core=smoothstep(1.6,-1.6,e)*step(abs(hgt),1.);
  float fil=texture(uNoise,vec2(x*.018,q.y*.003+uTime*.02)).g;
  vec3 in_=mix(vec3(.55,.86,1.)*2.2,vec3(.02,.05,.13),smoothstep(-2.,-w*.9-1.,e))+vec3(.5,.75,1.)*pow(fil,5.)*3.;
  float gl=exp(-max(e,0.)*.055)*exp(-max(abs(hgt)-.8,0.)*4.);
  vec3 c=vec3(.16,.36,.72)*gl*.85+vec3(.6,.85,1.)*exp(-max(e,0.)*.42)*step(abs(hgt),1.04)*1.3;
  // 허공으로 번진 금
  float a=atan(q.y,q.x),r=length(q);float k=texture(uNoise,vec2(a*.95,r*.0022)).b;float cr=smoothstep(.012,.0,abs(k-.5))*exp(-r*.021)*smoothstep(18.,60.,r)*smoothstep(.45,.6,texture(uNoise,vec2(a*.6,.3)).g);
  c+=vec3(.55,.8,1.)*cr*(1.1+.6*sin(uTime*2.+a*7.));
  return mix(c,in_,core)*uRift;}
vec3 sky(vec3 d){
  float y=max(d.y,0.);vec3 lo=vec3(.082,.062,.078),hi=vec3(.012,.018,.032);
  vec3 c=mix(lo,hi,pow(sat1(y*1.7),.55));
  if(d.y>.015){vec2 p=d.xz/(d.y+.12)*.09+uCam.xz*.0002;float n=texture(uNoise,p+uTime*.0009).g,m=texture(uNoise,p*2.7-uTime*.0016).g;
    float cl=smoothstep(.38,.75,n*.65+m*.35);c=mix(c,vec3(.052,.052,.066)+vec3(.07,.045,.03)*(1.-y)*n,cl*.8*smoothstep(.0,.2,d.y));}
  float q;vec3 g=riftGlow(d,q);return mix(c,vec3(0),q)+g;}
`;
SH.static_vs=`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in vec4 aM;
uniform mat4 uVP,uModel;out vec3 wP;out vec3 wN;out vec2 vU;out vec4 vC;flat out vec4 vM;
void main(){vec4 w=uModel*vec4(aP,1);wP=w.xyz;wN=mat3(uModel)*aN;vU=aU;vC=aC;vM=aM;gl_Position=uVP*w;}`;
SH.static_fs=SH.common+`
in vec3 wP;in vec3 wN;in vec2 vU;in vec4 vC;flat in vec4 vM;
layout(location=0)out vec4 oA;layout(location=1)out vec4 oN;layout(location=2)out vec4 oE;
uniform vec3 uCam;uniform float uTime,uWetIn,uIllit;uniform sampler2D uRoof;uniform vec4 uRoofB;float uWet;uniform sampler2D uNoise;uniform sampler2DArray uSigns;
float gR,gM;vec3 gN,gE,gA;
vec4 nz(vec2 p){return texture(uNoise,p);}
vec2 sideUV(vec3 p,vec3 n){return abs(n.y)>.6?p.xz:(abs(n.x)>.5?p.zy:p.xy);}
void bump(vec2 uv,float s,float k){float a=nz(uv*s).b,b=nz((uv+vec2(.012/s*.1,0))*s).b,c=nz((uv+vec2(0,.012/s*.1))*s).b;vec3 T=normalize(vec3(gN.z,.0001,-gN.x)+(abs(gN.y)>.6?vec3(1,0,0):vec3(0))),B=normalize(cross(gN,T));gN=normalize(gN+((a-b)*T+(a-c)*B)*k);}
// 창 안쪽 방: 시선을 상자 안으로 쏘아 벽·바닥·불빛을 그린다
vec3 room(vec2 f,vec2 sz,vec3 rd,float s,vec3 lc,float dep){
  vec3 o=vec3(f*sz,0.),d=rd;d.z=max(d.z,.05);vec3 t=vec3((d.x>0.?sz.x-o.x:-o.x)/(abs(d.x)<1e-4?1e-4:d.x),(d.y>0.?sz.y-o.y:-o.y)/(abs(d.y)<1e-4?1e-4:d.y),dep/d.z);
  float m=min(t.x,min(t.y,t.z));vec3 p=o+d*m;vec3 c;vec3 h=h23(vec2(s*91.,s*17.));vec3 wall=mix(vec3(.55,.42,.3),vec3(.4,.45,.42),h.x);
  if(m==t.z){c=wall;vec2 q=p.xy/sz;float sh=step(.55,h11(floor(q.x*4.)+s*37.))*step(.12,q.y)*step(q.y,.35+.4*h11(floor(q.x*4.)*3.+s));c=mix(c,mix(vec3(.12,.08,.05),vec3(.34,.24,.15),h21(vec2(floor(p.x*7.),floor(p.y*4.)+s*9.)))*(.8+.35*h23(vec2(floor(p.x*7.)+3.,floor(p.y*4.)))),sh);
    float fr=step(abs(q.x-.3-.4*h.y),.1)*step(abs(q.y-.62),.12);c=mix(c,mix(vec3(.2,.13,.1),vec3(.3,.34,.3),h23(vec2(s,3.)).x),fr*(1.-sh));}
  else if(m==t.y)c=d.y>0.?vec3(.5,.46,.4):vec3(.2,.13,.09);else c=wall*.72;
  vec3 L=vec3(sz.x*.5,sz.y*.93,dep*.45);float dl=length(p-L);float occ=1.;
  // 방 안 사람 그림자
  if(h.z>.62){float pz=dep*.5,tt=pz/d.z;if(tt<m){vec2 q=o.xy+d.xy*tt-vec2(sz.x*(.3+.4*h.x)+sin(uTime*.12+s*40.)*.25,0.);float b=min(length((q-vec2(0,1.56))*vec2(1.1,1.))-.13,max(abs(q.x)-.24+.05*q.y,q.y-1.4));if(b<0.){return lc*.05;}}}
  return c*lc*(1.5/(1.+dl*dl*.42));}
void wet(float up,vec2 p,float amt){
  float pud=nz(p*.021).g*.62+nz(p*.083).g*.38;float w=smoothstep(.50,.60,pud)*amt;float dry=mix(gR,.32,.6*uWet);
  gA*=mix(1.,mix(.62,.34,w),uWet*up);gR=mix(gR,mix(dry,.035,w),uWet*up);
  if(up>.5){float s=uTime*1.7;vec2 r=vec2(0);for(int i=0;i<2;i++){vec2 q=p*(1.6+float(i)*1.1)+float(i)*7.3;vec2 c=floor(q);float ph=fract(s*.6+h21(c));vec2 e=fract(q)-.5-(h23(c+floor(s*.6+h21(c))).xy-.5)*.5;float l=length(e);float ring=sin((l-ph*.45)*46.)*smoothstep(.09,0.,abs(l-ph*.45))*(1.-ph);r+=normalize(e+1e-4)*ring;}
    gN=normalize(mix(gN,vec3(0,1,0),w*uWet)+vec3(r.x,0,r.y)*.14*uWet*(.25+w));}}
void main(){
  gN=normalize(wN);gA=pow(vC.rgb,vec3(2.2));gE=vec3(0);gM=0.;gR=vM.z/255.;int id=int(vM.x+.5);uWet=uWetIn*step(textureLod(uRoof,(wP.xz+gN.xz*.7-uRoofB.xy)/uRoofB.zw,0.).r,wP.y+.75);float sd=vM.y/255.,pr=vM.w/255.;
  vec3 Vv=normalize(wP-uCam);float dist=length(wP-uCam);vec2 suv=sideUV(wP,gN);float g=nz(suv*.11).g,f=nz(suv*.7).b;
  vec3 T=vec3(gN.z,0,-gN.x);
  if(id==0){gA*=.72+.5*g*f+.2*f;bump(suv,.6,1.6);if(gN.y>.6)wet(1.,wP.xz,.6);else gA*=1.-.45*uWet*smoothstep(.45,.75,nz(vec2(suv.x*.35,suv.y*.02)).g);}
  else if(id==1){ // 건물 벽: 창이 줄지어 있다
    float W=mix(2.5,4.4,h11(sd*77.)),H=3.3;vec2 q=vec2(vU.x/W,(vU.y-.2)/H),c=floor(q),fr=fract(q);vec3 r=h23(c+sd*311.);float st=h11(sd*13.7);
    vec2 ws=st<.33?vec2(.36,.3):st<.66?vec2(.45,.24):vec2(.24,.34);vec2 dd=abs(fr-vec2(.5,.52));vec2 aa=fwidth(q)*.75+.002;float win=smoothstep(ws.x+aa.x,ws.x-aa.x,dd.x)*smoothstep(ws.y+aa.y,ws.y-aa.y,dd.y);
    float fw=smoothstep(ws.x+.025+aa.x,ws.x+.025-aa.x,dd.x)*smoothstep(ws.y+.03+aa.y,ws.y+.03-aa.y,dd.y);
    gA*=.6+.7*g*f+.25*f;float streak=nz(vec2(vU.x*.5+sd,vU.y*.018)).g;gA*=mix(1.,.5,smoothstep(.42,.72,streak)*.9);
    if(st>.66){vec2 b=vec2(vU.x*2.6+floor(vU.y*6.)*.5,vU.y*6.);vec2 e=abs(fract(b)-.5);float mo=smoothstep(.42,.5,max(e.x,e.y-.02))*exp(-dist*.05);gA*=mix(.85+.3*h21(floor(b)),.55,mo);}
    float led=smoothstep(.035,.0,abs(fr.y-(.52-ws.y)-.0)+.0)*step(dd.x,ws.x+.06);gA=mix(gA,gA*1.35,led);
    bump(suv,.5,1.4);gR=.75;gA*=mix(1.,.72,uWet);{float bd=smoothstep(.05,.0,abs(fr.y-.02))+smoothstep(.05,.0,abs(fr.y-.98));gA*=1.-.35*bd;if(st<.33){float pl=smoothstep(.09,.07,abs(fr.x));gA*=1.+.3*pl;}}
    if(fw>.01){float lit=step(r.x,pr);vec3 lc=r.y<.55?vec3(1.,.62,.28):r.y<.8?vec3(1.,.8,.52):r.y<.92?vec3(.62,.82,1.):vec3(1.,.35,.3);lc*=.6+1.1*r.z;
      vec3 e=vec3(0);vec2 sz=ws*2.*vec2(W,H);if(lit>.5){float far=smoothstep(50.,110.,dist);vec2 wf=(fr-vec2(.5,.52)+ws)/(2.*ws);float cur=step(.45,h21(c+sd*7.));
          vec3 ins=cur>.5?lc*(.55+.12*sin(wf.x*sz.x*42.))*.42*(.6+.4*wf.y):room(clamp(wf,0.,1.),sz,normalize(vec3(dot(Vv,T),Vv.y,-dot(Vv,gN))),r.z,lc*2.,3.2);
          e=mix(ins,lc*.3,far);if(r.z>.9)e=mix(e,vec3(.3,.45,.8)*(.5+.5*h11(floor(uTime*7.)+r.x*60.)),.7);}
      vec3 frame=gA*.35;gA=mix(gA,mix(frame,vec3(.012),win),fw);gR=mix(gR,mix(.45,.07,win),fw);gE+=e*win*1.25;gN=normalize(mix(gN,normalize(wN),fw));}
  }
  else if(id==2){ // 찻길
    float n=nz(wP.xz*.9).r;gA=vec3(.052,.054,.06)*(.7+.6*n);gR=.62;bump(wP.xz,1.4,1.2);
    float w=vC.a*255.;float x=vU.x,y=vU.y;float ln=0.;if(w>1.){float aw=fwidth(x)+.01;ln=smoothstep(.09+aw,.09-aw,abs(x-w*.5-.18))+smoothstep(.09+aw,.09-aw,abs(x-w*.5+.18));
      if(w>18.){float d=step(.5,fract(y/9.));ln+=d*(smoothstep(.07+aw,.07-aw,abs(x-w*.25))+smoothstep(.07+aw,.07-aw,abs(x-w*.75)));}
      float ed=smoothstep(.06+aw,.06-aw,abs(x-.55))+smoothstep(.06+aw,.06-aw,abs(x-w+.55));ln+=ed*.7;}
    else if(w>.5){ln=step(.5,fract(x/1.1));}
    ln*=.35+.65*smoothstep(.3,.6,nz(wP.xz*.16).g);gA=mix(gA,vec3(.42,.4,.35),sat(ln)*.8);
    float cr=smoothstep(.03,.0,abs(nz(wP.xz*.045).b-.5))*smoothstep(.45,.6,nz(wP.xz*.02).g);gA*=1.-.5*cr;wet(1.,wP.xz,1.);}
  else if(id==3){ // 보도블록
    vec2 b=wP.xz*vec2(1.65,1.65);b.x+=floor(b.y)*.5;vec2 e=abs(fract(b)-.5);float mo=smoothstep(.44,.49,max(e.x,e.y));float hh=h21(floor(b));gA*=(.7+.5*hh)*(.7+.5*f)*(1.-.55*mo);gN=normalize(gN+vec3(hh-.5,0,h11(hh*9.)-.5)*.05);gR=.6;bump(wP.xz,.9,1.);wet(1.,wP.xz+31.,.8*(1.-.5*mo));}
  else if(id==4||id==15){ // 간판·벽보
    vec4 t=mix(texture(uSigns,vec3(vU,0.)),texture(uSigns,vec3(vU,1.)),step(.5,uIllit));vec3 c=pow(t.rgb,vec3(2.2));
    if(id==4){float fl=1.;if(sd>.86)fl=.25+.75*step(.32,h11(floor(uTime*14.)+sd*99.)*.6+.55*step(.3,fract(uTime*.13+sd*7.)));float sc=.93+.07*sin(wP.y*180.);gE=c*pr*7.*fl*sc;gA=c*.25;gR=.25;}else{gA=c*(.55+.5*f);gR=.6;gA*=mix(1.,.6,uWet*smoothstep(.4,.7,nz(vec2(suv.x*.7,suv.y*.05)).g));}}
  else if(id==5){ // 기와
    float r=sin(vU.x*TAU_/.34);float ro=fract(vU.y/.3);vec3 tt=normalize(cross(gN,vec3(0,1,0))+vec3(1e-4,0,0));gN=normalize(gN+tt*cos(vU.x*TAU_/.34)*.75*exp(-dist*.012));gA*=(.45+.55*sat(r*.5+.6))*(.75+.4*ro)*(.7+.6*f);gR=mix(.55,.22,uWet);}
  else if(id==6){float p=vU.x/.17;float hh=h11(floor(p)+sd*50.);float gr=nz(vec2(vU.x*2.6+hh,vU.y*.09+hh)).b;gA*=(.55+.55*hh)*(.6+.75*gr);gA*=1.-.6*smoothstep(.45,.5,abs(fract(p)-.5));gR=mix(.6,.38,gr);if(gN.y>.6&&pr>.5)wet(1.,wP.xz,.5);}
  else if(id==7){ // 불 켜진 가게 유리
    float W=pr*20.+2.;vec2 fr=vec2(fract(vU.x/W),sat(vU.y/2.75));vec3 r=h23(vec2(floor(vU.x/W),sd*200.));vec3 lc=pow(vC.rgb,vec3(1.6));vec2 m=abs(vec2(fract(vU.x/1.4)-.5,fr.y-.5));float mul=step(.476,m.x)+step(.478,m.y);
    gE=room(vec2(fr.x,fr.y),vec2(W,2.75),normalize(vec3(dot(Vv,T),Vv.y,-dot(Vv,gN))),r.x+sd,lc*2.4,4.2)*1.5;gA=vec3(.015);gR=.05;if(mul>0.){gE*=0.;gA=vec3(.03,.022,.018);gR=.4;}}
  else if(id==8){gA*=.65+.6*g*f+.1;gM=.65;gR=clamp(gR+(f-.5)*.35,.1,.9);float ru=smoothstep(.55,.75,nz(suv*.23+sd).g);gA=mix(gA,vec3(.16,.07,.035)*(.5+f),ru*pr);gM*=1.-ru*pr*.8;gR=mix(gR,.8,ru*pr);if(gN.y>.6)wet(1.,wP.xz,.4);}
  else if(id==9){float fl=sd>.9?.3+.7*step(.25,h11(floor(uTime*17.)+sd*31.)):1.;gE=gA*pr*26.*fl;gA*=.2;gR=.4;}
  else if(id==10){float v=vU.y;float rib=.82+.18*sin(wP.y*70.);gE=gA*pr*10.*rib*(.92+.08*sin(uTime*2.3+sd*50.));gA*=.5;gR=.7;}
  else if(id==11){float n=nz(wP.xz*.8+wP.y*.5).b;gA*=.4+1.1*n;gR=.55;bump(wP.xz+wP.y,1.2,4.);}
  else if(id==12){ // 회벽과 창호: 나무살 뒤로 불빛이 샌다
    float W=pr*20.+1.6;vec2 q=vec2(fract(vU.x/W)*W,vU.y);float cell=floor(vU.x/W);float post=step(q.x,.16)+step(W-.16,q.x);float win=step(.16,q.x)*step(q.x,W-.16)*step(.75,mod(q.y,3.4))*step(mod(q.y,3.4),2.5);float lit=step(h21(vec2(cell,floor(q.y/3.4))+sd*71.),vC.a);
    vec2 g2=abs(fract(vec2(q.x,q.y)/vec2(.24,.24))-.5);float bar=step(.42,max(g2.x,g2.y));gA*=.75+.35*f;if(win>.5){gA=mix(vec3(.55,.47,.34)*.5,vec3(.07,.035,.02),bar);gE=vec3(1.,.55,.22)*lit*(1.-bar)*(.75+.25*nz(q*.13+cell).g)*.9;gR=.6;}
    if(post+step(mod(q.y,3.4),.18)+step(3.2,mod(q.y,3.4))>.5){gA=vec3(.16,.05,.03)*(.7+.5*f);gE=vec3(0);gR=.45;}}
  else if(id==13){gA*=(.5+.9*g)*(.6+.6*f);gR=.9;bump(suv,.45,3.4);if(gN.y>.6)wet(1.,wP.xz,.7);float c=smoothstep(.035,.0,abs(nz(wP.xz*.03+wP.y*.03).g-.5))*pr;gE=vec3(.25,.6,1.)*c*c*2.4*(.7+.3*sin(uTime*1.3+wP.x*.2));}
  else if(id==14){vec2 p=wP.xz;vec2 w=vec2(nz(p*.013+uTime*.008).g-nz(p*.013+.01+uTime*.008).g,nz(p*.021-uTime*.01).b-nz(p*.021-.01-uTime*.01).b);vec2 w2=vec2(nz(p*.09+uTime*.03).b,nz(p*.09-uTime*.027+.5).b)-.5;gN=normalize(vec3((w*2.4+w2*.22*exp(-dist*.006))*mix(.12,1.,pr),1.).xzy);gA=vec3(.004,.012,.018);gR=.06;}
  else if(id==16){float s=sin(vU.x*TAU_/.3);gN=normalize(gN+T*cos(vU.x*TAU_/.3)*.5);gA*=(.7+.3*s)*(.6+.6*f);float ru=smoothstep(.5,.72,nz(suv*.16+sd).g+.12*f);gA=mix(gA,vec3(.13,.055,.03),ru);gR=mix(.42,.8,ru);gM=.2;}
  else if(id==17){ // 천 (차양·장막)
    float s=step(.5,fract(vU.x/.9));gA=mix(gA,gA*.35+.0,s*pr);gA*=.65+.5*f;gR=.8;gE=gA*vC.a*1.2;}
  if(vC.a>.5&&(id==0||id==6||id==8))gE+=gA*(vC.a-.5)*2.;
  oA=vec4(sqrt(max(gA,0.)),clamp(gR,.03,1.));oN=vec4(normalize(gN),gM);oE=vec4(max(gE,0.),1);}
`.replace(/TAU_/g,'6.2831853').replace(/\bsat\(/g,'sat1(');
SH.static_fs=SH.static_fs.replace('float gR,gM;','float sat1(float x){return clamp(x,0.,1.);}\nfloat gR,gM;');
SH.skin_vs=`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aB;layout(location=4)in vec4 aW;layout(location=5)in vec2 aF;
uniform mat4 uVP;uniform mat4 uBones[16];uniform float uInk;uniform vec3 uCam;out vec3 wP;out vec3 wN;out vec4 vC;out vec3 lP;out vec2 vF;
float vHairK(float k){return k>.93?0.:k>.57&&k<.68?.8:1.;}
void main(){mat4 b=uBones[int(aB.x)]*aW.x+uBones[int(aB.y)]*aW.y+uBones[int(aB.z)]*aW.z+uBones[int(aB.w)]*aW.w;vec4 w=b*vec4(aP,1);wN=mat3(b)*aN;if(uInk>0.){float d=distance(w.xyz,uCam);w.xyz+=normalize(wN)*clamp(d*.0011,.0009,.0065)*(vHairK(aC.a));w.xyz+=normalize(w.xyz-uCam)*(aC.a>.57&&aC.a<.68?.0115+max(0.,d-2.4)*.009:aC.a>.68&&aF.x>-.5?.0004:min(.02,d*.011));}wP=w.xyz;vC=aC;lP=aP;vF=aF;gl_Position=uVP*w;}`;
SH.skin_fs=SH.common+`
in vec3 wP;in vec3 wN;in vec4 vC;in vec3 lP;in vec2 vF;layout(location=0)out vec4 oA;layout(location=1)out vec4 oN;layout(location=2)out vec4 oE;
uniform vec3 uCam,uTint,uGlow,uVn,uVc,uVs;uniform float uTime,uHit,uFace,uDis,uWet,uInk;uniform vec2 uFaceSt,uGaze;uniform vec3 uHair;uniform sampler2D uNoise,uFaces;
void main(){vec3 c=pow(vC.rgb,vec3(2.2));float k=vC.a;float ro=.72;vec3 e=vec3(0);vec3 n=normalize(wN);
  if(!gl_FrontFacing&&uInk<.5)n=-n;
  float f=texture(uNoise,lP.xy*1.7+lP.z).b;
  if(uDis>0.){float d=texture(uNoise,lP.xy*.8+lP.zy*.3).g;if(d<uDis)discard;e+=vec3(.4,.8,1.)*smoothstep(uDis+.06,uDis,d)*6.;}
  if(uVn.z>.5&&k>.18&&k<.68&&vF.x>-1.5&&lP.y>uVn.x+uVn.y*.8&&length(lP.xz+vec2(0.,.01))<.076){c=pow(uVs,vec3(2.2));k=.75;}
  if(uVn.z>.5&&lP.z>.01&&lP.y>uVn.x-.34&&lP.y<uVn.x+uVn.y+.1&&k<.82&&vF.x>-1.5&&abs(lP.x)<.12){ // 깃: 왼쪽이 위로 덮인다
    float v=(lP.y-uVn.x)/uVn.y,x=lP.x+.012,wd=.056;float a=x-v*wd,b=-x-v*wd;if(k<.68&&v>.8&&length(lP.xz+vec2(0.,.01))<.074){c=pow(uVs,vec3(2.2));k=.75;}bool top=a>0.&&a<.02&&v>-.42&&v<1.1,bot=b>0.&&b<.02&&v>0.&&v<1.1;
    if(top||bot){float w=top?a:b;c=pow(uVc,vec3(2.2))*(.72+.28*smoothstep(.0,.003,w)*smoothstep(.02,.0175,w));k=.1;}
    else if(a<0.&&b<0.&&v<1.7){if(v>.56){c=pow(uVs,vec3(2.2));k=.75;}else if(k<.32){c=pow(uVc,vec3(2.2))*.55;float m=min(-a,-b);c*=.7+.3*smoothstep(.0,.004,m);k=.1;}}
    else if(k<.32&&v<=-.42||k<.32&&v<0.&&abs(x+.024)<.03){float g=abs(x+.0235);if(v<-.4)c*=.55+.45*smoothstep(.0,.0035,g);}}
  if(k>.266&&k<.31){vec2 q=vec2(atan(lP.x,lP.z+.02)*.17,lP.y)/.074;float rw=floor(q.y);q.x+=mod(rw,2.)*.5;vec2 z=fract(q)-.5;float ag=atan(z.y,z.x),r=length(z);float aw=fwidth(q.y)*1.2+.01;float fl=.17+.075*cos(ag*5.+rw);float m=smoothstep(aw,-aw,abs(r-fl)-.018)+smoothstep(aw,-aw,r-.055);m*=smoothstep(.5,.15,fwidth(q.y));c=mix(c,c*1.55+.012,m*.5);}
  if(k>.18&&k<.32){c*=uTint;vec2 cu=vec2(lP.x*.55+lP.z*.5,lP.y*.2);float fo=textureLod(uNoise,cu,2.5).r;c*=(.94+.1*f)*(.84+.32*fo);ro=.9;
    float h0=fo,h1=textureLod(uNoise,cu+vec2(.012,0.),2.5).r,h2=textureLod(uNoise,cu+vec2(0.,.012),2.5).r;vec3 T=normalize(cross(vec3(0,1,0),n)+1e-4),B=cross(n,T);n=normalize(n-(T*(h1-h0)+B*(h2-h0))*1.45);}           // 옷 (빛깔을 갈아입힘)
  else if(k>.43&&k<.57){ro=.28;c*=.8+.3*f;}               // 가죽·쇠
  else if(k>.68&&k<.82){ro=.75;                               // 살
    if(uFace>=0.&&vF.x>-.5){float cell=floor(uFace+.5);vec2 uv=vec2((vF.x+(vF.y<.66?uFaceSt.x:uFaceSt.y))/5.,(vF.y+cell)/13.);vec4 t=textureGrad(uFaces,uv,dFdx(vF)*vec2(.2,.0769),dFdy(vF)*vec2(.2,.0769));if(vF.y<.66){float m=smoothstep(.9,1.,t.a)*smoothstep(.44,.58,t.r/max(t.a,.004));vec4 q=textureGrad(uFaces,vec2((vF.x-uGaze.x+4.)/5.,(vF.y-uGaze.y+cell)/13.),dFdx(vF)*vec2(.2,.0769),dFdy(vF)*vec2(.2,.0769));t.rgb=mix(t.rgb,q.rgb/max(q.a,.004)*min(t.rgb*1.06,vec3(1.)),q.a*m);}c=mix(c,pow(t.rgb/max(t.a,.004),vec3(2.2)),t.a);}
    c*=.7;e+=c*vec3(.052,.043,.044);}
  else if(k>.57&&k<.68&&vF.x<-1.5){ // 머리카락: 결과 고리 모양 빛
    c*=uHair;float t=-2.-vF.x,id=floor(vF.y),a=fract(vF.y),rn=fract(id*.379+.13);float aw=max(fwidth(t),.004)*1.2,near=smoothstep(.12,.03,fwidth(t));c*=mix(.9,1.07,t);c*=mix(1.,mix(.74,1.,smoothstep(0.,.16,min(a,1.-a))),near);
    float b=2.*a-1.,arc=1.-b*b;float w1=.052*arc*(.7+.6*rn),c1=.27+.05*(rn-.5)+.05*b*b;float ring=smoothstep(aw,-aw,abs(t-c1)-w1)+.75*smoothstep(aw,-aw,abs(t-c1-.095-.02*rn)-.012*arc);c=mix(c,min(c*1.75+.05,vec3(1.)),min(ring,1.)*mix(.25,.72,near)*smoothstep(-.35,.25,n.y+.35));e+=c*.016;ro=.6;}
  else if(k>.93){e+=c*7.*uGlow;c*=.2;}                        // 빛나는 곳
  else {c*=.8+.35*f;}
  if(k<.68)ro=mix(ro,ro*.78,uWet*(.3+.7*max(n.y,0.)));
  {float rm=1.-abs(dot(n,normalize(uCam-wP)));e+=uHit*(vec3(1.5,.62,.34)*smoothstep(.45,.95,rm)+c*.8);}
  if(uInk>.5&&uVn.z>.5&&vF.x>-1.5&&lP.y>uVn.x+uVn.y*.74&&lP.y<uVn.x+uVn.y*1.12&&length(lP.xz+vec2(0.,.01))<.1)discard;
  if(uInk>.5){oA=vec4(sqrt(k>.68&&k<.82?c*vec3(.24,.09,.08):k>.57&&k<.68&&vF.x<-1.5?c*mix(vec3(.2),vec3(.34,.3,.4),smoothstep(6.,14.,distance(wP,uCam))*1.6):c*.13),1.);oN=vec4(n,-.3);oE=vec4(0,0,0,1);return;}
  oA=vec4(sqrt(c),ro);oN=vec4(n,k>.43&&k<.57?.5:k>.93?0.:k<.57?-.6:-1.);oE=vec4(e,1);}
`;
SH.depth_fs=`void main(){}`;
SH.fs_vs=`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
SH.recon=`
uniform sampler2D uDepth;uniform mat4 uIVP;
vec3 wpos(vec2 uv,float d){vec4 p=uIVP*vec4(vec3(uv,d)*2.-1.,1);return p.xyz/p.w;}
float sat1(float x){return clamp(x,0.,1.);}
`;
SH.ao_fs=SH.common+SH.recon+`
in vec2 uv;out vec4 o;uniform sampler2D uNrm;uniform mat4 uVP2;uniform vec3 uCam;
void main(){float d=textureLod(uDepth,uv,0.).r;if(d>=1.){o=vec4(1);return;}vec3 p=wpos(uv,d),n=textureLod(uNrm,uv,0.).xyz;float dist=length(p-uCam);p+=n*.02+n*dist*.001;
  float a=h21(gl_FragCoord.xy)*6.283,oc=0.;vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(n,t);
  for(int i=0;i<12;i++){float fi=(float(i)+h21(gl_FragCoord.yx+float(i)))/12.;float an=a+float(i)*2.4,z=1.-fi*.8,r=sqrt(1.-z*z);vec3 s=(t*cos(an)*r+b*sin(an)*r+n*z)*(.06+1.15*fi*fi);
    vec4 q=uVP2*vec4(p+s,1);vec2 su=q.xy/q.w*.5+.5;float sd=textureLod(uDepth,su,0.).r;vec3 sp=wpos(su,sd);float dz=length(p+s-uCam)-length(sp-uCam);oc+=step(.015,dz)*smoothstep(1.6,.4,dz);}
  float v=1.-oc/12.;o=vec4(v*v);}`;
SH.blur_fs=`in vec2 uv;out vec4 o;uniform sampler2D uT;void main(){vec2 p=1./vec2(textureSize(uT,0));float s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)s+=texture(uT,uv+(vec2(x,y)+.5)*p).r;o=vec4(s/16.);}`;
SH.brdf=`
float ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d+1e-5);}
vec3 shade(vec3 N,vec3 Vd,vec3 L,vec3 alb,float ro,float me){float nl=max(dot(N,L),0.);if(nl<=0.)return vec3(0);vec3 H=normalize(L+Vd);float nh=max(dot(N,H),0.),nv=max(dot(N,Vd),.04),vh=max(dot(Vd,H),0.);float a=max(ro*ro,.004);
  vec3 F0=mix(vec3(.04),alb,me);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float k=(ro+1.);k=k*k/8.;float G=nl*nv/((nl*(1.-k)+k)*(nv*(1.-k)+k));return (alb*(1.-me)*(1.-F)/PI+F*ggx(nh,a)*G/(4.*nl*nv+1e-3))*nl;}
`;
SH.toon=`
// 만화 명암: 밝은 면과 그늘 두 단계
vec3 toon(vec3 N,vec3 Vd,vec3 L,vec3 alb,float k){float s=smoothstep(.65,.95,k);L=normalize(L*vec3(1.,mix(.8,.42,s),1.));float h=dot(N,L);float t=smoothstep(mix(.03,.02,s),mix(.22,.15,s),h);alb*=1.+s*t*(1.-t)*vec3(.7,.1,.05);vec3 dk=alb*mix(vec3(.2,.19,.26),vec3(.5,.34,.4),s)*smoothstep(-.8,.2,h);float rim=pow(1.-max(dot(N,Vd),0.),3.5)*smoothstep(-.25,.35,h)*.55;return (mix(dk,alb*.82,t)+alb*rim)/PI;}
`;
// 바탕빛: 하늘빛 + 틈의 빛(그림자)
SH.amb_fs=SH.common+SH.recon+SH.brdf+SH.toon+`
in vec2 uv;out vec4 o;uniform sampler2D uAlb,uNrm,uAO;uniform sampler2DShadow uShadow;uniform mat4 uSVP;uniform vec3 uCam,uKeyDir,uKeyCol;uniform float uIndoor;
void main(){float d=texture(uDepth,uv).r;if(d>=1.){o=vec4(0);return;}vec4 a=texture(uAlb,uv),n=texture(uNrm,uv);a.rgb*=a.rgb;vec3 p=wpos(uv,d);vec3 Vd=normalize(uCam-p);float ao=texture(uAO,uv).r;
  vec3 am=mix(vec3(.050,.036,.034),vec3(.030,.040,.062),n.y*.5+.5)*1.25;am*=mix(1.,.55,uIndoor);vec3 c=a.rgb*am*ao*(1.-n.a*.5);
  vec4 s=uSVP*vec4(p+n.xyz*.06,1);vec3 q=s.xyz/s.w*.5+.5;float sh=1.;if(all(greaterThan(q,vec3(0)))&&all(lessThan(q,vec3(1)))){sh=0.;float r=h21(gl_FragCoord.xy)*6.28;for(int i=0;i<8;i++){float an=r+float(i)*2.4;vec2 e=vec2(cos(an),sin(an))*sqrt(float(i)+.5)*.00042;sh+=texture(uShadow,vec3(q.xy+e,q.z-.0009));}sh/=8.;}
  if(n.a<-.1){c=a.rgb*am*mix(ao,1.,.65)*1.9+toon(n.xyz,Vd,uKeyDir,a.rgb,-n.a)*uKeyCol*mix(sh,1.,.25)*1.1;}else c+=shade(n.xyz,Vd,uKeyDir,a.rgb,max(a.a,.2),n.a)*uKeyCol*sh*mix(ao,1.,.6);o=vec4(c,1);}`;
// 점빛: 화면에서 빛이 닿는 네모만 칠한다. 빗속 안개에 번지는 빛까지
SH.light_vs=`
layout(location=0)in vec4 aPR;layout(location=1)in vec4 aCol;layout(location=2)in vec4 aDir;uniform mat4 uVP;uniform vec3 uCam;flat out vec4 vPR,vCol,vDir;out vec2 uv;
void main(){vPR=aPR;vCol=aCol;vDir=aDir;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 lo=vec2(1),hi=vec2(-1);bool full=distance(aPR.xyz,uCam)<aPR.w*1.05;
  if(!full){for(int i=0;i<8;i++){vec3 c=aPR.xyz+aPR.w*(vec3(i&1,(i>>1)&1,(i>>2)&1)*2.-1.);vec4 p=uVP*vec4(c,1);if(p.w<.05){full=true;break;}vec2 s=p.xy/p.w;lo=min(lo,s);hi=max(hi,s);}}
  if(full){lo=vec2(-1);hi=vec2(1);}lo=max(lo,-1.);hi=min(hi,1.);vec2 s=mix(lo,hi,q);uv=s*.5+.5;gl_Position=vec4(s,0,1);}`;
SH.light_fs=SH.common+SH.recon+SH.brdf+SH.toon+`
flat in vec4 vPR,vCol,vDir;in vec2 uv;out vec4 o;uniform sampler2D uAlb,uNrm;uniform vec3 uCam;uniform float uFog;
void main(){float d=texture(uDepth,uv).r;vec3 p=wpos(uv,d);vec3 c=vec3(0);vec3 tl=vPR.xyz-p;float dl=length(tl);float R=vPR.w;
  if(d<1.&&dl<R){vec4 a=texture(uAlb,uv),n=texture(uNrm,uv);vec3 L=tl/dl;float w=1.-pow(dl/R,4.);float at=w*w/(dl*dl+.35);if(vDir.w>-.99)at*=smoothstep(vDir.w,vDir.w+.22,dot(-L,vDir.xyz));vec3 li=vCol.rgb*at*10.;if(n.a<-.1){li/=1.+dot(li,vec3(.3,.5,.2))*.5;c=toon(n.xyz,normalize(uCam-p),L,a.rgb*a.rgb,-n.a)*li;}else c=shade(n.xyz,normalize(uCam-p),L,a.rgb*a.rgb,a.a,n.a)*li;}
  if(uFog*vCol.a>0.){vec3 rd=p-uCam;float td=min(length(rd),260.);rd=normalize(rd);vec3 q=uCam-vPR.xyz;float b=dot(rd,q),cc=dot(q,q)-b*b;float s=1./sqrt(max(cc,.02));float I=s*(atan((td+b)*s)-atan(b*s));float w=1.-cc/(R*R);if(w>0.){float lim=1.;if(vDir.w>-.99){float t=clamp(-b,0.,td);vec3 e=normalize(uCam+rd*t-vPR.xyz+vec3(0,-.01,0));lim=smoothstep(vDir.w-.1,vDir.w+.25,dot(e,vDir.xyz))*1.6;}c+=vCol.rgb*I*w*w*uFog*vCol.a*lim;}}
  o=vec4(c,1);}`;
// 젖은 길에 비친 도시 + 하늘 + 안개
SH.ssr_fs=SH.common+SH.recon+SH.sky.replace('vec3 riftGlow','\nvec3 riftGlow')+`
in vec2 uv;out vec4 o;uniform sampler2D uScene,uSceneB,uAlb,uNrm;uniform mat4 uVPm;uniform float uSSR,uFogD,uIndoor;
void main(){float d=texture(uDepth,uv).r;vec3 p=wpos(uv,d);vec3 rd=normalize(p-uCam);vec3 c=texture(uScene,uv).rgb;
  if(d>=1.){vec3 s=sky(rd);o=vec4(c+s,1);return;}
  vec4 a=texture(uAlb,uv),n=texture(uNrm,uv);float ro=a.a,di=length(p-uCam);
  if(ro<.5){vec3 N=normalize(n.xyz);vec3 r=reflect(rd,N);float fr=.03+.97*pow(1.-max(dot(-rd,N),0.),5.);fr=mix(fr,.6,n.a*.6)*smoothstep(.5,.12,ro);vec3 rc=sky(vec3(r.x,abs(r.y),r.z))*mix(.8,.12,uIndoor)+vec3(.02,.016,.018);float hit=0.;
    if(uSSR>.5&&fr>.004){float st=.18+di*.02,t=st*(.4+h21(gl_FragCoord.xy+fract(uTime)*61.));vec3 q;float pt=0.;for(int i=0;i<34;i++){q=p+N*.03+r*t;vec4 h=uVPm*vec4(q,1);if(h.w<.05)break;vec2 u=h.xy/h.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float sd=textureLod(uDepth,u,0.).r;vec3 sp=wpos(u,sd);float dz=length(q-uCam)-length(sp-uCam);
          if(dz>0.&&dz<max(st*2.2,.5)&&sd<1.){float lo=pt,hi=t;for(int j=0;j<5;j++){float m=(lo+hi)*.5;vec3 e=p+N*.03+r*m;vec4 g=uVPm*vec4(e,1);vec2 v=g.xy/g.w*.5+.5;float dd=length(e-uCam)-length(wpos(v,textureLod(uDepth,v,0.).r)-uCam);if(dd>0.)hi=m;else lo=m;u=v;}
            vec2 ed=smoothstep(vec2(0),vec2(.12),u)*smoothstep(vec2(1),vec2(.88),u);hit=ed.x*ed.y;rc=mix(rc,textureLod(uSceneB,u,clamp(ro*9.+t*ro*.35,0.,5.)).rgb,hit);break;}
          pt=t;t+=st;st*=1.13;}}
    c+=rc*fr*mix(vec3(1),a.rgb*a.rgb*2.,n.a);}
  float f=1.-exp(-pow(di*uFogD,1.25));f*=mix(1.,.55,sat1(p.y/90.));vec3 fc=mix(vec3(.050,.044,.056),vec3(.06,.10,.17),pow(sat1(rd.x),3.)*uRift);c=mix(c,fc,f*(1.-uIndoor*.7));
  o=vec4(c,1);}`.replace(/$/,'');
SH.sky=SH.sky;
SH.part_vs=`
layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;layout(location=2)in vec4 aC;uniform mat4 uVP;uniform vec3 uCam,uR,uU;out vec2 q;out vec4 vC;flat out float kind;out float vD;
void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 p=aA.xyz;kind=aB.w;
  if(kind>.5&&kind<1.5){vec3 d=aB.xyz;vec3 s=normalize(cross(d,p-uCam));p+=d*(q.y*.5+.5)+s*q.x*aA.w;}else{float a=aB.x,c=cos(a),s=sin(a);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c);p+=(uR*r.x+uU*r.y)*aA.w;}
  vC=aC;vD=length(p-uCam);gl_Position=uVP*vec4(p,1);}`;
SH.part_fs=SH.common+SH.recon+`
in vec2 q;in vec4 vC;flat in float kind;in float vD;out vec4 o;uniform vec3 uCam;uniform vec2 uRes;uniform sampler2D uNoise;
void main(){vec2 u=gl_FragCoord.xy/uRes;float d=textureLod(uDepth,u,0.).r;float sd=length(wpos(u,d)-uCam);if(sd<vD)discard;float soft=clamp((sd-vD)*2.,0.,1.);float a;
  if(kind<.5){float r=length(q);a=exp(-r*r*3.5)*smoothstep(1.,.7,r);}else if(kind<1.1){float w=1.-abs(q.y);float x=abs(q.x)/max(w,.03);a=smoothstep(1.,.35,x)*smoothstep(0.,.12,w);soft=1.;}
  else if(kind<1.5){a=(1.-q.x*q.x)*smoothstep(1.,.8,abs(q.y));soft=1.;}
  else if(kind<2.5){float r=length(q);float n=texture(uNoise,q*.18+vC.rg).g;a=smoothstep(1.,.1,r)*smoothstep(.25,.7,n+.25*(1.-r))*.8;}
  else{float r=length(q);a=smoothstep(.16,.0,abs(r-.82));}
  a*=vC.a*soft;if(kind>1.5&&kind<2.5)o=vec4(vC.rgb*a,a);else o=vec4(vC.rgb*a,0.);}`;
SH.rain_vs=SH.common+`
uniform mat4 uVP;uniform vec3 uCam;uniform float uTime;out float a;out vec3 wp;uniform sampler2D uRoof;uniform vec4 uRoofB;
void main(){int id=gl_InstanceID;vec3 r=h23(vec2(float(id),7.));float bx=26.;float sp=19.+r.x*6.;vec3 p=vec3(r.x*937.,-uTime*sp+r.y*977.,r.z*871.);p.x+=uTime*1.6;p=mod(p-uCam,bx)-bx*.5+uCam;p.y+=3.;vec3 dir=normalize(vec3(1.6,-sp,0));float L=.42+r.y*.3;
  vec3 s=normalize(cross(dir,p-uCam));vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);wp=p+dir*q.y*L+s*(q.x-.5)*.011;a=.6+.4*r.z;
  vec2 ru=(p.xz-uRoofB.xy)/uRoofB.zw;float h=textureLod(uRoof,ru,0.).r;if(p.y<h)a=0.;gl_Position=uVP*vec4(wp,1);if(a==0.)gl_Position=vec4(2,2,2,1);}`;
SH.rain_fs=SH.recon+`in float a;in vec3 wp;out vec4 o;uniform vec3 uCam;uniform vec2 uRes;uniform sampler2D uSceneB;
void main(){vec2 u=gl_FragCoord.xy/uRes;float d=textureLod(uDepth,u,0.).r;float vd=length(wp-uCam);if(length(wpos(u,d)-uCam)<vd)discard;vec3 b=textureLod(uSceneB,u,4.).rgb;o=vec4((b*.85+vec3(.028,.033,.042))*a*.42*smoothstep(.4,1.6,vd),0);}`;
SH.down_fs=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform float uFirst;
void main(){vec2 p=1./vec2(textureSize(uT,0));vec3 a=vec3(0);
#define S(x,y) min(texture(uT,uv+vec2(x,y)*p).rgb,vec3(40.))
 a+=S(0,0)*.125+(S(-1,-1)+S(1,-1)+S(-1,1)+S(1,1))*.125+(S(-2,-2)+S(2,-2)+S(-2,2)+S(2,2))*.03125+(S(0,-2)+S(0,2)+S(-2,0)+S(2,0))*.0625;
 if(uFirst>.5){float l=max(a.r,max(a.g,a.b));a*=smoothstep(.25,1.6,l);}o=vec4(a,1);}`;
SH.up_fs=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform float uK;void main(){vec2 p=1./vec2(textureSize(uT,0));vec3 a=texture(uT,uv).rgb*4.;
 a+=(texture(uT,uv+vec2(p.x,0)).rgb+texture(uT,uv-vec2(p.x,0)).rgb+texture(uT,uv+vec2(0,p.y)).rgb+texture(uT,uv-vec2(0,p.y)).rgb)*2.;a+=texture(uT,uv+p).rgb+texture(uT,uv-p).rgb+texture(uT,uv+vec2(p.x,-p.y)).rgb+texture(uT,uv+vec2(-p.x,p.y)).rgb;o=vec4(a/16.*uK,1);}`;
SH.final_fs=SH.common+SH.recon+`uniform float uDof,uFoc;uniform vec3 uCam;in vec2 uv;out vec4 o;uniform sampler2D uScene,uBloom,uNoise;uniform float uTime,uHurt,uGray,uFade,uVision,uExp,uScan,uSlow;uniform vec3 uFadeCol;uniform vec2 uRes;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=uv-.5;float r2=dot(c,c);float ca=.0011+.006*uHurt+.012*uVision+.004*uSlow;vec2 w=vec2(0);if(uVision>0.)w=(texture(uNoise,uv*.7+uTime*.03).gb-.5)*.03*uVision;vec2 u=uv+w;
 vec3 s=vec3(texture(uScene,u+c*ca*r2*4.).r,texture(uScene,u).g,texture(uScene,u-c*ca*r2*4.).b);if(uDof>.01){float d0=length(wpos(u,textureLod(uDepth,u,0.).r)-uCam);float am=smoothstep(uFoc+.35,uFoc+2.6,d0)*uDof;if(am>.02){vec3 q=s;float w0=1.;float rot=h21(gl_FragCoord.xy)*6.283;for(int i=0;i<26;i++){float r=sqrt((float(i)+.5)/26.),an=float(i)*2.39996+rot;vec2 o2=vec2(cos(an),sin(an))*r*am*.0125*vec2(uRes.y/uRes.x,1.);float d1=length(wpos(u+o2,textureLod(uDepth,u+o2,0.).r)-uCam);float ww=smoothstep(uFoc+.2,uFoc+.7,d1);vec3 z=min(textureLod(uScene,u+o2,0.).rgb,vec3(12.));q+=z*ww;w0+=ww;}s=q/w0;}}
 vec3 b=texture(uBloom,u).rgb;s=s+b*.085;s*=uExp;
 s=mix(s,vec3(dot(s,vec3(.3,.59,.11)))*vec3(.75,.95,1.1),uScan*.65);
 s=aces(s*1.35);s=pow(s,vec3(1./2.2));float l=dot(s,vec3(.3,.59,.11));
 s=mix(s,s*vec3(.95,1.,1.07),(1.-l)*.6);s=mix(vec3(l),s,1.1);s=mix(s,vec3(l)*vec3(1.,.985,.96),uGray);s=mix(s,vec3(l)*vec3(.75,.95,1.12),uVision*.6);
 s*=1.-r2*(.75+.8*uHurt+.6*uSlow);s=mix(s,vec3(.42,.02,.01),uHurt*r2*1.6);s+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*mix(.022,.007,uDof);s=mix(s,uFadeCol,uFade);o=vec4(s,l);}`;
SH.fxaa_fs=`in vec2 uv;out vec4 o;uniform sampler2D uT;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 p=1./vec2(textureSize(uT,0));vec3 m=texture(uT,uv).rgb;float a=L(texture(uT,uv+vec2(-1,-1)*p).rgb),b=L(texture(uT,uv+vec2(1,-1)*p).rgb),c=L(texture(uT,uv+vec2(-1,1)*p).rgb),d=L(texture(uT,uv+vec2(1,1)*p).rgb),e=L(m);
 float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.1)){o=vec4(m,1);return;}
 vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float rd=max((a+b+c+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+rd),-8.,8.)*p;
 vec3 A=.5*(texture(uT,uv+g*(1./3.-.5)).rgb+texture(uT,uv+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uT,uv-g*.5).rgb+texture(uT,uv+g*.5).rgb);float l=L(B);o=vec4(l<lo||l>hi?A:B,1);}`;
SH.copy_fs=`in vec2 uv;out vec4 o;uniform sampler2D uT;void main(){o=min(texture(uT,uv),vec4(30.));}`;
