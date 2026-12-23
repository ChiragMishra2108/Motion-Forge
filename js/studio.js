// Generative artwork banners for the Effects Lab, Composer and Docs pages.
(() => {
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const color=i=>['#d19870','#8fb3aa','#ede6da'][i%3];
const art={
  lab(x,w,h,t){
    for(let i=0;i<110;i++){
      let px=(i*97)%w,py=(i*53)%h;x.beginPath();x.moveTo(px,py);
      for(let k=0;k<45;k++){const a=Math.sin(px*.006+t*.3)+Math.cos(py*.012-t*.2)+i*.008;px+=Math.cos(a)*7;py+=Math.sin(a)*7;x.lineTo(px,py)}
      x.strokeStyle=color(i);x.globalAlpha=.3;x.stroke();
    }
  },
  composer(x,w,h,t){
    const s=22,face=(c,...p)=>{x.beginPath();p.forEach(q=>x.lineTo(q[0],q[1]));x.closePath();x.fillStyle=c;x.fill();x.stroke()};
    x.strokeStyle='#0c0b0a';x.globalAlpha=.9;
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      const cx=w*.68+(i-j)*s,cy=30+(i+j)*s/2,z=32+28*Math.sin(i*.6+t)*Math.cos(j*.5+t*.7),top=cy-z;
      face('#3a2c24',[cx-s,top],[cx,top+s/2],[cx,cy+s/2],[cx-s,cy]);
      face('#4d6b65',[cx+s,top],[cx,top+s/2],[cx,cy+s/2],[cx+s,cy]);
      face(`hsl(24 48% ${22+z*.7}%)`,[cx,top-s/2],[cx+s,top],[cx,top+s/2],[cx-s,top]);
    }
  },
  docs(x,w,h,t){
    for(let r=1;r<34;r++){
      x.beginPath();
      for(let a=0;a<6.3;a+=.05){const R=r*13*(1+.18*Math.sin(a*3+r*.35+t*.5)+.1*Math.sin(a*5-t*.4));x.lineTo(w*.72+Math.cos(a)*R,h*.5+Math.sin(a)*R*.6)}
      x.closePath();x.strokeStyle=color(r);x.globalAlpha=.42;x.stroke();
    }
  }
};
const text={lab:['Effects Lab','Paint with mathematics.'],composer:['Composer','Assemble a whole page.'],docs:['Documentation','How it all works.']};
setTimeout(()=>{
  const banners=Object.entries(text).map(([id,[eyebrow,title]])=>{
    const page=document.getElementById(id);
    page.insertAdjacentHTML('afterbegin',`<div class="banner"><canvas aria-hidden="true"></canvas><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>`);
    return[page.querySelector('canvas'),art[id]];
  });
  let run=false;
  const frame=now=>{
    let any=false;
    for(const[cv,draw]of banners){
      if(!cv.offsetParent)continue;
      any=true;
      const w=cv.clientWidth,h=cv.clientHeight,x=cv.getContext('2d');
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      x.clearRect(0,0,w,h);draw(x,w,h,still?0:now/1000);
    }
    if(any&&!still)requestAnimationFrame(frame);else run=false;
  };
  const start=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
  addEventListener('hashchange',start);addEventListener('resize',start);start();
});
})();
