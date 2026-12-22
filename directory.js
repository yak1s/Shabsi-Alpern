import {objects,photos} from './content.js';
const labels={
 'drawer-l1':'Bar Mitzvah letter','drawer-l2':'Airmail and an air ticket','drawer-l3':'Portuguese dictionary','cab-1':'Suitcase, film, bell and kippot','drawer-r3':'Pocket luach','con-c1':'Press cuttings','con-c2':'Honours','con-c3':'Pointed shoes','crd-1':'Beit Chabad album','crd-2':'Bottle and cup','drawer-r1':'The Rebbe’s dollars','drawer-r2':'Letters and chocolate'
};
const entries=[
 ['On the desk','gemara glasses today videos yael family pushka'],
 ['In the desk drawers','barmitzvah dictionary letters ticket luach chana corner dollars cousin elite'],
 ['On and in the console','together award archive honours shoes'],
 ['On and in the side cabinet','building key tanyas album-2 blessings'],
 ['On and in the front cabinet','felicidade memory suitcase wedding bell kippot'],
 ['Around the room','antarctica albums emblem map rebbe rebbe-photos esther clock'],
 ['On the walls','bush-signed card-40 wall-letter-1 wall-letter-2 wall-letter-3 wall-letter-6 decree-2'],
 ['Bookcase','writings']
];
const paths={
 book:'M3 6Q10 4 16 8Q22 4 29 6V26Q22 24 16 28Q10 24 3 26ZM16 8V28M7 11L12 12M7 15L12 16M20 12L25 11M20 16L25 15',
 files:'M4 8H13L16 11H28V26H4ZM4 15H28M13 19H19',
 drawer:'M4 5H28V27H4ZM4 16H28M13 10H19M13 21H19',
 sheet:'M6 4H20L26 10V28H6ZM20 4V10H26M10 14H22M10 18H22M10 22H18',
 glasses:'M14 19A5.5 5.5 0 1 0 3 19A5.5 5.5 0 1 0 14 19M29 19A5.5 5.5 0 1 0 18 19A5.5 5.5 0 1 0 29 19M14 18Q16 16 18 18M3 18L7 7H11M29 18L25 7H21',
 videos:'M3 5H29V22H3ZM13 27H20M16 22V27M14 10L20 13L14 17Z',
 award:'M16 24A10 10 0 1 0 16 4A10 10 0 1 0 16 24M6 14H26M16 4Q6 14 16 24Q26 14 16 4M8 27H24',
 press:'M5 6H24V24Q24 27 27 27H7Q5 27 5 24ZM28 11V26M9 11H20M9 15H13V21H9ZM16 15H20M16 19H20M9 24H20',
 blessings:'M5 5H19Q20 17 12 17Q4 17 5 5ZM12 17V26M6 27H18M23 4V12L20 16V27H28V16L25 12V4Z',
 box:'M3 11L16 5L29 11V23L16 29L3 23ZM3 11L16 17L29 11M16 17V29M10 8L23 14V20',
 key:'M12 10A5 5 0 1 0 2 10A5 5 0 1 0 12 10M11 13L27 28M20 21L24 17M24 25L27 22',
 bell:'M16 3V7M7 24Q10 20 10 14Q10 7 16 7Q22 7 22 14Q22 20 25 24ZM13 27Q16 30 19 27',
 shoes:'M3 9V24H29Q29 20 22 18Q16 16 14 9Q8 12 3 9ZM15 13L19 11M17 16L21 14',
 ticket:'M3 9H29V14Q26 16 29 18V23H3V18Q6 16 3 14ZM20 9V23M7 14H16M7 18H13',
 suitcase:'M3 10H29V27H3ZM11 10V6H21V10M9 10V27M23 10V27',
 kippot:'M3 21Q4 8 16 8Q28 8 29 21ZM3 21Q16 26 29 21M16 8V23',
 tray:'M3 14L7 6H25L29 14V20H3ZM3 14H12L14 16H18L20 14H29M3 24H29'
};
function icon(k){
 const path=paths[k]||paths[/^bk|albums|writings|memory|luach|gemara/.test(k)?'book':/^(drawer|con-|crd-|cab-)/.test(k)?'drawer':/archives?/.test(k)?'files':/today/.test(k)?'tray':/felicidade|building/.test(k)?'box':'sheet'];
 return '<svg viewBox="0 0 32 32" stroke="currentColor" stroke-width="1.45" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';
}
const custom={elite:'elite.png',pushka:'pushka.jpg',emblem:'mark.png','bk-bencaos':'read/0-001.webp','bk-bcnews':'read/1-01.webp','bk-principio':'read/3-001.webp'};
const keys={family:'wedding',albums:'early-speech','album-2':'facade',building:'facade',honours:'city-hall','rebbe-photos':'tanya-rebbe'};
export function directory(study,panels,photoLabels){
 function item(k,title,act=false){
   const photo=photos[keys[k]||k.replace(/^photo-|^wall-/,'')]?.src;
   const src=custom[k]||(photo?'assets/photos/'+photo:'');
   const key=act?'button':'a';
   return '<'+key+(act?' data-act="'+k+'"':' href="#'+k+'"')+'><i>'+(src?'<img alt="" loading="lazy" src="'+src+'">':icon(k))+'</i><span>'+title.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</span></'+key+'>';
 }
 const section=(title,html)=>'<section><h3>'+title+'</h3>'+html+'</section>';
 const groups=entries.map(([title,ids])=>section(title,ids.split(' ').filter(k=>(panels[k]||study&&['elite','pushka'].includes(k))).map(k=>item(k,objects[k]||'Photographs with the Rebbe',k==='pushka')).join(''))).join('');
 return '<h2>Find an object</h2><div class="objects"><input type="search" placeholder="Search the study" aria-label="Search the study">'+groups+
 section('Books and magazines',Object.keys(objects).filter(k=>k.startsWith('bk-')).map(k=>item(k,objects[k])).join(''))+
 section('Framed photographs',Object.entries(photoLabels).filter(([k])=>study?.has(k)).map(([k,t])=>item(k,t)).join(''))+
 (study?section('Drawers and cabinets',study.controls().map(([k,t])=>item(k,labels[k]||t,true)).join(''))+section('Seating',['sit-north','sit-sofa','sit-south','chair'].map(k=>item(k,objects[k]||'His chair',true)).join('')):'')+'<p hidden>No matching objects</p></div>';
}
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
document.addEventListener('input',e=>{
 if(!e.target.matches('.objects input'))return;
 const el=e.target.closest('.objects');
 for(const s of el.querySelectorAll('section')){
   for(const a of s.querySelectorAll('a,button'))a.hidden=!normalize(a.innerText||a.textContent).includes(normalize(e.target.value));
   s.hidden=!s.querySelector('a:not([hidden]),button:not([hidden])');
 }
 el.querySelector('p').hidden=!!el.querySelector('section:not([hidden])');
});
