// Free Canvas: draw, drag and style layers into anything, or write the code yourself.
(() => {
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"{}]/g,c=>'&#'+c.charCodeAt(0)+';');
const W=720,H=440;
// Lengths are in canvas units: 1px in the editor, a share of the container width in exports.
const px=n=>`calc(${n}*var(--u))`;
const SHAPE={rectangle:'',circle:'border-radius:50%',triangle:'clip-path:polygon(50% 0,100% 100%,0 100%)',star:'clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)',hexagon:'clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)',blob:'border-radius:63% 37% 54% 46%/55% 48% 52% 45%'};
// name: [keyframes, target (o outer, i inner, p path), timing]
const ANIM={spin:['to{rotate:1turn}','o','linear infinite'],float:[`to{translate:0 ${px(-18)}}`,'o','ease-in-out infinite alternate'],pulse:['to{scale:1.15}','o','ease-in-out infinite alternate'],bounce:[`50%{translate:0 ${px(-40)}}`,'o','ease-in-out infinite'],wobble:['from{rotate:-9deg}to{rotate:9deg}','o','ease-in-out infinite alternate'],glitch:[`20%{translate:${px(-6)} ${px(2)}}40%{translate:${px(5)} ${px(-3)}}60%{translate:${px(-3)} ${px(-1)}}80%{translate:${px(4)} ${px(2)}}`,'o','steps(2) infinite'],rainbow:['to{filter:hue-rotate(1turn)}','i','linear infinite'],morph:['to{border-radius:30% 70% 70% 30%/30% 30% 70% 70%}','i','ease-in-out infinite alternate'],shimmer:['to{background-position:200% 0}','i','linear infinite'],draw:['from{stroke-dashoffset:100}','p','ease-in-out infinite alternate']};
const HOVER={none:'',grow:'scale:1.12',lift:`translate:0 ${px(-10)}`,twist:'rotate:18deg',bright:'filter:brightness(1.6)'};
const FONT={sans:'system-ui,sans-serif',serif:'Georgia,serif',mono:'ui-monospace,monospace',heavy:"'Arial Black',sans-serif"};
const BASE={shape:'rectangle',x:260,y:150,w:200,h:140,rot:0,fill:'linear',c1:'#ff6b3d',c2:'#7b2ff7',angle:135,radius:18,bw:0,bc:'#ffffff',shadow:20,glow:0,blur:0,glass:0,opacity:100,blend:'normal',text:'',color:'#ffffff',fs:28,fw:800,font:'sans',anim:'none',dur:3,delay:0,hover:'none',css:''};
const KIND={Box:{},Circle:{shape:'circle',w:150,h:150},Text:{fill:'none',text:'Make anything',w:340,h:70,shadow:0,fs:44},Button:{text:'Click me',w:170,h:54,radius:99,fs:17,hover:'grow'},Emoji:{fill:'none',text:'✦',w:110,h:110,fs:84,shadow:0},Triangle:{shape:'triangle'},Star:{shape:'star',w:150,h:150},Hexagon:{shape:'hexagon'},Blob:{shape:'blob',w:180,h:180,anim:'morph'}};
// [key, label, type or options or min, max]
const FIELDS=[['text','Text','text'],['shape','Shape',Object.keys(SHAPE)],['fill','Fill',['solid','linear','radial','conic','none']],['c1','Color 1','color'],['c2','Color 2','color'],['angle','Angle',0,360],['x','X',-200,720],['y','Y',-200,440],['w','Width',10,900],['h','Height',10,600],['rot','Rotate',-180,180],['radius','Roundness',0,300],['bw','Border or stroke',0,30],['bc','Border color','color'],['shadow','Shadow',0,60],['glow','Glow',0,60],['blur','Blur',0,30],['glass','Glass blur',0,30],['opacity','Opacity',0,100],['blend','Blend',['normal','screen','multiply','overlay','difference','color-dodge']],['color','Text color','color'],['fs','Font size',8,200],['fw','Weight',100,900],['font','Font',Object.keys(FONT)],['anim','Animation',['none',...Object.keys(ANIM)]],['dur','Seconds',.2,12],['delay','Delay',0,5],['hover','On hover',Object.keys(HOVER)],['css','Your own CSS','area']];
const PATH_KEYS='c1 x y w h rot bw shadow glow blur opacity blend anim dur delay hover';
const clone=o=>JSON.parse(JSON.stringify(o));
const start=()=>({bg1:'#0b0718',bg2:'#2a1048',layers:[{...BASE,...KIND.Blob,x:270,y:60,glow:30},{...BASE,...KIND.Text,x:190,y:270}]});
let st,sel=-1,pen=false,past=[],timer;
try{st=JSON.parse(localStorage.getItem('mf-canvas'))}catch{}
st=st||start();
const save=()=>{try{localStorage.setItem('mf-canvas',JSON.stringify(st))}catch{}};
const snap=()=>{past.push(JSON.stringify(st));if(past.length>60)past.shift()};

function layerCss(l,i){
  const n='.fc .l'+i,a=ANIM[l.anim],run=a?`animation:fc-${l.anim} ${l.dur}s ${l.delay}s ${a[2]};`:'';
  const bg={solid:l.c1,linear:`linear-gradient(${l.angle}deg,${l.c1},${l.c2})`,radial:`radial-gradient(circle,${l.c1},${l.c2})`,conic:`conic-gradient(from ${l.angle}deg,${l.c1},${l.c2},${l.c1})`,none:'none'}[l.fill];
  const filter=[+l.shadow&&`drop-shadow(0 ${px(l.shadow/2)} ${px(l.shadow)} #0009)`,+l.glow&&`drop-shadow(0 0 ${px(l.glow)} ${l.c1})`,+l.blur&&`blur(${px(l.blur)})`].filter(Boolean).join(' ');
  let css=`${n}{position:absolute;left:${px(l.x)};top:${px(l.y)};width:${px(l.w)};height:${px(l.h)};transform:rotate(${l.rot}deg);opacity:${l.opacity/100};mix-blend-mode:${l.blend};transition:scale .3s,translate .3s,rotate .3s,filter .3s;${filter?`filter:${filter};`:''}${a&&a[1]==='o'?run:''}}\n`;
  if(l.d)css+=`${n} svg{width:100%;height:100%;overflow:visible}\n${n} path{fill:none;stroke:${l.c1};stroke-width:${l.bw};stroke-linecap:round;stroke-linejoin:round;${a&&a[1]==='p'?'stroke-dasharray:100;'+run:''}}\n`;
  else css+=`${n}>div{display:grid;place-items:center;width:100%;height:100%;box-sizing:border-box;overflow:hidden;text-align:center;background:${bg};${l.shape==='rectangle'?`border-radius:${px(l.radius)}`:SHAPE[l.shape]};${+l.bw?`border:${px(l.bw)} solid ${l.bc};`:''}${+l.glass?`backdrop-filter:blur(${px(l.glass)});`:''}color:${l.color};font:${l.fw} ${px(l.fs)}/1.1 ${FONT[l.font]};${l.anim==='shimmer'?'background-size:200% 100%;':''}${a&&a[1]==='i'?run:''}${l.css}}\n${n} img{width:100%;height:100%;object-fit:cover}\n`;
  return css+(HOVER[l.hover]?`${n}:hover{${HOVER[l.hover]}}\n`:'');
}
const css=()=>`.fc{--u:1px;position:relative;width:${px(W)};height:${px(H)};overflow:hidden;isolation:isolate;background:linear-gradient(160deg,${st.bg1},${st.bg2})}\n`+st.layers.map(layerCss).join('')+[...new Set(st.layers.map(l=>l.anim))].filter(a=>ANIM[a]).map(a=>`@keyframes fc-${a}{${ANIM[a][0]}}\n`).join('')+'@media(prefers-reduced-motion:reduce){.fc *{animation:none!important}}';
const markup=()=>`<div class="fc">\n${st.layers.map((l,i)=>l.d?`  <div class="l${i}"><svg viewBox="0 0 ${l.vw} ${l.vh}" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="${l.d}" /></svg></div>`:`  <div class="l${i}"><div>${l.img?`<img src="${l.img}" alt="" />`:esc(l.text)}</div></div>`).join('\n')}\n</div>`;
// Exports scale the whole canvas with whatever holds it, up to its full 720px.
const fitCss=()=>css()+`\n.fc-fit{container-type:inline-size;width:100%;max-width:${W}px;margin:auto}\n.fc-fit .fc{--u:calc(100cqw / ${W})}`;
const fitMarkup=()=>`<div class="fc-fit">\n${markup()}\n</div>`;
const page=(style,body,js='')=>`<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<style>\nbody{margin:0;min-height:100vh;display:grid;place-items:center;background:${st.bg2};color:#fff;font-family:system-ui}\n${style}\n</style>\n${body}\n`+(js?`<script>\n${js}\n<\/script>\n`:'');
const htmlOut=()=>page(fitCss(),fitMarkup());
const reactOut=()=>`const css = \`\n${fitCss().replace(/`/g,'\\`').replace(/\$\{/g,'\\${')}\n\`;\n\nexport default function Creation() {\n  return (\n    <>\n      <style>{css}</style>\n${fitMarkup().replace(/class=/g,'className=')}\n    </>\n  );\n}\n`;

document.head.insertAdjacentHTML('beforeend',`<style>body header a[href="#forge"]{color:inherit}body:has(#home:not([hidden])) header a[href="#library"],body:has(#forge:not([hidden])) header a[href="#forge"],body:has(#create:not([hidden])) header a[href="#create"],body:has(#templates:not([hidden])) header a[href="#templates"],body:has(#lab:not([hidden])) header a[href="#lab"],body:has(#composer:not([hidden])) header a[href="#composer"],body:has(#docs:not([hidden])) header a[href="#docs"]{color:#e8a878;text-decoration:underline;text-underline-offset:6px}#create{max-width:1360px}#create>h2{margin:12px 0 4px;font:900 clamp(38px,7vw,96px)/.95 'Archivo','Arial Black',sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:-.03em}.fc-row{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.fc-row button,.fc-row label{padding:8px 13px;border:1px solid #ede6da30;border-radius:99px;background:#17140f;color:#ede6da;font:inherit;cursor:pointer}.fc-row [aria-pressed=true]{background:#c98b62;color:#0c0b0a}.fc-grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}#fc-board{position:relative;width:720px;margin:0 auto;touch-action:none;user-select:none;cursor:default;border-radius:18px;overflow:hidden}#fc-board.pen{cursor:crosshair}#fc-board .picked{outline:2px dashed #fff;outline-offset:3px}#fc-board b{position:absolute;right:-9px;bottom:-9px;width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid #c98b62;box-sizing:border-box;cursor:nwse-resize}#fc-ink{position:absolute;inset:0;pointer-events:none;fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round}#fc-insp{max-height:80vh;overflow:auto;padding:12px 16px;border:1px solid #ede6da1c;border-radius:20px;background:#12100d;font-size:13px}#fc-insp label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:7px 0}#fc-insp input,#fc-insp select,#fc-insp textarea,#fc-code textarea{box-sizing:border-box;width:150px;padding:4px 8px;border:1px solid #ede6da30;border-radius:8px;background:#17140f;color:#ede6da;accent-color:#c98b62}#fc-insp input[type=color]{height:28px;padding:0}#fc-insp textarea{height:70px;font:12px ui-monospace,monospace}#fc-code{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#fc-code[hidden]{display:none}#fc-code textarea{width:100%;height:220px;font:12px ui-monospace,monospace}#fc-code iframe{grid-column:1/-1;width:100%;height:460px;border:1px solid #ede6da30;border-radius:14px}@media(max-width:900px){.fc-grid,#fc-code{grid-template-columns:minmax(0,1fr)}}</style><style id="fc-css"></style>`);
document.body.insertAdjacentHTML('beforeend',`<main id="create" hidden><h2>Free Canvas</h2><p>Add layers, draw by hand, drag, resize and animate. Or switch to code and build anything at all.</p><div class="fc-row">${Object.keys(KIND).map(k=>`<button data-add="${k}">+ ${k}</button>`).join('')}<button data-do="pen">✎ Draw</button><label>Image<input id="fc-file" type="file" accept="image/*" hidden></label><button data-do="surprise">🎲 Surprise</button><button data-do="undo">Undo</button><button data-do="clear">Clear</button></div><div class="fc-grid"><div style="min-width:0"><div id="fc-board"></div><div class="fc-row"><button data-do="html">Copy HTML</button><button data-do="react">Copy React</button><button data-do="download">Download HTML</button><button data-do="code" aria-pressed="false">Code mode</button><button data-do="import">Canvas to code</button></div><div id="fc-code" hidden><textarea data-code="html" aria-label="HTML" placeholder="HTML" spellcheck="false"></textarea><textarea data-code="css" aria-label="CSS" placeholder="CSS" spellcheck="false"></textarea><textarea data-code="js" aria-label="JavaScript" placeholder="JavaScript" spellcheck="false"></textarea><iframe sandbox="allow-scripts" title="Code preview"></iframe></div></div><aside id="fc-insp"></aside></div></main>`);
const root=$('#create'),board=$('#fc-board');
const coding=()=>!$('#fc-code').hidden;

function render(){
  $('#fc-css').textContent=css();
  board.innerHTML=markup();
  const el=board.querySelector('.fc').children[sel];
  if(el){el.classList.add('picked');el.append(document.createElement('b'))}
  const room=board.parentElement.clientWidth;
  board.style.zoom=room&&room<W?room/W:1;
  save();
}
function inspector(){
  const l=st.layers[sel];
  const input=([k,label,a,b],o)=>{
    const v=o[k],field=Array.isArray(a)?`<select data-k="${k}">${a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select>`:a==='area'?`<textarea data-k="${k}" placeholder="letter-spacing:4px;">${esc(v)}</textarea>`:typeof a==='string'?`<input data-k="${k}" type="${a}" value="${esc(v)}">`:`<input data-k="${k}" type="range" min="${a}" max="${b}" step="${k==='dur'||k==='delay'?.1:1}" value="${v}">`;
    return `<label>${label}${field}</label>`;
  };
  $('#fc-insp').innerHTML=l
    ?`<div class="fc-row"><button data-do="front">To front</button><button data-do="back">To back</button><button data-do="dup">Duplicate</button><button data-do="del">Delete</button></div>`+FIELDS.filter(f=>!l.d||PATH_KEYS.split(' ').includes(f[0])).map(f=>input(f,l)).join('')
    :`<p>Click a layer to style it.</p>`+input(['bg1','Background top','color'],st)+input(['bg2','Background bottom','color'],st);
}
const refresh=()=>{render();inspector()};
function add(layer){snap();st.layers.push({...BASE,...layer});sel=st.layers.length-1;refresh()}
function surprise(){
  const pick=a=>a[Math.random()*a.length|0],rnd=(a,b)=>Math.round(a+Math.random()*(b-a)),color=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');
  snap();
  // Keep whatever was written in code mode.
  st={code:st.code,bg1:'#0a0714',bg2:pick(['#1a1040','#2a0a24','#04242a','#241204']),layers:Array.from({length:7},()=>{const s=rnd(50,190);return{...BASE,shape:pick(Object.keys(SHAPE)),x:rnd(0,W-s),y:rnd(0,H-s),w:s,h:s,rot:rnd(-40,40),c1:color(),c2:color(),fill:pick(['linear','radial','conic']),glow:pick([0,18,32]),opacity:rnd(55,100),blend:pick(['normal','screen']),anim:pick(['float','spin','pulse','wobble','morph','rainbow']),dur:rnd(3,9),hover:'grow'}})};
  st.layers.push({...BASE,...KIND.Text,x:190,y:185,text:pick(['Dream it','No limits','Wild idea','Make noise']),fs:60});
  sel=-1;refresh();
}
async function copy(text,btn){
  let ok=true;
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
  const old=btn.textContent;btn.textContent=ok?'Copied':'Copy failed';setTimeout(()=>btn.textContent=old,1200);
}
const codeDoc=()=>page(st.code.css,st.code.html,st.code.js);
function runCode(){$('#fc-code iframe').srcdoc=codeDoc();save()}
function importCanvas(){
  st.code={html:fitMarkup(),css:fitCss(),js:st.code?st.code.js:''};
  for(const k in st.code)$(`[data-code=${k}]`).value=st.code[k];
  runCode();
}
function act(name,btn){
  const L=st.layers,l=L[sel];
  if(name==='html')copy(coding()?codeDoc():htmlOut(),btn);
  if(name==='react')copy(reactOut(),btn);
  if(name==='download'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([coding()?codeDoc():htmlOut()],{type:'text/html'}));a.download='creation.html';a.click()}
  if(name==='code'){
    $('#fc-code').hidden=!$('#fc-code').hidden;btn.setAttribute('aria-pressed',coding());
    if(coding()){if(!st.code)importCanvas();else{for(const k in st.code)$(`[data-code=${k}]`).value=st.code[k];runCode()}}
  }
  if(name==='import'){if(!coding())act('code',$('[data-do=code]'));importCanvas()}
  if(name==='pen'){pen=!pen;sel=-1;board.classList.toggle('pen',pen);btn.setAttribute('aria-pressed',pen);refresh()}
  if(name==='surprise')surprise();
  if(name==='undo'&&past.length){const code=st.code;st=JSON.parse(past.pop());st.code=code;sel=-1;refresh()}
  if(name==='clear'){snap();st.layers=[];sel=-1;refresh()}
  if(!l||!['front','back','dup','del'].includes(name))return;
  snap();L.splice(sel,1);
  if(name==='front'){L.push(l);sel=L.length-1}
  if(name==='back'){L.unshift(l);sel=0}
  if(name==='dup'){L.splice(sel,0,l,{...clone(l),x:+l.x+24,y:+l.y+24});sel++}
  if(name==='del')sel=-1;
  refresh();
}
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('#fc-board'))return;
  if(b.dataset.add)add({...KIND[b.dataset.add],x:220+Math.random()*120|0,y:110+Math.random()*100|0});
  if(b.dataset.do)act(b.dataset.do,b);
});
root.addEventListener('input',e=>{
  const{k,code}=e.target.dataset;
  if(code){(st.code=st.code||{html:'',css:'',js:''})[code]=e.target.value;clearTimeout(timer);timer=setTimeout(runCode,300)}
  if(!k)return;
  const target=st.layers[sel]||st;target[k]=e.target.value;render();
});
root.addEventListener('focusin',e=>{if(e.target.dataset.k)snap()});
$('#fc-file').onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>add({img:reader.result,fill:'none',w:240,h:170,x:240,y:130});
  reader.readAsDataURL(file);e.target.value='';
};
board.addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(document.activeElement)document.activeElement.blur();
  const r=board.querySelector('.fc').getBoundingClientRect(),zoom=r.width/W,at=ev=>[(ev.clientX-r.x)/zoom,(ev.clientY-r.y)/zoom];
  let move,done;
  if(pen){
    const pts=[at(e)],path=()=>'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
    board.insertAdjacentHTML('beforeend',`<svg id="fc-ink" viewBox="0 0 ${W} ${H}"><path/></svg>`);
    move=ev=>{pts.push(at(ev));$('#fc-ink path').setAttribute('d',path())};
    done=()=>{
      if(pts.length<3)return render();
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(Math.max(...xs)-x,1),h=Math.max(Math.max(...ys)-y,1);
      pts.forEach(p=>{p[0]-=x;p[1]-=y});
      add({d:path(),x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),vw:Math.round(w),vh:Math.round(h),bw:6,shadow:0,glow:12,anim:'draw',dur:2.5});
    };
  }else{
    const handle=e.target.tagName==='B',el=e.target.closest('.fc>div');
    sel=el?[...el.parentNode.children].indexOf(el):-1;
    refresh();
    if(sel<0)return;
    snap();
    const l=st.layers[sel],from={x:+l.x,y:+l.y,w:+l.w,h:+l.h};
    move=ev=>{
      const dx=Math.round((ev.clientX-e.clientX)/zoom),dy=Math.round((ev.clientY-e.clientY)/zoom);
      if(handle){l.w=Math.max(10,from.w+dx);l.h=Math.max(10,from.h+dy)}else{l.x=from.x+dx;l.y=from.y+dy}
      render();
    };
    done=inspector;
  }
  const up=()=>{removeEventListener('pointermove',move);done()};
  addEventListener('pointermove',move);addEventListener('pointerup',up,{once:true});
});
addEventListener('keydown',e=>{
  if(root.hidden||e.target.matches('input,textarea,select'))return;
  const l=st.layers[sel],key=e.key.toLowerCase(),cmd=e.ctrlKey||e.metaKey;
  if(cmd&&key==='z'){e.preventDefault();act('undo')}
  if(cmd&&key==='d'){e.preventDefault();act('dup')}
  if(key==='delete'||key==='backspace')act('del');
  const nudge={arrowleft:['x',-1],arrowright:['x',1],arrowup:['y',-1],arrowdown:['y',1]}[key];
  if(nudge&&l){e.preventDefault();l[nudge[0]]=+l[nudge[0]]+nudge[1]*(e.shiftKey?10:1);refresh()}
});
function route(){
  const on=location.hash==='#create';root.hidden=!on;
  if(on){$('#home').hidden=true;scrollTo(0,0);refresh()}
}
addEventListener('hashchange',route);addEventListener('resize',()=>{if(!root.hidden)render()});route();
$('#q').addEventListener('input',()=>{if(location.hash==='#create')location.hash='library'});
})();
