// Templates page. New templates are applied through the composer's own controls.
(() => {
const $=s=>document.querySelector(s);
const footer=t=>['footer',t];
const ask=(a,b)=>['faq',a+'|'+b,'Add your answer here.|Add your answer here.'];
// [name, [background, primary, secondary], headline, blocks]. No blocks: built into the composer.
const T=[
['Developer portfolio',['#0d0a1c','#7c5cff','#00d4ff'],'Hi, I’m Alex'],
['SaaS landing',['#071a1f','#0fb5a6','#3b82f6'],'Ship reports in minutes'],
['Product launch',['#12060f','#ff3d8b','#ffb347'],'Light, reimagined'],
['Agency',['#120d08','#d19870','#8fb3aa'],'We design moving interfaces'],
['Café',['#1a120b','#c9853c','#6f472d'],'Slow coffee, warm bread',[['navbar','Corner Café','Menu|Gallery|Visit'],['hero','Slow coffee, warm bread','Open every day from early morning.'],['waves'],['gallery','From the counter','Espresso|Sourdough|Pastry'],ask('Do you take bookings?','Is there wifi?'),footer('12 Your Street')]],
['Music festival',['#0a0320','#ff2e93','#7b5cff'],'Night Bloom',[['ticker','Line up soon'],['tunnel'],['hero','Night Bloom','Two stages, one long weekend.'],['stats','00|00|00','Artists|Stages|Days'],['flow','Join the list'],footer('Night Bloom')]],
['Photographer',['#0b0b0b','#8a8378','#3d3a36'],'Light first',[['navbar','Your Name','Work|Words|Contact'],['reveal','Light first'],['gallery','Recent work','Portraits|Places|Moments'],['testimonials','Add a real quote here.|Another real quote.|One more quote.','Name|Name|Name'],footer('hello@example.com')]],
['Mobile app',['#061022','#2f6fe4','#159f74'],'Your day, in one tap',[['navbar','Orbit','Features|Questions|Get it'],['hero','Your day, in one tap','A calm planner for busy people.'],['globe'],['features','Plan|Focus|Review','See the whole week.|Quiet the noise.|Learn what worked.'],ask('Which phones does it run on?','Does it work offline?'),footer('Orbit')]],
['Online shop',['#14100f','#e4603f','#b9862a'],'Small batch goods',[['navbar','Little Kiln','New|Why us|Contact'],['hero','Small batch goods','Made by hand, sent with care.'],['gallery','New this week','Mugs|Prints|Totes'],['features','Handmade|Small runs|Easy returns','Every piece is a bit different.|Gone when they are gone.|Add your return terms.'],footer('Little Kiln')]],
['Free course',['#0e1016','#7c4ddb','#1596ad'],'Learn motion design',[['hero','Learn motion design','A free course, one short lesson at a time.'],['cells'],['features','Watch|Build|Share','Short clear lessons.|A project each week.|Get friendly feedback.'],ask('Is it really free?','Do I need experience?'),footer('Motion School')]]
];
document.body.insertAdjacentHTML('beforeend',`<main id="templates" hidden><h2>Templates</h2><p>Free starting points. Using one replaces the page you have in the Composer.</p><div class="tgrid">${T.map(([name,[bg,a,b],head],i)=>`<article style="--bg:${bg};--a:${a};--b:${b}"><div class="mini" aria-hidden="true"><i class="bar1"></i><strong>${head}</strong><i class="pill"></i><div><i></i><i></i><i></i></div></div><h3>${name}</h3><button data-tpl="${i}">Use template</button></article>`).join('')}</div></main>`);
function apply([name,[bg,a,b],,blocks]){
  location.hash='composer';
  setTimeout(()=>{
    if(!blocks){[...document.querySelectorAll('#composer [data-c=tpl]')].find(x=>x.textContent===name).click();return}
    const set=(sel,val)=>{const el=$(sel);if(el&&val!==undefined){el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}))}};
    let del;while((del=$('#layers [data-c=del]')))del.click();
    for(const[k,t,x]of blocks){$('#kind').value=k;$('#composer [data-c=add]').click();set('#insp [data-k=t]',t);set('#insp [data-k=x]',x)}
    [['bg',bg],['a',a],['b',b],['fg','#f1eefc']].forEach(([k,v])=>set(`#theme [data-t=${k}]`,v));
  },60);
}
$('#templates').addEventListener('click',e=>{const i=e.target.dataset.tpl;if(i!==undefined)apply(T[i])});
$('#composer .bar').insertAdjacentHTML('beforeend','<a href="#templates">More templates</a>');
function route(){
  const on=location.hash==='#templates';$('#templates').hidden=!on;
  if(on){$('#home').hidden=true;scrollTo(0,0)}
}
addEventListener('hashchange',route);route();
$('#q').addEventListener('input',()=>{if(location.hash==='#templates')location.hash='library'});
})();
