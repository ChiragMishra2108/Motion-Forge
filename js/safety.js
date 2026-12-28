// Warn when a save fails, shrink large images before they are stored, send Ctrl/Cmd+K
// to the component search and confirm before a template replaces the page. Loads first.
(() => {
const setItem=Storage.prototype.setItem;
let note;
function warn(){
  if(!note){
    note=document.createElement('div');note.setAttribute('role','alert');
    note.style.cssText='position:fixed;left:16px;right:16px;bottom:96px;z-index:99;max-width:520px;margin:auto;padding:14px 18px;border:3px solid #ff2e93;border-radius:14px;background:#fff;color:#0b0710;font:700 15px system-ui;cursor:pointer';
    note.onclick=()=>note.hidden=true;document.body.append(note);
  }
  note.textContent='Not saved: browser storage is full or blocked. Copy or download your work before closing. (Tap to dismiss)';
  note.hidden=false;
}
Storage.prototype.setItem=function(key,value){
  try{setItem.call(this,key,value)}catch(error){if(key.startsWith('mf-'))warn();throw error}
};

// Free Canvas images: at most 900px on the long side, as WebP, before the canvas reads them.
document.addEventListener('change',async e=>{
  const input=e.target;
  if(input.id!=='fc-file'||!input.files[0])return;
  e.stopPropagation();
  const use=input.onchange;let file=input.files[0];
  try{
    const image=await createImageBitmap(file),k=Math.min(1,900/Math.max(image.width,image.height)),c=document.createElement('canvas');
    c.width=Math.round(image.width*k);c.height=Math.round(image.height*k);
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);
    const blob=await new Promise(done=>c.toBlob(done,'image/webp',.82));
    if(blob&&blob.size<file.size)file=new File([blob],'image',{type:blob.type});
  }catch{}
  use({target:{files:[file],value:''}});
  input.value='';
},true);

addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='k')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(location.hash!=='#library')location.hash='library';
  setTimeout(()=>document.querySelector('#q').focus(),60);
},true);

// A second click confirms. Published previews block confirm(), so the button asks instead.
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-c=tpl],[data-tpl]');
  if(!button||!e.isTrusted)return;
  if(button.dataset.sure){button.textContent=button.dataset.sure;delete button.dataset.sure;return}
  e.stopPropagation();
  button.dataset.sure=button.textContent;button.textContent='Replace page? Click again';
  setTimeout(()=>{if(button.dataset.sure){button.textContent=button.dataset.sure;delete button.dataset.sure}},4000);
},true);
})();
