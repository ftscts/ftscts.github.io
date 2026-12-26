const cv=document.getElementById('logo-orbitas');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.25));R.setClearColor(0x000000,0);
const S=new THREE.Scene(),G=new THREE.Group();S.add(G),cam=new THREE.PerspectiveCamera(45,1,.1,100);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const uni={uTime:{value:0},uPx:{value:300},uReveal:{value:0}};

const pv=`
attribute float aT;attribute vec3 aO;attribute float aS;attribute float aK;
uniform float uTime,uPx,uReveal;uniform vec2 uAB;uniform float uDir;
varying float vB;varying float vK;
void main(){
  float ang=aT+uTime*uDir*(.10+aK*.12);
  vec2 p=vec2(cos(ang)*uAB.x,sin(ang)*uAB.y)*(.25+.75*uReveal);
  vec3 pos=vec3(p,0.)+aO*(1.+.35*sin(uTime*.8+aK*40.));
  float pulse=pow(.5+.5*cos(ang*1.0-uTime*uDir*1.4),8.);
  float tw=.55+.45*sin(uTime*(2.+aK*5.)+aK*60.);
  vB=(.35+1.6*pulse)*tw*uReveal;vK=aK;
  vec4 mv=modelViewMatrix*vec4(pos,1.);
  gl_PointSize=aS*uPx*(1.+pulse*1.2)/-mv.z;
  gl_Position=projectionMatrix*mv;
}`;
const pf=`
uniform vec3 uCol;varying float vB;varying float vK;
void main(){
  float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
  float g=pow(1.-d,2.2);
  float star=pow(max(0.,1.-abs(gl_PointCoord.x-.5)*9.),3.)*pow(1.-d,1.)*step(.93,vK)*1.0
           +pow(max(0.,1.-abs(gl_PointCoord.y-.5)*9.),3.)*pow(1.-d,1.)*step(.93,vK);
  vec3 c=mix(uCol,vec3(1.),g*.55);
  gl_FragColor=vec4(c*(g+star)*vB,1.);
}`;
function gauss(){return (Math.random()+Math.random()+Math.random()-1.5)/1.5}
function ring(col,rot,dir,a,b){
  const N=innerWidth<=860?4500:8000,g=new THREE.BufferGeometry();
  const T=new Float32Array(N),O=new Float32Array(N*3),Sz=new Float32Array(N),K=new Float32Array(N);
  for(let i=0;i<N;i++){
    const t=Math.random()*Math.PI*2,kind=Math.random();
    let sp,sz;
    if(kind<.30){sp=.012;sz=.05+Math.random()*.04}        // núcleo fino e brilhante
    else if(kind<.85){sp=.16;sz=.018+Math.random()*.03}   // poeira orbital
    else{sp=.42;sz=.04+Math.random()*.07}                 // halo difuso
    // mais densidade nas pontas do elipse
    const dens=Math.abs(Math.cos(t));
    T[i]=t;Sz[i]=sz*(.8+.5*dens);K[i]=Math.random();
    O[i*3]=gauss()*sp;O[i*3+1]=gauss()*sp;O[i*3+2]=gauss()*sp*1.4;
  }
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  g.setAttribute('aT',new THREE.BufferAttribute(T,1));g.setAttribute('aO',new THREE.BufferAttribute(O,3));
  g.setAttribute('aS',new THREE.BufferAttribute(Sz,1));g.setAttribute('aK',new THREE.BufferAttribute(K,1));
  const m=new THREE.ShaderMaterial({vertexShader:pv,fragmentShader:pf,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{...uni,uCol:{value:new THREE.Color(col)},uAB:{value:new THREE.Vector2(a,b)},uDir:{value:dir}}});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;
  const inner=new THREE.Object3D();inner.add(pts);
  const outer=new THREE.Object3D();outer.rotation.z=rot;outer.add(inner);G.add(outer);
  return inner;
}
// onda de choque de partículas (ciano, expande do centro e dissolve)
const sv=`
attribute float aT;attribute float aS;attribute float aK;attribute float aP;
uniform float uTime,uPx,uReveal;
varying float vB;varying float vK;
void main(){
  float cyc=fract(uTime*.16+aP);
  float r=mix(.35,3.4,pow(cyc,.72));
  float wob=1.+.05*sin(aT*7.+uTime*2.)+.03*sin(aT*13.-uTime*3.);
  vec2 p=vec2(cos(aT),sin(aT)*.62)*r*wob;
  vec3 pos=vec3(p,-.15);
  float fade=(1.-cyc)*(1.-cyc)*smoothstep(0.,.08,cyc);
  float tw=.6+.4*sin(uTime*(2.+aK*5.)+aK*60.);
  vB=fade*tw*uReveal;vK=aK;
  vec4 mv=modelViewMatrix*vec4(pos,1.);
  gl_PointSize=aS*uPx*(1.+cyc*1.6)/-mv.z;
  gl_Position=projectionMatrix*mv;
}`;
function shockwave(){
  const N=innerWidth<=860?2600:4200,g=new THREE.BufferGeometry();
  const T=new Float32Array(N),Sz=new Float32Array(N),K=new Float32Array(N),P=new Float32Array(N);
  for(let i=0;i<N;i++){
    T[i]=Math.random()*Math.PI*2;
    Sz[i]=.02+Math.random()*.045;
    K[i]=Math.random();
    P[i]=i%2?0:.5;
  }
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  g.setAttribute('aT',new THREE.BufferAttribute(T,1));
  g.setAttribute('aS',new THREE.BufferAttribute(Sz,1));
  g.setAttribute('aK',new THREE.BufferAttribute(K,1));
  g.setAttribute('aP',new THREE.BufferAttribute(P,1));
  const m=new THREE.ShaderMaterial({vertexShader:sv,fragmentShader:pf,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{...uni,uCol:{value:new THREE.Color(0x19e5ff)}}});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;G.add(pts);
}
shockwave();
const red=ring(0xff2a1a,.5,-1.8,2.625,0.9375), blue=ring(0x1ab8ff,-.5,-1,2.625,0.9375);

// logotipo
const lm=new THREE.ShaderMaterial({transparent:false,side:THREE.DoubleSide,
 uniforms:{uTex:{value:null},uTime:uni.uTime,uReveal:uni.uReveal},
 vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D uTex;uniform float uTime,uReveal;varying vec2 vU;
 void main(){vec4 c=texture2D(uTex,vU);if(c.a<.5)discard;
  float x=vU.x*1.0+vU.y*.45;float ph=fract(uTime*.22)*2.4-.7;
  float sh=smoothstep(.09,0.,abs(x-ph))*.9+smoothstep(.3,0.,abs(x-ph))*.25;
  float pulse=.92+.08*sin(uTime*1.6);
  vec3 col=c.rgb*pulse*(.85+.15*uReveal)+vec3(1.,.93,.65)*sh;
  gl_FragColor=vec4(col*uReveal,1.);}`});
const logo=new THREE.Mesh(new THREE.PlaneGeometry(1,1),lm);G.add(logo);
// brilho dourado atrás do logo
const glow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
 uniforms:{uTime:uni.uTime,uReveal:uni.uReveal},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uTime,uReveal;varying vec2 vU;void main(){vec2 d=(vU-.5)*vec2(1.,1.9);float g=exp(-dot(d,d)*7.);gl_FragColor=vec4(vec3(1.,.72,.12)*g*.22*(.8+.2*sin(uTime*1.3))*uReveal,1.);}`}));
glow.position.z=-.3;G.add(glow);
new THREE.TextureLoader().load('assets/fts-letters.png',t=>{t.minFilter=THREE.LinearFilter;t.anisotropy=4;lm.uniforms.uTex.value=t;
  const ar=t.image.width/t.image.height,w=2.9;logo.scale.set(w,w/ar,1);glow.scale.set(w*1.9,w/ar*3.2,1);ready=true});
let ready=false;

function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;const mobile=w<=860;const pad=Math.min(88,Math.max(20,w*.05)),copyLeft=w/2+Math.min(72,w*.04),cx=(pad+copyLeft)/2-w*.045,halfH=Math.tan(cam.fov*Math.PI/360)*Math.max(8.2,8.2*(1.55/Math.min(w/h,1.55))),halfW=halfH*(w/h);G.position.set(mobile?-1.05:(cx/w*2-1)*halfW,mobile?3.35:0.55,0);G.scale.setScalar(mobile?.88:.92);
  cam.position.z=Math.max(8.2,8.2*(1.55/Math.min(cam.aspect,1.55)));cam.updateProjectionMatrix();
  uni.uPx.value=h*R.getPixelRatio()/ (2*Math.tan(cam.fov*Math.PI/360))*.5}
addEventListener('resize',resize);resize();
let mx=0,my=0,tx=0,ty=0;
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1});
const clk=new THREE.Clock();
let lastFrame=0;function loop(now=0){
  requestAnimationFrame(loop);const fade=Math.max(0,1-scrollY/(innerHeight*.55));cv.style.opacity=fade;cv.style.visibility=fade<=0?'hidden':'visible';if(document.hidden||fade<=0||now-lastFrame<33)return;lastFrame=now;
  const dt=clk.getDelta(),t=clk.elapsedTime*(reduce?.3:1);
  uni.uTime.value=t;
  const rv=Math.min(1,clk.elapsedTime/3.2);uni.uReveal.value=1-Math.pow(1-rv,3);
  mx+=(tx-mx)*.05;my+=(ty-my)*.05;
  cam.position.x=mx*.8;cam.position.y=-my*.5;cam.lookAt(0,0,0);
  red.rotation.x=.55+.35*Math.sin(t*.45);blue.rotation.x=-.55-.35*Math.sin(t*.45+1.2);
  logo.position.y=Math.sin(t*.9)*.05;logo.rotation.y=mx*.12;logo.rotation.x=my*.08;
  glow.position.y=logo.position.y;
  const sc=.88+.12*uni.uReveal.value;logo.scale.x=logo.scale.x/ (logo.userData.s||1)*sc;logo.scale.y=logo.scale.y/(logo.userData.s||1)*sc;logo.userData.s=sc;
  R.render(S,cam)}
loop();