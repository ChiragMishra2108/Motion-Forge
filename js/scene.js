// Front page: a scroll-morphing particle sculpture, and routing for the front and library pages.
(() => {
const $=s=>document.querySelector(s);
const front=$('#front'),cv=$('#scene');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl=cv.getContext('webgl',{antialias:false});
let run=false,N=45000,U={};
if(gl){
  const pr=gl.createProgram();
  const add=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(pr,s)};
  add(gl.VERTEX_SHADER,`attribute vec3 a;uniform float t,s,asp,dpr;uniform vec2 m;varying vec4 c;
mat2 rot(float x){return mat2(cos(x),-sin(x),sin(x),cos(x));}
void main(){
 float u=a.x*6.2831,v=a.y*6.2831,z=a.y*2.-1.,r=sqrt(1.-z*z);
 vec3 p0=vec3(r*cos(u),z,r*sin(u))*(1.+.2*sin(7.*z+t)*sin(5.*u+t*.7)-.35*step(.86,a.z));
 float R=1.+.45*cos(3.*u);
 vec3 p1=vec3(R*cos(2.*u),R*sin(2.*u),.55*sin(3.*u))*.82+.2*a.z*vec3(cos(v),sin(v),cos(v+u*8.));
 vec2 g=a.xy*2.-1.;
 vec3 p2=vec3(g.x*1.9,.25*sin(g.x*5.+t)+.2*cos(g.y*7.-t*.8)+.1*sin((g.x+g.y)*11.+t)-.2,g.y*1.4);
 float d=a.y*1.7,w=floor(a.x*4.)*1.5708+d*3.2+t*.18+(a.z-.5)*.6;
 vec3 p3=vec3(cos(w)*d,(a.z-.5)*.3*(1.8-d),sin(w)*d);
 vec3 p=mix(p0,p1,smoothstep(0.,1.,s));p=mix(p,p2,smoothstep(1.,2.,s));p=mix(p,p3,smoothstep(2.,3.,s));
 p.xz=rot(t*.1+m.x*.9)*p.xz;p.yz=rot(.4+m.y*.6)*p.yz;
 float f=3.6-p.z;vec2 q=p.xy*2.3/f;q.x/=asp;
 if(asp<1.)q*=asp*1.25;
 gl_Position=vec4(q+vec2(asp>1.2?.4:0.,asp>1.2?0.:.3),0.,1.);
 gl_PointSize=dpr*(1.2+3.5*pow(a.z,6.))*3./f;
 vec3 col=mix(vec3(.93,.89,.82),vec3(.82,.52,.33),smoothstep(.2,.9,a.z));
 col=mix(col,vec3(.36,.62,.6),smoothstep(-.2,1.1,p.x*.6-p.y));
 c=vec4(col,clamp(1.35-f*.28,.08,.7));
}`);
  add(gl.FRAGMENT_SHADER,'precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.15,d));}');
  gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,Float32Array.from({length:N*3},Math.random),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  for(const n of ['t','s','asp','dpr','m'])U[n]=gl.getUniformLocation(pr,n);
}
let mx=0,my=0,tx=0,ty=0,s=0;
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5});
function frame(now){
  if(front.hidden||!gl){run=false;return}
  const dpr=Math.min(devicePixelRatio,1.5),w=innerWidth*dpr|0,h=innerHeight*dpr|0;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
  const goal=Math.min(3,scrollY/(front.offsetHeight/4));
  s+=(goal-s)*(still?1:.07);mx+=(tx-mx)*.05;my+=(ty-my)*.05;
  gl.uniform1f(U.t,still?0:now/1000);gl.uniform1f(U.s,s);gl.uniform1f(U.asp,w/h);gl.uniform1f(U.dpr,dpr);gl.uniform2f(U.m,mx,my);
  gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N);
  if(still)run=false;else requestAnimationFrame(frame);
}
const start=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
function route(){
  const h=location.hash.slice(1);
  front.hidden=!!h;
  if(!h)$('#home').hidden=true;
  if(!h||h==='library'){scrollTo(0,0);start()}
}
addEventListener('hashchange',route);addEventListener('scroll',start);addEventListener('resize',start);
$('#demo button').onclick=()=>location.hash='library';
$('#q').addEventListener('input',()=>{if(!location.hash.slice(1))location.hash='library'});
route();
})();
