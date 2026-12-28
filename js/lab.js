(() => {
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>{}"]/g,c=>'&#'+c.charCodeAt(0)+';');
const hex=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');
const base='.fx{height:360px;position:relative;overflow:hidden;background:#0d0a1c}';
// True inside exported code when the visitor asks for less motion.
const CALM="matchMedia('(prefers-reduced-motion: reduce)').matches";
// field: [key, label, type, default, min or options, max, step]
const F={
Gradient:{f:[['type','Type','select','linear',['linear','radial','conic']],['n','Color stops','range',3,2,4],['c1','Color 1','color','#7c5cff'],['c2','Color 2','color','#00d4ff'],['c3','Color 3','color','#ff3d8b'],['c4','Color 4','color','#ffb347'],['angle','Angle or position','range',120,0,360],['s','Seconds per cycle','range',6,1,20]],
 out:v=>{const first=v.type==='linear'?v.angle+'deg,':v.type==='conic'?`from ${v.angle}deg,`:`at ${Math.round(v.angle/3.6)}% 50%,`;return{html:'<div class="fx"></div>',css:`.fx{height:360px;background:${v.type}-gradient(${first}${[v.c1,v.c2,v.c3,v.c4].slice(0,v.n)});background-size:200% 200%;animation:fx ${v.s}s ease infinite alternate}@keyframes fx{to{background-position:100% 100%}}`}}},
Background:{f:[['kind','Pattern','select','particles',['particles','grid','aurora','geometric']],['a','Color 1','color','#7c5cff'],['b','Color 2','color','#00d4ff'],['d','Density','range',50,5,100],['s','Speed','range',3,1,10]],
 out:v=>{const z=Math.round(2000/(+v.d+20));
  if(v.kind==='particles')return{html:'<div class="fx"><canvas></canvas></div>',css:base+'.fx canvas{width:100%;height:100%;display:block}',js:`const c=el.querySelector('canvas'),x=c.getContext('2d'),w=c.width=c.offsetWidth,h=c.height=c.offsetHeight,still=${CALM},P=Array.from({length:${v.d*2}},()=>[Math.random()*w,Math.random()*h,Math.random()-.5,Math.random()-.5]);let id;const f=()=>{x.clearRect(0,0,w,h);P.forEach((p,i)=>{p[0]=(p[0]+p[2]*${v.s}/3+w)%w;p[1]=(p[1]+p[3]*${v.s}/3+h)%h;x.fillStyle=i%2?'${v.a}':'${v.b}';x.fillRect(p[0],p[1],3,3)});if(!still)id=requestAnimationFrame(f)};f();return()=>cancelAnimationFrame(id)`};
  const css=v.kind==='grid'?`.fx{background:linear-gradient(${v.a} 1px,transparent 1px) 0 0/${z}px ${z}px,linear-gradient(90deg,${v.b} 1px,transparent 1px) 0 0/${z}px ${z}px,#0d0a1c;animation:fx ${12/v.s}s linear infinite}@keyframes fx{to{background-position:${z}px ${z}px}}`
   :v.kind==='geometric'?`.fx{background:repeating-conic-gradient(${v.a} 0 25%,${v.b} 0 50%) 0 0/${z}px ${z}px;animation:fx ${20/v.s}s linear infinite}@keyframes fx{to{background-position:${z}px ${z}px}}`
   :`.fx:before{content:"";position:absolute;inset:-40%;background:conic-gradient(${v.a},transparent,${v.b},transparent,${v.a});filter:blur(${110-v.d}px);animation:fx ${40/v.s}s linear infinite}@keyframes fx{to{rotate:1turn}}`;
  return{html:'<div class="fx"></div>',css:base+css}}},
Text:{f:[['text','Text','text','MotionForge'],['kind','Effect','select','kinetic',['kinetic','gradient','reveal','distort','scramble']],['a','Color 1','color','#a58bff'],['b','Color 2','color','#4ee1ff'],['size','Size','range',56,24,96],['s','Seconds','range',2,.5,6,.1]],
 out:v=>{const inner=v.kind==='kinetic'?[...v.text].map((c,i)=>`<span style="animation-delay:${i*.07}s">${c===' '?'&nbsp;':esc(c)}</span>`).join(''):`<span>${esc(v.text)}</span>`;
  const css={kinetic:`.fx span{display:inline-block;animation:fx ${v.s}s ease-in-out infinite alternate}@keyframes fx{to{translate:0 -.35em;color:${v.b}}}`,gradient:`.fx span{background:linear-gradient(90deg,${v.a},${v.b},${v.a}) 0/200%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fx ${v.s}s linear infinite}@keyframes fx{to{background-position:200%}}`,reveal:`.fx span{animation:fx ${v.s}s ease infinite alternate}@keyframes fx{0%{filter:blur(16px);opacity:0;color:${v.b}}}`,distort:`.fx span{display:inline-block;animation:fx ${v.s}s ease-in-out infinite alternate}@keyframes fx{to{transform:skewX(-24deg) scaleY(1.4);text-shadow:8px 0 ${v.b}}}`,scramble:`.fx{cursor:pointer}.fx span{font-family:monospace}.fx span:hover{color:${v.b}}`}[v.kind];
  return{html:`<div class="fx" aria-label="${esc(v.text)}"><div>${inner}</div></div>`,css:`.fx{height:360px;display:grid;place-content:center;text-align:center;background:#0d0a1c;font:900 min(${v.size}px,11vw) system-ui;color:${v.a}}`+css,js:v.kind==='scramble'?`const t=el.querySelector('span'),w=t.textContent;let id;const go=()=>{if(${CALM})return;let n=0;clearInterval(id);id=setInterval(()=>{t.textContent=[...w].map((c,k)=>k<n?c:'#%&@01'[Math.random()*6|0]).join('');if((n+=.5)>w.length)clearInterval(id)},${v.s*20})};el.onclick=go;go();return()=>clearInterval(id)`:''}}},
Cursor:{f:[['shape','Shape','select','circle',['circle','ring','square']],['a','Color','color','#ff3d8b'],['size','Size','range',24,8,60],['n','Trail length','range',6,1,15],['lag','Trail delay (ms)','range',40,0,120]],
 out:v=>({html:`<div class="fx">${'<i></i>'.repeat(v.n)}<p>Move your pointer here</p></div>`,css:base+`.fx{display:grid;place-content:center;cursor:none;touch-action:none;color:#aaa;font:16px system-ui}.fx i{position:absolute;left:50%;top:50%;width:${v.size}px;height:${v.size}px;margin:${-v.size/2}px;pointer-events:none;border-radius:${v.shape==='square'?'4px':'50%'};${v.shape==='ring'?`border:3px solid ${v.a};box-sizing:border-box`:`background:${v.a}`}}`,js:`const D=el.querySelectorAll('i');D.forEach((d,i)=>{d.style.opacity=1-i/D.length;d.style.transition=${CALM}?'none':'left '+i*${v.lag}+'ms,top '+i*${v.lag}+'ms'});el.onpointermove=e=>{const r=el.getBoundingClientRect();D.forEach(d=>{d.style.left=e.clientX-r.x+'px';d.style.top=e.clientY-r.y+'px'})}`})},
Shape:{f:[['kind','Shape','select','blob',['blob','star','polygon']],['a','Color 1','color','#00d4ff'],['b','Color 2','color','#7c5cff'],['p','Points','range',7,3,14],['w','Irregularity','range',30,0,60],['s','Morph seconds','range',4,1,12],['seed','Variation','range',1,1,99]],
 out:v=>{const rnd=i=>{const x=Math.sin(i*91.7+v.seed*13.3)*9999;return x-Math.floor(x)};
  const path=k=>{const n=v.kind==='star'?v.p*2:+v.p,P=Array.from({length:n},(_,i)=>{const R=90*(v.kind==='star'&&i%2?.5:1)*(1-rnd(i+k*50)*v.w/100),t=i/n*2*Math.PI;return[+(100+R*Math.cos(t)).toFixed(1),+(100+R*Math.sin(t)).toFixed(1)]});
   if(v.kind!=='blob')return'M'+P.join('L')+'Z';
   const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];return'M'+mid(P[n-1],P[0])+P.map((p,i)=>'Q'+p+' '+mid(p,P[(i+1)%n])).join('')+'Z'};
  const d=path(0);
  return{html:`<div class="fx"><svg viewBox="0 0 200 200" role="img" aria-label="Morphing shape"><linearGradient id="mfg"><stop stop-color="${v.a}"/><stop offset="1" stop-color="${v.b}"/></linearGradient><path fill="url(#mfg)" d="${d}"><animate attributeName="d" dur="${v.s}s" repeatCount="indefinite" values="${d};${path(1)};${d}"/></path></svg></div>`,css:base+'.fx{display:grid;place-items:center}.fx svg{height:90%;max-width:100%}',js:`if(${CALM})el.querySelector('svg').pauseAnimations()`}}}
};
// Give each effect its own class, keyframe and gradient names, so two can share a page.
function unique(o){
  let h=0;for(const c of o.html+o.css)h=h*31+c.charCodeAt(0)|0;
  const id='fx-'+(h>>>0).toString(36);
  return{id,js:o.js,
    html:o.html.replace('class="fx"',`class="${id}"`).replace(/mfg/g,id+'-fill'),
    css:o.css.replace(/\.fx(?![\w-])/g,'.'+id).replace(/(animation:|@keyframes )fx(?![\w-])/g,'$1'+id)+`@media (prefers-reduced-motion:reduce){.${id},.${id} *,.${id}::before{animation-name:none!important}}`};
}
let cur='Gradient',v,o,stop;
const reset=()=>v=Object.fromEntries(F[cur].f.map(f=>[f[0],f[3]]));
const page=()=>`<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<style>\nbody{margin:0;background:#0d0a1c}\n${o.css}\n</style>\n${o.html}\n`+(o.js?`<script>((el)=>{${o.js}})(document.querySelector('.${o.id}'))<\/script>\n`:'');

document.body.insertAdjacentHTML('beforeend',`<main id="lab" hidden><h2>Effects Lab</h2><div id="fx-tabs"></div><div class="cols"><section><div id="fx-stage"></div></section><aside id="fx-c"></aside></div><div id="fx-bar"><button data-l="random">Randomize</button><button data-l="reset">Reset</button><button data-l="css">Copy CSS</button><button data-l="copy">Copy HTML</button><button data-l="download">Download HTML</button></div><pre><code id="fx-code"></code></pre></main><style id="fx-css"></style>`);
const root=$('#lab');
function controls(){
  $('#fx-tabs').innerHTML=Object.keys(F).map(k=>`<button data-s="${k}" aria-pressed="${k===cur}">${k} studio</button>`).join('');
  $('#fx-c').innerHTML=F[cur].f.map(([k,l,t,,min,max,step])=>`<label>${l}${t==='select'?`<select data-x="${k}">${min.map(x=>`<option ${x===v[k]?'selected':''}>${x}</option>`).join('')}</select>`:`<input data-x="${k}" type="${t}"${t==='range'?` min="${min}" max="${max}" step="${step||1}"`:''} value="${esc(v[k])}">`}</label>`).join('');
}
function draw(){
  stop&&stop();
  o=unique(F[cur].out(v));
  $('#fx-css').textContent=o.css;$('#fx-stage').innerHTML=o.html;
  stop=o.js?new Function('el',o.js)($('#fx-stage').firstElementChild):null;
  $('#fx-code').textContent=page();
}
async function copy(text,btn){
  let ok=true;
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
  const old=btn.textContent;btn.textContent=ok?'Copied':'Copy failed';setTimeout(()=>btn.textContent=old,1200);
}
root.addEventListener('input',e=>{const k=e.target.dataset.x;if(k){v[k]=e.target.value;draw()}});
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const{s,l}=b.dataset;
  if(s){cur=s;reset();controls();draw()}
  if(l==='reset'){reset();controls();draw()}
  if(l==='random'){F[cur].f.forEach(([k,,t,,min,max,step=1])=>{if(t==='color')v[k]=hex();if(t==='range')v[k]=+(min+Math.round(Math.random()*(max-min)/step)*step).toFixed(1);if(t==='select')v[k]=min[Math.random()*min.length|0]});controls();draw()}
  if(l==='css')copy(o.css,b);
  if(l==='copy')copy(page(),b);
  if(l==='download'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([page()],{type:'text/html'}));a.download='effect.html';a.click()}
});
function route(){
  const on=location.hash==='#lab';root.hidden=!on;
  if(on){$('#home').hidden=true;controls();draw()}else if(stop){stop();stop=null}
}
reset();addEventListener('hashchange',route);route();
})();
