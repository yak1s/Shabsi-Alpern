import {sound} from './ambience.js';
const editions={
  'bk-bencaos':[0,'Manual de Bênçãos',196,'Esther Alpern’s transliteration credit',3],
  'bk-bcnews':[1,'BC News · March 2013',32,'Rabbi Alpern’s White House account',18],
  'bk-principio':[3,'Princípios Judaicos',288,'The team behind the book',2]
};
const pagePath=(i,p)=>'read/'+i+'-'+String(p).padStart(i===1?2:3,'0')+'.webp';
export function editionsHTML(which){
  return '<section class="editions" aria-label="Read the original publications">'+Object.entries(editions).filter(([k])=>!which||k===which).map(([k,[id,title,total,focus,p]])=>
    `<article><button data-edition="${k}"><img src="${pagePath(id,1)}" alt="${id===3?'Title page':'Cover'} of ${title}"><span><strong>${title}</strong><small>Português · ${total} pages</small>Open publication →</span></button><button class="jump" data-edition="${k}" data-p="${p}">${focus} · p. ${p} ↗</button></article>`).join('')+'</section>';
}
const d=document.createElement('dialog');
d.id='publication';
d.setAttribute('aria-labelledby','pubTitle');
d.innerHTML=`<header><div><strong id="pubTitle"></strong><small>Beit Chabad do Brasil · chabad.org.br</small></div><button id="pubZoom">Zoom +</button><button aria-label="Close publication" id="pubClose">×</button></header>
<section><img id="folio" draggable="false" alt=""></section>
<footer><button aria-label="Previous page">←</button><label>Page <input aria-label="Page number" type="number" min="1" inputmode="numeric"> / <span></span></label><button aria-label="Next page">→</button></footer>`;
document.body.appendChild(d);
const get=s=>d.querySelector(s), stage=get('section'), pic=get('img'), field=get('input'), prev=get('footer button'),next=get('footer button:last-child'), zoom=get('#pubZoom');
let id,total,page,title,swipe;
function show(p){
  sound("page");
  page=Math.min(total,Math.max(1,Math.round(p)||1));
  field.value=page;field.max=total;
  get('footer span').textContent=total;
  prev.disabled=page<=1;next.disabled=page>=total;
  pic.alt=title+' · page '+page;pic.src=pagePath(id,page);
  stage.scrollTo(0,0);
  if(page<total)new Image().src=pagePath(id,page+1);
  sessionStorage.setItem('folio'+id,page);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-edition]');if(!b)return;
 [id,title,total]=editions[b.dataset.edition];
 get('strong').textContent=title;
 stage.classList.remove('large');zoom.textContent='Zoom +';
 d.showModal();show(Number(b.dataset.p||sessionStorage.getItem('folio'+id)||1));
});
prev.onclick=()=>show(page-1);next.onclick=()=>show(page+1);
field.onchange=()=>show(field.value);
field.onfocus=()=>field.select();
get('#pubClose').onclick=()=>d.close();
zoom.onclick=pic.onclick=()=>{zoom.textContent=stage.classList.toggle('large')?'Fit page':'Zoom +';stage.scrollTo(0,0)};
stage.onclick=e=>{if(e.target===stage)d.close()};
d.onclose=()=>pic.removeAttribute('src');
window.addEventListener('keydown',e=>{
 if(!d.open)return;e.stopImmediatePropagation();
 if(e.key==='Escape'){d.close();return}
 if(e.target===field){if(e.key==='Enter')field.blur();return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(page+(e.key==='ArrowLeft'?-1:1))}
},true);
stage.addEventListener('touchstart',e=>swipe=e.touches.length===1&&!stage.classList.contains('large')?e.touches[0]:null,{passive:true});
stage.addEventListener('touchend',e=>{
 if(!swipe)return;
 const x=e.changedTouches[0].clientX-swipe.clientX,y=e.changedTouches[0].clientY-swipe.clientY;
 if(Math.abs(x)>55&&Math.abs(y)<Math.abs(x)*.6)show(page+(x<0?1:-1));swipe=null;
},{passive:true});
