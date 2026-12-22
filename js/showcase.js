// Front page visuals: shader hero, floating specimens, category colors.
(() => {
const $=s=>document.querySelector(s);
const P={Buttons:['#ff5c35','#ff2e93','◉'],Cards:['#7b5cff','#00d9ff','▣'],Typography:['#d4ff3f','#2ee6a6','Aa'],Backgrounds:['#ff2e93','#7b5cff','▦'],Loaders:['#00d9ff','#2e7bff','◌'],Forms:['#2ee6a6','#00d9ff','☑'],Navigation:['#ffb020','#ff5c35','≡'],Cursors:['#ff3df2','#ffb020','➤'],All:['#d4ff3f','','✦'],Favorites:['#ffb020','','★']};
const byId=id=>MF.find(m=>m[0]===id);
const paint=(el,cat)=>{el.style.setProperty('--a',P[cat][0]);el.style.setProperty('--b',P[cat][1])};
function decorate(){
  let favs=0;try{favs=JSON.parse(localStorage.getItem('mf-fav')||'[]').length}catch{}
  document.querySelectorAll('#chips button').forEach(b=>{const c=b.dataset.cat;b.style.setProperty('--c1',P[c][0]);b.dataset.icon=P[c][2];b.dataset.n=c==='All'?MF.length:c==='Favorites'?favs:MF.filter(m=>m[2]===c).length});
  document.querySelectorAll('#grid article').forEach(a=>{
    const cat=byId(a.querySelector('footer a').getAttribute('href').slice(1))[2];
    a.dataset.cat=cat;a.style.setProperty('--c1',P[cat][0]);paint(a.querySelector('.stage>div'),cat);
    a.onpointermove=e=>{const r=a.getBoundingClientRect();a.style.setProperty('--mx',e.clientX-r.x+'px');a.style.setProperty('--my',e.clientY-r.y+'px')};
  });
}
new MutationObserver(decorate).observe($('#grid'),{childList:true});
decorate();

$('.kicker').textContent=`${MF.length} live components, 5 effect studios, 1 page composer`;
const names=MF.map(m=>m[1]).join(' ✦ ')+' ✦ ';
$('#ticker').textContent=names+names;
$('#orbit').innerHTML=['holo','blob','ring','dots'].map((id,i)=>`<a class="float f${i}" href="#${id}" tabindex="-1"><div class="mf-${id}">${byId(id)[3].replace('$','Forge')}</div></a>`).join('');
document.querySelectorAll('#orbit a>div').forEach((el,i)=>paint(el,['Cards','Backgrounds','Buttons','Typography'][i]));
$('#demo button').onclick=()=>$('#pick').scrollIntoView({behavior:'smooth'});

// Detail pages start with the same colors as their card.
function tint(){
  const m=byId(location.hash.slice(1));if(!m)return;
  try{if(localStorage.getItem('mf-'+m[0]))return}catch{}
  ['a','b'].forEach((k,i)=>{const n=$(`#controls input[data-k=${k}]`);if(n){n.value=P[m[2]][i];n.dispatchEvent(new Event('input',{bubbles:true}))}});
}
addEventListener('hashchange',tint);tint();
$('#detail').addEventListener('click',e=>{if(e.target.dataset.act==='reset')setTimeout(tint)});

// Liquid shader behind the headline
const cv=$('#lava'),gl=cv.getContext('webgl');
if(!gl)return;
const pr=gl.createProgram();
const add=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(pr,s)};
add(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}');
add(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec2 r,m;uniform float t;
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y,q=(m*2.-r)/r.y;u+=(u-q)*.5*exp(-length(u-q)*2.5);
for(float i=1.;i<5.;i++){u+=.55/i*sin(i*u.yx*1.6+t*.3+vec2(i,i*2.));}
vec3 c=mix(vec3(.04,.02,.09),vec3(.48,.36,1.),smoothstep(0.,1.,sin(u.x+u.y*.5)));
c=mix(c,vec3(1.,.18,.58),smoothstep(.2,1.,sin(u.y*1.3-1.)));
c=mix(c,vec3(1.,.45,.15),smoothstep(.6,1.,cos(u.x*1.4+2.)));
c+=.25*pow(abs(sin(u.x*3.+u.y*3.)),14.);
gl_FragColor=vec4(c*.9,1.);}`);
gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const [R,M,T]=['r','m','t'].map(n=>gl.getUniformLocation(pr,n));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let x=.7,y=.5,tx=.7,ty=.5;
cv.parentElement.onpointermove=e=>{const b=cv.getBoundingClientRect();tx=(e.clientX-b.x)/b.width;ty=1-(e.clientY-b.y)/b.height};
function frame(now){
  if(cv.offsetParent&&scrollY<cv.offsetHeight){
    const w=cv.clientWidth*.6|0,h=cv.clientHeight*.6|0;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
    x+=(tx-x)*.05;y+=(ty-y)*.05;
    gl.uniform2f(R,w,h);gl.uniform2f(M,x*w,y*h);gl.uniform1f(T,now/1000);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  if(!still)requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
