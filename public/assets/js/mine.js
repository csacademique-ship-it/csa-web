/**
 * La maquette de mine de l'accueil.
 *
 * Une petite scene WebGL 2, sans bibliotheque : un bloc de terrain que l'on
 * explore, que l'on fore, que l'on modelise, que l'on estime, que l'on
 * exploite puis que l'on remet en etat. Six etapes, celles de la liste
 * placee sous la maquette.
 *
 * Sans WebGL 2, l'image fixe reste en place et les etapes restent
 * cliquables. Si l'appareil peine, la definition baisse, puis les ombres
 * partent, puis l'image fixe revient. Rien ne tourne hors de l'ecran.
 */
(function () {
  'use strict';

  const zone = document.getElementById('mine');
  if (!zone) return;
  const etapes = Array.from(document.querySelectorAll('.etape'));
  const boite = zone.querySelector('.mine-scene');
  const bouton = zone.querySelector('.mine-lecture');
  const astuce = zone.querySelector('.mine-astuce');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUREE = 7600;

  let etape = 0, ecoule = 0, joue = false, moteur = null;

  function montrer(i) {
    etape = i;
    ecoule = 0;
    etapes.forEach((e, k) => {
      e.classList.toggle('active', k === i);
      e.querySelector('button').setAttribute('aria-pressed', String(k === i));
      e.querySelector('.etape-jauge').style.setProperty('--p', k === i && !joue ? 1 : 0);
    });
    if (moteur) moteur.changer(i);
  }
  const PAUSE = '<path d="M8 5v14M16 5v14"/>', LECTURE = '<path d="M7 4.5v15l12-7.5z"/>';
  function jouer(oui) {
    joue = oui;
    bouton.setAttribute('aria-label', oui ? 'Mettre la maquette en pause' : 'Relancer la maquette');
    bouton.querySelector('svg').innerHTML = oui ? PAUSE : LECTURE;
    if (!oui) etapes[etape].querySelector('.etape-jauge').style.setProperty('--p', 1);
  }
  etapes.forEach((e, i) => e.querySelector('button').addEventListener('click', () => { jouer(false); montrer(i); }));
  bouton.addEventListener('click', () => jouer(!joue));

  /* ══ geometrie ═════════════════════════════════════════════════ */
  const X = 1.5, Z = 1.08, FOND = -0.9;                 // demi-largeur, demi-profondeur, base du bloc
  const CX = 0.42, CZ = 0.08, EZ = 0.84;                // centre et ecrasement de la fosse
  const GRADIN = 0.085, PAS = 0.108, BERME = 0.056, SOLF = 0.1, NIVEAUX = 5, SORTIE = 2.5;
  const MIN = [0.36, -0.42, 0.08], AX = [0.57, 0.165, 0.42], CA = Math.cos(0.84), SA = Math.sin(0.84);
  const DECH = [-0.93, 0.56, 0.44];
  const TAU = Math.PI * 2;

  const cloche = (x, z, a, b, l, m) => Math.exp(-(((x - a) / l) ** 2 + ((z - b) / m) ** 2));
  function relief(x, z) {
    const calmeIci = 1 - 0.9 * cloche(x, z, CX, CZ, 0.8, 0.66);
    return 0.42 * cloche(x, z, -1.16, -0.74, 0.44, 0.4) + 0.17 * cloche(x, z, -0.6, -1.08, 0.32, 0.24)
      + 0.24 * cloche(x, z, 1.26, -0.95, 0.38, 0.32)
      + calmeIci * (0.03 * Math.sin(2.3 * x + 0.7) * Math.cos(2.9 * z - 0.4) + 0.012 * Math.sin(6.1 * x + 2 * z)
        + 0.01 * Math.cos(5.2 * z - 3 * x));
  }
  const Y0 = relief(CX, CZ);
  const forme = (t) => 1 + 0.05 * Math.sin(2 * t + 0.8) + 0.035 * Math.sin(3 * t + 2);
  const rayonDe = (x, z) => {
    const a = x - CX, b = (z - CZ) / EZ;
    return Math.hypot(a, b) / forme(Math.atan2(b, a));
  };
  const surFosse = (r, t) => [CX + r * forme(t) * Math.cos(t), CZ + EZ * r * forme(t) * Math.sin(t)];
  // position relative dans le corps mineralise : moins de 1 = minerai
  function corps(x, y, z) {
    const a = x - MIN[0], b = y - MIN[1], q = z - MIN[2];
    const u = CA * a - SA * b, v = SA * a + CA * b;
    return Math.hypot(u / AX[0], v / AX[1], q / AX[2]) + 0.06 * Math.sin(u * 11 + q * 6) + 0.045 * Math.sin(q * 14 - u * 4);
  }
  const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function hasard(g) { return () => { g |= 0; g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // Routes : sortie de fosse -> carrefour -> usine, verse, exterieur
  const sortie = (R) => surFosse(R + 0.05, SORTIE);
  const RMAX = SOLF + PAS * NIVEAUX;
  const [SX, SZ] = sortie(RMAX);
  const ROUTE_VERSE = [[SX, SZ], [-0.42, 0.58], [-0.62, 0.6], [-0.86, 0.6]];
  const ROUTE_USINE = [[-0.42, 0.58], [-0.55, 0.3], [-0.56, 0], [-0.44, -0.3]];
  const ROUTE_DEHORS = [[-0.56, 0.05], [-0.9, -0.05], [-1.2, 0.08], [-1.5, 0.05]];

  /* ══ matrices ══════════════════════════════════════════════════ */
  const fois = (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) {
      o[c * 4 + l] = a[l] * b[c * 4] + a[4 + l] * b[c * 4 + 1] + a[8 + l] * b[c * 4 + 2] + a[12 + l] * b[c * 4 + 3];
    }
    return o;
  };
  const perspective = (f, r, n, l) => { const t = 1 / Math.tan(f / 2), d = 1 / (n - l); return [t / r, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) * d, -1, 0, 0, 2 * l * n * d, 0]; };
  const ortho = (d, n, l) => [1 / d, 0, 0, 0, 0, 1 / d, 0, 0, 0, 0, -2 / (l - n), 0, 0, 0, -(l + n) / (l - n), 1];
  const unite = (v) => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
  const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const point = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function regarder(o, c) {
    const z = unite([o[0] - c[0], o[1] - c[1], o[2] - c[2]]), x = unite(croix([0, 1, 0], z)), y = croix(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -point(x, o), -point(y, o), -point(z, o), 1];
  }
  // repere : position, cap, echelle, tangage
  function repere(x, y, z, cap, e, t) {
    const c = Math.cos(cap || 0), s = Math.sin(cap || 0), a = Math.cos(t || 0), b = Math.sin(t || 0);
    e = e === undefined ? 1 : e;
    return [c * a * e, b * e, -s * a * e, 0, -c * b * e, a * e, s * b * e, 0, s * e, 0, c * e, 0, x, y, z, 1];
  }

  /* ══ shaders ═══════════════════════════════════════════════════ */
  const n = (v) => { const s = /[.e]/.test(String(v)) ? String(v) : v + '.'; return v < 0 ? '(' + s + ')' : s; };
  const COMMUN = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
const vec2 CF=vec2(${n(CX)},${n(CZ)});
float rayon(vec2 q){vec2 a=vec2(q.x-CF.x,(q.y-CF.y)/${n(EZ)});float t=atan(a.y,a.x);return length(a)/(1.+.05*sin(2.*t+.8)+.035*sin(3.*t+2.));}
float corps(vec3 p){vec3 q=p-vec3(${MIN.map(n)});float u=${n(CA)}*q.x-${n(SA)}*q.y,v=${n(SA)}*q.x+${n(CA)}*q.y;
return length(vec3(u,v,q.z)/vec3(${AX.map(n)}))+.06*sin(u*11.+q.z*6.)+.045*sin(q.z*14.-u*4.);}
`;
  const ECLAIRAGE = `
uniform sampler2DShadow uOmbre;uniform vec3 uSoleil;uniform float uAvecOmbre;
in vec4 vL;
float ombre(vec3 N){if(uAvecOmbre<.5)return 1.;vec3 q=vL.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
float b=.0016+.004*(1.-max(dot(N,uSoleil),0.)),s=0.;vec2 e=vec2(1.1/1024.,0.);q.z-=b;
s+=texture(uOmbre,q);s+=texture(uOmbre,q+e.xyy);s+=texture(uOmbre,q-e.xyy);s+=texture(uOmbre,q+e.yxy);s+=texture(uOmbre,q-e.yxy);return s/5.;}
vec3 eclairer(vec3 c,vec3 N){float d=max(dot(N,uSoleil),0.)*ombre(N);
return c*(mix(vec3(.44,.50,.66),vec3(.70,.78,.90),N.y*.5+.5)+vec3(.62,.55,.42)*d);}
`;
  const SOL_V = COMMUN + `
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aE;
uniform mat4 uVP,uLum;uniform float uVerse;
out vec3 vP,vN,vE;out vec4 vL;
void main(){vec3 p=aP;float a=max(0.,aE.y-(1.-uVerse)*.21);p.y+=a;vP=p;vN=aN;vE=vec3(aE.x,a,aE.z);vL=uLum*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
  const SOL_F = COMMUN + ECLAIRAGE + `
in vec3 vP,vN,vE;out vec4 sortie;
uniform sampler2D uPlan;uniform vec3 uOeil;
uniform float uVerre,uR,uMag,uLigne,uUsine,uForet,uProf;
float alea(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(alea(i),alea(i+vec2(1,0)),f.x),mix(alea(i+vec2(0,1)),alea(i+vec2(1,1)),f.x),f.y);}
vec3 rampe(float t){t=clamp(t,0.,1.);vec3 a=vec3(.05,.17,.42),b=vec3(.17,.57,.83),c=vec3(.16,.76,.67),d=vec3(1.,.875,.07);
return t<.4?mix(a,b,t/.4):t<.68?mix(b,c,(t-.4)/.28):mix(c,d,(t-.68)/.32);}
float anomalie(vec2 p){vec2 e=p-vec2(.33,.12),a=e/vec2(.42,.36),b=(e+vec2(.05,.62))/vec2(.5,.3),c=(e+vec2(1.15,.2))/vec2(.25,.5);
return .30+.72*exp(-dot(a,a))-.32*exp(-dot(b,b))+.20*exp(-dot(c,c))+.10*(bruit(p*2.6)-.5);}
vec3 strate(vec3 p,float haut,out float trait){
 float faille=dot(p,vec3(.885,.42,-.2))+.60;
 float y=p.y+.045*sin(p.x*2.1+.6)+.035*sin(p.z*2.7+1.1+p.x)+(faille>0.?.035:-.035);
 float d=haut-p.y,w=max(fwidth(p.y),.0012);
 vec3 c=vec3(.052,.169,.42);float l[5];l[0]=-.72;l[1]=-.59;l[2]=-.455;l[3]=-.32;l[4]=-.185;
 vec3 k[5];k[0]=vec3(.07,.25,.55);k[1]=vec3(.11,.41,.69);k[2]=vec3(.17,.57,.83);k[3]=vec3(.49,.75,.92);k[4]=vec3(.75,.88,.96);
 trait=0.;
 for(int i=0;i<5;i++){float s=smoothstep(-w,w,y-l[i]);c=mix(c,k[i],s);trait=max(trait,1.-smoothstep(0.,2.2*w+.002,abs(y-l[i])));}
 float a=.165+.012*sin(p.x*4.+p.z*3.),b=.088+.012*sin(p.x*5.-p.z*4.);
 c=mix(c,vec3(.93,.865,.70),smoothstep(-w,w,a-d));trait=max(trait,1.-smoothstep(0.,2.2*w+.002,abs(a-d)));
 c=mix(c,vec3(.74,.285,.235),smoothstep(-w,w,b-d));trait=max(trait,1.-smoothstep(0.,2.2*w+.002,abs(b-d)));
 float g=1.-smoothstep(.016,.016+w*1.5,abs(faille));c=mix(c,vec3(.76,.145,.5),g*step(b,d));trait=max(trait,g*.9);
 float m=1.-smoothstep(1.-w*4.,1.+w*4.,corps(p));c=mix(c,vec3(1.,.87,.10),m*step(.05,d));
 c=mix(c,vec3(.20,.60,.39),smoothstep(-w,w,.02-d));
 return c;}
void main(){
 vec3 N=normalize(vN),V=normalize(uOeil-vP);vec3 c;float a=1.,trait=0.;
 float genre=vE.z;
 vec3 dX=dFdx(vP),dY=dFdy(vP);vec3 G=normalize(cross(dX,dY));if(dot(G,V)<0.)G=-G;
 if(genre<.5){
  if(uR>0.&&rayon(vP.xz)<uR)discard;
  if(vE.y>.004)N=normalize(mix(N,G,.85));
  float b=bruit(vP.xz*7.)*.6+bruit(vP.xz*21.)*.4;
  c=mix(vec3(.18,.56,.36),vec3(.36,.70,.42),b);
  c=mix(c,vec3(.70,.60,.38),(1.-smoothstep(.72,.90,N.y))*.55);
  float verse=smoothstep(.004,.016,vE.y);
  c=mix(c,mix(vec3(.80,.70,.52),vec3(.66,.55,.42),b),verse*(1.-uForet*.92));
  vec4 plan=texture(uPlan,vP.xz/vec2(${n(2 * X)},${n(2 * Z)})+.5);
  c=mix(c,vec3(.93,.85,.66),max(plan.r,plan.g*.9)*uUsine*(1.-verse));
  float h=(vP.y+.2)*26.,f=fwidth(h),q=1.-smoothstep(0.,1.4,abs(fract(h-.5)-.5)/f);
  c=mix(c,vec3(1.),q*.18*(1.-verse));trait=q;
  if(uMag>.003){
   float t=anomalie(vP.xz);
   float i=(vP.x+${n(X)})/.5,z=(vP.z+1.3)/2.6;float li=floor(i);float sens=mod(li,2.);
   float fait=uLigne-li-(sens>.5?1.-z:z);float peint=smoothstep(0.,.05,fait);
   float pente=9.*(abs(anomalie(vP.xz+dX.xz)-t)+abs(anomalie(vP.xz+dY.xz)-t)),iso=1.-smoothstep(.35,1.35,abs(fract(t*9.)-.5)/max(pente,.004));
   vec3 k=mix(rampe(t),vec3(1.),iso*.55);c=mix(c,k,peint*uMag*.94);
  }
  a=mix(1.,.13+.55*q,uVerre);c=mix(c,mix(c,vec3(.75,.90,1.),.55),uVerre);
  a=max(a,uMag*uVerre*.6);
 }else if(genre<1.5){
  c=strate(vP,vE.x,trait)*1.1;
  vec2 bord=vec2(${n(X)},${n(Z)})-abs(vP.xz);float arete=1.-smoothstep(.004,.012,max(bord.x,bord.y));
  arete=max(arete,1.-smoothstep(.004,.012,vP.y-${n(FOND)}));
  float t=max(trait,arete);a=mix(1.,.11+.6*t,uVerre);c=mix(c,mix(c,vec3(1.),.5*t),uVerre);
 }else{
  N=G;c=strate(vP,max(vE.x,vP.y+.024),trait);
  float plat=smoothstep(.75,.93,N.y);c=mix(c,vec3(.93,.85,.68),plat*.62);
  float k=clamp((vE.x-vP.y)/max(uProf,.05),0.,1.);c*=mix(1.05,.84,k);
  c=mix(c,vec3(.33,.64,.36),uForet*plat*.8*smoothstep(.02,.1,vP.y-(${n(Y0)}-.2)));
 }
 c=eclairer(c,N);
 c+=pow(1.-max(dot(N,V),0.),4.)*.10;
 sortie=vec4(c*a,a);}`;
  const OBJET_V = COMMUN + `
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in mat4 aM;layout(location=6)in vec3 aC;
uniform mat4 uVP,uLum;out vec3 vN,vC;out vec4 vL;out vec3 vP;
void main(){vec4 p=aM*vec4(aP,1.);vN=mat3(aM)*aN;vC=aC;vP=p.xyz;vL=uLum*p;gl_Position=uVP*p;}`;
  const ARBRE_V = COMMUN + `
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aI;layout(location=3)in vec4 aJ;
uniform mat4 uVP,uLum;uniform float uR,uForet,uVerre,uTemps,uVerse;out vec3 vN,vC;out vec4 vL;out vec3 vP;
void main(){float e=aI.w;
 float pousse=smoothstep(aJ.z*.7,aJ.z*.7+.3,uForet);
 if(aJ.y<.5){e*=1.-smoothstep(.62,.9,uVerre);if(uR>0.)e*=smoothstep(uR+.015,uR+.05,rayon(aI.xz));}
 else e*=pousse;
 vec3 p=aP*vec3(e,e*aJ.w,e);p.x+=.05*e*sin(uTemps*1.7+aI.x*7.)*aP.y;p+=aI.xyz;
 vN=aN;vC=mix(vec3(.10,.40,.25),vec3(.36,.72,.34),aJ.x)*(.82+.25*aP.y);vP=p;vL=uLum*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
  const CUBE_V = COMMUN + `
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aI;
uniform mat4 uVP,uLum;uniform float uBlocs,uR,uProf,uCoupe;out vec3 vN,vC;out vec4 vL;out vec3 vP;
vec3 rampe(float t){vec3 a=vec3(.09,.25,.60),b=vec3(.17,.57,.83),c=vec3(.10,.70,.62),d=vec3(1.,.87,.10);
return t<.3?mix(a,b,t/.3):t<.56?mix(b,c,(t-.3)/.26):mix(c,d,min(1.,(t-.56)/.26));}
void main(){float r=fract(aI.w*7.31+aI.x*3.7+aI.z*5.1);float d=(aI.x+.4)*.55+r*.12;
 float e=smoothstep(d,d+.22,uBlocs*1.25);float zc=mix(.60,${n(MIN[2])}+.01,uCoupe);e*=1.-smoothstep(zc-.03,zc+.03,aI.z);
 if(uR>0.){float l=(uR-rayon(aI.xz))/${n(PAS)};float y=${n(Y0)}-min(uProf,max(0.,l+.4)*${n(GRADIN)});if(aI.y>y-.04)e=0.;}
 vec3 p=aI.xyz+aP*.0535*e*(1.+.25*(1.-e));vN=aN;vC=rampe(aI.w);vP=p;vL=uLum*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
  const FILON_V = COMMUN + `
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP,uLum;uniform float uCorps;
out vec3 vN,vC;out vec4 vL;out vec3 vP;
void main(){vec3 m=vec3(${MIN.map(n)});vec3 p=m+(aP-m)*uCorps;vN=aN;vC=vec3(1.,.86,.08);vP=p;vL=uLum*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
  const OBJET_F = COMMUN + ECLAIRAGE + `
in vec3 vN,vC,vP;out vec4 sortie;uniform float uBrille;uniform vec3 uOeil;
void main(){vec3 N=normalize(vN),V=normalize(uOeil-vP);vec3 c=eclairer(vC,N);
c+=uBrille*pow(max(dot(reflect(-uSoleil,N),V),0.),18.)*.35;sortie=vec4(c,1.);}`;
  const EAU_V = COMMUN + `layout(location=0)in vec2 aP;uniform mat4 uVP;uniform float uNiveau;out vec3 vP;
void main(){vP=vec3(aP.x,uNiveau,aP.y);gl_Position=uVP*vec4(vP,1.);}`;
  const EAU_F = COMMUN + `in vec3 vP;out vec4 sortie;uniform float uR,uTemps,uEau;uniform vec3 uOeil,uSoleil;
void main(){if(rayon(vP.xz)>uR)discard;float a=sin(vP.x*46.+uTemps*1.4+sin(vP.z*19.+uTemps)),b=sin(vP.z*52.-uTemps*1.1+sin(vP.x*23.));
vec3 N=normalize(vec3(a*.05,1.,b*.05)),V=normalize(uOeil-vP);float f=pow(1.-max(dot(N,V),0.),3.);
float r=rayon(vP.xz)/max(uR,.01);vec3 c=mix(mix(vec3(.03,.36,.60),vec3(.22,.74,.80),smoothstep(.35,.95,r)),vec3(.80,.95,1.),f*.7+.06);c+=pow(max(dot(reflect(-uSoleil,N),V),0.),60.)*.9;float o=.93*uEau;sortie=vec4(c*o,o);}`;
  const SOCLE_V = `#version 300 es
layout(location=0)in vec2 aP;uniform mat4 uVP;out vec2 q;void main(){q=aP;gl_Position=uVP*vec4(aP.x*2.7,${n(FOND - 0.16)},aP.y*2.2,1.);}`;
  const SOCLE_F = `#version 300 es
precision mediump float;in vec2 q;out vec4 s;void main(){vec2 d=max(abs(q)-vec2(.36,.28),0.);float a=.5*exp(-dot(d,d)*11.);a*=1.-smoothstep(.7,1.,max(abs(q.x),abs(q.y)));s=vec4(.01*a,.03*a,.09*a,a);}`;
  const NOIR_F = COMMUN + `in vec3 vP;uniform float uR;uniform float uTrou;void main(){if(uTrou>.5&&uR>0.&&rayon(vP.xz)<uR)discard;}`;

  /* ══ moteur ════════════════════════════════════════════════════ */
  function demarrer() {
    const toile = document.createElement('canvas');
    toile.setAttribute('role', 'img');
    toile.setAttribute('aria-label', "Maquette animée d'une mine : le terrain s'ouvre étape par étape. Glissez pour la faire tourner.");
    const gl = toile.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;

    function programme(v, f) {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach((x) => {
        const s = gl.createShader(x[0]);
        gl.shaderSource(s, x[1]);
        gl.compileShader(s);
        gl.attachShader(p, s);
        p[x[0]] = s;
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error(gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(p));
      }
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const nom = gl.getActiveUniform(p, i).name;
        u[nom] = gl.getUniformLocation(p, nom);
      }
      return { p, u };
    }
    const P = {
      sol: programme(SOL_V, SOL_F), solN: programme(SOL_V, NOIR_F),
      objet: programme(OBJET_V, OBJET_F), objetN: programme(OBJET_V, NOIR_F),
      arbre: programme(ARBRE_V, OBJET_F), arbreN: programme(ARBRE_V, NOIR_F),
      cube: programme(CUBE_V, OBJET_F), cubeN: programme(CUBE_V, NOIR_F),
      filon: programme(FILON_V, OBJET_F),
      eau: programme(EAU_V, EAU_F), socle: programme(SOCLE_V, SOCLE_F),
    };

    const tampon = (donnees, genre, usage) => {
      const b = gl.createBuffer();
      gl.bindBuffer(genre || gl.ARRAY_BUFFER, b);
      gl.bufferData(genre || gl.ARRAY_BUFFER, donnees, usage || gl.STATIC_DRAW);
      return b;
    };
    // attributs : [[emplacement, taille, decalage, pas, diviseur], tampon]
    function tableau(liste, indices) {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      liste.forEach((x) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, x[0]);
        x[1].forEach((a) => {
          gl.enableVertexAttribArray(a[0]);
          gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, a[3] * 4, a[2] * 4);
          if (a[4]) gl.vertexAttribDivisor(a[0], a[4]);
        });
      });
      if (indices) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.bindVertexArray(null);
      return v;
    }

    /* terrain et flancs */
    const terrasse = (x, z) => {
      const d = 1 - Math.hypot(x - DECH[0], (z - DECH[1]) * 1.1) / DECH[2];
      if (d <= 0) return 0;
      const k = d * 3.1, e = Math.floor(k);
      return 0.07 * (e + lisse(0, 0.5, k - e)) * (e > 2 ? 0 : 1) + (e > 2 ? 0.21 : 0);
    };
    const V = [], I = [];
    const NX = 150, NZ = 108;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = -X + 2 * X * i / NX, z = -Z + 2 * Z * j / NZ, h = relief(x, z), e = 0.004;
      const N = unite([(relief(x - e, z) - relief(x + e, z)) / (2 * e), 1, (relief(x, z - e) - relief(x, z + e)) / (2 * e)]);
      V.push(x, h, z, N[0], N[1], N[2], h, terrasse(x, z), 0);
      if (i < NX && j < NZ) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const flanc = (x0, z0, x1, z1, N) => {
      const m = 90;
      for (let i = 0; i <= m; i++) {
        const t = i / m, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, h = relief(x, z), a = V.length / 9;
        for (let k = 0; k <= 6; k++) V.push(x, h + (FOND - h) * k / 6, z, N[0], N[1], N[2], h, 0, 1);
        if (i < m) for (let k = 0; k < 6; k++) I.push(a + k, a + k + 1, a + 7 + k, a + 7 + k, a + k + 1, a + 8 + k);
      }
    };
    flanc(-X, Z, X, Z, [0, 0, 1]);
    flanc(X, Z, X, -Z, [1, 0, 0]);
    flanc(X, -Z, -X, -Z, [0, 0, -1]);
    flanc(-X, -Z, -X, Z, [-1, 0, 0]);
    const ATTR_SOL = [[0, 3, 0, 9], [1, 3, 3, 9], [2, 3, 6, 9]];
    const sol = tableau([[tampon(new Float32Array(V)), ATTR_SOL]], tampon(new Uint32Array(I), gl.ELEMENT_ARRAY_BUFFER));
    const nSol = I.length;

    /* fosse : une rampe en spirale, refaite tant qu'elle se creuse */
    const TOUR = 72;
    const fosseV = new Float32Array((NIVEAUX + 3) * TOUR * 12 * 9);
    const fosseT = tampon(fosseV, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
    const fosse = tableau([[fosseT, ATTR_SOL]]);
    let nFosse = 0;
    const rayonFosse = (p) => (p <= 0.001 ? 0 : (SOLF + PAS * p) * lisse(0, 0.35, p));
    function creuser(p) {
      const R = rayonFosse(p);
      nFosse = 0;
      if (R <= 0) return;
      const rf = Math.min(SOLF, R);
      const anneau = (L, dedans) => {
        const t = SORTIE + L * TAU;
        let r, y;
        if (L < 0) { r = R + 0.004; y = null; }
        else if (L <= p) { r = R - PAS * L - (dedans ? BERME : 0); y = Y0 - GRADIN * L; if (r < 0) r = 0; }
        else { r = rf * Math.max(0, 1 - (L - p)) * (dedans ? 0.7 : 1); y = Y0 - GRADIN * p; }
        const q = surFosse(r, t), h = relief(q[0], q[1]);
        return [q[0], y === null ? h : Math.min(h, y), q[1], h];
      };
      let k = 0;
      const pose = (a) => { fosseV[k] = a[0]; fosseV[k + 1] = a[1]; fosseV[k + 2] = a[2]; fosseV[k + 3] = 0; fosseV[k + 4] = 1; fosseV[k + 5] = 0; fosseV[k + 6] = a[3]; fosseV[k + 7] = 0; fosseV[k + 8] = 2; k += 9; };
      const pas = Math.ceil((p + 2) * TOUR);
      let A = anneau(-1, false), B = anneau(-1, true), C = anneau(0, false);
      for (let i = 1; i <= pas; i++) {
        const L = -1 + i / TOUR;
        const a = anneau(L, false), b = anneau(L, true), c = anneau(L + 1, false);
        pose(A); pose(B); pose(a); pose(a); pose(B); pose(b);
        pose(B); pose(C); pose(b); pose(b); pose(C); pose(c);
        A = a; B = b; C = c;
      }
      nFosse = k / 9;
      gl.bindBuffer(gl.ARRAY_BUFFER, fosseT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, fosseV.subarray(0, k));
    }

    /* corps mineralise, blocs */
    const F = [], FI = [];
    for (let j = 0; j <= 30; j++) for (let i = 0; i <= 46; i++) {
      const a = Math.PI * j / 30, b = TAU * i / 46;
      const f = (al, be) => {   // memes ondulations que corps()
        const d = [Math.sin(al) * Math.cos(be) * AX[0], Math.cos(al) * AX[1], Math.sin(al) * Math.sin(be) * AX[2]];
        const m = 1 - 0.06 * Math.sin(d[0] * 11 + d[2] * 6) - 0.045 * Math.sin(d[2] * 14 - d[0] * 4);
        const u = d[0] * m, v = d[1] * m;
        return [MIN[0] + CA * u + SA * v, MIN[1] - SA * u + CA * v, MIN[2] + d[2] * m];
      };
      const p = f(a, b), e = 0.01;
      p[1] = Math.min(p[1], relief(p[0], p[2]) - 0.02);
      const p1 = f(a + e, b), p2 = f(a, b + e), p0 = f(a - e, b), p3 = f(a, b - e);
      let N = unite(croix([p2[0] - p3[0], p2[1] - p3[1], p2[2] - p3[2]], [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]));
      const dehors = [p[0] - MIN[0], p[1] - MIN[1], p[2] - MIN[2]];
      if (point(N, dehors) < 0) N = [-N[0], -N[1], -N[2]];
      F.push(p[0], p[1], p[2], N[0], N[1], N[2]);
      if (i < 46 && j < 30) { const q = j * 47 + i; FI.push(q, q + 47, q + 1, q + 1, q + 47, q + 48); }
    }
    const filon = tableau([[tampon(new Float32Array(F)), [[0, 3, 0, 6], [1, 3, 3, 6]]]], tampon(new Uint16Array(FI), gl.ELEMENT_ARRAY_BUFFER));

    const cubeV = [];
    [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((N) => {
      const u = N[0] ? [0, 1, 0] : [1, 0, 0], v = croix(N, u);
      [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach((q) => {
        cubeV.push(...[0, 1, 2].map((k) => (N[k] + u[k] * q[0] + v[k] * q[1]) / 2), N[0], N[1], N[2]);
      });
    });
    const cubeT = tampon(new Float32Array(cubeV));
    const B = [];
    const pasBloc = 0.0585;
    for (let x = -0.3; x < 1; x += pasBloc) for (let y = -0.86; y < 0; y += pasBloc) for (let z = -0.4; z < 0.56; z += pasBloc) {
      const k = corps(x, y, z);
      if (k < 1 && y < relief(x, z) - 0.05) {
        B.push(x, y, z, Math.min(1, Math.max(0.04, Math.pow(1 - k, 0.8) * 1.18 + 0.15 * Math.sin(x * 9 + z * 7) * Math.cos(y * 11))));
      }
    }
    const blocs = tableau([[cubeT, [[0, 3, 0, 6], [1, 3, 3, 6]]], [tampon(new Float32Array(B)), [[2, 4, 0, 4, 1]]]]);
    const nBlocs = B.length / 4;

    /* objets faits de boites : avion, foreuses, camions, usine, sondages */
    const MAXB = 520;
    const objV = new Float32Array(MAXB * 19);
    const objT = tampon(objV, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
    const objets = tableau([[cubeT, [[0, 3, 0, 6], [1, 3, 3, 6]]],
      [objT, [[2, 4, 0, 19, 1], [3, 4, 4, 19, 1], [4, 4, 8, 19, 1], [5, 4, 12, 19, 1], [6, 3, 16, 19, 1]]]]);
    let nObj = 0;
    const C = { blanc: [1, 1, 1], jaune: [1, 0.85, 0.06], bleu: [0.17, 0.57, 0.83], navy: [0.05, 0.17, 0.42], nuit: [0.1, 0.13, 0.2], magenta: [0.78, 0.15, 0.51], gris: [0.62, 0.67, 0.75], vert: [0.1, 0.66, 0.58] };
    function cube(M, x, y, z, a, b, c, col, rz) {
      if (nObj >= MAXB) return;
      const L = rz ? fois(M, repere(x, y, z, 0, 1, rz)) : null;
      const m = L || M, o = nObj * 19;
      for (let k = 0; k < 4; k++) {
        objV[o + k] = m[k] * a;
        objV[o + 4 + k] = m[4 + k] * b;
        objV[o + 8 + k] = m[8 + k] * c;
        objV[o + 12 + k] = L ? m[12 + k] : M[k] * x + M[4 + k] * y + M[8 + k] * z + M[12 + k];
      }
      objV[o + 16] = col[0]; objV[o + 17] = col[1]; objV[o + 18] = col[2];
      nObj++;
    }
    function avion(M, t) {
      cube(M, 0, 0, 0, 0.15, 0.024, 0.022, C.blanc);
      cube(M, 0.03, 0.014, 0, 0.05, 0.016, 0.018, C.bleu);
      cube(M, 0.015, 0.012, 0, 0.036, 0.005, 0.21, C.jaune);
      cube(M, -0.066, 0.024, 0, 0.024, 0.036, 0.005, C.jaune);
      cube(M, -0.066, 0.01, 0, 0.022, 0.004, 0.07, C.blanc);
      cube(M, -0.125, 0.002, 0, 0.1, 0.005, 0.005, C.magenta);
      cube(M, 0.079, 0, 0, 0.003, 0.05 * Math.abs(Math.cos(t * 22)) + 0.008, 0.05 * Math.abs(Math.sin(t * 22)) + 0.008, C.nuit);
    }
    function foreuse(M, t) {
      cube(M, 0, 0.01, 0.017, 0.085, 0.016, 0.012, C.nuit);
      cube(M, 0, 0.01, -0.017, 0.085, 0.016, 0.012, C.nuit);
      cube(M, 0.004, 0.026, 0, 0.08, 0.016, 0.04, C.bleu);
      cube(M, 0.032, 0.046, 0, 0.022, 0.026, 0.034, C.blanc);
      cube(M, -0.034, 0.086, 0.007, 0.007, 0.16, 0.007, C.jaune);
      cube(M, -0.034, 0.086, -0.007, 0.007, 0.16, 0.007, C.jaune);
      cube(M, -0.034, 0.166, 0, 0.014, 0.01, 0.024, C.magenta);
      cube(M, -0.034, 0.086 + 0.05 * Math.sin(t * 3), 0, 0.012, 0.016, 0.016, C.magenta);
    }
    function camion(M, plein) {
      cube(M, 0, 0.018, 0, 0.092, 0.01, 0.036, C.navy);
      cube(M, -0.014, 0.04, 0, 0.062, 0.03, 0.044, C.jaune);
      if (plein) cube(M, -0.014, 0.058, 0, 0.046, 0.014, 0.032, [0.74, 0.55, 0.38]);
      cube(M, 0.034, 0.038, 0, 0.022, 0.026, 0.036, C.blanc);
      cube(M, 0.03, 0.057, 0, 0.034, 0.005, 0.044, C.jaune);
      [[-0.026, 0.021], [-0.026, -0.021], [0.028, 0.021], [0.028, -0.021]].forEach((r) => cube(M, r[0], 0.011, r[1], 0.022, 0.022, 0.01, C.nuit));
    }
    function pelle(M, t) {
      const a = 0.5 + 0.35 * Math.sin(t * 1.1);
      cube(M, 0, 0.01, 0.018, 0.07, 0.018, 0.012, C.nuit);
      cube(M, 0, 0.01, -0.018, 0.07, 0.018, 0.012, C.nuit);
      const T = fois(M, repere(0, 0.03, 0, 0.6 * Math.sin(t * 0.55), 1));
      cube(T, 0, 0.012, 0, 0.056, 0.028, 0.044, C.jaune);
      cube(T, 0.018, 0.034, 0.01, 0.022, 0.024, 0.02, C.blanc);
      const D = fois(T, repere(0.024, 0.02, -0.01, 0, 1, a));
      cube(D, 0.045, 0, 0, 0.09, 0.011, 0.01, C.jaune);
      const E = fois(D, repere(0.09, 0, 0, 0, 1, -1.5 - 0.5 * Math.sin(t * 1.1 + 0.7)));
      cube(E, 0.032, 0, 0, 0.064, 0.009, 0.009, C.jaune);
      cube(E, 0.068, 0, 0, 0.022, 0.026, 0.024, C.navy);
    }
    function usine(x, z, e) {
      const M = repere(x, relief(x, z) - 0.004, z, 0.25, e);
      cube(M, 0, 0.045, 0, 0.2, 0.09, 0.13, C.blanc);
      cube(M, 0, 0.094, 0, 0.214, 0.012, 0.144, C.bleu);
      cube(M, 0, 0.03, 0.066, 0.17, 0.02, 0.004, C.navy);
      cube(M, 0.17, 0.062, -0.02, 0.07, 0.124, 0.07, C.gris);
      cube(M, 0.17, 0.128, -0.02, 0.08, 0.012, 0.08, C.jaune);
      cube(M, 0.29, 0.066, -0.02, 0.24, 0.012, 0.022, C.jaune, -0.42);
      cube(M, -0.17, 0.03, 0.02, 0.09, 0.06, 0.1, C.blanc);
      cube(M, -0.17, 0.064, 0.02, 0.1, 0.01, 0.112, C.vert);
      cube(M, -0.03, 0.12, -0.03, 0.022, 0.09, 0.022, C.gris);
    }

    /* sondages : tete, azimut, plongement, longueur, decoupes en passes */
    const TROUS = [[-0.12, -0.16], [0.18, -0.2], [0.5, -0.22], [0.82, -0.16], [-0.06, 0.12], [0.26, 0.1], [0.6, 0.08], [0.94, 0.14], [0.0, 0.42], [0.36, 0.42], [0.72, 0.4]].map((q, i) => {
      const r = hasard(i * 71 + 5);
      return { x: q[0] + (r() - 0.5) * 0.06, z: q[1] + (r() - 0.5) * 0.06, dip: -1.02 - r() * 0.24, l: 0.62 + r() * 0.2, t: i * 0.055 };
    });

    /* arbres */
    const A = [], feuillage = hasard(2027);
    const loinDesRoutes = (x, z) => [ROUTE_VERSE, ROUTE_USINE, ROUTE_DEHORS].every((r) => r.every((q, i) => {
      if (!i) return true;
      const a = r[i - 1], dx = q[0] - a[0], dz = q[1] - a[1];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) > 0.075;
    }));
    const usineIci = (x, z) => Math.abs(x + 0.3) < 0.44 && Math.abs(z + 0.42) < 0.17;
    let essais = 0;
    while (A.length < 440 * 8 && essais++ < 14000) {
      const x = (feuillage() * 2 - 1) * (X - 0.04), z = (feuillage() * 2 - 1) * (Z - 0.04), h = relief(x, z);
      const foret = 0.10 + 0.9 * lisse(0.04, 0.2, h) + 0.55 * lisse(-0.2, -0.95, z) + 0.35 * lisse(0.9, 1.45, Math.abs(x));
      if (feuillage() > foret || !loinDesRoutes(x, z) || usineIci(x, z)) continue;
      if (Math.hypot(x - DECH[0], z - DECH[1]) < DECH[2] + 0.02) continue;
      A.push(x, h - 0.006, z, 0.027 + feuillage() * 0.027, feuillage(), 0, feuillage(), 0.8 + feuillage() * 0.42);
    }
    let replants = 0;
    essais = 0;
    while (replants < 210 && essais++ < 9000) {   // ceux de la remise en etat
      const x = (feuillage() * 2 - 1) * (X - 0.05), z = (feuillage() * 2 - 1) * (Z - 0.05);
      const d = terrasse(x, z), r = rayonDe(x, z);
      const ok = d > 0.02 || (r > RMAX + 0.03 && r < RMAX + 0.3 && loinDesRoutes(x, z)) || usineIci(x, z);
      if (!ok) continue;
      A.push(x, relief(x, z) + d - 0.006, z, 0.029 + feuillage() * 0.026, 0.35 + 0.65 * feuillage(), 1, feuillage(), 0.8 + feuillage() * 0.42);
      replants++;
    }
    const boule = [], bouleI = [];
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= 9; i++) {
      const a = Math.PI * j / 6, b = TAU * i / 9, r = Math.pow(Math.sin(a), 0.8) * (0.94 + 0.13 * Math.sin(b * 3 + j * 1.7));
      const N = [r * Math.cos(b), Math.cos(a), r * Math.sin(b)];
      boule.push(N[0], 1.02 + N[1] * 0.98, N[2], N[0], N[1] * 0.8 + 0.25, N[2]);
      if (i < 9 && j < 6) { const q = j * 10 + i; bouleI.push(q, q + 1, q + 10, q + 1, q + 11, q + 10); }
    }
    const arbres = tableau([[tampon(new Float32Array(boule)), [[0, 3, 0, 6], [1, 3, 3, 6]]],
      [tampon(new Float32Array(A)), [[2, 4, 0, 8, 1], [3, 4, 4, 8, 1]]]], tampon(new Uint16Array(bouleI), gl.ELEMENT_ARRAY_BUFFER));
    const nArbres = A.length / 8;

    const carre = tampon(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const socle = tableau([[carre, [[0, 2, 0, 2]]]]);
    const e0 = RMAX * 1.12;
    const eau = tableau([[tampon(new Float32Array([CX - e0, CZ - e0, CX + e0, CZ - e0, CX - e0, CZ + e0, CX + e0, CZ + e0])), [[0, 2, 0, 2]]]]);

    /* plan des routes, dessine une fois */
    const plan = document.createElement('canvas');
    plan.width = 512; plan.height = 368;
    const g = plan.getContext('2d');
    const vers = (q) => [(q[0] / (2 * X) + 0.5) * 512, (q[1] / (2 * Z) + 0.5) * 368];
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 368);
    g.lineJoin = g.lineCap = 'round';
    g.filter = 'blur(1px)';
    [[ROUTE_VERSE, 13], [ROUTE_USINE, 13], [ROUTE_DEHORS, 9]].forEach((r) => {
      g.strokeStyle = '#f00'; g.lineWidth = r[1]; g.beginPath();
      r[0].forEach((q, i) => { const p = vers(q); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.stroke();
    });
    const pu = vers([-0.3, -0.42]);
    g.fillStyle = '#0f0'; g.beginPath(); g.ellipse(pu[0], pu[1], 72, 27, 0.12, 0, TAU); g.fill();
    const texPlan = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texPlan);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plan);
    gl.generateMipmap(gl.TEXTURE_2D);

    /* ombres */
    const TO = 1024;
    const texOmbre = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texOmbre);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, TO, TO, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach((x) => gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]));
    const cadreOmbre = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, cadreOmbre);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texOmbre, 0);
    let ombres = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const SOLEIL = unite([-0.62, 0.92, 0.5]);
    const LUM = fois(ortho(2.05, 0.5, 8), regarder([SOLEIL[0] * 4, SOLEIL[1] * 4, SOLEIL[2] * 4], [0, -0.1, 0]));

    /* ── l'etat de la scene, et ce que vise chaque etape ───────── */
    //          mag vol trou rig verre corps blocs fosse verse usine cam eau foret  cap   haut  recul
    const VISE = [
      [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.56, 0.56, 1, 0],
      [0.5, 0, 1, 1, 0.55, 0, 0, 0, 0, 0, 0, 0, 0, 0.34, 0.36, 0.9, 0.3],
      [0, 0, 1, 0, 0.92, 1, 0, 0, 0, 0, 0, 0, 0, 0.12, 0.3, 0.72, 0.8],
      [0, 0, 0, 0, 0.94, 0, 1, 0, 0, 0, 0, 0, 0, -0.34, 0.34, 0.6, 0.95],
      [0, 0, 0, 0, 0, 0, 1, NIVEAUX, 1, 1, 1, 0, 0, 0.3, 0.72, 0.94, 0.1],
      [0, 0, 0, 0, 0, 0, 0, NIVEAUX, 1, 0, 0, 1, 1, 0.62, 0.6, 1, 0],
    ];
    const VITESSE = [2.4, 3, 0.62, 3.2, 2.2, 2.2, 0.75, 1.15, 0.7, 2.6, 2.6, 0.85, 0.7, 1.3, 1.3, 1.3, 1.3];
    const LINEAIRE = { 2: 1, 6: 1, 7: 1, 8: 1, 11: 1, 12: 1 };
    const E = VISE[0].slice();
    let but = VISE[0], coupe = 0, ligne = 0, peint = 0, dernierP = -1, capUser = 0, hautUser = 0, elan = 0, repos = 99;

    function avancer(dt, t) {
      for (let k = 0; k < E.length; k++) {
        if (LINEAIRE[k]) {
          const d = but[k] - E[k], v = VITESSE[k] * (d < 0 ? 3.2 : 1) * dt;
          E[k] = Math.abs(d) <= v ? but[k] : E[k] + Math.sign(d) * v;
        } else E[k] += (but[k] - E[k]) * (1 - Math.exp(-VITESSE[k] * dt));
      }
      if (E[1] > 0.02) { ligne += dt * 0.92; peint = Math.max(peint, ligne); }
      const riche = but === VISE[3] && E[6] >= 1;
      coupe = riche ? Math.min(1, coupe + dt * 0.42) : Math.max(0, coupe - dt * 2);
      repos += dt;
      capUser += elan * dt;
      elan *= Math.exp(-3.2 * dt);
      if (repos > 5) { const f = 1 - Math.exp(-0.8 * dt); capUser -= capUser * f; hautUser -= hautUser * f; }
      return t;
    }

    function composer(t) {
      nObj = 0;
      // avion : il va et vient, ligne apres ligne
      if (E[1] > 0.02) {
        const s = ligne % 6, i = Math.floor(s), u = s - i, sens = i % 2 ? -1 : 1;
        const px = (k) => { const a = Math.floor(k), f = k - a; return -X + 0.5 * (a + 0.5 + 0.5 * lisse(0.84, 1, f) - 0.5 * (1 - lisse(0, 0.16, f))); };
        const x = px(s), z = sens * (-1.3 + 2.6 * u), dx = (px(Math.min(5.999, s + 0.01)) - px(s)) / 0.01;
        const M = repere(x, 0.62 + 0.03 * Math.sin(t * 2), z, Math.atan2(-sens * 2.6, dx), 1.15 * lisse(0, 1, E[1]), 0);
        avion(M, t);
      }
      // sondages et foreuses
      if (E[2] > 0.001) {
        TROUS.forEach((q, i) => {
          const y = relief(q.x, q.z), av = lisse(q.t, q.t + 0.42, E[2]) * q.l;
          const c = Math.cos(q.dip), s = Math.sin(q.dip), m = 15, l = q.l / m;
          const M = repere(q.x, y, q.z, Math.PI, 1, q.dip);
          for (let k = 0; k < m; k++) {
            const a = k * l, b = Math.min(av, a + l);
            if (b <= a) break;
            const d = (a + b) / 2, minerai = corps(q.x - c * d, y + s * d, q.z) < 1.02;
            cube(M, d, 0, 0, b - a, minerai ? 0.026 : 0.0155, minerai ? 0.026 : 0.0155, minerai ? C.jaune : k % 2 ? C.navy : C.blanc);
          }
          cube(repere(q.x, y, q.z), 0, 0.006, 0, 0.034, 0.012, 0.034, C.magenta);
          if (E[3] > 0.02 && i % 3 === 1) foreuse(repere(q.x + 0.06, y + 0.004, q.z, 0, 1.75 * E[3]), t + i);
        });
      }
      // mine en activite
      if (E[9] > 0.02) {
        usine(-0.36, -0.42, 1.12 * E[9]);
        cube(repere(-0.72, relief(-0.72, -0.16), -0.16, 0.5, E[9]), 0, 0.025, 0, 0.1, 0.05, 0.07, C.blanc);
        cube(repere(-0.72, relief(-0.72, -0.16), -0.16, 0.5, E[9]), 0, 0.055, 0, 0.11, 0.01, 0.08, C.magenta);
      }
      const p = E[7], R = rayonFosse(p);
      if (E[10] > 0.02 && p > 0.4) {
        const bas = Math.max(0.05, p - 0.25), chemin = [];
        for (let L = bas; L > 0; L -= 0.035) { const q = surFosse(R - PAS * L - BERME * 0.45, SORTIE + L * TAU); chemin.push([q[0], Y0 - GRADIN * L, q[1]]); }
        const o = sortie(R), route = [o].concat(ROUTE_VERSE.slice(0));
        for (let k = 1; k < route.length; k++) for (let j = 0; j < 8; j++) {
          const f = j / 8, x = route[k - 1][0] + (route[k][0] - route[k - 1][0]) * f, z = route[k - 1][1] + (route[k][1] - route[k - 1][1]) * f;
          chemin.push([x, relief(x, z) + Math.max(0, terrasse(x, z) - (1 - E[8]) * 0.21), z]);
        }
        let total = 0;
        const cumul = chemin.map((q, k) => { if (k) total += Math.hypot(q[0] - chemin[k - 1][0], q[2] - chemin[k - 1][2]); return total; });
        const sur = (d) => {
          let k = 1;
          while (k < cumul.length - 1 && cumul[k] < d) k++;
          const f = Math.min(1, Math.max(0, (d - cumul[k - 1]) / (cumul[k] - cumul[k - 1] || 1)));
          return [0, 1, 2].map((c) => chemin[k - 1][c] + (chemin[k][c] - chemin[k - 1][c]) * f);
        };
        const nb = 9;
        for (let i = 0; i < nb; i++) {
          const f = (t * 0.028 + i / nb) % 1, monte = f < 0.5, d = (monte ? f * 2 : 2 - f * 2) * total;
          const a = sur(d), b = sur(Math.min(total, Math.max(0, d + (monte ? 0.03 : -0.03))));
          const cap = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), cote = 0.017;
          camion(repere(a[0] + Math.sin(cap) * cote, a[1] + 0.002, a[2] + Math.cos(cap) * cote, cap, 0.92 * E[10], Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]) || 1)), monte);
        }
        const fond = Y0 - GRADIN * p;
        pelle(repere(CX - 0.02, fond, CZ + 0.02, 0.9, 1.05 * E[10]), t);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, objT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, objV.subarray(0, nObj * 19));
      if (Math.abs(p - dernierP) > 1e-4) { creuser(p); dernierP = p; }
      return R;
    }

    /* ── rendu ─────────────────────────────────────────────────── */
    let qualite = Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.8 : 1.6), L = 0, H = 0;
    function tailler() {
      const r = boite.getBoundingClientRect();
      L = Math.max(2, Math.round(r.width * qualite));
      H = Math.max(2, Math.round(r.height * qualite));
      if (toile.width !== L || toile.height !== H) { toile.width = L; toile.height = H; }
    }
    const utiliser = (q, u) => {
      gl.useProgram(q.p);
      for (const k in u) {
        if (!(k in q.u)) continue;
        const v = u[k];
        if (typeof v === 'number') gl.uniform1f(q.u[k], v);
        else if (v.length === 16) gl.uniformMatrix4fv(q.u[k], false, v);
        else gl.uniform3fv(q.u[k], v);
      }
      if (q.u.uOmbre) gl.uniform1i(q.u.uOmbre, 1);
      if (q.u.uPlan) gl.uniform1i(q.u.uPlan, 0);
    };
    const tracer = (v, compte, type, inst) => {
      gl.bindVertexArray(v);
      if (type) { if (inst) gl.drawElementsInstanced(gl.TRIANGLES, compte, type, 0, inst); else gl.drawElements(gl.TRIANGLES, compte, type, 0); }
      else if (inst) gl.drawArraysInstanced(gl.TRIANGLES, 0, compte, inst);
      else gl.drawArrays(gl.TRIANGLES, 0, compte);
    };

    let souris = 0, sourisLisse = 0;
    function dessiner(t) {
      const R = composer(t);
      sourisLisse += (souris - sourisLisse) * 0.06;
      // cadre large : la maquette remplit la hauteur, sauf quand on vise le gisement
      const cadrage = L / H < 1.1 ? 1.06 : L / H > 1.45 ? 0.91 + 0.09 * E[16] : 1;
      const cap = E[13] + capUser + (calme ? 0 : 0.07 * Math.sin(t * 0.32)) + sourisLisse * 0.16;
      const haut = Math.min(1.25, Math.max(0.12, E[14] + hautUser));
      const recul = 7.75 * E[15] * cadrage;
      const m = E[16], cible = [0.02 + (MIN[0] - 0.02) * m, -0.26 + (MIN[1] + 0.32) * m, MIN[2] * m];
      const oeil = [cible[0] + recul * Math.sin(cap) * Math.cos(haut), cible[1] + recul * Math.sin(haut), cible[2] + recul * Math.cos(cap) * Math.cos(haut)];
      const VP = fois(perspective(0.47, L / H, 1, 14), regarder(oeil, cible));
      const u = {
        uVP: VP, uLum: LUM, uSoleil: SOLEIL, uOeil: oeil, uTemps: t, uVerre: E[4], uR: R, uProf: GRADIN * E[7],
        uMag: E[0], uLigne: peint, uUsine: E[9], uForet: E[12], uVerse: E[8], uBlocs: E[6], uCoupe: coupe, uCorps: E[5], uEau: Math.min(1, E[11] * 2),
        uNiveau: Y0 - GRADIN * E[7] + E[11] * GRADIN * (NIVEAUX - 1.35), uBrille: 0, uTrou: 1, uAvecOmbre: ombres ? 1 : 0,
      };
      const opaque = E[4] < 0.012;

      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      if (ombres) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, cadreOmbre);
        gl.viewport(0, 0, TO, TO);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.5, 3);
        const l = Object.assign({}, u, { uVP: LUM });
        if (E[4] < 0.6) {
          utiliser(P.solN, l); tracer(sol, nSol, gl.UNSIGNED_INT);
          if (nFosse) { utiliser(P.solN, Object.assign(l, { uTrou: 0 })); tracer(fosse, nFosse); l.uTrou = 1; }
        }
        l.uTrou = 0;
        utiliser(P.arbreN, l); tracer(arbres, bouleI.length, gl.UNSIGNED_SHORT, nArbres);
        if (nObj) { utiliser(P.objetN, l); tracer(objets, 36, 0, nObj); }
        if (E[6] > 0.01 && !opaque) { utiliser(P.cubeN, l); tracer(blocs, 36, 0, nBlocs); }
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.viewport(0, 0, L, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      utiliser(P.socle, u);
      gl.bindVertexArray(socle);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
      gl.depthMask(true);

      utiliser(P.arbre, u); tracer(arbres, bouleI.length, gl.UNSIGNED_SHORT, nArbres);
      if (nObj) { utiliser(P.objet, u); tracer(objets, 36, 0, nObj); }
      if (!opaque || E[7] > 0) {
        if (E[6] > 0.01) { utiliser(P.cube, u); tracer(blocs, 36, 0, nBlocs); }
        if (E[5] > 0.01) { utiliser(P.filon, Object.assign({}, u, { uBrille: 1 })); tracer(filon, FI.length, gl.UNSIGNED_SHORT); }
      }
      utiliser(P.sol, u);
      if (opaque) {
        tracer(sol, nSol, gl.UNSIGNED_INT);
        if (nFosse) tracer(fosse, nFosse);
      } else {
        gl.colorMask(false, false, false, false);
        tracer(sol, nSol, gl.UNSIGNED_INT);
        if (nFosse) tracer(fosse, nFosse);
        gl.colorMask(true, true, true, true);
        gl.enable(gl.BLEND);
        tracer(sol, nSol, gl.UNSIGNED_INT);
        if (nFosse) tracer(fosse, nFosse);
      }
      if (E[11] > 0.005 && R > 0) {
        gl.enable(gl.BLEND);
        utiliser(P.eau, u);
        gl.bindVertexArray(eau);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindVertexArray(null);
    }

    boite.insertBefore(toile, astuce);
    tailler();
    return {
      toile, dessiner, avancer, tailler,
      changer(i) { but = VISE[i]; if (i === 0) { ligne = 0; peint = 0; } if (i !== 0 && i !== 1) return; if (i === 1) peint = 9; },
      figer() { for (let k = 0; k < E.length; k++) E[k] = but[k]; peint = 9; coupe = but === VISE[3] ? 1 : 0; },
      tourner(dx, dy) { capUser += dx; hautUser += dy; repos = 0; elan = 0; },
      lancer(v) { elan = v; repos = 0; },
      viser(x) { souris = x; },
      alleger() {
        if (qualite > 0.85) { qualite *= 0.78; tailler(); return true; }
        if (ombres) { ombres = false; return true; }
        return false;
      },
      perdu: () => gl.isContextLost(),
    };
  }

  function installer() {
    try { moteur = demarrer(); } catch (e) { moteur = null; if (window.console) console.warn('maquette : ' + e.message); }
    if (!moteur) return;
    const toile = moteur.toile;
    new ResizeObserver(() => { moteur.tailler(); if (calme) moteur.dessiner(1); }).observe(boite);

    let aLEcran = true, boucle = 0, dernier = 0, t0 = 0, images = 0, somme = 0;
    new IntersectionObserver((x) => { aLEcran = x[0].isIntersecting; relancer(); }).observe(zone);
    document.addEventListener('visibilitychange', relancer);

    function cadre(t) {
      boucle = 0;
      if (!aLEcran || document.hidden || moteur.perdu()) return;
      const reel = t - dernier;
      const dt = Math.min(0.05, Math.max(0.001, reel / 1000));
      dernier = t;
      t0 += dt;
      moteur.avancer(dt, t0);
      moteur.dessiner(t0);
      if (joue) {
        ecoule += Math.min(reel, 100);
        etapes[etape].querySelector('.etape-jauge').style.setProperty('--p', Math.min(1, ecoule / DUREE).toFixed(3));
        if (ecoule >= DUREE) montrer((etape + 1) % etapes.length);
      }
      // cadence : si l'appareil peine, on allege
      if (reel < 400) { somme += reel; images++; }
      if (images === 45) {
        const m = somme / images;
        images = somme = 0;
        if (m > 27 && !moteur.alleger() && m > 75) { zone.classList.remove('vive'); jouer(false); bouton.hidden = astuce.hidden = true; moteur = null; toile.remove(); return; }
      }
      boucle = requestAnimationFrame(cadre);
    }
    function relancer() {
      if (calme || boucle || !aLEcran || document.hidden || !moteur) return;
      dernier = performance.now();
      boucle = requestAnimationFrame(cadre);
    }

    /* faire tourner : a la souris ou au doigt */
    let prise = null, vitesse = 0;
    toile.addEventListener('pointerdown', (e) => {
      prise = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      vitesse = 0;
      toile.setPointerCapture(e.pointerId);
      zone.classList.add('touchee');
    });
    toile.addEventListener('pointermove', (e) => {
      if (!moteur) return;
      if (!prise) { if (e.pointerType === 'mouse') moteur.viser(e.clientX / innerWidth - 0.5); return; }
      const dx = (e.clientX - prise.x) * -0.0062, dy = e.pointerType === 'mouse' ? (e.clientY - prise.y) * 0.0042 : 0;
      vitesse = dx / Math.max(0.008, (e.timeStamp - prise.t) / 1000);
      prise = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      moteur.tourner(dx, dy);
      if (calme) moteur.dessiner(1);
    });
    const lacher = () => { if (prise && moteur) moteur.lancer(Math.max(-3, Math.min(3, vitesse))); prise = null; };
    toile.addEventListener('pointerup', lacher);
    toile.addEventListener('pointercancel', lacher);

    if (calme) {
      moteur.changer(etape);
      moteur.figer();
      moteur.dessiner(1);
      const suite = moteur.changer;
      moteur.changer = (i) => { suite(i); moteur.figer(); moteur.dessiner(1); };
    } else {
      moteur.changer(etape);
      bouton.hidden = false;
      jouer(true);
      montrer(etape);
      relancer();
    }
    astuce.hidden = false;
    requestAnimationFrame(() => zone.classList.add('vive'));
    setTimeout(() => zone.classList.add('touchee'), 9000);
    toile.addEventListener('webglcontextlost', (e) => { e.preventDefault(); zone.classList.remove('vive'); });
  }

  // La page d'abord, la maquette ensuite
  const bientot = () => (window.requestIdleCallback ? requestIdleCallback(installer, { timeout: 1200 }) : setTimeout(installer, 250));
  if (document.readyState === 'complete') bientot();
  else addEventListener('load', bientot);
})();
