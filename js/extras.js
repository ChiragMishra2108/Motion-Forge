// Docs page, code highlighting, component ZIP export and extra library filters.
(() => {
const $=s=>document.querySelector(s);
const esc=s=>s.replace(/[&<>]/g,c=>'&#'+c.charCodeAt(0)+';');

// Highlighting
const token=/(\/\*[\s\S]*?\*\/|"[^"\n]*"|'[^'\n]*'|\b(?:import|export|default|function|const|let|return|from|if)\b|--[\w-]+|<\/?[a-zA-Z][\w-]*)/;
const hl=t=>t.split(token).map((s,i)=>i%2?`<span class="${/^["']/.test(s)?'str':s[0]==='<'?'tag':s[0]==='-'?'var':s[0]==='/'?'com':'kw'}">${esc(s)}</span>`:esc(s)).join('');
for(const el of [$('#code'),$('#fx-code')]){
  const watch=new MutationObserver(paint);
  function paint(){watch.disconnect();el.innerHTML=hl(el.textContent);watch.observe(el,{childList:true})}
  paint();
}

// ZIP (stored, no compression)
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=bytes=>{let c=~0;for(const x of bytes)c=table[(c^x)&255]^(c>>>8);return ~c>>>0};
const le=(n,size)=>Array.from({length:size},(_,i)=>(n>>>(8*i))&255);
function zip(files){
  const enc=new TextEncoder(),parts=[],dir=[];let offset=0;
  for(const[file,text]of Object.entries(files)){
    const name=enc.encode(file),data=enc.encode(text);
    const meta=[...le(20,2),...le(0x800,2),...le(0,4),...le(33,2),...le(crc(data),4),...le(data.length,4),...le(data.length,4),...le(name.length,2),...le(0,2)];
    parts.push(new Uint8Array([...le(0x04034b50,4),...meta]),name,data);
    dir.push(new Uint8Array([...le(0x02014b50,4),...le(20,2),...meta,...le(0,10),...le(offset,4)]),name);
    offset+=30+name.length+data.length;
  }
  const size=dir.reduce((s,a)=>s+a.length,0),count=dir.length/2;
  const end=new Uint8Array([...le(0x06054b50,4),...le(0,4),...le(count,2),...le(count,2),...le(size,4),...le(offset,4),...le(0,2)]);
  return new Blob([...parts,...dir,end],{type:'application/zip'});
}
$('#tabs').insertAdjacentHTML('beforeend','<button id="zip">Download ZIP</button>');
$('#zip').onclick=()=>{
  const now=$('#tabs [aria-pressed=true]').dataset.fmt;
  const get=f=>{$(`[data-fmt="${f}"]`).click();return $('#code').textContent};
  const files={'Component.jsx':get('React JSX'),'Component.tsx':get('React TSX'),'index.html':get('HTML'),'styles.css':get('CSS'),'package.json':JSON.stringify({name:'motionforge-component',private:true,dependencies:{react:'^19.0.0'}},null,2),'README.md':'Open index.html in a browser, or import Component.jsx or Component.tsx into a React project. The only dependency is React.\n'};
  get(now);
  const a=document.createElement('a');a.href=URL.createObjectURL(zip(files));a.download=location.hash.slice(1)+'.zip';a.click();
};

// Behavior filter and recently viewed
$('#chips').insertAdjacentHTML('afterend','<select id="flt" aria-label="Filter by behavior"><option value="all">Any behavior</option><option value="loop">Looping animation</option><option value="hover">Hover effect</option><option value="pointer">Follows pointer</option><option value="css">CSS only (simpler)</option><option value="js">Needs JavaScript</option></select> <span id="recent"></span><p id="none" hidden>No components match this behavior.</p>');
const tests={all:()=>true,loop:c=>c[4].includes('animation:'),hover:c=>c[4].includes(':hover'),pointer:c=>(c[5]||'').includes('onpointer'),css:c=>!c[5],js:c=>!!c[5]};
function filter(){
  let shown=0;
  document.querySelectorAll('#grid article').forEach(a=>{const c=MF.find(m=>'#'+m[0]===a.querySelector('footer a').getAttribute('href'));a.hidden=!tests[$('#flt').value](c);if(!a.hidden)shown++});
  $('#none').hidden=shown>0||!$('#grid article');
}
$('#flt').onchange=filter;
new MutationObserver(filter).observe($('#grid'),{childList:true});
function recent(){
  let r=[];try{r=JSON.parse(localStorage.getItem('mf-recent'))||[]}catch{}
  const id=location.hash.slice(1);
  if(MF.some(m=>m[0]===id)){r=[id,...r.filter(x=>x!==id)].slice(0,5);try{localStorage.setItem('mf-recent',JSON.stringify(r))}catch{}}
  $('#recent').innerHTML=r.length?'Recently viewed: '+r.map(i=>{const m=MF.find(m=>m[0]===i);return m?`<a href="#${i}">${m[1]}</a>`:''}).join(', '):'';
}

// Docs
const rows=MF.map(([id,name,cat,,css,js])=>`<tr><td><a href="#${id}">${name}</a></td><td>${cat}</td><td>${js?'Yes':'No'}</td><td>${[['a','primary'],['b','secondary'],['r','radius'],['s','duration'],['g','glow'],['f','font size']].filter(([k])=>css.includes('var(--'+k)).map(x=>x[1]).join(', ')}</td></tr>`).join('');
document.body.insertAdjacentHTML('beforeend',`<main id="docs" hidden><h2>Documentation</h2>
<h3>Use a component</h3><p>Open it, adjust the controls, choose a format and copy. For React, save the code as a .jsx or .tsx file and import its default export. React is the only dependency. No packages are needed for HTML or CSS.</p>
<h3><a href="#forge">Style Forge</a></h3><p>Choose a button, card, input or badge, start from a ready look and change its fill, shape, shadow, type and motion. Copy HTML and CSS, React JSX, React TSX or React with Tailwind, save it for later, or add it to the Composer.</p>
<h3><a href="#create">Free Canvas</a></h3><p>Add shapes, text, buttons and images, or draw by hand. Drag to move, use the corner dot to resize, and style each layer on the right. Code mode lets you write HTML, CSS and JavaScript with a live preview. Large images are shrunk before they are saved.</p>
<h3><a href="#templates">Templates</a></h3><p>Ten starting pages. Using one replaces your Composer page, so it asks for a second click. One Undo in the Composer brings your page back.</p>
<h3><a href="#composer">Composer</a></h3><p>Add sections or components and reorder them by dragging or with the arrows. Set the page title and description under Page theme. Each navbar link has a menu for where it goes. Copy or download the result as one HTML file.</p>
<h3><a href="#lab">Effects Lab</a></h3><p>Pick a studio, change its settings and copy the standalone HTML shown below the preview.</p>
<h3>Accessibility</h3><p>Copied components, effects and Forge elements stop their CSS animations when the visitor asks for reduced motion. Sample links and forms need real addresses and a server before you publish them.</p>
<h3>Component reference</h3><div class="scroll"><table><tr><th>Name</th><th>Category</th><th>JavaScript</th><th>Adjustable</th></tr>${rows}</table></div></main>`);
function route(){
  const on=location.hash==='#docs';$('#docs').hidden=!on;
  if(on)$('#home').hidden=true;
  recent();
}
const leave=()=>{if(/^#(lab|docs)$/.test(location.hash))location.hash=''};
$('#q').addEventListener('input',leave);
addEventListener('hashchange',route);
route();filter();
})();
