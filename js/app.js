(() => {
const $=s=>document.querySelector(s);
const D={a:'#7c5cff',b:'#00d4ff',r:14,s:2,g:18,f:16};
const U={r:'px',s:'s',g:'px',f:'px'};
const N={a:'Primary color',b:'Secondary color',r:'Radius',s:'Duration',g:'Glow or blur',f:'Font size'};
const R={r:[0,40,1],s:[.3,8,.1],g:[0,50,1],f:[12,28,1]};
const L={Buttons:'Launch',Cards:'Nebula',Typography:'Kinetic',Forms:'Email',Cursors:'Move here'};
const items=MF.map(([id,name,cat,html,css,js])=>({id,name,cat,html,css,js}));
const esc=s=>s.replace(/[&<>{}"]/g,c=>'&#'+c.charCodeAt(0)+';');
const cssFor=(c,v)=>`.mf-${c.id}{${Object.keys(D).map(k=>`--${k}:${v[k]}${U[k]||''}`).join(';')}}\n`+c.css.replace(/&/g,'.mf-'+c.id);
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
  $('#grid').innerHTML=found.map(c=>`<article><div class="stage"><div class="mf-${c.id}">${body(c,L[c.cat]||'Forge')}</div></div><footer><a href="#${c.id}">${c.name}</a><button data-fav="${c.id}" aria-label="Favorite ${c.name}" aria-pressed="${fav.includes(c.id)}">${fav.includes(c.id)?'★':'☆'}</button></footer></article>`).join('')||'<p>No components match. Clear the search or pick All.</p>';
  found.forEach(c=>mount(c,$('#grid .mf-'+c.id)));
}

function code(){
  const css=cssFor(cur,v),inner=body(cur,label),cls='mf-'+cur.id;
  if(fmt==='CSS')return css;
  if(fmt==='HTML')return `<!doctype html>\n<meta charset="utf-8">\n<style>\nbody{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0a1c}\n${css}\n</style>\n<div class="${cls}">${inner}</div>\n`+(cur.js?`<script>((el)=>{${cur.js}})(document.querySelector('.${cls}'))<\/script>\n`:'');
  const ts=fmt==='React TSX',name='Mf'+cur.name.replace(/[^a-z0-9]/gi,'');
  const jsx=inner.replace(/class=/g,'className=').replace(/tabindex=/g,'tabIndex=');
  return (cur.js?'import { useEffect, useRef } from "react";\n\n':'')+`const css = \`\n${css}\n\`;\n\nexport default function ${name}() {\n`+(cur.js?`  const ref = useRef${ts?'<HTMLDivElement>':''}(null);\n  useEffect(() => ((el${ts?': any':''}) => {${cur.js}})(ref.current), []);\n`:'')+`  return (\n    <>\n      <style>{css}</style>\n      <div ${cur.js?'ref={ref} ':''}className="${cls}">${jsx}</div>\n    </>\n  );\n}\n`;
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
  $('#controls').innerHTML=Object.keys(D).filter(k=>cur.css.includes(`var(--${k}`)).map(k=>`<label>${N[k]}<input data-k="${k}" ${R[k]?`type="range" min="${R[k][0]}" max="${R[k][1]}" step="${R[k][2]}"`:'type="color"'} value="${v[k]}"></label>`).join('')+(cur.html.includes('$')?`<label>Text<input data-k="t" value="${esc(label)}"></label>`:'');
}

function load(saved){
  v={...D,...saved.v};label=saved.t??(L[cur.cat]||'Forge');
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
  if(d.act==='random'){const hex=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');const n={a:hex(),b:hex()};for(const k in R)n[k]=+(R[k][0]+Math.round(Math.random()*(R[k][1]-R[k][0])/R[k][2])*R[k][2]).toFixed(1);load({v:n,t:label})}
  if(d.act==='save')flash(b,write('mf-'+cur.id,{v,t:label})?'Saved':'Storage blocked');
  if(d.act==='config')copy(JSON.stringify({id:cur.id,...v,text:label},null,2),b);
  if(d.act==='copy')copy(code(),b);
});
$('#controls').addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='t')label=e.target.value;else v[k]=e.target.value;draw()});
$('#width').onchange=e=>$('#stage').style.width=e.target.value;
$('#q').oninput=()=>{if(cur){location.hash='';}else list()};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(cur){location.hash='';}setTimeout(()=>$('#q').focus(),50)}});
addEventListener('hashchange',route);
$('#gallery-css').textContent=items.map(c=>cssFor(c,D)).join('\n');
mount(items[0],$('#demo'));
const hero=cleanups.splice(0);
route();
})();
