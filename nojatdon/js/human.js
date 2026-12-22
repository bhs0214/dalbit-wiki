// 노잣돈 · 사람답게: 체중 싣기, 버릇 있는 자세, 손짓, 눈길
'use strict';
// 자세마다 손목이 갈 자리와 팔꿈치가 향할 쪽 (가슴 기준, 미터). x+ 가 그 사람의 왼쪽
const PZ={
  hip:{l:[[.175,1.0,.055],[1,.1,-.7]],tl:.05},
  hipR:{r:[[-.175,1.0,.055],[-1,.1,-.7]],tl:-.05},
  fold:{l:[[.055,1.03,.185],[1,-.5,-.35]],r:[[-.05,1.015,.2],[-1,-.5,-.35]],p:.05},
  arms:{l:[[-.085,1.17,.165],[1,-.7,.1]],r:[[.1,1.215,.175],[-1,-.7,.1]],tl:.03},
  chin:{r:[[-.045,1.375,.175],[-.5,-1,.35]],l:[[-.085,1.12,.17],[1,-.6,.1]],tl:-.07,p:.05},
  back:{l:[[.05,1.0,-.17],[1,0,-.5]],r:[[-.05,.98,-.18],[-1,0,-.5]],p:-.04},
  lap:{l:[[.06,1.03,.25],[1,-.3,-.5]],r:[[-.045,1.035,.265],[-1,-.3,-.5]],p:.06},
  lapUp:{l:[[.05,1.05,.23],[1,-.4,-.4]],r:[[-.03,1.33,.18],[-.6,-1,.2]],p:.1,tl:.05},
  // 말할 때의 손짓
  open:{r:[[-.2,1.16,.3],[-.7,-1,-.2]],mv:1},tell:{r:[[-.1,1.28,.3],[-.7,-1,-.1]],mv:1},both:{l:[[.19,1.14,.28],[.8,-1,-.2]],r:[[-.19,1.14,.28],[-.8,-1,-.2]],mv:1},neck:{r:[[-.1,1.4,.1],[-.75,-1,.35]],tl:.1,p:.08}};
const HU={
  rot(u,v){const c=V.cross(u,v),d=V.dot(u,v),k=1/(1+Math.max(-.98,d)),m=M.id();m[0]=c[0]*c[0]*k+d;m[1]=c[1]*c[0]*k+c[2];m[2]=c[2]*c[0]*k-c[1];m[4]=c[0]*c[1]*k-c[2];m[5]=c[1]*c[1]*k+d;m[6]=c[2]*c[1]*k+c[0];m[8]=c[0]*c[2]*k+c[1];m[9]=c[1]*c[2]*k-c[0];m[10]=c[2]*c[2]*k+d;return m;},
  // 가만히 있을 때의 몸: 한쪽 다리에 체중, 고개, 숨
  stand(r,dt,I){const a=r.a,t=r.t;if((r.swt=(r.swt===undefined?Math.random()*5:r.swt)-dt)<0){r.swt=5+Math.random()*7;r.swg=r.swg>0?-1:1;if(r.swg===undefined)r.swg=1;}r.sw=lerp(r.sw||0,(r.swg||1)*.9,sat(dt*1.1));const w=r.sw*I,A=Math.abs(w),pr=.075*w;
    a[0][2]+=pr;a[0][1]+=.09*w;a[1][2]-=pr*.75;a[2][2]-=pr*.75;a[2][1]-=.05*w;a[3][2]+=pr*.45;a[8][2]-=.045*w+pr;a[10][2]-=.045*w+pr;
    const q=w>0?[10,11,-1]:[8,9,1];a[q[0]][0]-=.2*A;a[q[1]][0]+=.34*A;a[q[0]][1]+=.22*A*q[2];a[4][0]+=.05*w;a[6][0]-=.05*w;a[5][0]-=.13*I;a[7][0]-=.08*I;a[4][2]+=.05*I;a[6][2]-=.05*I;r.shx=.036*w;
    a[1][0]+=.012*Math.sin(t*.63+r.ph)*I;a[2][1]+=.02*Math.sin(t*.41+r.ph)*I;},
  head(r,dt){const a=r.a,t=r.t;if((r.lkt=(r.lkt||0)-dt)<0){r.lkt=1.8+Math.random()*4;r.lk=Math.random()<.45?0:(Math.random()-.5)*.8;r.lp=(Math.random()-.5)*.12;r.ltl=(Math.random()-.5)*.12;}const near=r.near?.15:1;r.ly=lerp(r.ly||0,(r.lk||0)*near,sat(dt*2.6));r.lx=lerp(r.lx||0,(r.lp||0)*near,sat(dt*2.6));r.lz=lerp(r.lz||0,r.ltl||0,sat(dt*1.8));
    a[2][1]+=r.ly*.25;a[3][1]+=r.ly*.75;a[3][0]+=r.lx;a[3][2]+=r.lz;if(r.hdYaw){a[2][1]+=r.hdYaw*.22;a[3][1]-=r.hdYaw*.22;}
    if(r.talk>0){a[3][0]+=Math.sin(t*3.3)*.035+Math.sin(t*5.7+1)*.018;a[3][2]+=Math.sin(t*1.9)*.045;a[3][1]+=Math.sin(t*1.3+2)*.05;a[2][0]+=Math.sin(t*2.1)*.012;}
    if(r.mood===2){a[3][0]+=.1;}else if(r.mood===3)a[3][0]-=.05;},
  // 버릇 있는 자세를 골라 가며 팔을 옮긴다
  arms(r,G,dt){const g=r.g;if(!r.pz||!g.wr||r.act||r.umb||r.guard>0||r.aim>0||r.down>0||r.fi>.05||r.stag>0||r.sp>.4)return;if((r.pzt=(r.pzt===undefined?4+Math.random()*6:r.pzt)-dt)<0){r.pzt=7+Math.random()*8;r.pzi=((r.pzi||0)+1)%r.pz.length;}
    let L=PZ[r.pz[r.pzi||0]],g2=null;if(r.talk>0&&r.ges!==0){if((r.gt=(r.gt===undefined?.3:r.gt)-dt)<0){r.gt=1.5+Math.random()*1.8;r.gk=Math.random()<.62?pick(r.ges||['open','tell','both']):null;}g2=r.gk&&PZ[r.gk];}else r.gk=null;
    const t=r.t,s=g.ps||1,C=M.mul(G[2],M.T(-g.j[2][0],-g.j[2][1],-g.j[2][2])),IC=M.inv(C);
    const side=(sg,a,b,key,wk)=>{const q=(g2&&g2[key])||(L&&L[key]);const mv=g2&&g2[key]&&g2.mv;r[wk]=lerp(r[wk]||0,q?1:0,sat(dt*3.6));const st=r['s'+wk]||(r['s'+wk]=q?[q[0].slice(),q[1].slice()]:null);if(!st||r[wk]<.01)return;if(q)for(let i=0;i<3;i++){st[0][i]=lerp(st[0][i],q[0][i],sat(dt*4.2));st[1][i]=lerp(st[1][i],q[1][i],sat(dt*4.2));}
      const w=sstep(0,1,r[wk]),j=g.j[a],e0=g.j[b],h0=g.wr[sg>0?0:1];const T=[st[0][0]*(g.pw||1),st[0][1]*s,st[0][2]];T[1]+=Math.sin(t*1.7)*.003;if(mv){T[0]+=Math.sin(t*2.7)*.025*sg;T[1]+=Math.sin(t*3.6+1)*.03;T[2]+=Math.sin(t*2.2)*.015;}
      const l1=V.dist(j,e0),l2=V.dist(e0,h0);let D=V.sub(T,j),d=clamp(V.len(D),.08,(l1+l2)*.992);D=V.norm(D);const ca=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),sa=Math.sqrt(1-ca*ca);const p=V.norm(V.mad(st[1],D,-V.dot(st[1],D)));let E=V.mad(V.mad(j,D,l1*ca),p,l1*sa),W=V.mad(j,D,d);
      const fe=M.pt(IC,[G[b][12],G[b][13],G[b][14]]),fw=M.pt(IC,M.pt(G[b],V.sub(h0,e0)));E=V.lerp(fe,E,w);W=V.lerp(fw,W,w);const u1=V.norm(V.sub(E,j));E=V.mad(j,u1,l1);const u2=V.norm(V.sub(W,E));
      G[a]=M.chain(C,M.T(...j),HU.rot(V.norm(V.sub(e0,j)),u1));G[b]=M.chain(C,M.T(...E),HU.rot(V.norm(V.sub(h0,e0)),u2));r.bones.set(M.mul(G[a],M.T(-j[0],-j[1],-j[2])),a*16);r.bones.set(M.mul(G[b],M.T(-e0[0],-e0[1],-e0[2])),b*16);};
    side(1,4,5,'l','wl');side(-1,6,7,'r','wr');},
  // 눈길: 가까우면 보는 사람의 눈을, 아니면 먼 곳을
  gaze(r,d){const z=r.gz||(r.gz=[0,0]);let x=0,y=0;const now=S.time;if(!(r.sct>now)){r.sct=now+.5+Math.random()*1.9;const av=Math.random()<.16;r.sac=av?[(Math.random()-.5)*.03,.004+Math.random()*.006]:[(Math.random()-.5)*.004,(Math.random()-.5)*.003];if(av)r.sct=now+.35+Math.random()*.4;}
    if(d<8&&r.G){const m=r.G[3],h=r.head(),v=V.norm(V.sub(S.cam.pos,h)),s=1/Math.hypot(m[0],m[1],m[2]);const lx=(v[0]*m[0]+v[1]*m[1]+v[2]*m[2])*s,ly=(v[0]*m[4]+v[1]*m[5]+v[2]*m[6])*s,lz=(v[0]*m[8]+v[1]*m[9]+v[2]*m[10])*s;if(lz>.35){x=clamp(lx/lz*.032,-.026,.026);y=clamp(-ly/lz*.022,-.011,.011);}}
    x+=r.sac[0];y+=r.sac[1];if(r.mood===2&&r.talk<=0)y+=.006;z[0]=lerp(z[0],clamp(x,-.03,.03),.4);z[1]=lerp(z[1],clamp(y,-.013,.014),.4);return z;}};
