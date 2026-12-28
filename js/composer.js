(() => {
const $=s=>document.querySelector(s);
const C=Object.fromEntries(MF.map(([id,name,,html,css,js])=>[id,{name,html,css,js}]));
// Style Forge blocks carry their own markup and CSS.
const get=b=>b.k==='forge'?{name:'Forged element',html:b.html,css:b.css,forged:true}:C[b.k];
const esc=s=>String(s).replace(/[&<>{}"]/g,c=>'&#'+c.charCodeAt(0)+';');
const D={r:14,s:2,g:18,f:16,z:1,m:0,lw:0,lc:'#ffffff'},U={r:'px',s:'s',g:'px',f:'px'};
const V=[['a','Primary'],['b','Secondary'],['r','Radius',0,40,1],['s','Duration',.3,8,.1],['g','Glow',0,50,1],['f','Font size',12,28,1],['z','Size',.5,1.8,.05],['m','Outer spacing',0,60,1],['lw','Border width',0,12,1],['lc','Border color']];
const FONTS={Sans:'system-ui,sans-serif',Serif:'Georgia,serif',Mono:'ui-monospace,monospace'};
// [menu name, default t, default x, field labels]
const NEW={
navbar:['Navbar','Your brand','Work|About|Contact',['Brand','Links, split by |']],
hero:['Hero','Your headline','Say what you offer.',['Title','Text']],
text:['Text','Section title','Add your text here.',['Title','Text']],
features:['Feature trio','Fast|Flexible|Friendly','First detail.|Second detail.|Third detail.',['Titles, split by |','Details, split by |']],
gallery:['Gallery','Selected work','Project one|Project two|Project three',['Title','Captions, split by |']],
stats:['Stats','00|00|00','First number|Second number|Third number',['Numbers, split by |','Labels, split by |']],
testimonials:['Testimonials','Add a real quote here.|Another real quote.|One more quote.','Name|Name|Name',['Quotes, split by |','Names, split by |']],
faq:['FAQ','Is it free?|Can I export it?','Add your answer here.|Add your answer here.',['Questions, split by |','Answers, split by |']],
footer:['Footer','Made with MotionForge','',['Text']]
};
// Link words that mean a section of another name.
const ALIAS={work:'gallery',projects:'gallery',contact:'footer',visit:'footer',services:'features',words:'testimonials',menu:'gallery',home:'hero',numbers:'stats'};
const uid=()=>Math.random().toString(36).slice(2,8);
const S=(k,t='',x='',v={})=>({id:uid(),k,t,x,v,p:48,bg:''});
const N=k=>S(k,NEW[k][1],NEW[k][2]);
const T=(bg,a,b)=>({bg,a,b,fg:'#f1eefc',font:'Sans'});
const TPL={
'Developer portfolio':{theme:T('#0d0a1c','#7c5cff','#00d4ff'),blocks:[S('navbar','Alex','Work|Projects|Numbers'),S('hero','Hi, I’m Alex','I build fast, playful interfaces.'),S('magnetic','See my work'),S('gallery','Selected work','Web apps|Design systems|Motion'),S('stats','00|00|00','Projects|Clients|Years'),S('footer','alex@example.com')]},
'SaaS landing':{theme:T('#071a1f','#0fb5a6','#3b82f6'),blocks:[S('navbar','Acme Metrics','Home|Features|FAQ'),S('hero','Ship reports in minutes','One free workspace for your team’s numbers.'),S('flow','Start free'),S('features','Connect|Explore|Share','Bring in your data.|Find what changed.|Send one clear link.'),N('faq'),S('footer','Acme Metrics')]},
'Product launch':{theme:T('#12060f','#ff3d8b','#ffb347'),blocks:[S('reveal','Nova One'),S('aurora'),S('hero','Light, reimagined','A desk lamp that follows your day.'),S('gallery','In your space','Desk|Studio|Bedside'),S('neon','Reserve yours'),S('footer','Nova Labs')]},
'Agency':{theme:T('#120d08','#d19870','#8fb3aa'),blocks:[S('navbar','North Studio','Work|Services|Words'),S('hero','We design moving interfaces','A small studio for brands that like motion.'),S('chrome'),S('features','Brand|Web|Motion','Identity that holds up.|Sites that feel quick.|Movement with a reason.'),N('testimonials'),S('footer','hello@example.com')]}
};
const clone=o=>JSON.parse(JSON.stringify(o));
let page,sel=0,drag,cleanups=[],past=[],batching=false;
try{page=JSON.parse(localStorage.getItem('mf-page'))}catch{}
page=page||clone(TPL['Developer portfolio']);
// Drop blocks saved earlier for components that no longer exist.
page.blocks=page.blocks.filter(b=>NEW[b.k]||get(b));
page.blocks.forEach(b=>b.id=b.id||uid());
// Changes made in the same task, such as applying a template, undo as one step.
const snapshot=()=>{if(batching)return;batching=true;setTimeout(()=>batching=false);past.push(JSON.stringify(page))};
const vars=b=>({...D,a:page.theme.a,b:page.theme.b,...b.v});
const stop=()=>cleanups.splice(0).forEach(f=>f());
const name=b=>NEW[b.k]?NEW[b.k][0]:get(b).name;
// The section a navbar link points to: the one chosen, else one matching its words, else the top.
function target(nav,label,j){
  const chosen=page.blocks.findIndex(b=>b.id===(nav.to||[])[j]);
  if(chosen>=0)return chosen;
  const word=label.trim().toLowerCase(),kind=ALIAS[word]||word;
  let i=page.blocks.findIndex(b=>b.k===kind);
  if(i<0&&word)i=page.blocks.findIndex(b=>b!==nav&&String(b.t).toLowerCase().includes(word));
  return Math.max(i,0);
}
// Page title and description: what was typed, else taken from the page itself.
function meta(){
  const hero=page.blocks.find(b=>b.k==='hero'),nav=page.blocks.find(b=>b.k==='navbar');
  const title=page.theme.title||(nav&&nav.t)||(hero&&hero.t)||'My page';
  return{title,hero,desc:page.theme.desc||(hero&&hero.x)||title};
}

function build(){
  const t=page.theme,first=meta().hero;let js='';
  let css=`.pg{container-type:inline-size;background:${t.bg};color:${t.fg};font:16px/1.5 ${FONTS[t.font]}}.pg section{padding:var(--p) 24px;text-align:center}.pg h1,.pg h2{margin:0 0 12px;padding:0;background:none;color:inherit;font-family:inherit;font-weight:700;font-size:clamp(32px,8cqw,72px);line-height:1.05;letter-spacing:normal}.pg .trio{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.pg .trio>div{border:1px solid ${t.a};border-radius:14px;padding:16px}.pg .cmp{display:grid;place-items:center;text-align:left}.pg .nv{display:flex;flex-wrap:wrap;align-items:center;gap:20px;text-align:left}.pg .nv b{margin-right:auto;font-size:20px}.pg .nv a{color:inherit;text-decoration:none;font-weight:600}.pg .art{min-height:180px;display:flex;align-items:flex-end;background:linear-gradient(var(--d),${t.a},${t.b});color:#fff;font-weight:700}.pg blockquote{margin:0 0 10px}.pg details{max-width:640px;margin:8px auto;padding:12px 16px;text-align:left;border:1px solid ${t.a};border-radius:12px}.pg summary{cursor:pointer;font-weight:700}@container (max-width:600px){.pg .trio{grid-template-columns:1fr}}`;
  const markup=page.blocks.map((b,i)=>{
    const c=get(b);let inner;
    if(c){
      css+=`\n.c${i}{${Object.entries(vars(b)).map(([k,x])=>`--${k}:${x}${U[k]||''}`).join(';')}}\n`+c.css.replace(/&/g,'.c'+i);
      if(c.js)js+=`<script>((el)=>{${c.js}})(document.querySelector('.c${i}'))<\/script>\n`;
      inner=`<div class="cmp"><div class="c${i}">${c.forged?c.html:c.html.replace('$',()=>esc(b.t||'Forge'))}</div></div>`;
    }else{
      const a=b.t.split('|').map(esc),x=b.x.split('|').map(esc),trio=cells=>`<div class="trio">${cells.join('')}</div>`;
      inner={
        navbar:()=>`<nav class="nv" aria-label="Main"><b>${esc(b.t)}</b>${b.x.split('|').map((l,j)=>`<a href="#s${target(b,l,j)}">${esc(l)}</a>`).join('')}</nav>`,
        hero:()=>{const h=b===first?'h1':'h2';return `<${h}>${esc(b.t)}</${h}><p>${esc(b.x)}</p>`},
        text:()=>`<h3>${esc(b.t)}</h3><p>${esc(b.x)}</p>`,
        features:()=>trio(a.map((h,j)=>`<div><h3>${h}</h3><p>${x[j]||''}</p></div>`)),
        gallery:()=>`<h3>${esc(b.t)}</h3>`+trio(x.map((l,j)=>`<div class="art" style="--d:${135+j*70}deg">${l}</div>`)),
        stats:()=>trio(a.map((n,j)=>`<div><h2>${n}</h2><p>${x[j]||''}</p></div>`)),
        testimonials:()=>trio(a.map((q,j)=>`<div><blockquote>${q}</blockquote><small>${x[j]||''}</small></div>`)),
        faq:()=>a.map((q,j)=>`<details><summary>${q}</summary><p>${x[j]||''}</p></details>`).join(''),
        footer:()=>`<small>${esc(b.t)}</small>`
      }[b.k]();
    }
    return `<section id="s${i}" data-i="${i}" style="--p:${b.p}px${b.bg?';background:'+b.bg:''}">${inner}</section>`;
  }).join('\n');
  return {css,js,markup};
}
function html(){
  const p=build(),m=meta();
  // Without a hero there is no visible main heading, so add one for screen readers and search.
  const hidden=m.hero?'':`<h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${esc(m.title)}</h1>\n`;
  return `<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${esc(m.title)}</title>\n<meta name="description" content="${esc(m.desc)}">\n<style>html{scroll-behavior:smooth}body{margin:0;background:${page.theme.bg}}\n${p.css}</style>\n<div class="pg">\n${hidden}${p.markup}\n</div>\n${p.js}`;
}

document.body.insertAdjacentHTML('beforeend',`<main id="composer" hidden><h2>Section composer</h2>
<div class="bar">${Object.keys(TPL).map(n=>`<button data-c="tpl">${n}</button>`).join('')}<button data-c="undo">Undo</button><select id="cw" aria-label="Preview width"><option value="100%">Desktop</option><option value="768px">Tablet</option><option value="375px">Mobile</option></select><button data-c="copy">Copy HTML</button><button data-c="download">Download HTML</button></div>
<div class="work"><aside><select id="kind" aria-label="Section or component"><optgroup label="Sections">${Object.entries(NEW).map(([k,n])=>`<option value="${k}">${n[0]}</option>`).join('')}</optgroup><optgroup label="Components">${Object.entries(C).map(([k,c])=>`<option value="${k}">${c.name}</option>`).join('')}</optgroup></select> <button data-c="add">Add</button><ol id="layers"></ol></aside><div class="frame"><div id="canvas" class="pg"></div></div><aside><h3>Selected</h3><div id="insp"></div><h3>Page theme</h3><div id="theme"></div></aside></div></main><style id="page-css"></style>`);
const root=$('#composer');

const field=(label,attr,val,type='text',extra='')=>`<label>${label}<input ${attr} type="${type}" ${extra} value="${esc(val)}"></label>`;
function panels(){
  $('#layers').innerHTML=page.blocks.map((b,i)=>`<li draggable="true" data-i="${i}"><button data-c="sel" aria-pressed="${i===sel}">${name(b)}</button><button data-c="up" aria-label="Move up">↑</button><button data-c="down" aria-label="Move down">↓</button><button data-c="dup" aria-label="Duplicate">⧉</button><button data-c="del" aria-label="Delete">✕</button></li>`).join('')||'<li>Add a section to start.</li>';
  const b=page.blocks[sel];let h='';
  if(b){
    const c=get(b);
    if(!c)h+=NEW[b.k][3].map((l,j)=>field(l,`data-k="${j?'x':'t'}"`,j?b.x:b.t)).join('');
    else if(c.forged)h+='<p>To restyle this, edit it in Style Forge and add it again.</p>';
    else{
      if(c.html.includes('$'))h+=field('Label','data-k="t"',b.t);
      for(const [k,l,min,max,step] of V)if(c.css.includes('var(--'+k)&&!(k==='z'&&/onpointermove/.test(c.js||'')))h+=field(l,`data-v="${k}"`,vars(b)[k],step?'range':'color',step?`min="${min}" max="${max}" step="${step}"`:'');
    }
    if(b.k==='navbar')h+=b.x.split('|').map((l,j)=>`<label>“${esc(l)}” goes to<select data-to="${j}"><option value="">Automatic</option>${page.blocks.map((o,n)=>o===b?'':`<option value="${o.id}" ${o.id===(b.to||[])[j]?'selected':''}>${n+1}. ${name(o)}</option>`).join('')}</select></label>`).join('');
    h+=field('Background','data-k="bg"',b.bg||page.theme.bg,'color')+field('Spacing','data-k="p"',b.p,'range','min="0" max="160"')+'<button data-c="reset-colors">Use theme colors</button>';
  }
  $('#insp').innerHTML=h||'Nothing selected.';
  const m=meta();
  $('#theme').innerHTML=field('Page title','data-t="title"',page.theme.title||'','text',`placeholder="${esc(m.title)}"`)+field('Search description','data-t="desc"',page.theme.desc||'','text',`placeholder="${esc(m.desc)}"`)+[['a','Primary'],['b','Secondary'],['bg','Background'],['fg','Text color']].map(([k,l])=>field(l,`data-t="${k}"`,page.theme[k],'color')).join('')+`<label>Font<select data-t="font">${Object.keys(FONTS).map(f=>`<option ${f===page.theme.font?'selected':''}>${f}</option>`).join('')}</select></label>`;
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
  // Page links work in the export; inside the editor they must not change the route.
  if(e.target.closest('#canvas a'))e.preventDefault();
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
    if(c==='dup'){B.splice(i+1,0,{...clone(B[i]),id:uid()});sel=i+1}
    if(c==='add'){const k=$('#kind').value,block=NEW[k]?N(k):S(k,'Get started');if(k==='navbar'){B.unshift(block);sel=0}else{B.push(block);sel=B.length-1}}
    if(c==='tpl'){page=clone(TPL[btn.textContent]);sel=0}
    if(c==='reset-colors'&&B[sel]){delete B[sel].v.a;delete B[sel].v.b;B[sel].bg=''}
  }
  refresh();
});
root.addEventListener('focusin',e=>{if(e.target.matches('#insp input,#insp select,#theme input,#theme select'))snapshot()});
root.addEventListener('input',e=>{
  const {k,v,t,to}=e.target.dataset,x=e.target.value,b=page.blocks[sel];
  if(k)b[k]=x;else if(v)b.v[v]=x;else if(t)page.theme[t]=x;else if(to!==undefined)(b.to=b.to||[])[to]=x;else return;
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

// Style Forge loads before this file, so its buttons already exist.
function sendForged(){
  const el=$('#fg-stage > *').cloneNode(true);el.classList.remove('held');
  const id=Date.now().toString(36);
  // Scope the styles to this block and give its keyframes a unique name.
  const css=$('#fg-live').textContent.replace(/:is\(:hover,\.held\)/g,':hover').replace(/\.forge-el/g,'& .forge-el').replace(/forge-(pulse|flow|float|wiggle)/g,`forge-$1-${id}`);
  snapshot();page.blocks.push({...S('forge'),html:el.outerHTML,css});sel=page.blocks.length-1;location.hash='composer';
}
setTimeout(()=>{
  const next=$('#forge [data-do=download]');
  if(!next)return;
  next.insertAdjacentHTML('afterend','<button id="fg-send">Add to composer</button>');
  $('#fg-send').onclick=sendForged;
});

function route(){
  const on=location.hash==='#composer';root.hidden=!on;
  if(on){$('#home').hidden=true;refresh()}else stop();
}
$('#q').addEventListener('input',()=>{if(!root.hidden)location.hash=''});
addEventListener('hashchange',route);
route();
})();
