// Style Forge: design an element visually and get HTML, React or Tailwind code for it.
(() => {
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"{}]/g,c=>'&#'+c.charCodeAt(0)+';');
const FONTS={System:'system-ui,sans-serif',Serif:'Georgia,serif',Mono:'ui-monospace,monospace',Display:"'Arial Black',sans-serif"};
// [key, label, default, options or [min,max,step]]
const G={
Content:[['kind','Element','button',['button','card','input','badge']],['label','Text','Forge it'],['icon','Icon','→',['none','→','★','⚡','♥','▶','✦']]],
Fill:[['fill','Style','gradient',['gradient','solid','glass','outline']],['c1','Color 1','#ff6b3d'],['c2','Color 2','#e0247a'],['angle','Gradient angle',120,[0,360,5]],['text','Text color','#ffffff']],
Shape:[['radius','Corner radius',99,[0,99,1]],['px','Side padding',30,[4,64,1]],['py','Top padding',15,[2,40,1]],['w','Width (0 = auto)',0,[0,360,4]],['bw','Border width',0,[0,12,1]],['bc','Border color','#ffffff'],['bs','Border style','solid',['solid','dashed','dotted','double']]],
Depth:[['sx','Shadow X',0,[-24,24,1]],['sy','Shadow Y',10,[-24,40,1]],['sb','Shadow blur',28,[0,80,1]],['sc','Shadow color','#000000'],['so','Shadow strength',45,[0,100,5]],['glow','Glow size',0,[0,60,1]]],
Type:[['font','Font','System',Object.keys(FONTS)],['fs','Font size',16,[11,40,1]],['fw','Weight',700,[300,900,100]],['ls','Letter spacing',0,[-2,12,.5]],['upper','Uppercase','no',['no','yes']]],
Motion:[['hover','On hover','lift',['none','lift','grow','glow','shine','swap','tilt']],['press','On press','shrink',['none','shrink','push']],['idle','Always','none',['none','pulse','flow','float','wiggle']],['dur','Speed (ms)',250,[50,800,10]]]
};
const DEF=Object.fromEntries(Object.values(G).flat().map(f=>[f[0],f[2]]));
const PRE={
Molten:{},
Neon:{fill:'outline',c1:'#39ffdc',text:'#39ffdc',bc:'#39ffdc',bw:2,radius:10,glow:22,so:0,hover:'glow'},
Glass:{fill:'glass',c1:'#ffffff',bw:1,radius:16,so:30,hover:'shine'},
Brutal:{fill:'solid',c1:'#d4ff3f',text:'#000000',radius:0,bw:3,bc:'#000000',sx:6,sy:6,sb:0,so:100,upper:'yes',hover:'tilt',press:'push'},
'Soft 3D':{fill:'solid',c1:'#6c5ce7',radius:14,sy:8,sb:0,sc:'#3d2fa8',so:100,press:'push'},
Aurora:{c1:'#6d4aff',c2:'#0090c0',idle:'flow',hover:'grow'},
Minimal:{fill:'solid',c1:'#ede6da',text:'#0c0b0a',radius:6,so:0,icon:'none',fw:600},
Heartbeat:{fill:'solid',c1:'#e02a20',idle:'pulse',icon:'♥'}
};
const KF={
pulse:(c)=>`from { outline: 3px solid ${c.c1}; outline-offset: 0 } to { outline: 3px solid transparent; outline-offset: 16px }`,
flow:()=>'to { background-position: 200% 0 }',
float:()=>'to { transform: translateY(-8px) }',
wiggle:()=>'from { transform: rotate(-2deg) } to { transform: rotate(2deg) }'
};
const RUN={pulse:'forge-pulse 1.8s infinite',flow:'forge-flow 3s linear infinite',float:'forge-float 1.6s ease-in-out infinite alternate',wiggle:'forge-wiggle .5s ease-in-out infinite alternate'};
function parts(c){
  const alpha=Math.round(c.so*2.55).toString(16).padStart(2,'0'),kind=c.kind;
  const shadow=[+c.so>0&&`${c.sx}px ${c.sy}px ${c.sb}px ${c.sc}${alpha}`,+c.glow>0&&`0 0 ${c.glow}px ${c.c1}`].filter(Boolean).join(',')||'none';
  const bg=c.idle==='flow'?`linear-gradient(90deg,${c.c1},${c.c2},${c.c1})`:{gradient:`linear-gradient(${c.angle}deg,${c.c1},${c.c2})`,solid:c.c1,glass:`color-mix(in srgb,${c.c1} 24%,transparent)`,outline:'transparent'}[c.fill];
  const plain=c.fill==='outline'&&!+c.bw;
  const hover={lift:['translate','0 -4px'],grow:['scale','1.07'],glow:['box-shadow',`0 0 34px ${c.c1}`],swap:['background',`linear-gradient(${c.angle}deg,${c.c2},${c.c1})`],tilt:['rotate','-3deg']}[c.hover];
  const press={shrink:[['scale','.94']],push:[['translate','0 3px'],['box-shadow','none']]}[c.press]||[];
  return{shadow,bg,hover,press,bw:plain?2:+c.bw,bc:plain?c.c1:c.bc,radius:Math.min(c.radius,kind==='card'?40:99),width:+c.w?+c.w:kind==='card'?260:kind==='input'?240:0,shine:c.hover==='shine'&&kind!=='input'};
}
function css(c){
  const p=parts(c),s='.forge-el',card=c.kind==='card';
  const rule=(sel,list)=>`${sel} {\n${list.filter(Boolean).map(x=>'  '+x+';').join('\n')}\n}`;
  const out=[rule(s,['display: inline-flex',`flex-direction: ${card?'column':'row'}`,`align-items: ${card?'flex-start':'center'}`,'justify-content: center','gap: 10px','box-sizing: border-box',p.width&&`width: ${p.width}px`,`padding: ${c.py}px ${c.px}px`,`border: ${p.bw}px ${c.bs} ${p.bc}`,`border-radius: ${p.radius}px`,`background: ${p.bg}`,c.idle==='flow'&&'background-size: 200% 100%',`color: ${c.text}`,`font: ${c.fw} ${c.fs}px/1.4 ${FONTS[c.font]}`,`letter-spacing: ${c.ls}px`,`text-transform: ${c.upper==='yes'?'uppercase':'none'}`,`box-shadow: ${p.shadow}`,c.fill==='glass'&&'backdrop-filter: blur(12px)',c.kind==='button'&&'cursor: pointer',p.shine&&'position: relative',p.shine&&'overflow: hidden',`transition: all ${c.dur}ms`])];
  if(card)out.push(rule(s+' p',['margin: 0','opacity: .75','font-weight: 400','font-size: .85em']));
  if(c.kind==='input')out.push(rule(s+'::placeholder',['color: inherit','opacity: .65']));
  if(p.shine)out.push(rule(s+'::after',['content: ""','position: absolute','inset: 0','background: linear-gradient(115deg,transparent 35%,#ffffff80,transparent 65%)','translate: -100%','transition: translate 500ms']),rule(s+':hover::after',['translate: 100%']));
  if(p.hover)out.push(rule(s+':hover',[p.hover.join(': ')]));
  if(p.press.length)out.push(rule(s+':active',p.press.map(x=>x.join(': '))));
  out.push(rule(s+':focus-visible',[`outline: 3px solid ${c.c2}`,'outline-offset: 3px']));
  if(c.idle!=='none')out.push(rule(s+':not(:focus-visible)',[`animation: ${RUN[c.idle]}`]),`@keyframes forge-${c.idle} { ${KF[c.idle](c)} }`);
  out.push(`@media (prefers-reduced-motion: reduce) { ${s} { animation: none !important; transition: none !important } }`);
  return out.join('\n');
}
function tailwind(c){
  const p=parts(c),u=v=>String(v).replace(/ /g,'_'),prop=(k,v,pre='')=>`${pre}[${k}:${u(v)}]`;
  return['inline-flex',c.kind==='card'?'flex-col items-start text-left':'flex-row items-center','justify-center gap-[10px] box-border',p.width&&`w-[${p.width}px]`,
    `px-[${c.px}px] py-[${c.py}px] border-[${p.bw}px] border-${c.bs} border-[${p.bc}] rounded-[${p.radius}px]`,prop('background',p.bg),c.idle==='flow'&&'[background-size:200%_100%]',
    `text-[${c.text}] text-[${c.fs}px] leading-[1.4] font-[${c.fw}] tracking-[${c.ls}px]`,prop('font-family',FONTS[c.font]),c.upper==='yes'?'uppercase':'normal-case',prop('box-shadow',p.shadow),
    c.fill==='glass'&&'backdrop-blur-[12px]',c.kind==='button'&&'cursor-pointer',`transition-all duration-[${c.dur}ms]`,
    p.shine&&"relative overflow-hidden after:content-[''] after:absolute after:inset-0 after:[background:linear-gradient(115deg,transparent_35%,#ffffff80,transparent_65%)] after:[translate:-100%] after:[transition:translate_500ms] hover:after:[translate:100%]",
    p.hover&&prop(p.hover[0],p.hover[1],'hover:'),...p.press.map(x=>prop(x[0],x[1],'active:')),
    prop('outline',`3px solid ${c.c2}`,'focus-visible:'),'focus-visible:[outline-offset:3px]',c.idle!=='none'&&prop('animation',RUN[c.idle]),c.kind==='input'&&'placeholder:text-inherit placeholder:opacity-60','motion-reduce:[animation:none] motion-reduce:[transition:none]'
  ].filter(Boolean).join(' ');
}
const icon=c=>c.icon!=='none'&&c.kind!=='input'?`<span aria-hidden="true">${c.icon}</span>`:'';
function markup(c){
  const t=esc(c.label),i=icon(c);
  return{button:`<button class="forge-el" type="button">${t}${i}</button>`,badge:`<span class="forge-el">${i}${t}</span>`,card:`<div class="forge-el">${i}<strong>${t}</strong><p>Describe it here.</p></div>`,input:`<input class="forge-el" placeholder="${t}" aria-label="${t}" />`}[c.kind];
}
function react(c,ts,tw){
  const cls=tw?tailwind(c):'forge-el',i=icon(c),sub=tw?' className="m-0 opacity-75 font-normal text-[.85em]"':'';
  const el={button:`<button className="${cls}" type="button">\n        {label}${i}\n      </button>`,badge:`<span className="${cls}">${i}{label}</span>`,card:`<div className="${cls}">\n        ${i}<strong>{label}</strong>\n        <p${sub}>Describe it here.</p>\n      </div>`,input:`<input className="${cls}" placeholder={label} aria-label={label} />`}[c.kind];
  const style=tw?(c.idle!=='none'?`@keyframes forge-${c.idle} { ${KF[c.idle](c)} }`:''):css(c);
  return(style?`const css = \`\n${style}\n\`;\n\n`:'')+`export default function ForgeElement({ label = ${JSON.stringify(c.label)} }${ts?': { label?: string }':''}) {\n  return (\n    <>\n`+(style?'      <style>{css}</style>\n':'')+`      ${el}\n    </>\n  );\n}\n`;
}
const CODE={'HTML + CSS':c=>`<style>\n${css(c)}\n</style>\n\n${markup(c)}\n`,'React JSX':c=>react(c),'React TSX':c=>react(c,true),'React + Tailwind':c=>react(c,false,true)};

const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let cfg={...DEF,...read('mf-forge-last',{})},tab='HTML + CSS',saved=read('mf-forge',[]),bg='dark';
const BG={dark:'#0c0b0a',light:'#f3efe8',grid:'repeating-linear-gradient(90deg,#ffffff14 0 1px,transparent 1px 32px),repeating-linear-gradient(#ffffff14 0 1px,transparent 1px 32px),#121016',sunset:'linear-gradient(135deg,#2a1260,#a0285a,#e8823c)'};

document.head.insertAdjacentHTML('beforeend',`<style>#forge>h2{margin:12px 0 4px;font:900 clamp(38px,7vw,96px)/.95 'Archivo','Arial Black',sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:-.03em}.fg-grid{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:18px;align-items:start}.fg-stage{display:grid;place-items:center;min-height:360px;padding:32px;border:1px solid #ede6da26;border-radius:24px;overflow:auto}.fg-panel{padding:6px 16px;border:1px solid #ede6da1c;border-radius:20px;background:#12100d;max-height:80vh;overflow:auto}.fg-panel summary{cursor:pointer;padding:11px 0;font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#d19870}.fg-panel label{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:8px 0;font-size:13px}.fg-panel input,.fg-panel select{box-sizing:border-box;width:140px;padding:4px 8px;border:1px solid #ede6da30;border-radius:8px;background:#17140f;color:#ede6da;accent-color:#c98b62}.fg-panel input[type=color]{height:28px;padding:0}.fg-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}.fg-row button,.fg-cta{padding:9px 16px;border:1px solid #ede6da30;border-radius:99px;background:#17140f;color:#ede6da;font:inherit;cursor:pointer}.fg-row [aria-pressed=true]{background:#c98b62;color:#0c0b0a}.fg-cta{display:inline-block;margin:0 0 16px;border-color:#d4ff3f;color:#d4ff3f}header a[href="#forge"]{color:#e8a878}@media(max-width:900px){.fg-grid{grid-template-columns:minmax(0,1fr)}.fg-stage{min-height:240px}}</style><style id="fg-live"></style>`);
$('header a[href="#library"]').insertAdjacentHTML('afterend','<a href="#forge">Style Forge</a>');
$('#pick').insertAdjacentHTML('afterend','<a class="fg-cta" href="#forge">✦ Design your own</a> ');
document.body.insertAdjacentHTML('beforeend',`<main id="forge" hidden><h2>Style Forge</h2><p>Pick a starting look, shape it your way, then take the code. Free to use.</p><div class="fg-row" id="fg-pre"></div><div class="fg-grid"><div><div class="fg-stage" id="fg-stage"></div><div class="fg-row">${Object.keys(BG).map(k=>`<button data-bg="${k}">${k}</button>`).join('')}<label><input type="checkbox" id="fg-hover"> Hold hover state</label></div><div class="fg-row"><button data-do="surprise">🎲 Surprise me</button><button data-do="reset">Reset</button><button data-do="save">Save</button><button data-do="copy">Copy code</button><button data-do="download">Download</button></div><div class="fg-row" id="fg-saved"></div><div class="fg-row" id="fg-tabs"></div><pre><code id="fg-code"></code></pre></div><div class="fg-panel" id="fg-panel"></div></div></main>`);
const root=$('#forge');
function panel(){
  $('#fg-panel').innerHTML=Object.entries(G).map(([name,fields],n)=>`<details ${n<3?'open':''}><summary>${name}</summary>${fields.map(([k,label,def,o])=>{
    const input=o&&typeof o[0]==='string'?`<select data-f="${k}">${o.map(x=>`<option ${x===String(cfg[k])?'selected':''}>${x}</option>`).join('')}</select>`:o?`<input data-f="${k}" type="range" min="${o[0]}" max="${o[1]}" step="${o[2]}" value="${cfg[k]}">`:`<input data-f="${k}" type="${def[0]==='#'?'color':'text'}" value="${esc(cfg[k])}">`;
    return `<label>${label}${input}</label>`}).join('')}</details>`).join('');
}
function chips(){
  $('#fg-pre').innerHTML=Object.entries(PRE).map(([name,pre])=>{const c={...DEF,...pre},p=parts(c);return `<button data-p="${name}" style="background:${p.bg};color:${c.text};border:${p.bw}px solid ${p.bc};border-radius:${Math.min(p.radius,99)}px;box-shadow:${p.shadow}">${name}</button>`}).join('');
  $('#fg-saved').innerHTML=saved.length?'My elements: '+saved.map((c,i)=>`<button data-s="${i}">${esc(c.label)} (${c.kind})</button>`).join(''):'';
}
function draw(){
  $('#fg-live').textContent=css(cfg).replace(/:hover/g,':is(:hover,.held)');
  $('#fg-stage').style.background=BG[bg];
  $('#fg-stage').innerHTML=markup(cfg);
  $('#fg-stage').firstElementChild.classList.toggle('held',$('#fg-hover').checked);
  $('#fg-tabs').innerHTML=Object.keys(CODE).map(t=>`<button data-tab="${t}" aria-pressed="${t===tab}">${t}</button>`).join('');
  $('#fg-code').textContent=CODE[tab](cfg);
  document.querySelectorAll('#forge [data-bg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bg===bg));
  write('mf-forge-last',cfg);
}
const use=next=>{cfg={...DEF,...next};panel();draw()};
function surprise(){
  const pick=a=>a[Math.random()*a.length|0],color=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');
  const c1=color(),light=[1,3,5].reduce((s,i,n)=>s+parseInt(c1.slice(i,i+2),16)*[.299,.587,.114][n],0)>150;
  use({kind:cfg.kind,label:cfg.label,fill:pick(['gradient','solid','glass','outline']),c1,c2:color(),text:light?'#101010':'#ffffff',angle:pick([45,90,135,180]),radius:pick([0,8,16,28,99]),bw:pick([0,0,2,4]),bc:color(),sy:pick([0,8,14]),sb:pick([0,20,40]),glow:pick([0,0,24]),hover:pick(['lift','grow','glow','shine','swap','tilt']),idle:pick(['none','none','pulse','flow','float']),icon:pick(['none','→','✦','⚡'])});
  // Glass and outline sit on a dark stage, so keep their text light.
  if(cfg.fill==='glass'||cfg.fill==='outline'){cfg.text='#ffffff';panel();draw()}
}
async function copy(text,btn){
  let ok=true;
  try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
  flash(btn,ok?'Copied':'Copy failed');
}
function flash(b,msg){const old=b.dataset.old||(b.dataset.old=b.textContent);b.textContent=msg;setTimeout(()=>b.textContent=old,1200)}
root.addEventListener('input',e=>{const k=e.target.dataset.f;if(k){cfg[k]=e.target.value;draw()}else if(e.target.id==='fg-hover')draw()});
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('#fg-stage'))return;
  const d=b.dataset;
  if(d.p)use({kind:cfg.kind,label:cfg.label,...PRE[d.p]});
  if(d.s!==undefined)use(saved[d.s]);
  if(d.tab){tab=d.tab;draw()}
  if(d.bg){bg=d.bg;draw()}
  if(d.do==='surprise')surprise();
  if(d.do==='reset')use({kind:cfg.kind});
  if(d.do==='save'){saved=[{...cfg},...saved].slice(0,12);flash(b,write('mf-forge',saved)?'Saved':'Storage blocked');chips()}
  if(d.do==='copy')copy(CODE[tab](cfg),b);
  if(d.do==='download'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([CODE[tab](cfg)],{type:'text/plain'}));a.download={'HTML + CSS':'element.html','React JSX':'ForgeElement.jsx','React TSX':'ForgeElement.tsx','React + Tailwind':'ForgeElement.jsx'}[tab];a.click()}
});
function route(){
  const on=location.hash==='#forge';root.hidden=!on;
  if(on){$('#home').hidden=true;scrollTo(0,0);chips();panel();draw()}
}
addEventListener('hashchange',route);route();
$('#q').addEventListener('input',()=>{if(location.hash==='#forge')location.hash='library'});
})();
