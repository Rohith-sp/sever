// Every surface shares one light model: a cool key from behind, the black hole ahead, and a pulse on each beat.
export const LIGHT = `
const vec3 HD=vec3(0.,.1287,-.9917);
uniform float uKick,uPulse,uT;uniform vec3 uCam;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 envm(vec3 r){float s=max(dot(r,HD),0.);vec3 c=mix(vec3(.012,.02,.045),vec3(.05,.095,.17),smoothstep(-.3,1.,r.y));
 c+=vec3(1.,.30,.06)*(pow(s,8.)*.22+pow(s,90.)*1.6);c+=vec3(1.,.55,.2)*exp(-abs(r.y-.13)*30.)*smoothstep(.72,1.,s)*1.5;
 c+=vec3(.25,.42,.62)*pow(max(dot(r,normalize(vec3(-.5,.6,.62))),0.),14.)*1.2;return c;}
vec3 haze(vec3 c,vec3 P){vec3 d=P-uCam;float l=length(d);d/=l;float f=1.-exp(-pow(l*.0037,1.35));
 return mix(c,mix(vec3(.018,.032,.07),vec3(.42,.115,.022),pow(max(dot(d,HD),0.),16.)*.85),f);}
vec3 lit(vec3 P,vec3 N,vec3 alb,float gloss){vec3 V=normalize(uCam-P);float fr=pow(clamp(1.-dot(N,V),0.,1.),5.);
 vec3 l=vec3(.075,.1,.16)*(.65+.35*N.y)+vec3(.42,.6,.9)*max(dot(N,normalize(vec3(-.5,.62,.6))),0.)*.62+vec3(1.,.4,.12)*(max(dot(N,HD),0.)*1.5+pow(max(dot(N,HD)+.3,0.),2.)*.16);
 float pr=(-P.z-uPulse)/11.;l+=vec3(.35,.75,1.)*exp(-pr*pr)*uKick*(.25+max(N.z,0.))*1.5;
 return alb*l+envm(reflect(-V,N))*mix(gloss*.16,1.,fr*gloss)*(.35+gloss);}
`;
const CUT = `uniform float uCutA,uCutP,uCutOn;uniform float uC;`;

export const cityV = `${LIGHT}${CUT}attribute vec4 aA;attribute vec4 aB;uniform float uTrav,uLen;uniform vec4 uHole;
varying vec3 vP,vN;varying vec2 vF;varying vec4 vS;
void main(){float z=mod(aA.y-uTrav,uLen)-30.,k=1.,bl=0.;
 if(uCutOn>.5){if(z>uCutA+uC)z-=uC*uCutP;else if(z>uCutA){bl=uCutP;k=1.-uCutP*uCutP;}}
 float shr=1.-smoothstep(150.,300.,z)*.93;k*=shr;float seed=aA.z,m=(1.+uKick*.2*step(.55,h1(seed*3.1)))*k,h=aB.y*m,a=aA.x+bl*(h1(seed)-.5)*.5;
 vec3 p=position;float w=aB.x*k,d=aB.z*k;float rad=80.-aA.w*m-p.y*h+bl*26.;float u=p.x*w;float s=sin(a),c=cos(a);
 vec3 P=vec3(s*rad+c*u,58.-c*rad+s*u,-(z+p.z*d+bl*(h1(seed*7.)-.5)*30.));
 vec3 n=normal;vN=vec3(-s*n.y+c*n.x,c*n.y+s*n.x,n.z*-1.);vN=normalize(vN);
 if(uHole.w>0.){vec3 q=uHole.xyz-P;float g=uHole.w*exp(-dot(q,q)*.00045);P+=q*g*.62;}
 vF=abs(n.x)>.5?vec2(p.z*aB.z+aB.z*.5,p.y*aB.y):abs(n.z)>.5?vec2(p.x*aB.x+aB.x*.5,p.y*aB.y):vec2(-1.);
 vS=vec4(seed,aB.w,aB.y,abs(n.x)>.5?aB.z:aB.x);vP=P;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
export const cityF = `${LIGHT}varying vec3 vP,vN;varying vec2 vF;varying vec4 vS;
void main(){vec3 N=normalize(vN);float t=vS.y;vec3 alb=mix(vec3(.10,.115,.14),vec3(.2,.17,.15),h1(vS.x*5.));vec3 em=vec3(0.);float gl=.5;
 if(vF.x>=0.){vec2 g=vF/vec2(1.5+t,2.1);vec2 id=floor(g),f=fract(g);float fw=max(fwidth(g.x),fwidth(g.y));float aa=1.-smoothstep(.18,.6,fw);
  float r=h2(id+vS.x*17.);float on=step(.62+.2*sin(vS.x*40.),r);float fl=step(.86,h2(vec2(id.y,vS.x)));on=max(on,fl*step(.25,r));
  float win=smoothstep(.12,.2,f.x)*smoothstep(.12,.2,1.-f.x)*smoothstep(.2,.28,f.y)*smoothstep(.14,.22,1.-f.y);
  vec3 wc=mix(vec3(1.,.42,.12),vec3(.28,.62,1.),step(.72,h1(vS.x*9.+floor(id.y*.2))));
  em=wc*mix(.10,win*on*(.25+1.25*h2(id*1.7+vS.x)),aa)*(.75+uKick*.5);alb*=mix(.8,1.-win*.75,aa);gl=mix(.5,.35+win*.65,aa);
  float ln=step(.8,h1(vS.x*2.7))*smoothstep(.35,.1,abs(vF.x-vS.w*.5));float eq=step(vF.y/vS.z,.3+.7*uKick*h1(vS.x*4.)+.2);
  em+=ln*mix(vec3(1.,.25,.06),vec3(.2,.75,1.),step(.6,h1(vS.x*8.)))*(.3+2.*eq);
  float ed=min(vF.x,vS.w-vF.x);alb*=.6+.4*smoothstep(0.,.5,ed);}
 else{em=vec3(1.,.12,.05)*step(.93,h1(vS.x*6.))*uKick*1.5;}
 gl_FragColor=vec4(haze(lit(vP,N,alb,gl)+em,vP),1.);}`;

export const roadV = `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const roadF = `${LIGHT}${CUT}varying vec3 vP;uniform float uDist,uU,uPx,uZone,uBoost;uniform vec2 uGap[6];uniform vec4 uHole;
void main(){float z=-vP.z;float ed=1e3;for(int i=0;i<6;i++){vec2 g=uGap[i];if(z>g.x&&z<g.y)discard;ed=min(ed,min(abs(z-g.x),abs(z-g.y)));}
 float d=z+uDist;vec2 q=vec2(vP.x,mod(d,uU*32.));float n=vn(q*vec2(1.6,.9))*.6+vn(q*7.)*.4;float wet=smoothstep(.38,.62,vn(q*vec2(.22,.09)+3.));
 float aw=fwidth(vP.x)+.02;
 vec3 N=normalize(vec3((n-.5)*.1*(1.-wet*.8),1.,(vn(q*vec2(2.3,.6)+9.)-.5)*.09*(1.-wet*.7)));
 vec3 c=lit(vP,N,vec3(.05,.055,.065)*(.6+n*.7),.22+wet*.5);
 float lane=0.;for(int i=0;i<4;i++)lane+=smoothstep(.07+aw,.07,abs(vP.x+4.35-2.9*float(i)));
 float dash=smoothstep(.02,.05,abs(fract(d/uU*2.)-.5)-.18);c+=lane*dash*vec3(.8,.85,.95)*.55;
 float bt=fract(d/uU);float bl=smoothstep(.35+aw,.3,abs(bt-.0)*uU)+smoothstep(.35+aw,.3,(1.-bt)*uU);c+=bl*vec3(.3,.6,1.)*(.03+.3*uKick*exp(-abs(z-uPulse)*.04));
 float rail=smoothstep(.35,.12,abs(abs(vP.x)-7.85));c+=rail*mix(vec3(1.,.26,.04),vec3(1.,.5,.2),uKick)*(1.1+1.6*exp(-abs(z-uPulse)*.05)*uKick);
 c+=vec3(1.,.36,.08)*exp(-abs(abs(vP.x)-7.85)*1.1)*.13;
 c+=vec3(1.,.28,.05)*(exp(-ed*1.4)*2.6+exp(-ed*.22)*.22);
 if(uZone>0.&&z>uU&&z<uU*5.){float s=smoothstep(.42,.5,fract((d+abs(vP.x)*1.)*.18-uT*2.));c+=vec3(1.,.95,.9)*uZone*(.10+.3*s)*smoothstep(8.,6.,abs(vP.x));c+=uZone*vec3(1.)*3.*(smoothstep(.5,.2,abs(z-uU))+smoothstep(.8,.3,abs(z-uU*5.)));}
 vec2 sp=vec2(vP.x-uPx,(z+.6)*.55);c*=1.-.75*exp(-dot(sp,sp)*.7);vec2 eg=vec2(vP.x-uPx,(z+4.6)*.5);c+=vec3(1.,.42,.12)*exp(-dot(eg,eg)*.42)*(.35+uBoost*.6);
 if(uHole.w>0.){float r=length(vec2(vP.x-uHole.x,vP.z-uHole.z));c+=vec3(1.,.45,.15)*uHole.w*2.*exp(-abs(r-14.)*.25);}
 gl_FragColor=vec4(haze(c,vP),mix(.93,.62,wet));}`;

export const solidV = `varying vec3 vP,vN,vL,vSc,vC;
#ifdef VC
attribute vec4 aC;varying vec4 vA;
#endif
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vSc=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));vL=position;vC=vec3(1.);
#ifdef USE_INSTANCING_COLOR
 vC=instanceColor;
#endif
#ifdef VC
 vA=aC;
#endif
 vN=normalize(mat3(m)*(normal/(vSc*vSc))+vec3(0.,1e-5,0.));vec4 w=m*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const blockF = `${LIGHT}varying vec3 vP,vN,vL,vSc,vC;
void main(){vec3 N=normalize(vN);vec3 e=max(.5-abs(vL),0.)*vSc;vec3 a=abs(vL)*2.;float d=a.x>.999?min(e.y,e.z):a.y>.999?min(e.x,e.z):min(e.x,e.y);
 vec2 uv=a.x>.999?vP.zy:a.y>.999?vP.xz:vP.xy;float pl=smoothstep(.0,.05,abs(fract(uv.y*.42)-.5)-.0)*smoothstep(0.,.05,abs(fract(uv.x*.5+floor(uv.y*.42+.5)*.37)-.5));
 vec3 c=lit(vP,N,vec3(.13,.135,.15)*(.55+.45*pl)*(.75+.4*vn(uv*2.)),.7);
 float ch=smoothstep(.5,.55,fract((uv.x+uv.y)*.55))*smoothstep(1.35,1.3,abs(vL.y+.5)*vSc.y);
 c=mix(c,vC*.12,ch*.8);c+=vC*(smoothstep(.12,.05,d)*1.7+exp(-d*3.)*.07);gl_FragColor=vec4(haze(c,vP),1.);}`;
export const glowF = `${LIGHT}varying vec3 vP,vN,vL,vSc,vC;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);float f=pow(clamp(1.-abs(dot(N,V)),0.,1.),1.5);
 float k=max(vC.r,max(vC.g,vC.b));vec3 c=k<.3?lit(vP,N,vC,.6):vC*(.32+f*.8)+lit(vP,N,vC*.2,.8);gl_FragColor=vec4(haze(c,vP),1.);}`;
export const craftF = `${LIGHT}varying vec3 vP,vN,vL,vSc,vC;varying vec4 vA;uniform float uGhost,uBoost,uHit;uniform vec3 uTint;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uCam-vP);
 if(uGhost>.5){float f=pow(clamp(1.-abs(dot(N,V)),0.,1.),1.6);float s=.55+.45*sin(vP.y*26.-uT*14.);gl_FragColor=vec4(uTint*(.10+f*1.5+vA.a*2.2)*(.6+.4*s),.72+.28*f);return;}
 vec3 c=lit(vP,N,vA.rgb,.95);float fr=pow(clamp(1.-dot(N,V),0.,1.),4.);c+=envm(reflect(-V,N))*(.12+fr*.6);c+=vA.a*mix(vec3(1.,.3,.06),vec3(1.,.8,.55),uBoost)*(2.6+uKick*1.6);
 c=mix(c,vec3(3.,.4,.2),uHit*.7);gl_FragColor=vec4(c,1.);}`;

export const skyF = `uniform float uEye,uPx;varying vec3 vD;${LIGHT}
vec3 heat(float t){return vec3(1.,.24+.42*t,.04+.4*t*t)*(.12+t*2.);}
void main(){vec3 d=normalize(vD);vec3 c=vec3(.006,.01,.024);float s=max(dot(d,HD),0.);
 vec2 w=d.xy/max(.12,abs(d.z));float nb=vn(w*2.+uT*.01)*.6+vn(w*5.-uT*.02)*.4;c+=vec3(.05,.09,.2)*nb*nb*.9;c+=vec3(.55,.17,.04)*pow(s,9.)*(.35+nb);
 if(d.z<0.){vec2 q=vec2(d.x,d.y)/-d.z;q=(q-vec2(0.,.150))/.074;q=mat2(.985,.17,-.17,.985)*q;float r=length(q);
  vec2 lq=q*(1.+1.4/(r*r+.4));vec3 g=floor(vec3(lq*22.,3.));float st=step(.985,h2(g.xy));c+=st*smoothstep(-.02,.06,d.y)*smoothstep(.45,.05,length(fract(lq*22.)-.5))*vec3(.8,.9,1.)*1.2*smoothstep(1.1,1.5,r);
  float an=atan(q.y,q.x);float dop=1.+.65*(-q.x/max(r,.001));
  float arc=smoothstep(1.02,1.12,r)*exp(-(r-1.12)*2.3);float tx=.45+.55*vn(vec2(an*5.+uT*.6,r*16.))*(.6+.8*vn(vec2(an*2.-uT*.3,r*40.)));
  c*=smoothstep(.96,1.04,r);c+=heat(clamp(tx,0.,1.))*arc*dop*(q.y>0.?1.25:.55)*1.1;
  if(uEye>.01){vec2 z=q-vec2(uPx*.045,-.12);float er=length(z),lid=1.02*sqrt(max(0.,1.-q.x*q.x*.95))*uEye*(1.-smoothstep(.96,1.,sin(uT*1.7)));float ins=smoothstep(.02,-.03,abs(q.y)-lid)*step(r,1.);
   float fib=.45+.55*vn(vec2(atan(z.y,z.x)*9.,er*5.));vec3 ir=mix(vec3(1.4,.5,.05),vec3(.7,.04,.01),smoothstep(.12,.62,er))*fib;vec3 ey=mix(ir,vec3(.55,.42,.34)*(.7-.5*vn(q*14.)),smoothstep(.6,.66,er));ey*=smoothstep(.03,.07,abs(z.x)+max(0.,abs(z.y)-.4)*.4);c=mix(c,ey*1.3,ins);}
  c+=vec3(1.,.82,.6)*exp(-abs(r-1.04)*42.)*1.6*dop;
  vec2 e=vec2(q.x,q.y*8.5+.12*q.x*0.);float er=length(e);float ea=atan(e.y,e.x);float str=vn(vec2(er*9.-0.,ea*2.+uT*1.4))*.6+vn(vec2(er*28.,ea*3.+uT*2.))*.4;
  float disc=smoothstep(1.35,1.7,er)*smoothstep(5.2,1.8,er);float front=q.y<.06*0.+.0?1.:smoothstep(.98,1.04,r);
  c+=heat(clamp(1.35-er*.24,0.,1.)*(.45+str*.8))*disc*front*dop*(1.15+uKick*.5);
 }
 gl_FragColor=vec4(c,1.);}`;
export const seamF = `varying vec3 vP;uniform float uA;void main(){float r=length(vP.xy-vec2(0.,8.));float w=(1.-uA)*70.;float a=smoothstep(1.6,0.,abs(r-w))*1.4+smoothstep(.35,0.,abs(vP.y-.1-vP.x*.05*uA))*5.*uA;a+=exp(-abs(vP.y-vP.x*.05)*.5)*uA*.7;gl_FragColor=vec4(mix(vec3(1.,.35,.08),vec3(1.,.85,.7),uA)*a*uA*.8,1.);}`;

export const quadV = `varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const brightF = `varying vec2 v;uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(a,v+o*px).rgb,vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.8,2.2,l),1.);}`;
export const blurF = `varying vec2 v;uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+px*1.385).rgb+texture2D(a,v-px*1.385).rgb)*.316;c+=(texture2D(a,v+px*3.23).rgb+texture2D(a,v-px*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`;
export const compF = `varying vec2 v;uniform sampler2D a,b1,b2;uniform float uAsp,uCh,uSp,uFl,uT,uDark,uWave;uniform vec4 uL;uniform vec3 uP0,uP1,uP2;uniform vec4 uFx,uFy;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=v;u.x=mix(u.x,.5-abs(u.x-.5)*.96,step(.5,uFx.w));u+=uFx.z*vec2(sin(u.y*9.+uT*3.)*.028,sin(u.x*7.+uT*2.3)*.016);{vec2 k=u-.5;u=.5+k*(1.+uFy.z*(dot(k,k)*2.2-.35));u.x+=uFy.w*(step(.93,hs(vec2(floor(u.y*46.),floor(uT*11.))))*.05+sin(u.y*180.+uT*30.)*.0015);}if(uFx.x>.5){vec2 g=vec2(150.*uAsp,150.);u=(floor(u*g)+.5)/g;}vec3 add=vec3(0.);float mask=1.;
 if(uL.z>.001){vec2 d=(u-uL.xy)*vec2(uAsp,1.);float r=length(d),R=uL.z;float an=atan(d.y,d.x);u-=d/vec2(uAsp,1.)*(R*R*1.5/(r*r+R*R*.18))*smoothstep(R*7.,R*.8,r);
  float sw=sin(an*3.+r/R*5.-uT*13.)*.5+.5;mask=smoothstep(R*.93,R*1.02,r);add+=vec3(1.,.62,.3)*exp(-abs(r-R*1.06)/R*20.)*2.2;add+=vec3(1.,.4,.12)*exp(-max(r-R,0.)/R*2.2)*(.2+sw)*.5*mask;
  vec2 e=vec2(d.x,d.y*7.);float er=length(e)/R;add+=vec3(1.,.6,.28)*smoothstep(1.2,1.5,er)*smoothstep(4.,1.6,er)*(.35+.65*sw)*(d.y<0.?1.:mask)*.9;}
 if(uWave>0.){vec2 d=(v-.52)*vec2(uAsp,1.);float r=length(d),w=(r-(1.-uWave)*1.2)*9.;u-=d/max(r,.01)*exp(-w*w)*.05*uWave;}
 vec2 c=u-vec2(.5,.54);float l2=dot(c,c);vec3 s=vec3(0.);
 float sm=uSp*smoothstep(.02,.3,l2)+uCh*l2*1.6,j=(hs(v*731.)-.5)*.16;vec3 wt=vec3(0.);
 for(int i=0;i<6;i++){float f=float(i)/5.;vec3 w=max(1.-abs(vec3(f*2.4-.4,f*2.4-1.2,f*2.4-2.)),.4);s+=min(texture2D(a,u-c*(f+j-.35)*sm).rgb,vec3(40.))*w;wt+=w;}
 vec3 col=s/wt*mask+texture2D(b1,u).rgb*.38*mask+texture2D(b2,u).rgb*.5*mask+add;
 col=vec3(dot(col,uP0),dot(col,uP1),dot(col,uP2));{float a=uT*2.4,co=cos(a),si=sin(a);vec3 k=vec3(.57735);col=mix(col,max(col*co+cross(k,col)*si+k*dot(k,col)*(1.-co),0.),uFy.y);}col*=mix(1.,.05+1.5*smoothstep(.42,.08,length((v-vec2(.5,.33))*vec2(uAsp,.8))),uFy.x);col*=1.-uFy.w*.22*step(.5,fract(v.y*150.));col+=uFl*vec3(1.,.82,.65);col*=1.-l2*.75;col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(.45,.5,.6),uDark);col=mix(vec3(dot(col,vec3(.25,.65,.1))),col,1.18);col=max(col,0.);float lm=max(col.r,max(col.g,col.b));col=mix(aces(col*.95),col/max(lm,.001)*aces(vec3(lm*.95)).r,.45);col=pow(col,vec3(1./2.2));col=mix(col,1.-col,uFx.y);if(uFx.x>.5)col=floor(col*6.+hs(floor(v*vec2(150.*uAsp,150.)))*.5+.25)/6.;col+=(hs(v*917.+fract(uT))-.5)*.028;gl_FragColor=vec4(col,1.);}`;
