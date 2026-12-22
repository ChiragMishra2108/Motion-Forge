(() => {
const $=s=>document.querySelector(s);
const C=Object.fromEntries(MF.map(([id,name,,html,css,js])=>[id,{name,html,css,js}]));
const esc=s=>String(s).replace(/[&<>{}"]/g,c=>'&#'+c.charCodeAt(0)+';');
const D={r:14,s:2,g:18,f:16},U={r:'px',s:'s',g:'px',f:'px'};
const V=[['a','Primary'],['b','Secondary'],['r','Radius',0,40,1],['s','Duration',.3,8,.1],['g','Glow',0,50,1],['f','Font size',12,28,1]];
const FONTS={Sans:'system-ui,sans-serif',Serif:'Georgia,serif',Mono:'ui-monospace,monospace'};
const NEW={hero:['Hero','Your headline','Say what you offer.'],text:['Text','Section title','Add your text here.'],features:['Feature trio','Fast|Flexible|Friendly','First detail.|Second detail.|Third detail.'],footer:['Footer','Made with MotionForge','']};
const S=(k,t='',x='',v={})=>({k,t,x,v,p:48,bg:''});
const T=(bg,a,b)=>({bg,a,b,fg:'#f1eefc',font:'Sans'});
const TPL={
'Developer portfolio':{theme:T('#0d0a1c','#7c5cff','#00d4ff'),blocks:[S('hero','Hi, I’m Alex','I build fast, playful interfaces.'),S('magnetic','See my work'),S('features','Web apps|Design systems|Motion','Products people enjoy using.|Parts that stay consistent.|Movement with a purpose.'),S('footer','alex@example.com')]},
'SaaS landing':{theme:T('#071a1f','#0fb5a6','#3b82f6'),blocks:[S('hero','Ship reports in minutes','One workspace for your team’s numbers.'),S('flow','Start free'),S('features','Connect|Explore|Share','Bring in your data.|Find what changed.|Send one clear link.'),S('footer','Acme Metrics')]},
'Product launch':{theme:T('#12060f','#ff3d8b','#ffb347'),blocks:[S('reveal','Nova One'),S('aurora'),S('hero','Light, reimagined','A desk lamp that follows your day.'),S('neon','Reserve yours'),S('footer','Nova Labs')]}
};
const clone=o=>JSON.parse(JSON.stringify(o));
let page,sel=0,drag,cleanups=[],past=[];
try{page=JSON.parse(localStorage.getItem('mf-page'))}catch{}
page=page||clone(TPL['Developer portfolio']);
const snapshot=()=>past.push(JSON.stringify(page));
const vars=b=>({...D,a:page.theme.a,b:page.theme.b,...b.v});
const stop=()=>cleanups.splice(0).forEach(f=>f());

function build(){
  const t=page.theme;let js='';
  let css=`.pg{container-type:inline-size;background:${t.bg};color:${t.fg};font:16px/1.5 ${FONTS[t.font]}}.pg section{padding:var(--p) 24px;text-align:center}.pg h2{font-size:clamp(32px,8cqw,72px);line-height:1.05;margin:0 0 12px}.pg .trio{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.pg .trio>div{border:1px solid ${t.a};border-radius:14px;padding:16px}.pg .cmp{display:grid;place-items:center}@container (max-width:600px){.pg .trio{grid-template-columns:1fr}}`;
  const markup=page.blocks.map((b,i)=>{
    const c=C[b.k];let inner;
    if(c){
      css+=`\n.c${i}{${Object.entries(vars(b)).map(([k,x])=>`--${k}:${x}${U[k]||''}`).join(';')}}\n`+c.css.replace(/&/g,'.c'+i);
      if(c.js)js+=`<script>((el)=>{${c.js}})(document.querySelector('.c${i}'))<\/script>\n`;
      inner=`<div class="cmp"><div class="c${i}">${c.html.replace('$',()=>esc(b.t||'Forge'))}</div></div>`;
    }else if(b.k==='features')inner='<div class="trio">'+b.t.split('|').map((h,j)=>`<div><h3>${esc(h)}</h3><p>${esc(b.x.split('|')[j]||'')}</p></div>`).join('')+'</div>';
    else if(b.k==='footer')inner=`<small>${esc(b.t)}</small>`;
    else{const h=b.k==='hero'?'h2':'h3';inner=`<${h}>${esc(b.t)}</${h}><p>${esc(b.x)}</p>`}
    return `<section data-i="${i}" style="--p:${b.p}px${b.bg?';background:'+b.bg:''}">${inner}</section>`;
  }).join('\n');
  return {css,js,markup};
}
const html=()=>{const p=build();return `<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>My MotionForge page</title>\n<style>body{margin:0;background:${page.theme.bg}}\n${p.css}</style>\n<div class="pg">\n${p.markup}\n</div>\n${p.js}`};

document.body.insertAdjacentHTML('beforeend',`<main id="composer" hidden><h2>Section composer</h2>
<div class="bar">${Object.keys(TPL).map(n=>`<button data-c="tpl">${n}</button>`).join('')}<button data-c="undo">Undo</button><select id="cw" aria-label="Preview width"><option value="100%">Desktop</option><option value="768px">Tablet</option><option value="375px">Mobile</option></select><button data-c="copy">Copy HTML</button><button data-c="download">Download HTML</button></div>
<p>If Download does nothing (the Claude preview blocks it), use Copy HTML.</p>
<div class="work"><aside><select id="kind" aria-label="Section or component"><optgroup label="Sections">${Object.entries(NEW).map(([k,n])=>`<option value="${k}">${n[0]}</option>`).join('')}</optgroup><optgroup label="Components">${Object.entries(C).map(([k,c])=>`<option value="${k}">${c.name}</option>`).join('')}</optgroup></select> <button data-c="add">Add</button><ol id="layers"></ol></aside><div class="frame"><div id="canvas" class="pg"></div></div><aside><h3>Selected</h3><div id="insp"></div><h3>Page theme</h3><div id="theme"></div></aside></div></main><style id="page-css"></style>`);
const root=$('#composer');

const field=(label,attr,val,type='text',extra='')=>`<label>${label}<input ${attr} type="${type}" value="${esc(val)}" ${extra}></label>`;
function panels(){
  $('#layers').innerHTML=page.blocks.map((b,i)=>`<li draggable="true" data-i="${i}"><button data-c="sel" aria-pressed="${i===sel}">${NEW[b.k]?NEW[b.k][0]:C[b.k].name}</button><button data-c="up" aria-label="Move up">↑</button><button data-c="down" aria-label="Move down">↓</button><button data-c="dup" aria-label="Duplicate">⧉</button><button data-c="del" aria-label="Delete">✕</button></li>`).join('')||'<li>Add a section to start.</li>';
  const b=page.blocks[sel];let h='';
  if(b){
    const c=C[b.k];
    if(!c)h+=field(b.k==='features'?'Titles, split by |':'Title','data-k="t"',b.t)+(b.k==='footer'?'':field('Text','data-k="x"',b.x));
    else{
      if(c.html.includes('$'))h+=field('Label','data-k="t"',b.t);
      for(const [k,l,min,max,step] of V)if(c.css.includes('var(--'+k))h+=field(l,`data-v="${k}"`,vars(b)[k],step?'range':'color',step?`min="${min}" max="${max}" step="${step}"`:'');
    }
    h+=field('Background','data-k="bg"',b.bg||page.theme.bg,'color')+field('Spacing','data-k="p"',b.p,'range','min="0" max="160"')+'<button data-c="reset-colors">Use theme colors</button>';
  }
  $('#insp').innerHTML=h||'Nothing selected.';
  $('#theme').innerHTML=[['a','Primary'],['b','Secondary'],['bg','Background'],['fg','Text color']].map(([k,l])=>field(l,`data-t="${k}"`,page.theme[k],'color')).join('')+`<label>Font<select data-t="font">${Object.keys(FONTS).map(f=>`<option ${f===page.theme.font?'selected':''}>${f}</option>`).join('')}</select></label>`;
}
function draw(){
  stop();
  const p=build();
  $('#page-css').textContent=p.css;
  $('#canvas').innerHTML=p.markup;
  page.blocks.forEach((b,i)=>{const js=C[b.k]&&C[b.k].js;if(js){const f=new Function('el',js)($('#canvas .c'+i));f&&cleanups.push(f)}});
  const s=$(`#canvas [data-i="${sel}"]`);s&&s.classList.add('sel');
  try{localStorage.setItem('mf-page',JSON.stringify(page))}catch{}
}
const refresh=()=>{panels();draw()};
function move(from,to){
  if(to<0||to>=page.blocks.length||from===to)return;
  snapshot();page.blocks.splice(to,0,...page.blocks.splice(from,1));sel=to;refresh();
}
async function copy(btn){
  const text=html();let ok=true;
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
  btn.textContent=ok?'Copied':'Copy failed';setTimeout(()=>btn.textContent='Copy HTML',1200);
}

root.addEventListener('click',e=>{
  const s=e.target.closest('#canvas [data-i]');
  if(s){sel=+s.dataset.i;panels();const o=$('#canvas .sel');o&&o.classList.remove('sel');s.classList.add('sel');return}
  const btn=e.target.closest('button'),c=btn&&btn.dataset.c;if(!c)return;
  const li=btn.closest('li'),i=li?+li.dataset.i:sel,B=page.blocks;
  if(c==='up')return move(i,i-1);
  if(c==='down')return move(i,i+1);
  if(c==='copy')return copy(btn);
  if(c==='download'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html()],{type:'text/html'}));a.download='motionforge-page.html';a.click();return}
  if(c==='sel')sel=i;
  else if(c==='undo'){if(past.length){page=JSON.parse(past.pop());sel=0}}
  else{
    snapshot();
    if(c==='del'){B.splice(i,1);sel=Math.max(0,i-1)}
    if(c==='dup'){B.splice(i+1,0,clone(B[i]));sel=i+1}
    if(c==='add'){const k=$('#kind').value,n=NEW[k];B.push(n?S(k,n[1],n[2]):S(k,'Get started'));sel=B.length-1}
    if(c==='tpl'){page=clone(TPL[btn.textContent]);sel=0}
    if(c==='reset-colors'&&B[sel]){delete B[sel].v.a;delete B[sel].v.b;B[sel].bg=''}
  }
  refresh();
});
root.addEventListener('focusin',e=>{if(e.target.matches('#insp input,#theme input,#theme select'))snapshot()});
root.addEventListener('input',e=>{
  const {k,v,t}=e.target.dataset,x=e.target.value,b=page.blocks[sel];
  if(k)b[k]=x;else if(v)b.v[v]=x;else if(t)page.theme[t]=x;else return;
  draw();
});
root.addEventListener('dragstart',e=>{const li=e.target.closest('li');if(li){drag=+li.dataset.i;e.dataTransfer.setData('text/plain',drag)}});
root.addEventListener('dragover',e=>{if(e.target.closest('#layers li'))e.preventDefault()});
root.addEventListener('drop',e=>{const li=e.target.closest('#layers li');if(li){e.preventDefault();move(drag,+li.dataset.i)}});
$('#cw').onchange=e=>$('#canvas').style.width=e.target.value;

$('#detail aside').insertAdjacentHTML('beforeend','<button data-c="send">Add to composer</button>');
$('#detail').addEventListener('click',e=>{
  if(e.target.dataset.c!=='send')return;
  const v={};let t='Forge';
  document.querySelectorAll('#controls input').forEach(n=>{if(n.dataset.k==='t')t=n.value;else v[n.dataset.k]=n.value});
  snapshot();page.blocks.push(S(location.hash.slice(1),t,'',v));sel=page.blocks.length-1;location.hash='composer';
});

function route(){
  const on=location.hash==='#composer';root.hidden=!on;
  if(on){$('#home').hidden=true;refresh()}else stop();
}
$('#q').addEventListener('input',()=>{if(!root.hidden)location.hash=''});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!root.hidden)location.hash=''});
addEventListener('hashchange',route);
route();
})();
