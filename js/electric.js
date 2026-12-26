// Site-wide electric look: grouped navigation, stickers and the front page glow.
(() => {
function init(){
  const header=document.querySelector('header');
  const MENU={Browse:['library','templates'],Create:['forge','create','lab'],Build:['composer','docs']};
  const links=[...header.querySelectorAll('a')];
  for(const[name,ids]of Object.entries(MENU)){
    const box=document.createElement('div');box.className='nm';
    box.innerHTML=`<button aria-expanded="false">${name} \u25be</button><div></div>`;
    ids.forEach(id=>{const a=links.find(l=>l.getAttribute('href')==='#'+id);a&&box.lastChild.append(a)});
    header.insertBefore(box,document.querySelector('#q'));
  }
  const menus=[...header.querySelectorAll('.nm')];
  const open=target=>menus.forEach(m=>{const on=m===target;m.classList.toggle('open',on);m.firstChild.setAttribute('aria-expanded',on)});
  // Tap to open on touch screens; hover and keyboard focus work through CSS.
  document.addEventListener('click',e=>{
    const button=e.target.closest('.nm>button');
    open(button&&!button.parentNode.classList.contains('open')?button.parentNode:null);
    if(e.target.closest('.nm a'))e.target.blur();
  });
  const mark=()=>menus.forEach(m=>{
    let here=false;
    m.querySelectorAll('a').forEach(a=>{const on=a.getAttribute('href')===location.hash;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');here=here||on});
    m.classList.toggle('here',here);
  });
  addEventListener('hashchange',mark);mark();

  const C=['#d4ff3f','#00e0ff','#ff2e93','#ffd500'];
  document.querySelectorAll('#front .ch,#lab,#composer,#forge,#create,#templates,#docs').forEach((el,i)=>el.insertAdjacentHTML('afterbegin',`<i class="stk star" aria-hidden="true" style="background:${C[(i+1)%4]}"></i><i class="stk box" aria-hidden="true" style="background:${C[(i+2)%4]}"></i>`));

  const front=document.querySelector('#front');
  const glow=()=>{
    if(front.hidden)return;
    const i=Math.max(0,Math.min(3,Math.round(scrollY/(front.offsetHeight/4))||0));
    document.body.style.setProperty('--front-glow',['#ff2e9377','#3a46ff88','#00c2d977','#ff6a0077'][i]);
  };
  addEventListener('scroll',glow);glow();
}
document.readyState==='loading'?addEventListener('DOMContentLoaded',init):init();
})();
