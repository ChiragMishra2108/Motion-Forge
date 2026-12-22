// Front page: kaleidoscope hero, confetti, category zones, dock and roulette.
(() => {
const $=s=>document.querySelector(s);
// [component color a, color b, icon, zone color, zone text]
const P={Buttons:['#ff5c35','#ff2e93','◉','#ff2e93','#0b0710'],Cards:['#7b5cff','#00d9ff','▣','#5b2bff','#fff'],Typography:['#d4ff3f','#2ee6a6','Aa','#d4ff3f','#0b0710'],Backgrounds:['#ff2e93','#7b5cff','▦','#00e0ff','#0b0710'],Loaders:['#00d9ff','#2e7bff','◌','#ff6a00','#0b0710'],Forms:['#2ee6a6','#00d9ff','☑','#00f59b','#0b0710'],Navigation:['#ffb020','#ff5c35','≡','#ffd500','#0b0710'],Cursors:['#ff3df2','#ffb020','➤','#ff3b30','#0b0710'],All:['#d4ff3f','','✦'],Favorites:['#ffb020','','★']};
const byId=id=>MF.find(m=>m[0]===id);
const paint=(el,cat)=>{el.style.setProperty('--a',P[cat][0]);el.style.setProperty('--b',P[cat][1])};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const grid=$('#grid');
const watch=new MutationObserver(build);
function build(){
  watch.disconnect();
  document.querySelectorAll('#chips button').forEach(b=>{const p=P[b.dataset.cat];b.style.setProperty('--c1',p[0]);b.dataset.icon=p[2]});
  const zones={};
  grid.querySelectorAll('article').forEach(a=>{
    const cat=byId(a.querySelector('footer a').getAttribute('href').slice(1))[2];
    a.dataset.cat=cat;a.style.setProperty('--c1',P[cat][0]);paint(a.querySelector('.stage>div'),cat);
    a.onpointermove=e=>{const r=a.getBoundingClientRect();a.style.setProperty('--ry',((e.clientX-r.x)/r.width-.5)*14+'deg');a.style.setProperty('--rx',(.5-(e.clientY-r.y)/r.height)*14+'deg')};
    a.onpointerleave=()=>{a.style.removeProperty('--rx');a.style.removeProperty('--ry')};
    (zones[cat]=zones[cat]||[]).push(a);
  });
  const list=Object.entries(zones).map(([cat,cards])=>{
    const z=document.createElement('section');z.className='zone';
    z.style.setProperty('--z',P[cat][3]);z.style.setProperty('--zi',P[cat][4]);
    z.innerHTML=`<h3>${cat}</h3><p>${cards.length} to play with</p><div class="deck"></div>`;
    z.lastChild.append(...cards);return z;
  });
  if(list.length)grid.replaceChildren(...list);
  watch.observe(grid,{childList:true});
}
build();

$('.kicker').textContent=`${MF.length} live components, 5 effect studios, 1 page composer`;
const names=MF.map(m=>m[1]).join(' ✦ ')+' ✦ ';
$('#ticker').textContent=names+names;
$('#orbit').innerHTML=['holo','blob','ring','dots'].map((id,i)=>`<a class="float f${i}" href="#${id}" tabindex="-1"><div class="mf-${id}">${byId(id)[3].replace('$','Forge')}</div></a>`).join('');
document.querySelectorAll('#orbit a>div').forEach((el,i)=>paint(el,['Cards','Backgrounds','Buttons','Typography'][i]));

// Wavy headline letters
const h1=$('.hero h1');h1.setAttribute('aria-label',h1.textContent.replace(/\s+/g,' '));
let n=0;h1.querySelectorAll('span').forEach(s=>s.innerHTML=[...s.textContent].map(c=>c===' '?' ':`<b aria-hidden="true" style="--i:${n++}">${c}</b>`).join(''));

const go=()=>$('#pick').scrollIntoView({behavior:still?'auto':'smooth'});
$('#pick').textContent='Choose your chaos';
$('#demo button').onclick=go;
$('#chips').addEventListener('click',e=>{if(e.target.closest('button'))go()});
$('#pick').insertAdjacentHTML('afterend','<button id="dice">🎲 Surprise me</button>');
$('#dice').onclick=()=>{
  const L=[...grid.querySelectorAll('article:not([hidden])')];if(!L.length)return;
  let i=0,p;
  const spin=()=>{
    p&&p.classList.remove('hit');p=L[Math.random()*L.length|0];
    if(still)return p.querySelector('a').click();
    p.classList.add('hit');p.scrollIntoView({block:'center'});
    if(++i<10)setTimeout(spin,60+i*25);else setTimeout(()=>{p.classList.remove('hit');p.querySelector('a').click()},700);
  };
  spin();
};

// Detail pages start with the same colors as their card.
function tint(){
  const m=byId(location.hash.slice(1));if(!m)return;
  try{if(localStorage.getItem('mf-'+m[0]))return}catch{}
  ['a','b'].forEach((k,i)=>{const el=$(`#controls input[data-k=${k}]`);if(el){el.value=P[m[2]][i];el.dispatchEvent(new Event('input',{bubbles:true}))}});
}
addEventListener('hashchange',tint);tint();
$('#detail').addEventListener('click',e=>{if(e.target.dataset.act==='reset')setTimeout(tint)});

// Confetti sparks on the front page
if(!still){
  const c=document.createElement('canvas');c.id='spark';document.body.append(c);
  const x=c.getContext('2d');let parts=[],on=false;
  const fit=()=>{c.width=innerWidth;c.height=innerHeight};fit();addEventListener('resize',fit);
  const tick=()=>{
    x.clearRect(0,0,c.width,c.height);
    parts=parts.filter(p=>(p.life-=.022)>0);
    for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.18;x.save();x.globalAlpha=p.life;x.fillStyle=p.color;x.translate(p.x,p.y);x.rotate(p.life*11);x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()}
    if((on=parts.length>0))requestAnimationFrame(tick);
  };
  const emit=(e,count,speed)=>{
    if($('#home').hidden)return;
    for(let i=0;i<count;i++){const a=Math.random()*6.283,v=Math.random()*speed;parts.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,s:6+Math.random()*10,color:`hsl(${Math.random()*360} 100% 60%)`})}
    if(!on){on=true;requestAnimationFrame(tick)}
  };
  addEventListener('pointermove',e=>emit(e,2,2));
  addEventListener('pointerdown',e=>emit(e,70,11));
}

// Kaleidoscope shader with click shockwaves
const cv=$('#lava'),gl=cv.getContext('webgl');
if(!gl)return;
const pr=gl.createProgram();
const add=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(pr,s)};
add(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}');
add(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec2 r,m,k;uniform float t,a;
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y,q=(m*2.-r)/r.y,c=(k*2.-r)/r.y;
u+=(u-q)*.7*exp(-length(u-q)*3.);
float w=length(u-c)-a*2.5;u+=normalize(u-c+.001)*.3*sin(w*25.)*exp(-abs(w)*6.-a);
vec2 v=u;vec3 col=vec3(0.);
for(float i=0.;i<3.;i++){v=fract(v*1.4)-.5;float d=length(v)*exp(-length(u)*.3);
float g=pow(.014/max(abs(sin(d*8.+t*.9)/8.),.001),1.2);
col+=(.5+.5*cos(6.283*(length(u)*.5+i*.3+t*.15+vec3(0.,.33,.67))))*g;}
gl_FragColor=vec4(col,1.);}`);
gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const [R,M,K,T,A]=['r','m','k','t','a'].map(s=>gl.getUniformLocation(pr,s));
let mx=.5,my=.5,tx=.5,ty=.5,kx=.5,ky=.5,hit=-9;
const at=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.x)/b.width,1-(e.clientY-b.y)/b.height]};
cv.parentElement.onpointermove=e=>{[tx,ty]=at(e);h1.style.setProperty('--px',tx-.5);h1.style.setProperty('--py',.5-ty)};
cv.parentElement.onpointerdown=e=>{[kx,ky]=at(e);hit=performance.now()};
function frame(now){
  if(cv.offsetParent&&scrollY<cv.offsetHeight){
    const w=cv.clientWidth*.55|0,h=cv.clientHeight*.55|0;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
    mx+=(tx-mx)*.07;my+=(ty-my)*.07;
    gl.uniform2f(R,w,h);gl.uniform2f(M,mx*w,my*h);gl.uniform2f(K,kx*w,ky*h);gl.uniform1f(T,now/1000);gl.uniform1f(A,(now-hit)/1000);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  if(!still)requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
