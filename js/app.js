(() => {
const $=s=>document.querySelector(s);
// Give every component size, spacing and border controls. Defaults leave its look unchanged.
MF.forEach(c=>{
  c[4]=c[4].replace(/padding:(\d+)px/,(m,n)=>{c.pad=+n;return `padding:calc(var(--pad,${n})*1px)`})
    +'&{margin:calc(var(--m,0)*1px)}&>*{zoom:var(--z,1)}&>:not(:focus-visible){outline:calc(var(--lw,0)*1px) var(--ls,solid) var(--lc,#fff)}';
});
// Accessibility and reduced-motion fixes, applied to the registry so previews and exports match.
MF.forEach(c=>{
  const[id,label]=c;
  // Links need an href to be reachable by keyboard, and each nav region needs its own name.
  c[3]=c[3].replace(/<a>/g,'<a href="#">').replace('<nav>',`<nav aria-label="${label}">`);
  if(id==='tabbar')c[3]=c[3].replace(/<button/g,'<button role="tab"');
  if(id==='login'||id==='newsletter'){
    c[3]=c[3].replace(/^<div>/,'<form>').replace(/<\/div>$/,'</form>').replace('<input placeholder="$"','<input type="email" placeholder="$"');
    c[4]=c[4].replace(/&>div\{/g,'&>form{');
  }
  if(id==='counter')c[5]=c[5].replace('go();el.onclick=go',"matchMedia('(prefers-reduced-motion: reduce)').matches?b.textContent='2500+':go();el.onclick=go");
  c[4]+='@media (prefers-reduced-motion:reduce){& *,& ::before,& ::after{animation-name:none!important;transition:none!important}}';
});
// Demo links and forms inside previews must not navigate the site.
const inPreview=e=>e.target.closest('[class^=mf-],#canvas');
document.addEventListener('click',e=>{if(inPreview(e)&&e.target.closest('a[href="#"]'))e.preventDefault()},true);
document.addEventListener('submit',e=>{if(inPreview(e))e.preventDefault()},true);
// Page titles are the top heading for screen readers; code blocks scroll by keyboard.
addEventListener('load',()=>setTimeout(()=>{
  document.querySelectorAll('#pick,#detail>h2,#composer h2,#lab h2,#forge>h2,#create>h2,#templates>h2,#docs h2').forEach(h=>h.setAttribute('aria-level','1'));
  document.querySelectorAll('pre').forEach(p=>p.tabIndex=0);
}));
// Strict TypeScript needs types on the callback parameters and bare variables in component scripts.
const typed=js=>js
  .replace(/\(([A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)*)\)\s*=>/g,(m,list)=>'('+list.split(',').map(a=>a.trim()+': any').join(', ')+') =>')
  .replace(/(?<![\w$.)])([A-Za-z_$][\w$]*)=>/g,'($1: any) =>')
  .replace(/\blet ([^;()\[\]{}]+);/g,(m,list)=>'let '+list.split(',').map(d=>d.includes('=')?d:d.trim()+': any').join(',')+';');
const D={a:'#7c5cff',b:'#00d4ff',r:14,s:2,g:18,f:16,z:1,pad:undefined,m:0,lw:0,lc:'#ffffff',ls:'solid'};
const U={r:'px',s:'s',g:'px',f:'px'};
const N={a:'Primary color',b:'Secondary color',r:'Radius',s:'Duration',g:'Glow or blur',f:'Font size',z:'Size',pad:'Padding',m:'Outer spacing',lw:'Border width',lc:'Border color',ls:'Border style'};
const R={r:[0,40,1],s:[.3,8,.1],g:[0,50,1],f:[12,28,1],z:[.5,1.8,.05],pad:[0,60,1],m:[0,60,1],lw:[0,12,1]};
const L={Buttons:'Launch',Cards:'Nebula',Typography:'Kinetic',Forms:'Email',Cursors:'Move here'};
const items=MF.map(c=>{const[id,name,cat,html,css,js]=c;return{id,name,cat,html,css,js,pad:c.pad}});
const esc=s=>s.replace(/[&<>{}"]/g,c=>'&#'+c.charCodeAt(0)+';');
const cssFor=(c,v)=>`.mf-${c.id}{${Object.keys(D).map(k=>{const x=k==='pad'?v.pad??c.pad:v[k];return x===undefined?'':`--${k}:${x}${U[k]||''}`}).filter(Boolean).join(';')}}\n`+c.css.replace(/&/g,'.mf-'+c.id);
const body=(c,t)=>c.html.replace('$',()=>esc(t));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let fav=read('mf-fav',[]),cat='All',cur,v,label,fmt='React JSX',cleanups=[];
const clean=()=>cleanups.splice(0).forEach(f=>f());
const mount=(c,el)=>{const f=c.js&&new Function('el',c.js)(el);f&&cleanups.push(f)};

function list(){
  clean();
  const q=$('#q').value.trim().toLowerCase();
  const found=items.filter(c=>(cat==='All'||(cat==='Favorites'?fav.includes(c.id):c.cat===cat))&&(c.name+' '+c.cat).toLowerCase().includes(q));
  $('#chips').innerHTML=['All',...new Set(items.map(c=>c.cat)),'Favorites'].map(x=>`<button data-cat="${x}" aria-pressed="${x===cat}">${x}</button>`).join('');
  $('#grid').innerHTML=found.map(c=>`<article><div class="stage"><div class="mf-${c.id}">${body(c,L[c.cat]||'Forge')}</div></div><footer><a href="#${c.id}">${c.name}</a><button data-fav="${c.id}" aria-label="Favorite ${c.name}" aria-pressed="${fav.includes(c.id)}">${fav.includes(c.id)?'\u2605':'\u2606'}</button></footer></article>`).join('')||'<p>No components match. Clear the search or pick All.</p>';
  found.forEach(c=>mount(c,$('#grid .mf-'+c.id)));
}

function code(){
  const css=cssFor(cur,v),inner=body(cur,label),cls='mf-'+cur.id;
  if(fmt==='CSS')return css;
  if(fmt==='HTML')return `<!doctype html>\n<meta charset="utf-8">\n<style>\nbody{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0a1c}\n${css}\n</style>\n<div class="${cls}">${inner}</div>\n`+(cur.js?`<script>((el)=>{${cur.js}})(document.querySelector('.${cls}'))<\/script>\n`:'');
  const ts=fmt==='React TSX',name='Mf'+cur.name.replace(/[^a-z0-9]/gi,'');
  const jsx=inner.replace(/class=/g,'className=').replace(/tabindex="(\d+)"/g,'tabIndex={$1}');
  return (cur.js?'import { useEffect, useRef } from "react";\n\n':'')+`const css = \`\n${css}\n\`;\n\nexport default function ${name}() {\n`+(cur.js?`  const ref = useRef${ts?'<HTMLDivElement>':''}(null);\n  useEffect(() => ((el${ts?': any':''}) => {${ts?typed(cur.js):cur.js}})(ref.current), []);\n`:'')+`  return (\n    <>\n      <style>{css}</style>\n      <div ${cur.js?'ref={ref} ':''}className="${cls}">${jsx}</div>\n    </>\n  );\n}\n`;
}

function draw(){
  clean();
  $('#live-css').textContent=cssFor(cur,v);
  $('#stage').innerHTML=`<div class="mf-${cur.id}">${body(cur,label)}</div>`;
  mount(cur,$('#stage').firstElementChild);
  $('#code').textContent=code();
  document.querySelectorAll('[data-fmt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fmt===fmt));
}

function controls(){
  // Size is left out for pointer-tracking parts, where zoom would offset the pointer.
  const keys=Object.keys(D).filter(k=>cur.css.includes(`var(--${k}`)&&!(k==='z'&&/onpointermove/.test(cur.js||'')));
  $('#controls').innerHTML=keys.map(k=>k==='ls'
    ?`<label>${N[k]}<select data-k="ls">${['solid','dashed','dotted','double'].map(o=>`<option ${o===v.ls?'selected':''}>${o}</option>`).join('')}</select></label><input type="hidden" data-k="ls" value="${v.ls}">`
    :`<label>${N[k]}<input data-k="${k}" ${R[k]?`type="range" min="${R[k][0]}" max="${R[k][1]}" step="${R[k][2]}"`:'type="color"'} value="${v[k]}"></label>`
  ).join('')+(cur.html.includes('$')?`<label>Text<input data-k="t" value="${esc(label)}"></label>`:'');
}

function load(saved){
  v={...D,pad:cur.pad,...saved.v};label=saved.t??(L[cur.cat]||'Forge');
  controls();draw();
}

function route(){
  cur=items.find(c=>c.id===location.hash.slice(1));
  $('#home').hidden=!!cur;$('#detail').hidden=!cur;
  if(!cur){$('#live-css').textContent='';list();return}
  $('#title').textContent=cur.name;
  load(read('mf-'+cur.id,{}));scrollTo(0,0);
}

async function copy(text,btn){
  let ok=true;
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
  flash(btn,ok?'Copied':'Copy failed');
}
function flash(btn,msg){const o=btn.dataset.o||(btn.dataset.o=btn.textContent);btn.textContent=msg;setTimeout(()=>btn.textContent=o,1200)}

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.cat){cat=d.cat;list()}
  if(d.fav){fav=fav.includes(d.fav)?fav.filter(x=>x!==d.fav):[...fav,d.fav];write('mf-fav',fav);list()}
  if(d.fmt){fmt=d.fmt;draw()}
  if(d.act==='reset'){try{localStorage.removeItem('mf-'+cur.id)}catch{}load({})}
  if(d.act==='random'){const hex=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');const n={...v,a:hex(),b:hex()};for(const k of ['r','s','g','f'])n[k]=+(R[k][0]+Math.round(Math.random()*(R[k][1]-R[k][0])/R[k][2])*R[k][2]).toFixed(1);load({v:n,t:label})}
  if(d.act==='save')flash(b,write('mf-'+cur.id,{v,t:label})?'Saved':'Storage blocked');
  if(d.act==='config')copy(JSON.stringify({id:cur.id,...v,text:label},null,2),b);
  if(d.act==='copy')copy(code(),b);
});
$('#controls').addEventListener('input',e=>{
  const k=e.target.dataset.k;
  if(k==='t')label=e.target.value;else v[k]=e.target.value;
  if(k==='ls')$('#controls input[type=hidden]').value=v.ls;
  draw();
});
$('#width').onchange=e=>$('#stage').style.width=e.target.value;
$('#width').insertAdjacentHTML('afterend',' <input id="cwr" type="range" min="240" max="1200" value="1200" aria-label="Custom preview width"> <output id="cwo"></output>');
$('#cwr').oninput=e=>{$('#stage').style.width=e.target.value+'px';$('#cwo').textContent=e.target.value+'px'};
$('#q').oninput=()=>{if(cur){location.hash='';}else list()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(cur){location.hash='';}setTimeout(()=>$('#q').focus(),50)}});
addEventListener('hashchange',route);
$('#gallery-css').textContent=items.map(c=>cssFor(c,D)).join('\n');
mount(items[0],$('#demo'));
const hero=cleanups.splice(0);
route();
})();
