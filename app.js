// Context rectangles in exported image pixels. Expand to the frame's aspect
// ratio, then clamp to the image so both views fill the same stable frame.
const crops = {
  'open-settings': [0,475,360,449], 'memory-tab': [0,100,440,504],
  'manage': [454,109,1112,395], 'delete-all-memories': [1145,60,389,223],
  'brain-location': [454,505,1115,365]
};
function setup(img) {
  const rect = crops[img.src.split('/').pop().replace('.jpg','')];
  if (!rect && !img.dataset.after) return;
  const btn = document.createElement('button');
  btn.type='button'; btn.className='zoom-step';
  btn.setAttribute('aria-label', (rect ? 'Toggle contextual zoom: ' : 'Compare switch states: ') + img.alt);
  const badge=document.createElement('span'); badge.setAttribute('aria-hidden','true');
  img.replaceWith(btn); btn.append(img,badge);
  if (rect) {
    const [x,y,w,h]=rect, W=img.naturalWidth,H=img.naturalHeight;
    const scale=Math.min(W/w,H/h), cw=W/scale,ch=H/scale;
    const left=Math.max(0,Math.min(W-cw,x+(w-cw)/2)), top=Math.max(0,Math.min(H-ch,y+(h-ch)/2));
    btn.style.setProperty('--crop',`scale(${scale}) translate(${-100*left/W}%,${-100*top/H}%)`);
  } else {
    const after=new Image(); after.className='after'; after.alt=''; after.src=img.dataset.after; btn.append(after);
  }
  let pinned=false,hover=false,suppressed=false;
  function render(){const active=pinned||(hover&&!suppressed); btn.classList.toggle('active',active); btn.setAttribute('aria-pressed',String(pinned)); badge.textContent=rect?(active?'[2/2]':'[1/2]'):(active?'[after]':'[before]');}
  btn.onpointerenter=e=>{hover=e.pointerType==='mouse'; suppressed=false;render();};
  btn.onpointerleave=()=>{hover=false;suppressed=false;render();};
  btn.onclick=()=>{pinned=!pinned;suppressed=!pinned;render();};
  btn.onkeydown=e=>{if(e.key==='Escape'){pinned=false;suppressed=true;render();}};
  render();
}
for (const img of document.querySelectorAll('figure.shot > img')) {
  if(img.naturalWidth) setup(img); else img.addEventListener('load',()=>setup(img),{once:true});
}
