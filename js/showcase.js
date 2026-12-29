// Component library page: category zones, dock, roulette and card colors.
(() => {
const $=s=>document.querySelector(s);
// [component color a, color b, icon, zone color, zone text]
const P={Buttons:['#ff5c35','#ff2e93','\u25c9','#ff2e93','#0b0710'],Cards:['#7b5cff','#00d9ff','\u25a3','#5b2bff','#fff'],Typography:['#d4ff3f','#2ee6a6','Aa','#d4ff3f','#0b0710'],Backgrounds:['#ff2e93','#7b5cff','\u25a6','#00e0ff','#0b0710'],Loaders:['#00d9ff','#2e7bff','\u25cc','#ff6a00','#0b0710'],Forms:['#2ee6a6','#00d9ff','\u2611','#00f59b','#0b0710'],Navigation:['#ffb020','#ff5c35','\u2261','#ffd500','#0b0710'],Cursors:['#ff3df2','#ffb020','\u27a4','#ff3b30','#0b0710'],All:['#d4ff3f','','\u2726'],Favorites:['#ffb020','','\u2605']};
const byId=id=>MF.find(m=>m[0]===id);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=matchMedia('(max-width:620px)');
const opened=new Set(['Buttons']);
const grid=$('#grid');
const watch=new MutationObserver(build);
function build(){
  watch.disconnect();
  document.querySelectorAll('#chips button').forEach(b=>{const p=P[b.dataset.cat];b.style.setProperty('--c1',p[0]);b.dataset.icon=p[2]});
  const zones={};
  grid.querySelectorAll('article').forEach(a=>{
    const cat=byId(a.querySelector('footer a').getAttribute('href').slice(1))[2],el=a.querySelector('.stage>div');
    a.dataset.cat=cat;a.style.setProperty('--c1',P[cat][0]);el.style.setProperty('--a',P[cat][0]);el.style.setProperty('--b',P[cat][1]);
    a.onpointermove=e=>{const r=a.getBoundingClientRect();a.style.setProperty('--ry',((e.clientX-r.x)/r.width-.5)*14+'deg');a.style.setProperty('--rx',(.5-(e.clientY-r.y)/r.height)*14+'deg')};
    a.onpointerleave=()=>{a.style.removeProperty('--rx');a.style.removeProperty('--ry')};
    (zones[cat]=zones[cat]||[]).push(a);
  });
  // Phones open one category at a time by default, so the page stays short. A search shows every match.
  const folding=phone.matches&&Object.keys(zones).length>1&&!$('#q').value.trim();
  const list=Object.entries(zones).map(([cat,cards])=>{
    const z=document.createElement('section');z.className='zone';
    z.style.setProperty('--z',P[cat][3]);z.style.setProperty('--zi',P[cat][4]);
    z.innerHTML=`<h3>${folding?'<button></button>':cat}</h3><p>${cards.length} to play with</p><div class="deck"></div>`;
    const deck=z.lastChild;deck.append(...cards);
    if(folding){
      const toggle=z.querySelector('button');
      const show=open=>{deck.hidden=!open;toggle.setAttribute('aria-expanded',open);toggle.textContent=cat+(open?' \u2212':' +')};
      show(opened.has(cat));
      toggle.onclick=()=>{opened.has(cat)?opened.delete(cat):opened.add(cat);show(opened.has(cat))};
    }
    return z;
  });
  if(list.length)grid.replaceChildren(...list);
  watch.observe(grid,{childList:true});
}
build();
phone.addEventListener('change',()=>{const all=$('#chips [data-cat=All]');all&&all.click()});
$('#chips').addEventListener('click',e=>{if(e.target.closest('button'))scrollTo({top:0,behavior:still?'auto':'smooth'})});
$('#pick').insertAdjacentHTML('afterend','<button id="dice">\ud83c\udfb2 Surprise me</button>');
$('#dice').onclick=()=>{
  const L=[...grid.querySelectorAll('article:not([hidden])')];if(!L.length)return;
  let i=0,p;
  const spin=()=>{
    p&&p.classList.remove('hit');p=L[Math.random()*L.length|0];
    if(still)return p.querySelector('a').click();
    p.parentNode.hidden=false;p.classList.add('hit');p.scrollIntoView({block:'center'});
    if(++i<10)setTimeout(spin,60+i*25);else setTimeout(()=>{p.classList.remove('hit');p.querySelector('a').click()},700);
  };
  spin();
};
function tint(){
  const m=byId(location.hash.slice(1));if(!m)return;
  try{if(localStorage.getItem('mf-'+m[0]))return}catch{}
  ['a','b'].forEach((k,i)=>{const el=$(`#controls input[data-k=${k}]`);if(el){el.value=P[m[2]][i];el.dispatchEvent(new Event('input',{bubbles:true}))}});
}
addEventListener('hashchange',tint);tint();
$('#detail').addEventListener('click',e=>{if(e.target.dataset.act==='reset')setTimeout(tint)});
})();
