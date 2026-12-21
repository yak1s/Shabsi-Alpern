import {caseDisplay,readOriginal,records,sourceButton} from './exhibits.js';
import {directory} from './directory.js';
import {sound} from './ambience.js';
import {guide,farewell} from './guide.js';
import {editionsHTML} from './reader.js';
import * as C from './content.js';
import * as RP from './rebbe-photos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const plain = s => String(s ?? '').replace(/\*/g, '');
// No links leave the study: citations are plain text, and reading and watching happen here.
const ext = (url, label) => `<span class="cite">${fmt(label)}</span>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth <= 760;

let pendingEntry=null,ready=false,flat=false;
const reconstruction='The study is a reconstruction. The keepsakes inside the box are illustrations. The map uses Natural Earth boundaries. The Elite wrapper is based on a product photograph from Einstein Online. Family photographs document the wall of letters, console and corner beside the window. The desk and seating also draw on interview images and family descriptions. The front wall, file cabinet, bookshelves and drawer contents are illustrative. The medals are illustrations based on São Paulo Decree 29.727 (1989) and ALESP Ato da Mesa 11 (2019). The two covers and one title page in the reader come from the original files published by Beit Chabad do Brasil. Other bindings and magazine covers are reconstructions. The pushka uses the artwork provided for this visit.';
const panel = $('#panel'), pbody = $('.panel-body', panel), book = $('#book'), tag = $('#tag'), loader = $('#loader'), read = $('#read');
let study = null, entered = false, firstHome = true, chapter = -1, lastChapter = -1, bookTimer = 0;
const bk = { id: 'albums', i: -1 };

for(const [k,title,text] of [
['bk-hag','Hagadá de Pêssach','In his father’s synagogue Rabbi Alpern found a Haggadah called Tzuf Amarim with an approbation by the Rebbe’s father. He later gave it to the Rebbe.'],
['bk-kfar','Kfar Chabad','A Hebrew weekly published in Israel.'],
['bk-chumash','Chumash','The Five Books of the Torah, divided into weekly readings.'],
['bk-hayom','Hayom Yom','A daily calendar of Chassidic teachings. Beit Chabad has published Portuguese adaptations.'],
['bk-tanya-pt','Tanya em português','The Tanya with a Portuguese translation and explanatory notes.'],
['bk-igros','Igros Kodesh','Volumes of letters of the Lubavitcher Rebbe. Six of his letters hang on the study wall.'],
['bk-torat','Torat Menachem','A collection of the Rebbe’s talks and Chassidic discourses.']
]){C.shelfItems[k]={title,meta:'On the shelves',body:[text]};C.objects[k]=title}
Object.assign(C.objects,{clock:'The clock · São Paulo time',dictionary:'Portuguese dictionary',glasses:'Reading glasses · A blessing from the Rebbe','sit-north' :'Sit in the armchair by the desk','sit-south':'Sit in the far armchair','sit-sofa':'Sit on the sofa',emblem:'Beit Chabad emblem',scroll:'The Torah scroll',basket:'A basket of fruit',today:'Today · Hoje',other:'Other · Outros',elite:'Elite milk chocolate'});
const TITLES = {
  barmitzvah: 'the Bar Mitzvah letter', chana: 'the letters from Rebbetzin Chana', dollars: 'the hundred dollars', stamps: 'the airmail stamps', 'files-l': 'the files', 'files-r': 'the files',
  about: 'about Rabbi Alpern', albums: 'his story album', family: 'the family album', 'album-2': 'the Beit Chabad Central album',
  videos: 'the video library', wedding: 'the Sheva Brachos photograph', yael: 'the photograph of Mrs. Yael Alpern', rebbe: 'encounters with the Rebbe', 'rebbe-photos': 'the photographs with the Rebbe', timeline: 'the timeline', luach: 'the pocket luach',
  map: 'the route map', writings: 'his writings', archive: 'press and honours', letters: 'letters from Rio', blessings: 'the mashke and the cup',
  building: 'the model of Beit Chabad Central', tanyas: 'the 100 Tanyas', antarctica: 'Antarctica and Suriname', felicidade: 'Projeto Felicidade and Lev',
  esther: 'the portrait of Rebbetzin Esther', together: 'the photograph by the door', award: 'the globe on the console', 'bush-signed': 'the photograph with President Bush', 'oval-office': 'the Oval Office photograph', 'card-40': 'the card for forty years',
  'wall-letter-1': 'the letter for the new Chabad House', 'wall-letter-6': 'the letter for the multiple inauguration', 'decree-2': 'the decree naming Rua Chabad',
};

// ---------- small renderers ----------

function fig(id, todo) {
  const p = id ? C.photos[id] : null;
  const img = p && p.src ? `<img src="assets/photos/${esc(p.src)}" alt="${esc(plain(p.en))}" loading="lazy" data-photo="${esc(id)}" title="View full screen">` : '';
  const mount = `<div class="mount${img ? '' : ' empty'}${p?.tall ? ' tall' : ''}">${img || `<span>${'Photograph to come'}</span>`}</div>`;
  if (!p?.src) return '';
  const src = p.url ? `<span class="src">Source: ${ext(p.url, p.source)}</span>` : `<span class="src">${esc(p.source)}</span>`;
  return `<figure class="ph">${mount}<figcaption><span class="en">${fmt(p.en)}</span><span class="pt" lang="pt">${fmt(p.pt)}</span>${src}</figcaption></figure>`;
}

function quoteHTML(q) {
  if (!q) return '';
  const orig = q.he || q.yi || q.pt;
  const lang = q.he ? ' lang="yi" dir="rtl"' : q.yi ? ' lang="yi"' : q.pt ? ' lang="pt"' : '';
  return `<div class="quote">${orig ? `<p class="qo"${lang}>${esc(orig)}</p><p class="qe">“${esc(q.en)}”</p>` : `<p class="qo">“${esc(q.en)}”</p>`}</div>`;
}

// a film plays on the iMac from its own file in assets/video when we have one, otherwise from YouTube
const failedFilms=new Set();
const canPlay = v => !failedFilms.has(plain(v.title)) && !!(v.file || v.yt) && v.embed !== false;
function playOnScreen(i) {
  const v = C.videos[i];
  if (!canPlay(v)) return;
  if (location.hash !== '#videos') { pendingPlay = i; location.hash = 'videos'; return; }
  // on a phone the sheet steps down so the screen can be seen
  if (narrow()) { document.body.classList.add('film'); const [s, f] = frame(); study?.reframe(s, f); }
  if(flat){const target=$('.vid[data-i="'+i+'"]',panel);$('.flat-film')?.remove();const f=document.createElement('iframe');f.sandbox='allow-scripts allow-same-origin';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.src='https://www.youtube-nocookie.com/embed/'+[].concat(v.yt)[0];f.className='flat-film';f.title=v.title;f.allowFullscreen=true;target.prepend(f);target.scrollIntoView();document.body.classList.remove('film')}
  study?.play(v.file ? { file: v.file, vtt: v.vtt, lang: v.lang } : v.yt, plain(v.title));
  $$('.vid', panel).forEach(x => x.classList.toggle('playing', +x.dataset.i === i));
  const st = $('.vid-stop', panel); if (st) st.hidden = false;
}
let pendingPlay = -1;


const recordTitle=r=>r.head||r.title||r.who;
const recordHTML=(f,i)=>{
  const all=records[f],r=all[i];
  const by=[r.pub||r.by||r.where,r.date||r.year].filter(Boolean).join(' · ');
  return `${f===1?caseDisplay(i):""}<article class="cutting"><p class="meta">${esc(by)}</p><h3>${fmt(recordTitle(r))}</h3>
    ${r.quote?`<blockquote>“${esc(r.quote)}”</blockquote>`:''}
    ${(r.body||[r.note]).map(t=>`<p>${fmt(t)}</p>`).join('')}
    ${sourceButton(f,i)}
    ${f===1&&i===0?fig('city-hall'):f===0&&i===0?'<a class="look" href="#bk-derher">Find Derher on the shelf →</a>':''}
    </article>
    <nav class="shelf-turn" aria-label="Browse this folder"><button data-record="${(i+all.length-1)%all.length}" aria-label="Previous record">←</button><span>${i+1} / ${all.length}</span><button data-record="${(i+1)%all.length}" aria-label="Next record">→</button></nav>
    <div class="record-list">${all.map((a,j)=>`<button data-record="${j}" aria-current="${i===j}"><small>${esc(a.pub||a.year||a.where||'ALESP')}</small>${fmt(recordTitle(a))}</button>`).join('')}</div>`;
};
const R = {
  about: () => `<p class="meta">His study</p><h2>${esc(C.site.name)}</h2>${C.photos.portrait?.src ? fig('portrait') : ''}
    <p class="lede">${fmt(C.site.lede)}</p>
    <dl class="facts">${C.about.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${fmt(v)}</dd>`).join('')}</dl>
    ${C.about.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    <p><a class="btn primary" href="#tour">Take the tour of his life</a></p>`,

  videos: () => `<p class="meta">On the iMac</p><h2>Videos</h2><p>Choose a film to play on the iMac.</p><button class="btn small vid-stop" hidden>Stop film</button><p></p>
    ${C.videos.map((v, i) => !canPlay(v)?"":`<div class="vid" data-i="${i}"><div class="thumb"></div><div><h4>${fmt(v.title)}</h4><p>${fmt(v.text)}</p><p class="k">${esc(v.by)}${v.len ? ' · ' + esc(v.len) : ''}</p>${v.ytNote && canPlay(v) ? `<p class="k">${fmt(v.ytNote)}</p>` : ''}${v.yt && !canPlay(v) ? `<p class="k">Its owner lets it play only on YouTube itself, so it cannot play here.</p>` : ''}
      <p class="vid-act">${canPlay(v) ? `<button type="button" class="btn small primary" data-play="${i}">▶ Play on the iMac</button>` : ''}${v.summary ? ` <button type="button" class="btn small" data-view="video:${i}">Read the summary</button>` : ''}</p></div></div>`).join('')}`,

  rebbe: () => `<p class="meta">On the wall</p><h2>Encounters with the Rebbe</h2>${C.photos.rebbe.src ? fig('rebbe') : ''}
    <p><a class="btn primary" href="#rebbe-photos">${RP.photos.length} photographs with the Rebbe, 5749–5752 →</a></p>
    <p>From a telephone call to Worcester to a bottle of <em>mashke</em> in 770: the moments Rabbi Alpern has told about over the years.</p>
    <ul class="list">${C.encounters.map(e => `<li><b>${esc(e.when)}</b><span>${fmt(e.what)}</span></li>`).join('')}</ul>`,

  rebbePhotos: () => {
    const n = k => RP.photos.filter(p => p.who.includes(k)).length;
    const chips = [['', 'Everyone', RP.photos.length], ...Object.entries(RP.people).map(([k, v]) => [k, v.chip, n(k)])];
    const years = [...new Set(RP.photos.map(p => p.year))];
    return `<p class="meta">Beside the Rebbe's photograph · from the JEM archive</p><h2>With the Rebbe</h2>
    ${RP.intro.map(x => `<p>${fmt(x)}</p>`).join('')}
    <div class="rp-chips" role="group" aria-label="Whose photographs">${chips.map(([k, l, c], i) => `<button type="button" data-who="${k}" aria-pressed="${!i}">${esc(l)}<span>${c}</span></button>`).join('')}</div>
    ${years.map(y => `<section class="rp-year"><h3>${y}<span>${y - 3761}–${String(y - 3760).slice(2)}</span></h3><div class="rp-grid">${RP.photos.filter(p => p.year === y).map(p => `<button type="button" class="rp-th" data-rp="${p.id}" data-people="${p.who.join(' ')}" aria-label="${esc(rpWho(p))}, ${esc(p.heb)}"><img src="assets/photos/rebbe/${p.id}.jpg" alt="" loading="lazy" decoding="async"><span>${esc(p.heb.replace(/ \d{4}$/, ''))}</span></button>`).join('')}</div></section>`).join('')}
    <p class="src">Photographs from the archive of JEM (Jewish Educational Media), with its records of names, dates, places and photographers. JEM's marks are kept on every image.</p>`;
  },

  timeline: () => `<p class="meta">His life</p><h2>Timeline</h2><p>Ninety years, in Hebrew and civil dates.</p>
    <ul class="list tl">${C.timeline.map(([h, g, t]) => `<li><b>${esc(g)}<span class="h">${esc(h)}</span></b><span>${fmt(t)}</span></li>`).join('')}</ul>`,

  map: () => `<p class="meta">The map on the wall</p><h2>From Dokshitz to São Paulo</h2><p>The places are numbered in the order he came to them. Choose one to light it on the map, with its story beside it.</p>
    ${mapMarkup()}<ul class="list stops">${C.stops.map((s, i) => `<li data-s="${esc(s.id)}"><button type="button"><b>${i + 1} · ${esc(s.years)}</b><span><strong>${esc(s.name)}</strong><br>${fmt(s.text)}</span></button></li>`).join('')}</ul>`,

  writings: () => `<p class="meta">The bookcase</p><h2>On the shelves</h2>
    ${shelfDirectory()}
    <h3>Read the originals</h3>${editionsHTML()}
    <h3>Selected writings</h3>
    ${C.publications.map(p => `<div class="card"><span class="k">${esc(p.kind)}</span><h4>${fmt(p.title)}</h4><p class="pt" lang="pt">“${esc(p.pt)}”</p><p>${fmt(p.en)}</p><button type="button" class="btn small" data-view="pub:${C.publications.indexOf(p)}">Read here</button></div>`).join('')}
    <p class="src"></p>`,

  archive: (active=0) => `<p class="meta">From the console</p><h2>The archive</h2>
    <div class="folders">${['Press','Honours','Research'].map((v,i)=>`<button data-folder="${i}" aria-pressed="${i===active}">${v} · ${records[i].length}</button>`).join('')}</div>
    <div class="record">${recordHTML(active,0)}</div>`,
  sources: () => `<p class="meta">Sources</p><h2>Where this comes from</h2><p>${reconstruction}</p><p>Rabbi Alpern’s recollections in <em>Derher</em> and <em>My Encounter</em> inform the narrative. The photographs are credited individually. The 3D study uses Three.js and draws on earlier design work by yak1s.</p>
    <ul class="list">${C.sources.map(([t, u], i) => `<li><b>${i + 1}</b><span>${ext(u, t)}</span></li>`).join('')}</ul>`,
};

function story(key) {
  const s = C.stories[key];
  return `<p class="meta">${esc(s.meta)}</p><h2>${fmt(s.title)}</h2>${s.photo && C.photos[s.photo]?.src ? fig(s.photo) : ''}
    ${s.steps ? `<ol class="steps">${s.steps.map(([a, b]) => `<li><b>${esc(a)}</b><span>${fmt(b)}</span></li>`).join('')}</ol>` : ''}
    ${(s.body || []).map(p => `<p>${fmt(p)}</p>`).join('')}${moreHTML(key)}
    ${s.links ? `<p class="src">Source · ${s.links.map(l => esc(l.label)).join(' · ')}</p>` : ''}${s.see ? `<p><a class="look" href="#${esc(s.see[0])}">${esc(s.see[1])} →</a></p>` : ''}<p><a class="look" href="#read">Read his whole story →</a></p>`;
}

const listJoin = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0] || '';
function rpWho(p) {
  const ps = p.who.map(k => RP.people[k]);
  if (ps.length === 1) return ps[0].rel ? `${ps[0].name}, ${ps[0].rel}` : ps[0].name;
  if (p.who[0] === 'shabsi') return `${ps[0].name} with ${listJoin(ps.slice(1).map(x => `${x.rel} ${x.name}`))}`;
  return `${listJoin(ps.map(x => x.name))}, his ${listJoin(ps.map(x => x.rel.replace('his ', '')))}`;
}
function rpFilter(k) {
  $$('.rp-chips button', panel).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.who === k)));
  $$('.rp-th', panel).forEach(t => { t.hidden = !!k && !t.dataset.people.split(' ').includes(k); });
  $$('.rp-year', panel).forEach(sec => { sec.hidden = $$('.rp-th', sec).every(t => t.hidden); });
}

// "Complete details": where a short label has a fuller account in the reading version, it can be opened in place.
// Each entry names sections of the full story, optionally only their paragraphs that match.
const LONG = Object.fromEntries(C.longStory);
const MORE = {
  barmitzvah: [['Bedford and Dean']],
  pocket: [['A birthday audience', /birthday|Gittin|Hayom|vessel/]],
  dollars: [['Thirty-three days on the road', /Adar|dollar|farbrengen|Rebbe was/]],
  stamps: [['A school in Rio']], letters: [['A school in Rio']],
  wedding: [['A wedding in Crown Heights']],
  esther: [['A Majestosa Esther'], ['The Alpern family', /Esther|Kazen|sisters|four children/]],
  blessings: [['The first house', /Hodakov|mashke|bottles/]],
  building: [['The first house', /Garrini|mezuzah|number 60|Cahen|5737/], ['A 770 in São Paulo']],
  tanyas: [['Eighty-three becomes one hundred'], ['Thirty-three days on the road'], ['A press in East Germany']],
  antarctica: [['A call from Antarctica']],
  'decree-1': [['How a street received its name']], 'decree-2': [['How a street received its name']], 'decree-3': [['How a street received its name']],
  'wall-letter-1': [['A 770 in São Paulo', /Dedication|1979/]], 'wall-letter-6': [['The first house', /5737/], ['How a street received its name']],
  'rua-chabad': [['How a street received its name']],
};
function moreHTML(key) {
  const parts = (MORE[key] || []).map(([t, only]) => [t, (LONG[t] || []).filter(x => !only || only.test(x))]).filter(([, ps]) => ps.length);
  if (!parts.length) return '';
  return `<details class="more"><summary>Complete details</summary>${parts.map(([t, ps]) => `<h3>${esc(t)}</h3>${ps.map(x => `<p>${fmt(x)}</p>`).join('')}`).join('')}<p class="src">From the reading version · <a href="#read">Read his whole story →</a></p></details>`;
}
function photoHTML(key) {
  const p = C.photos[key];
  return `<p class="meta">On the wall</p><h2>${fmt(p.title || plain(p.en).replace(/\.$/, ''))}</h2>${fig(key)}<p><button type="button" class="btn small" data-photo="${esc(key)}">View full screen</button> <a class="look" href="#albums">Open the albums →</a></p>${moreHTML(key)}`;
}

// the Oval Office story, opened from either photograph
function presidentHTML(photo) {
  const s = C.stories.president, other = photo === 'bush-signed' ? ['oval-office', 'The delegation in the Oval Office'] : ['bush-signed', 'The signed photograph of the two of them'];
  return `<p class="meta">${esc(s.meta)}</p><h2>${fmt(s.title)}</h2>${fig(photo)}<p><button class="btn small" data-edition="bk-bcnews" data-p="18">Read his account in BC News · p. 18 →</button></p>${s.body.map(p => `<p>${fmt(p)}</p>`).join('')}${moreHTML('president')}
    <p class="src">Source · ${s.links.map(l => esc(l.label)).join(' · ')}</p><p><a class="look" href="#${other[0]}">${esc(other[1])} →</a></p>`;
}
// a framed letter or decree on the wall by the door
function docHTML(id) {
  const d = C.docs[id];
  return `<p class="meta">${esc(d.meta)}</p><h2>${fmt(d.title)}</h2>${fig(d.photo)}${d.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    <p><button type="button" class="btn small" data-photo="${esc(d.photo)}">View full screen</button></p>${moreHTML(id)}
    <p class="src">Identified from photographs of the office wall. Where a line cannot be read, we say so instead of guessing.</p>${d.see ? `<p><a class="look" href="#${esc(d.see[0])}">${esc(d.see[1])} →</a></p>` : ''}`;
}

function filesHTML(id) {
  return `<p class="meta">In the bottom drawer</p><h2>The files, ${id === 'files-l' ? 'A to L' : 'M to Z'}</h2><p>Choose a folder to follow one part of his work.</p><ul class="list">${C.files[id].map(([a, b, h]) => `<li><b>${esc(a)}</b><span><a href="#${esc(h)}">${esc(b)} →</a></span></li>`).join('')}</ul>`;
}

const OBJ = {
 collection:{render:()=>directory(study,OBJ,photoLabels())},
  about: { render: R.about }, videos: { render: R.videos }, rebbe: { render: R.rebbe }, timeline: { render: R.timeline },
  map: { render: R.map, after: () => study?.setMapStops(C.stops.map(s => s.id)) }, writings: { render: R.writings }, archive: { render: R.archive },
  wedding: { render: () => story('wedding') }, esther: { render: () => story('esther') }, award: { render: () => story('award') }, luach: { render: () => story('pocket') },
  'bush-signed': { render: () => presidentHTML('bush-signed') }, 'oval-office': { render: () => presidentHTML('oval-office') }, 'card-40': { render: () => story('card40') }, letters: { render: () => story('letters') }, blessings: { render: () => story('blessings') },
  building: { render: () => story('building') }, tanyas: { render: () => story('tanyas') }, antarctica: { render: () => story('antarctica') },
  felicidade: { render: () => story('felicidade') }, yael: { render: () => story('yael') }, together: { render: () => story('together') },
  barmitzvah: { render: () => story('barmitzvah') }, chana: { render: () => story('chana') }, dollars: { render: () => story('dollars') }, stamps: { render: () => story('stamps') },
  cabinet: { render: R.archive, view:'archive' }, 'rebbe-photos': { render: R.rebbePhotos, view: 'rebbe' }, 'files-l': { render: () => filesHTML('files-l') }, 'files-r': { render: () => filesHTML('files-r') },
  albums: { book: true }, family: { book: true }, 'album-2': { book: true },
};
for(const id of ['emblem','scroll','basket'])OBJ[id]={render:()=>`<p class="meta">Brooklyn · July 1961</p><h2>${farewell.title}</h2>${farewell.body.map(p=>'<p>'+fmt(p)+'</p>').join('')}<small>Rabbi Alpern’s account · JEM, The Missing Farewell</small>`};
for(const id of ['today','other'])OBJ[id]={render:()=>`<p class="meta">At his desk</p><h2>${id==='today'?'To do today':'For later'}</h2><p>${id==='today'?'Rabbi Alpern kept a separate tray for the papers he wanted to deal with that day.':'Rabbi Alpern put the papers that could wait in a second tray. That kept the day’s work together.'}</p>`};
Object.assign(C.objects,{memory:'Memórias do Coração',today:'To do today · Hoje',other:'For later · Outros',honours:'Honours',press:'Press and research',research:'Research',cabinet:'Project binders',elite:'Elite milk chocolate'});
OBJ.memory={render:()=>`<p class="meta">Projeto Lev · 2013</p><h2>Memórias do Coração</h2><p>When Projeto Lev volunteers visited elderly members of the community, they heard stories that might otherwise have stayed within a family. A selection appeared in this book for Beit Chabad’s fortieth anniversary.</p><button class="btn small" data-view="pub:7">Read about the book</button>`};
OBJ.press={render:()=>R.archive(0)};
OBJ.honours={render:()=>R.archive(1)};
OBJ.research={view:'press',render:()=>R.archive(2)};
OBJ.cabinet={render:()=>`<p class="meta">Project binders</p><h2>People and places</h2><div class="shelf-pick"><a href="#photo-congresso">Brazil’s shluchim</a><a href="#photo-suriname">Bar Mitzvah in Suriname</a><a href="#felicidade">Projeto Felicidade</a></div>`};
for(const [key,title,storyKey] of [['postcards','Airmail','stamps'],['anniversary','The fortieth anniversary','card40'],['distribution','Tanyas to give away','tanyas'],['copies','Tanyas in Brazil','tanyas'],['reserve','A l’chaim','blessings']]){
  C.objects[key]=title;OBJ[key]={render:()=>story(storyKey)};
}
for(const k of ['shabbat','candles']){
  C.objects[k]='Shabbat candles';
  OBJ[k]={render:()=>`<p class="meta">Before Shabbat</p><h2>Lighting time</h2><p>Shabbat begins at a different time each week. A pocket <em>luach</em> gives the local times for lighting candles throughout the year.</p><a href="#luach" class="look">Open the luach →</a>`};
}
C.objects.bulletins='BC News';OBJ.bulletins={render:()=>`<h2>BC News</h2>${editionsHTML('bk-bcnews')}`};
C.objects.prayers='Prayer books';OBJ.prayers={render:()=>`<h2>Prayer and blessings</h2>${editionsHTML('bk-bencaos')}`};
for (const id in C.docs) OBJ[id] = { render: () => docHTML(id) };
for(const [n,[title,render]] of [
 ['Correspondence · 1961–79',()=>story('letters')],
 ['The Tanya project · 1984',()=>story('dollars')],
 ['The White House · 2002',()=>presidentHTML('oval-office')],
 ['Press clippings',()=>R.archive(0)],
 ['Felicidade and Lev',()=>story('felicidade')],
 ['The conference of shluchim',()=>photoHTML('congresso')]
].entries()){C.objects['file'+n]=title;OBJ['file'+n]={render}}
let wearing=false;
function wear(on){
 if(wearing!==on)sound('glasses');
 wearing=on;study?.wear(on);
 $('.eyewear').hidden=$('.takeoff').hidden=!on;
 const b=$('[data-wear]');if(b)b.textContent=on?'Remove glasses':'Try on the glasses';
}
$('.takeoff').onclick=()=>wear(false);
OBJ.glasses={render:()=>`<p class="meta">The reading glasses</p><h2>On the last day of Pesach</h2>
<p>As a yeshiva student, Shabsi had suffered from persistent headaches for two months. On Acharon Shel Pesach, he went to receive <em>kos shel bracha</em>, wine from the Rebbe’s cup.</p>
<p>He recalled the intensity of the blessing the Rebbe gave him. The headaches stopped immediately. He found he could go outdoors without the glasses he had always worn.</p>
<button class="btn small" data-wear>${wearing?'Remove glasses':'Try on the glasses'}</button>${moreHTML('glasses')}
<p class="src">Rabbi Alpern’s recollection · A Chassidisher Derher, Elul 5779</p>`};
OBJ.clock={render:()=>`<p class="meta">The clock over the door · São Paulo time</p><h2>Other people’s time</h2>
<p>Rabbi Alpern has long cultivated respect for other people’s time.</p>
<p>Beit Chabad is known for it: the minyan starts on time.</p>`};
// The market: whatever you hoped to buy, two words were all you had.
const MARKET=[['Bread','pão'],['Milk','leite'],['Cheese','queijo'],['Eggs','ovos'],['Coffee','café'],['Bananas','banana'],['Water','água']];
const bag={banana:0,agua:0};let missed=0;
function bagText(){
 const b=bag.banana,a=bag.agua;
 if(!b&&!a)return 'Your bag is empty.';
 return 'In your bag: '+[b?b+(b>1?' bunches':' bunch')+' of bananas':'',a?a+(a>1?' bottles':' bottle')+' of water':''].filter(Boolean).join(' and ')+'.';
}
OBJ.dictionary={render:()=>`<p class="meta">In the top left drawer · Brazil, 1961</p><h2>Banana and água</h2>
<p>When the Alperns arrived in Brazil, Rabbi Alpern did not speak Portuguese. He learned it from the newspapers: every day he bought the daily papers and read them with a dictionary beside him.</p>
<p>At first he knew just two words, <em>banana</em> and <em>água</em>, water. So for a while, bananas and water were what he bought.</p>
<div class="market"><p><b>Go shopping with his two words</b></p><div class="market-items">${MARKET.map(([en,pt])=>`<button type="button" class="btn small" data-buy="${pt}">${en}</button>`).join('')}</div>
<p class="market-out" role="status" aria-live="polite"></p><p class="market-bag">${bagText()}</p></div>
<p class="src">The dictionary in the drawer is a reconstruction.</p>`};
function shop(pt){
 const out=$('.market-out',panel),en=MARKET.find(m=>m[1]===pt)[0];
 let msg,got;
 if(pt==='banana'){got='banana';msg='<em>Banana!</em> That one he knew.'}
 else if(pt==='água'){got='agua';msg='<em>Água!</em> That one he knew too.'}
 else{
   got=missed++%2?'agua':'banana';
   msg=`${en}? The word was still to come: <em>${pt}</em>. You point and smile, and go home with ${got==='banana'?'bananas':'water'}.`;
 }
 bag[got]++;
 sound(got==='agua'?'cup':'paper');
 if(out)out.innerHTML=msg;
 const bg=$('.market-bag',panel);if(bg)bg.textContent=bagText();
}
for(const [id,title,body] of [
 ['siddur','Siddur Tehillat Hashem','The Chabad prayer book. Its order of prayer follows the text established by Rabbi Shneur Zalman of Liadi.'],
 ['sichos','Likkutei Sichos','The Rebbe’s edited talks on the weekly Torah portion and the Jewish festivals.'],
 ['rambam','Mishneh Torah','The Rambam’s code of Jewish law. In 1984 the Rebbe launched a cycle of daily study of this work.'],
 ['magazines','Beis Moshiach','An English-language weekly from Crown Heights, with interviews and reports from Jewish communities abroad.'],
 ['tanya','Tanya · Hebrew','Rabbi Shneur Zalman’s foundational work of Chabad Chassidus. A volume from each of a hundred Brazilian towns went into the case across the room.']
]){
 const k='bk-'+id;Object.assign(C.shelfItems[k],{title,body:[body],sub:''});C.objects[k]=title;
}
const rows=[
 ['Top shelf','tanya tanya-pt siddur chumash hayom'],
 ['Fourth shelf','chabadnews corr tanya5744 felicidade trajetoria hag'],
 ['Middle shelf','memorias licoes minhaprece principio bencaos bcnews magazines kfar derher'],
 ['Second shelf','sichos igros rambam torat'],
 ['Bottom shelf','shas']
].map(([name,list])=>[name,list.split(' ').map(k=>'bk-'+k)]);
const books=rows.flatMap(r=>r[1]);
const colors=['#20364e','#73372b','#365548','#694834','#402c3f'];
const covers={'bk-bencaos':'0-001','bk-bcnews':'1-01','bk-principio':'3-001'};
function shelfDirectory(){
 return `<div class="shelf-dir"><label>Find a title <input type="search" placeholder="Search ${books.length} titles and sets" autocomplete="off"></label>
 ${rows.map(([name,keys])=>`<section><h3>${name}</h3>${keys.map(k=>{
  const b=C.shelfItems[k],j=books.indexOf(k);
  return `<a href="#${k}" style="--spine:${colors[j%5]}">${covers[k]?`<img alt="" src="read/${covers[k]}.webp">`:'<i></i>'}<span>${fmt(b.title)}</span><small>${covers[k]?'Read':'↗'}</small></a>`;
 }).join('')}</section>`).join('')}<p hidden>No matching titles</p></div>`;
}
function normalize(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
document.addEventListener('input',e=>{
 const dir=e.target.closest('.shelf-dir');if(!dir)return;
 for(const a of $$('a',dir))a.hidden=!normalize(a.querySelector('span').textContent).includes(normalize(e.target.value));
 for(const r of $$('section',dir))r.hidden=!r.querySelector('a:not([hidden])');
 $('p',dir).hidden=!!dir.querySelector('section:not([hidden])');
});
// a title taken down from the bookcase: its own page, a way to read it if the site has it, and the rest of the shelf
function shelfHTML(id) {
  const s = C.shelfItems[id], j=books.indexOf(id),prev=books[(j+books.length-1)%books.length],next=books[(j+1)%books.length];
  return `<p class="meta">The bookcase · ${esc(s.meta)}</p><h2>${fmt(s.title)}</h2>${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}
    ${s.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    ${['bk-bcnews','bk-bencaos','bk-principio'].includes(id)?editionsHTML(id):''}
    ${s.pub != null && id!=='bk-bcnews' ? `<p><button type="button" class="btn small" data-view="pub:${s.pub}">Read here</button></p>` : ''}
    ${s.see ? `<p><a class="look" href="#${esc(s.see[0])}">${esc(s.see[1])} →</a></p>` : ''}
    <nav class="shelf-turn"><a href="#${prev}" aria-label="Previous title">←</a><a href="#writings">All shelves · ${j+1} / ${books.length}</a><a href="#${next}" aria-label="Next title">→</a></nav>
    <a class="look" href="#${next}">Next · ${fmt(C.shelfItems[next].title)} →</a>`;
}
for (const id in C.shelfItems) { OBJ[id] = { render: () => shelfHTML(id) }; TITLES[id] = C.shelfItems[id].title.replace(/\*/g, ''); }

const earlyJourney=[
 ['Dokshitz','1936','Shabsi was born on 1 Elul. The town where his family lived is in present-day Belarus.'],
 ['Cincinnati','1940s','In Ohio, his father found work as a synagogue rabbi and shochet, a kosher slaughterer.'],
 ['Worcester','About 1947','His father took the same position at Bnei Yaakov Nusach Ari in Massachusetts. It was from here that Shabsi left for yeshiva.'],
 ['Brooklyn','1949–1961','He studied at Bedford and Dean, then at 770 Eastern Parkway. After their wedding, he and Esther shared an apartment in Crown Heights.'],
 ['Rio de Janeiro','1961','On 7 Av 5721, Shabsi and Esther arrived in Brazil as the Rebbe’s emissaries. Their first school had a little synagogue on the premises.'],
 ['São Paulo','About 1964','The Rebbe asked them to move to São Paulo, where Rabbi Alpern would spend a decade in Jewish schools before opening Beit Chabad.']
];
function journeyHTML(){
 return `<section class="journey"><h3>Trace the journey</h3><div>${earlyJourney.map(([name],i)=>`<button type="button" data-city="${i}" aria-pressed="false"><i>${i+1}</i>${name}</button>`).join('')}</div><p aria-live="polite" hidden></p></section>`;
}
function chapterHTML(i) {
  const ch=guide[i],n=guide.length;
  const extra=i===0&&!flat?'<button class="guide-map">Enlarge the map ↗</button>':
    ch.photo&&!flat?`<button data-photo="${esc(ch.photo)}"><img alt="" src="assets/photos/${esc(C.photos[ch.photo].src)}"><span>${esc(ch.action)}</span><span>↗</span></button>`:'';
  return `<div class="ch-top"><span>Stop ${i + 1} of ${n}</span><details class="tour-index"><summary>All stops ⌄</summary><div>${guide.map((c,k)=>`<a href="#chapter-${k+1}" ${k===i?'aria-current="step"':''}><span>${k+1}</span>${fmt(c.title)}</a>`).join('')}</div></details></div>
    <p class="ch-era">${esc(ch.era)}</p><h2>${fmt(ch.title)}</h2><p class="ch-date">${esc(ch.date)}</p>
    ${flat?(i===0?mapMarkup():fig(ch.photo||'portrait')):''}
    <div class="guide-story">${ch.body.map(p=>`<p>${fmt(p)}</p>`).join('')}</div>
    ${i===0?journeyHTML():""}
    ${quoteHTML(ch.quote)}${ch.credit?`<small>${esc(ch.credit)}</small>`:''}
    ${extra?`<div class="guide-extra">${extra}</div>`:''}
    ${i===n-1?`<div class="invitation"><h3>Stay a little longer</h3><p>The office is yours to explore. Try on the glasses beside the open Gemara, lift the telephone, or find the chocolate tucked away in a drawer.</p><a class="btn" href="#place-overview">Explore the office →</a></div>`:''}
    <nav class="ch-nav" aria-label="Tour"><button type="button" class="prev" ${i ? '' : 'disabled'}>← Back</button>
    <div class="dots">${guide.map((c, k) => `<button type="button" data-k="${k}" class="${k === i ? 'on' : k < i ? 'past' : ''}" aria-label="Stop ${k + 1}: ${esc(plain(c.title))}" title="${esc(c.era)} · ${esc(plain(c.title))}"></button>`).join('')}</div>
    <button type="button" class="next">${i < n - 1 ? 'Next →' : 'Explore →'}</button></nav>`;
}

// ---------- panel and camera framing ----------

function frame() {
  if (narrow()) return ['bottom', document.body.classList.contains('film') ? 0.36 : 0.56];
  return ['right', (Math.min(480, innerWidth * 0.42) + 32) / innerWidth];
}

function setOpen(on) {document.body.classList.toggle('panel-open',on);if(on)closePlaces()}

function openPanel(html) {
  closeBook(true);
  document.body.classList.remove('film');
  const backLabel = chapter>=0?'Leave tour ×':lastChapter>=0?'Back to the tour':'Close ×';
  $('.close', panel).innerHTML = `${backLabel} <kbd>Esc</kbd>`;
  pbody.innerHTML = html;
  panel.querySelector(':scope > .ch-nav')?.remove();
  const toolbar=pbody.querySelector('.ch-nav');
  if(toolbar)panel.append(toolbar);
  panel.hidden=false;panel.scrollTop=pbody.scrollTop=0;
  $('.close',panel).focus({preventScroll:true});
  $$('img[data-photo]',panel).forEach(x=>{x.tabIndex=0;x.setAttribute('role','button')});
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('open')));
  setOpen(true);
}
function closePanel() {
  if(wearing)wear(false);
  document.body.classList.remove('film');
  panel.classList.remove('open');
  setTimeout(() => { if (!panel.classList.contains('open')) panel.hidden = true; }, 600);
}

function back() {
  if (chapter < 0 && lastChapter >= 0) location.hash = 'chapter-' + (lastChapter + 1);
  else { lastChapter = -1; location.hash = ''; }
}

// ---------- albums ----------

// Every album keeps its own bookmark for this visit.
const albumCovers={
  albums:['portrait','early-speech','kinus-5748'],
  family:['wedding','haggadah','esther'],
  'album-2':['facade','city-hall','congresso']
};
const albumPhoto=s=>C.photos[s.photo]?.src?s.photo:null;
function leafImage(key,cls=''){
  return '<img class="'+cls+'" alt="" src="assets/photos/'+esc(C.photos[key].src)+'">';
}
function leftHTML(id,i){
  const a=C.albums[id];
  if(i<0)return `<div class="frontispiece">
    <div class="prints">${albumCovers[id].map(k=>leafImage(k)).join('')}</div>
    <div class="folio">${esc(C.site.name)} &nbsp; · &nbsp; ${Object.keys(albumCovers).indexOf(id)+1} / 3</div>
    <h2>${esc(a.title)}</h2><div class="subtitle">${esc(a.sub)}</div></div>`;
  const sp=a.spreads[i], key=albumPhoto(sp);
  if(!key)return `<div class="dateplate"><svg aria-hidden="true"><use href="#pages"/></svg><span>${esc(a.title)}</span><em>${fmt(sp.era)}</em></div>`;
  return fig(key)+'<button class="enlarge" data-photo="'+esc(key)+'">View photograph ↗</button>';
}
function rightHTML(id,i){
  const a=C.albums[id];
  if(i<0)return `<div class="folio">Contents &nbsp; · &nbsp; ${a.spreads.length} stories</div><ol class="toc">${a.spreads.map((sp,k)=>
    `<li><button data-k="${k}"><span>${String(k+1).padStart(2,'0')}</span><b>${fmt(sp.title)}</b>${albumPhoto(sp)?leafImage(sp.photo):'<i>›</i>'}</button></li>`).join('')}</ol>`;
  const sp=a.spreads[i];
  return `<article><div class="folio">${esc(a.title)}</div><h3>${fmt(sp.title)}</h3><div class="byline">${fmt(sp.era)}</div><p>${fmt(sp.text)}</p></article>`;
}
const bookmarks={};
function paintBook(){
  const a=C.albums[bk.id],n=a.spreads.length;
  $('.count',book).textContent=bk.i<0?'Contents':(bk.i+1)+' / '+n;
  $('.prev',book).disabled=bk.i<0;$('.next',book).textContent=bk.i<0?'Begin →':bk.i===n-1?'Finish ✓':'Next →';
  $('.index-jump',book).hidden=bk.i<0;
  $('.book',book).style.setProperty('--progress',(bk.i+1)/n);
  const spread=$('.spread',book),pl=$('.pl',book),pr=$('.pr',book);
  spread.classList.toggle('cover',bk.i<0);
  pl.innerHTML=leftHTML(bk.id,bk.i);pr.innerHTML=rightHTML(bk.id,bk.i);
  pl.scrollTop=pr.scrollTop=spread.scrollTop=0;
  const pic=pl.querySelector('[data-photo]');
  if(pic){pic.tabIndex=0;pic.setAttribute('role','button');pic.loading='eager'}
  if(bk.i>=0)bookmarks[bk.id]=bk.i;
}
function turn(to){
  if(to< -1||to>=C.albums[bk.id].spreads.length||to===bk.i)return;
  sound('page');const forward=to>bk.i,spread=$('.spread',book);
  spread.querySelectorAll('.leaf').forEach(el=>el.remove());
  const animate=!reduced&&!narrow(),old=animate?$(forward?'.pr':'.pl',spread).cloneNode(true):null;
  bk.i=to;paintBook();
  if(animate){
    const leaf=document.createElement('div');leaf.className='leaf'+(forward?'':' bwd');leaf.inert=true;
    const next=$(forward?'.pl':'.pr',spread).cloneNode(true);next.classList.add('back');
    leaf.append(old,next);spread.append(leaf);
    // Each face stays right-reading, even on browsers that flatten nested 3D layers.
    const motion={duration:410,easing:'cubic-bezier(.35,.12,.32,1)',fill:'both'};
    const out=leaf.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)',offset:.49},{transform:'scaleX(0)'}],motion);
    const arriving=document.createElement('div');arriving.className='leaf'+(forward?' bwd':'');arriving.inert=true;
    next.classList.remove('back');arriving.append(next);spread.append(arriving);
    const into=arriving.animate([{transform:'scaleX(0)'},{transform:'scaleX(0)',offset:.49},{transform:'scaleX(1)'}],motion);
    out.onfinish=()=>leaf.remove();into.onfinish=()=>arriving.remove();
  }else if(!reduced)spread.animate([{opacity:.5,transform:'translateX('+(forward?18:-18)+'px)'},{opacity:1,transform:'none'}],{duration:235});
}
function openBook(id){
  sound('page');
  const already=book.classList.contains('open');
  bk.id=id;bk.i=bookmarks[id]??-1;
  $('.book',book).dataset.c=C.albums[id].color;
  $$('.book-tabs [data-a]',book).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.a===id)));
  clearTimeout(bookTimer);book.hidden=false;setOpen(true);
  $('.leaf',book)?.remove();paintBook();book.classList.add('open');
  if(!reduced)$('.book',book).animate([{transform:already?'translateY(8px)':'perspective(1400px) rotateX(9deg) scale(.92)',opacity:.5},{transform:'none',opacity:1}],{duration:365,easing:'ease-out'});
  if(!already)$('.close',book).focus({preventScroll:true});
}
function closeBook(quick){
  clearTimeout(bookTimer);book.classList.remove('open');
  bookTimer=setTimeout(()=>{if(!book.classList.contains('open'))book.hidden=true},quick?0:260);
}
let swipeStart=null,swipedAt=-1000;
const spreadEl=$('.spread',book);
spreadEl.addEventListener('touchstart',e=>{swipeStart=e.touches.length===1?e.touches[0]:null},{passive:true});
spreadEl.addEventListener('touchend',e=>{
  if(!swipeStart)return;
  const d=e.changedTouches[0],x=d.clientX-swipeStart.clientX,y=d.clientY-swipeStart.clientY;swipeStart=null;
  if(Math.abs(x)>52&&Math.abs(x)>Math.abs(y)*1.6){swipedAt=performance.now();turn(bk.i+(x<0?1:-1))}
},{passive:true});
book.addEventListener('click',e=>{if(performance.now()-swipedAt<310){e.preventDefault();e.stopImmediatePropagation()}},true);

// ---------- views ----------

let pickedId=null;
function showObject(id) {
  const local=id===pickedId;pickedId=null;
  if(id==='glasses')wear(true);
  if(id.startsWith('bk-')||id==='dictionary')sound('page');
  if(id==='antarctica')sound('phone');
  if(id==='felicidade')sound('box');
  chapter = -1; firstHome = false;
  study?.setScreen(null);
  study?.setMapStops(null);
  if(OBJ[id].book){
    closePanel();closeBook(false);setOpen(false);
    if(!study||reduced){study?.focus(id,'none',0,'visit');openBook(id);return}
    sound('paper');
    study.focus(id,'none',0,'visit');
    study.arrived(()=>setTimeout(()=>{if(location.hash==='#'+id)openBook(id)},160));
    return;
  }
  if(!/^(bk-|glasses|felicidade|antarctica|collection|dictionary)/.test(id)){
    sound(/^(photo-|yael|together|esther|wedding|rebbe|award|bush-|oval-|decree-|wall-)/.test(id)?'frame':/^(blessings|reserve|honours|basket|scroll|emblem)/.test(id)?'cup':id==='videos'?'click':'paper')
  }
  const [side, frac] = frame();
  study?.focus(OBJ[id].view || id,side,frac,local?'local':'visit');
  openPanel(OBJ[id].render());
  OBJ[id].after?.();
  if(id==='map')refreshMap(null);
  if (id === 'videos' && pendingPlay >= 0) { const i = pendingPlay; pendingPlay = -1; setTimeout(() => playOnScreen(i), 60); }
}

function showSources() {
  chapter = -1;
  const [side, frac] = frame();
  study?.focus('sources',side,frac,'read');
  openPanel(R.sources());
}

function showChapter(i) {
  chapter = i; lastChapter = i; sessionStorage.setItem('studyTourLife',i); firstHome = false;
  const ch = guide[i];
  if(ch.object==='antarctica')sound('phone');
  if(ch.object==='felicidade')sound('box');
  const [side, frac] = frame();
  study?.focus(ch.object,side,frac,'tour',i);
  study?.setMapStops(ch.stops || null);
  study?.setScreen({ era: ch.era, title: plain(ch.title) });
  openPanel(chapterHTML(i));if(!i&&flat)refreshMap(ch.stops);
}

function goHome() {
  chapter = -1;
  closePanel(); closeBook(false); setOpen(false);
  study?.setScreen(null); study?.setMapStops(null);
  study?.home('none', 0, firstHome ? 3.2 : 1.5);
  firstHome = false;
}

function setNav(h) {
  const key = /^chapter-|^tour$/.test(h) ? 'tour' : (h === 'family' || h === 'album-2') ? 'albums' : h;
  $$('.nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.r === key) || a.removeAttribute('aria-current'));
  $$('.nav a').forEach(a => { if (a.dataset.r === key) a.setAttribute('aria-current', 'page'); });
}

function route() {
  document.querySelector("dialog[open]")?.close();
  const h = decodeURIComponent(location.hash.slice(1));
  // leaving the glasses' page puts the glasses back down
  if(wearing&&h!=='glasses')wear(false);
  closePlaces();
  setNav(h);
  if (h === 'read') return showRead();
  hideRead();
  if(!entered&&ready&&(h||document.body.classList.contains('was-reading'))){enter(false);return}
  if (!entered) return;
  if(h && ['map','chapter-1','tour'].includes(h))document.body.classList.add('map-active');else document.body.classList.remove('map-active');
  tag.hidden = true;
  if(h==='tour') return showChapter(0);
  const m = /^chapter-(\d+)$/.exec(h);
  if (m) return showChapter(Math.max(0, Math.min(guide.length - 1, +m[1] - 1)));
  $('.browse').hidden=h!=='place-shelves';
  if(h.startsWith('place-')){if(chapter===guide.length-1)sessionStorage.removeItem('studyTourLife');lastChapter=chapter=-1;firstHome=false;closePanel();closeBook(true);setOpen(false);study?.go(h.slice(6));return}
  if (h === 'sources') return showSources();
  if(h==='elite'&&study){
    closeBook(true);closePanel();setOpen(false);
    history.replaceState(null,'',location.pathname+location.search);
    study.openDrawer('drawer-r2');return
  }
  if (/^photo-/.test(h) && C.photos[h.slice(6)]?.src && !OBJ[h]) OBJ[h] = { render: () => photoHTML(h.slice(6)) };
  if (OBJ[h]) return showObject(h);
  lastChapter = -1;
  goHome();
}

// ---------- reading version ----------

function buildRead() {
  const fullAccount = C.longStory.map(([title,paras],i)=>`<h3>${esc(title)}</h3>${paras.map(x=>`<p>${fmt(x)}</p>`).join('')}`).join('');
  const sec = [['r-life', 'His life'], ['r-rebbe', 'The Rebbe'], ['r-writings', 'Writings'], ['r-press', 'Press and honours'], ['r-videos', 'Videos'], ['r-time', 'Timeline'], ['r-sources', 'Sources']];
  read.innerHTML = `<div class="r-top"><b>${esc(C.site.name)}</b><a href="#">Enter the study</a></div>
  <div class="r-wrap">
    <header class="r-head"><h1>${esc(C.site.name)}</h1><p class="r-lede">${fmt(C.site.lede)}</p></header>
    <nav class="scroll" aria-label="Sections">${sec.map(([id, t]) => `<a href="#read" data-go="${id}">${esc(t)}</a>`).join('')}</nav>
    <h2 id="r-life">His life</h2>${fullAccount}
    <h2 id="r-rebbe">Encounters with the Rebbe</h2><p><a href="#rebbe-photos">${RP.photos.length} photographs of the family with the Rebbe, 5749–5752 →</a></p>

    <h2 id="r-writings">Writings</h2>${editionsHTML()}<ul>${C.publications.map(p => `<li>${ext(p.url, p.title)} (${esc(p.kind)}). ${fmt(p.en)}</li>`).join('')}</ul>
    <h2 id="r-press">Press and honours</h2><ul>${C.honors.map(h => `<li><strong>${fmt(h.title)}</strong>${h.year ? ' (' + esc(h.year) + ')' : ''}, ${esc(h.by)}. ${fmt(h.note)}</li>`).join('')}</ul>
    <ul>${C.press.map(p => `<li>${ext(p.url, p.pub)}${p.date ? ', ' + esc(p.date) : ''}: ${fmt(p.head)}. ${fmt(p.note)}</li>`).join('')}</ul>
    <h2 id="r-videos">Videos</h2><ul>${C.videos.filter(canPlay).map(v => `<li>${ext(v.url, v.title)} (${esc(v.by)}). ${fmt(v.text)}</li>`).join('')}</ul>
    <h2 id="r-time">Timeline</h2><table><tbody>${C.timeline.map(([h, g, t]) => `<tr><td>${esc(g)}<br>${esc(h)}</td><td>${fmt(t)}</td></tr>`).join('')}</tbody></table>
    <h2 id="r-sources">Sources</h2><p>${reconstruction}</p><ol>${C.sources.map(([t, u]) => `<li>${ext(u, t)}</li>`).join('')}</ol>
  </div>`;
}
function showRead() {
  if(!read.firstElementChild)buildRead();
  document.body.classList.add('reading','was-reading');
  read.hidden = false; loader.classList.add('gone');
  closePanel(); closeBook(true);
  study?.stop();read.scrollTop=0;read.querySelector("a").focus({preventScroll:true});
}
function hideRead() {
  if (!document.body.classList.contains('reading')) return;
  document.body.classList.remove('reading');
  read.hidden = true;
  if (!entered) loader.classList.remove('gone');
}

// ---------- loading ----------

const lifeYears=[
 [1936,'Born in Dokshitz'],[1940,'The family escapes to America','c. 1940'],
 [1947,'A new home in Worcester','c. 1947'],[1949,'Bar Mitzvah in Brooklyn'],
 [1955,'Studying at 770 Eastern Parkway','1954–55'],[1960,'Marriage to Esther Kazen'],
 [1961,'Arrival in Rio de Janeiro'],[1964,'Teaching in São Paulo','c. 1964'],
 [1973,'The first Beit Chabad house'],[1976,'Rua Chabad gets its name'],
 [1977,'Synagogue, mikveh and library open'],[1984,'A hundred towns in 33 days'],
 [1990,'A Tanya from the Rebbe'],[2001,'Projeto Felicidade begins'],[2002,'The 770-style building opens'],
 [2006,'Yael Alpern founds Projeto Lev'],[2011,'Fifty years in Brazil'],
 [2018,'Projeto Felicidade honoured'],[2026,'Rabbi Alpern turns ninety']
];
let shown=-1,shownLoad=0,targetLoad=0,loadTick=0;
function setLoad(f){
 targetLoad=Math.max(targetLoad,f);
 if(f>=1){cancelAnimationFrame(loadTick);paintLoad(1);return}
 if(!loadTick)loadTick=requestAnimationFrame(advanceLoad);
}
function advanceLoad(){
 loadTick=0;
 if(flat||ready)return;
 shownLoad=Math.min(targetLoad,shownLoad+.0075);
 paintLoad(shownLoad);
 if(shownLoad<targetLoad)loadTick=requestAnimationFrame(advanceLoad);
}
function paintLoad(f) {
  const pct=+(f*100).toFixed(2);
  $('.load-bar span').style.width=pct+'%';
  $('.load-bar').setAttribute('aria-valuenow',String(pct));
  const idx=Math.min(lifeYears.length-1,Math.floor(f*(lifeYears.length-1)));
  if(idx===shown)return;
  shown=idx;
  const [year,story,yr]=lifeYears[idx];
  $('.load-label').innerHTML='<b>'+esc(yr||year)+'</b> · '+esc(story);
  $('.load-bar').setAttribute('aria-valuetext',(yr||year)+' · '+story);
}
function failLoad(msg) {
 flat=true;$('#flat').hidden=false;$('#scene').hidden=true;
 $('.hint').innerHTML='Photograph view · Choose a marker or use the collection menu';
 const make=(x,y,key,title)=>`<a class="spot" style="left:${x}%;top:${y}%" aria-label="${title}" href="#${key}">+</a>`;
 $('#flat').innerHTML=make(31,38,'wall-letter-1','A letter from the Rebbe')+make(54,36,'scroll','Windows')+make(22,59,'writings','Bookcase')+make(74,56,'videos','Films')+make(52,70,'collection','Object directory');
 nav3d.innerHTML='<div class="n-places">'+Object.entries({'collection':'Objects','map':'Map','rebbe-photos':'With the Rebbe','family':'Family','sources':'Sources'}).map(([k,t])=>`<a class="btn small" href="#${k}">${t}</a>`).join('')+'</div>';
 $('.load-bar').hidden=true;$('.load-label').textContent='3D unavailable on this device · Open the illustrated visit';
 finishBoot();
}
function finishBoot(){
 ready=true;
 for(const b of $$('.load-actions button')){b.disabled=false;b.setAttribute('aria-disabled','false')}
 if(!flat)$('#progress').classList.add('ready');
 if(pendingEntry!==null)enter(pendingEntry);
 else if(location.hash.length>1&&location.hash!=='#read')enter(false);
}
function onHover(id, label, x, y) {
  if (!id || !label || !entered || document.body.classList.contains('reading') || !book.hidden || !panel.hidden || narrow()) { tag.hidden = true; return; }
  if (tag.textContent !== label) tag.textContent = label;
  tag.hidden = false;
  const w = tag.offsetWidth;
  tag.style.transform = `translate(${Math.min(x + 20, innerWidth - w - 12)}px, ${Math.min(y + 18, innerHeight - 50)}px)`;
}

function enter(tour) {
  if(entered)return;
  if(!ready){pendingEntry=tour;$('.years span').textContent=tour?'Your tour · 90 years':'Your visit · 90 years';$('.load-actions').setAttribute('aria-busy','true');return}
  entered = true;setTimeout(()=>document.body.classList.add('hint-done'),10000);
  $('.bar a').focus({preventScroll:true}); $('.bar a').blur();
  if(!tour&&!location.hash&&study&&!reduced&&typeof loader.animate==='function'){
    const img=$('.print img',loader),r=img.getBoundingClientRect();
    const box=study.portraitStart();
    const clone=img.cloneNode();
    clone.setAttribute('aria-hidden','true');
    Object.assign(clone.style,{position:'fixed',pointerEvents:'none',zIndex:'50',width:r.width+'px',height:r.height+'px',top:r.top+'px',left:r.left+'px',objectFit:'cover'});
    document.body.appendChild(clone);img.style.opacity=0;
    loader.classList.add('gone');
    const transform='translate('+(innerWidth/2-r.left-r.width/2)+'px,'+(innerHeight/2-r.top-r.height/2)+'px) scale('+box.w/r.width+','+box.h/r.height+')';
    const motion=clone.animate([
      {transform:'none',opacity:1},
      {transform,opacity:1,offset:.77},
      {transform,opacity:0}
    ],{duration:1040,easing:'cubic-bezier(.48,.03,.21,1)',fill:'forwards'});
    motion.finished.catch(()=>{}).then(()=>{
      clone.remove();nav3d.hidden=false;
      if(!location.hash&&study.atPortrait())goHome();
    });
    return;
  }
  loader.classList.add('gone');
  nav3d.hidden = false;
  if (tour && location.hash !== '#tour') location.hash = 'tour';
  else route();
}

function photoLabels() {
  const out = {};
  for (const [k, p] of Object.entries(C.photos)) { if (!p.src||k==='officeWall'||k==='officeCorner') continue; let t = p.title || plain(p.en).replace(/\s*\(.*?\)/g, '').split(/[.;:]/)[0]; if (t.length > 58) t = t.slice(0, 56).replace(/\s+\S*$/, '') + '…'; out['photo-' + k] = 'Photograph · ' + t; }
  return out;
}

// ---------- the in-site viewer: films and writings open here ----------
const viewer = document.createElement('div');
viewer.id = 'viewer'; viewer.hidden = true; viewer.setAttribute('role', 'dialog'); viewer.setAttribute('aria-modal', 'true');
document.body.append(viewer);
function openViewer(kind, i) {
  let html = '';
  if (kind === 'video') {
    const v = C.videos[i];
    const media = v.file ? `<video controls playsinline preload="metadata" src="assets/video/${esc(v.file)}"${v.still && C.photos[v.still]?.src ? ` poster="assets/photos/${esc(C.photos[v.still].src)}"` : ''}>${v.vtt ? `<track kind="captions" src="assets/video/${esc(v.vtt)}" srclang="${esc(v.lang || 'en')}" label="Captions">` : ''}</video>` : '';
    html = `<p class="meta">${v.file ? 'Film' : 'Film summary'} · ${esc(v.by)}${v.len ? ' · ' + esc(v.len) : ''}</p><h2>${fmt(v.title)}</h2>${media}
      ${(v.summary || [v.text]).map(p => `<p>${fmt(p)}</p>`).join('')}
      ${v.file ? '' : `<p class="src">What the film tells, in our own words. Film: ${esc(v.by)}.</p>`}${canPlay(v) ? `<p><button type="button" class="btn small primary" data-play="${i}">▶ Play on the iMac</button></p>` : ''}`;
  } else if (kind === 'pub') {
    const p = C.publications[i];
    html = `<p class="meta">${esc(p.kind)}</p><h2>${fmt(p.title)}</h2><p class="pt" lang="pt">“${esc(p.pt)}”</p>${(p.body || [p.en]).map(x => `<p>${fmt(x)}</p>`).join('')}<p class="src">By Rabbi Shabsi Alpern · Beit Chabad do Brasil</p>`;
  } else if (kind === 'press') {
    const p = C.press[i];
    html = `<p class="meta">${esc(p.pub)}${p.date ? ' · ' + esc(p.date) : ''}</p><h2>${fmt(p.head)}</h2>${p.quote ? `<blockquote>“${esc(p.quote)}”</blockquote>` : ''}${(p.body || [p.note]).map(x => `<p>${fmt(x)}</p>`).join('')}<p class="src">${esc(p.pub)}${p.date ? ', ' + esc(p.date) : ''}</p>`;
  }
  viewer.innerHTML = `<div class="v-card"><button type="button" class="v-close">Close <kbd>Esc</kbd></button><div class="v-body">${html}</div></div>`;
  viewer.hidden = false;
  requestAnimationFrame(() => viewer.classList.add('open'));
  $('.v-close', viewer).focus({ preventScroll: true });
}
// ---------- full-screen photographs ----------
const lightbox = document.createElement('div');
lightbox.id = 'lightbox'; lightbox.hidden = true; lightbox.setAttribute('role', 'dialog'); lightbox.setAttribute('aria-modal', 'true');
document.body.append(lightbox);
let lbSize = null;
addEventListener('resize', () => { if (!lightbox.hidden) lbSize?.(); });
let gal = null, swipe = null, swiped = false;
function rpCaption(p, n, N) {
  const same = [...new Set(RP.photos.filter(q => q.heb === p.heb && q.id !== p.id).flatMap(q => q.who).filter(k => !p.who.includes(k)))].map(k => RP.people[k].chip);
  return `<span class="en">${fmt(rpWho(p))}</span><span class="ev">${fmt(p.event)}</span><span class="pt" lang="pt">${fmt(p.eventPt)}</span>
    <span class="notes"><b>${esc(p.heb)}</b> · ${esc(p.greg)} · ${esc(p.place)}</span>${p.note ? `<span class="notes">${fmt(p.note)}</span>` : ''}${same.length ? `<span class="notes">JEM also photographed ${esc(listJoin(same))} with the Rebbe that day.</span>` : ''}
    <span class="src">Photo: ${esc(p.by)} · JEM (Jewish Educational Media) ${esc(p.id)} · ${n} of ${N}</span>`;
}
function showGal() {
  const { list, i } = gal, p = list[i];
  lightbox.classList.add('gallery');
  lightbox.innerHTML = `<button type="button" class="lb-close">Close <kbd>Esc</kbd></button>
    <button type="button" class="lb-nav lb-prev" aria-label="Previous photograph"${i ? '' : ' disabled'}>‹</button><button type="button" class="lb-nav lb-next" aria-label="Next photograph"${i < list.length - 1 ? '' : ' disabled'}>›</button>
    <figure><img src="assets/photos/rebbe/${p.id}.jpg" alt="${esc(rpWho(p))}"><figcaption>${rpCaption(p, i + 1, list.length)}</figcaption></figure>`;
  const img = $('img', lightbox), cap = $('figcaption', lightbox);
  const size = () => {
    const cs = getComputedStyle(lightbox), padV = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const k = Math.max(0.1, Math.min((innerWidth - (narrow() ? 20 : 150)) / p.w, (innerHeight - padV - cap.offsetHeight - 14) / p.h, 1));
    img.style.width = Math.round(p.w * k) + 'px'; img.style.height = Math.round(p.h * k) + 'px';
  };
  const first = lightbox.hidden;
  lightbox.hidden = false; // measure the caption only once it is laid out
  lbSize = size; size();
  // the thumbnail shows at once; the full photograph replaces it when it arrives
  const full = new Image();
  full.onload = () => { if (gal && gal.list[gal.i] === p) img.src = full.src; };
  full.src = `assets/photos/rebbe/${p.id}.jpg`;
  if (list[i + 1]) new Image().src = `assets/photos/rebbe/${list[i + 1].id}.jpg`;
  if (first) { requestAnimationFrame(() => lightbox.classList.add('open')); $('.lb-close', lightbox).focus({ preventScroll: true }); }
}
function openGallery(list, i) { if (!list.length) return; gal = { list, i: Math.max(0, i) }; showGal(); }
function stepGal(d) {
  if (!gal) return;
  const j = gal.i + d; if (j < 0 || j >= gal.list.length) return;
  gal.i = j; showGal(); $(d > 0 ? '.lb-next' : '.lb-prev', lightbox)?.focus({ preventScroll: true });
}
function openPhoto(id) {
  const p = C.photos[id]; if (!p?.src) return;
  gal = null; lightbox.classList.remove('gallery');
  lightbox.innerHTML = `<button type="button" class="lb-close">Close <kbd>Esc</kbd></button>
    <figure><img src="assets/photos/${esc(p.src)}" alt="${esc(plain(p.en))}"><figcaption><span class="en">${fmt(p.en)}</span><span class="pt" lang="pt">${fmt(p.pt)}</span><span class="src">${esc(p.source || '')}</span></figcaption></figure>`;
  const img = $('img', lightbox);
  // never stretch a photograph far past the detail it holds
  const size = () => {
    const nw = img.naturalWidth, nh = img.naturalHeight; if (!nw) return;
    const k = Math.min((innerWidth - 40) / nw, (innerHeight - 190) / nh, 1);
    img.style.width = Math.round(nw * k) + 'px'; img.style.height = Math.round(nh * k) + 'px';
  };
  lbSize = size;
  img.complete ? size() : img.addEventListener('load', size, { once: true });
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('open'));
  $('.lb-close', lightbox).focus({ preventScroll: true });
}
function closePhoto() {
  gal = null;
  lightbox.classList.remove('open');
  setTimeout(() => { if (!lightbox.classList.contains('open')) { lightbox.hidden = true; lightbox.innerHTML = ''; lightbox.classList.remove('gallery'); } }, 250);
}
lightbox.addEventListener('click', e => {
  if (swiped) { swiped = false; return; }
  const nav = e.target.closest('.lb-nav');
  if (nav) return stepGal(nav.classList.contains('lb-next') ? 1 : -1);
  if (e.target.closest('figcaption') || (gal && e.target.tagName === 'IMG')) return;
  closePhoto();
});
// swipe left and right through a set of photographs
lightbox.addEventListener('pointerdown', e => { swipe = gal && e.isPrimary ? { x: e.clientX, y: e.clientY } : null; });
lightbox.addEventListener('pointerup', e => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) { swiped = true; stepGal(dx < 0 ? 1 : -1); setTimeout(() => { swiped = false; }, 400); }
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-photo]');
  if (!t || lightbox.contains(t)) return;
  e.preventDefault(); openPhoto(t.dataset.photo);
});

function closeViewer() {
  viewer.classList.remove('open');
  $('video', viewer)?.pause();
  setTimeout(() => { if (!viewer.classList.contains('open')) { viewer.hidden = true; viewer.innerHTML = ''; } }, 300);
}
viewer.addEventListener('click', e => { if (e.target === viewer || e.target.closest('.v-close')) closeViewer(); });
document.addEventListener('click', e => {
  const p = e.target.closest('[data-play]');
  if (p) { if (!viewer.hidden) closeViewer(); playOnScreen(+p.dataset.play); return; }
  const b = e.target.closest('[data-view]');
  if (!b) return;
  const [kind, i] = b.dataset.view.split(':');
  openViewer(kind, +i);
});

async function boot() {
  const engine=import('./scene.js');engine.catch(()=>{});
  // Prioritise the room. The archive and long reading view can load as needed.
  const preload=src=>{const img=new Image();img.src=src};
  ['elite.png','pushka.jpg','read/1-01.webp','read/0-001.webp','read/3-001.webp'].forEach(preload);
  for(const {src} of Object.values(C.photos))if(src&&!src.startsWith('rebbe/')&&!src.startsWith('../'))preload('assets/photos/'+src);
  route();
  const gl = (() => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } })();
  if (!gl) return failLoad('This browser cannot draw the 3D study.');
  setLoad(0.04, 'Setting out the type…');
  try {
    await Promise.race([
      Promise.all(['700 20px "Frank Ruhl Libre"', '500 20px "Instrument Sans"', '700 20px "Caveat"', '400 20px "Source Serif 4"'].map(f => document.fonts.load(f))),
      new Promise(r => setTimeout(r, 3000)),
    ]);
  } catch { /* fonts are optional */ }
  setLoad(0.1, 'Loading the 3D engine…');
  let mod;
  try { mod = await engine; } catch (e) { console.error(e.stack); return failLoad('The 3D engine could not load.'); }
  try {
    study = await mod.createStudy($('#scene'), {
      onSweet:label=>{
        const b=$('.inside [data-sweet]');if(b)b.textContent=label;
        tag.hidden=true;
      },
      onFilmError:title=>{
        failedFilms.add(title);document.body.classList.remove('film');
        if(location.hash==='#videos'){
          openPanel(R.videos());study?.reframe(...frame());
          const note=document.createElement('p');note.setAttribute('role','status');
          note.textContent='Playback stopped. This film is unavailable here.';pbody.querySelector('h2').after(note);
        }
      },
      onProgress: (f, l) => setLoad(0.12 + f * 0.86, l + '…'),
      photos: C.photos, labels: { ...C.objects, ...photoLabels() }, loop: C.screenLoop, stops: C.stops, reduced, files: C.files,
      canMove: () => entered && !document.querySelector("dialog[open]") && !document.body.classList.contains('reading') && book.hidden && viewer.hidden && lightbox.hidden,
      arrowsFree: () => chapter < 0 && book.hidden && lightbox.hidden,
    });
  } catch (e) { console.error(e.stack); return failLoad('The 3D study could not start on this device.'); }
  study.onHover(onHover);
  study.onPick((id,next) => {
    if (id) {pickedId=id; location.hash=id;return true}
    if(panel.classList.contains('open')||book.classList.contains('open')){
      if(next===location.hash.slice(1))return true;
      if(!next||chapter>=0){back();return true}
    }
    return false;
  });
  study.onToggle(() => { if (location.hash.length > 1) { history.replaceState(null, '', location.pathname + location.search); chapter = -1; lastChapter = -1; closePanel(); closeBook(true); setOpen(false); } });
  study.onNav(updNav);
  study.start();
  setLoad(1, 'The study is ready.');
  $('.load-actions').hidden = false;
  finishBoot();
}

// ---------- moving around: places and the way back ----------
const PLACE_NAMES = { overview: 'Overview', desk:'Desk',chair:'His chair',letters:'Letters',windows:'Windows',sofa:'Sofa',shelves:'Bookcase',front:'Front wall',gallery:'Models',corner:'Corner',door:'Door',wide:'Whole room' };
const nav3d = document.createElement('nav');
nav3d.className = 'nav3d'; nav3d.setAttribute('aria-label', 'Move around the study'); nav3d.hidden = true;
nav3d.innerHTML = `<button type="button" class="n-back" disabled aria-label="Back">← Back</button><div class="n-places">${Object.entries(PLACE_NAMES).map(([k, t]) => `<button type="button" data-place="${k}">${esc(t)}</button>`).join('')}</div><button class="where" aria-label="All places" aria-expanded="false"><svg><use href="#compass"/></svg><span>Places</span></button>`;
document.body.append(nav3d);
const finder=document.createElement('section');
finder.className='finder';finder.hidden=true;
finder.innerHTML='<div class="finder-head"><strong>Explore the study</strong><button aria-label="Close places">×</button></div>'+
  '<div class="places-grid">'+Object.entries(PLACE_NAMES).map(([k,t])=>'<a href="#place-'+k+'">'+esc(t)+'</a>').join('')+'<a href="#collection">Objects</a></div>'+
  '<div class="sit-row"><a href="#place-sit-north">Near armchair</a><a href="#place-sit-sofa">Sit on sofa</a><a href="#place-sit-south">Far armchair</a></div>';
document.body.append(finder);
function closePlaces(){finder.hidden=true;$('.where',nav3d)?.setAttribute('aria-expanded','false')}
finder.addEventListener('click',e=>{if(e.target.closest('a,button'))closePlaces()});
document.addEventListener('pointerdown',e=>{if(!finder.hidden&&!e.target.closest('.finder,.where'))closePlaces()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!finder.hidden){closePlaces();e.stopImmediatePropagation();$('.where',nav3d).focus()}},true);

function updNav(st) {
 const list={
  'con-c1':['press','honours','research'],'con-c2':['distribution'],'con-c3':['blessings','candles'],
  'con-d1':['postcards'],'con-d2':['luach'],'con-d3':['anniversary'],
  'bcr-1':['bulletins'],'bcr-2':['prayers'],'crd-1':['reserve'],'crd-2':['shabbat'],'crd-3':['copies'],
  'drawer-r2':['chana','elite'],'drawer-l2':['letters','stamps'],'drawer-l1':['barmitzvah'],'drawer-r1':['dollars'],
  'drawer-l3':['files-l'],'drawer-r3':['files-r']
 }[st.drawer]||(/^cab-/.test(st.drawer)?['file'+(Number(st.drawer.slice(4))-1)]:[]);
 const link=$('.inside');link.hidden=!list.length;
 const titles={letters:'Airmail',stamps:'Stamps',press:'Press',chana:'Letters',blessings:'Bottle & cup',candles:'Candles'};
 link.innerHTML=list.map(k=>k==='elite'?'<button data-sweet>Elite chocolate</button>':`<a href="#${k}">${esc(titles[k]||C.objects[k])}</a>`).join('');
 if(list.includes('elite'))$('[data-sweet]',link).onclick=()=>study.operate('elite');
  nav3d.hidden = !entered;
  $('.browse').hidden=!(entered&&st.place==='shelves'&&st.kind!=='obj'&&!document.body.classList.contains('reading'));
  $('.n-back', nav3d).disabled = !st.canBack;
  $$('.finder a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#place-'+st.place));
  $$('[data-place]', nav3d).forEach(b => b.setAttribute('aria-current', String(b.dataset.place === st.place && st.kind !== 'obj')));
}
nav3d.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !study) return;
  if(b.classList.contains('where')){finder.hidden=!finder.hidden;b.setAttribute('aria-expanded',String(!finder.hidden));return}
  if(document.body.classList.contains('panel-open')&&b.classList.contains('n-back')){back();return}
  if (location.hash.length > 1 && location.hash !== '#read') { history.replaceState(null, '', location.pathname + location.search); chapter = -1; lastChapter = -1; closePanel(); closeBook(true); setOpen(false); }
  if (b.classList.contains('n-back')) {study.back();history.replaceState(null,'',location.pathname+location.search)} else if(location.hash==='#place-'+b.dataset.place)study.go(b.dataset.place);else location.hash='place-'+b.dataset.place;
});

// ---------- events ----------

addEventListener('hashchange', route);
$('.bar a[href="#"]')?.addEventListener('click', () => setTimeout(() => study?.reset(), 0));
$('#go-tour').addEventListener('click', () => enter(true));
$('#go-explore').addEventListener('click', () => enter(false));

panel.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if(b.hasAttribute('data-city')){
    const i=+b.dataset.city, chosen=b.getAttribute('aria-pressed')!=='true';
    const [name,year,story]=earlyJourney[i], note=$('.journey p',panel);
    for(const el of $$('.journey button',panel))el.setAttribute('aria-pressed',String(el===b&&chosen));
    const ids=chosen?[C.stops[i].id]:guide[0].stops;
    study?.setMapStops(ids);if(flat)refreshMap(ids);
    note.hidden=!chosen;note.innerHTML=chosen?`<strong>${name} · ${year}</strong> ${story}`:'';
    if(chosen)note.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});
    return;
  }
  if(b.hasAttribute('data-source')){readOriginal(...b.dataset.source.split('-').map(Number));return}
  if(b.dataset.folder!=null||b.dataset.record!=null){
    const f=Number(b.dataset.folder??$('.folders [aria-pressed=true]').dataset.folder),i=Number(b.dataset.record||0);
    $$('.folders button').forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===f)));
    sound(f===1?'cup':'page');$('.record').innerHTML=recordHTML(f,i);pbody.scrollTop=panel.scrollTop=0;return;
  }
  if(b.hasAttribute('data-wear'))return wear(!wearing);
  if(b.dataset.buy)return shop(b.dataset.buy);
  if(b.dataset.act){history.replaceState(null,'',location.pathname+location.search);closePanel();setOpen(false);study?.operate(b.dataset.act);return}
  if(b.classList.contains('vid-stop')){study?.stop();$('.flat-film')?.remove();b.hidden=true;document.body.classList.remove('film');study?.reframe(...frame());return}
  if (b.classList.contains('close')) return back();
  if (b.closest('.ch-nav')) {
    if (b.classList.contains('prev')) location.hash = 'chapter-' + chapter;
    else if (b.classList.contains('next')) { if (chapter < guide.length - 1) location.hash = 'chapter-' + (chapter + 2); else {lastChapter=-1;location.hash='place-overview'} }
    else if (b.dataset.k) location.hash = 'chapter-' + (+b.dataset.k + 1);
    return;
  }
  if (b.closest('.rp-chips')) return rpFilter(b.dataset.who);
  if (b.dataset.rp) {
    const list = $$('.rp-th', panel).filter(t => !t.hidden).map(t => RP.photos.find(p => p.id === t.dataset.rp));
    return openGallery(list, list.findIndex(p => p.id === b.dataset.rp));
  }
  const li = b.closest('li[data-s]');
  if (li) {
    study?.setMapStops([li.dataset.s]);refreshMap([li.dataset.s]);
    $$('li[data-s]', panel).forEach(x => x.classList.toggle('on', x === li));
  }
});

book.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) { if (e.target === book||e.target.classList.contains('book-shell')) back(); return; }
  if (b.classList.contains('close')) back();
  else if (b.classList.contains('prev')) turn(bk.i - 1);
  else if(b.classList.contains('index-jump'))turn(-1);
  else if(b.classList.contains('next'))bk.i===C.albums[bk.id].spreads.length-1?back():turn(bk.i+1);
  else if (b.dataset.a) { if (b.dataset.a !== bk.id) location.hash = b.dataset.a; }
  else if (b.dataset.k) turn(+b.dataset.k);
});

read.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.dataset.go)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
});

addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea')) return;
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='Enter'&&e.target.dataset?.photo){e.target.click();return}
  if (e.key === 'Escape') { if (!lightbox.hidden) return closePhoto(); if (!viewer.hidden) return closeViewer(); if(location.hash.startsWith('#place-')){$('.n-back')?.click()}else if (location.hash && location.hash !== '#') back(); else study?.back(); return; }
  if (!lightbox.hidden) { if (e.key === 'ArrowRight') stepGal(1); else if (e.key === 'ArrowLeft') stepGal(-1); return; }
  if (!entered || document.body.classList.contains('reading')) return;
  if (!book.hidden) {
    if(e.key==='Home')turn(-1);
    if (e.key === 'ArrowRight') turn(bk.i + 1);
    if (e.key === 'ArrowLeft') turn(bk.i - 1);
    return;
  }
  if (chapter < 0) return;
  if (e.key === 'ArrowRight' && chapter<guide.length-1) location.hash = 'chapter-' + (chapter+2);
  else if (e.key === 'ArrowLeft' && chapter > 0) location.hash = 'chapter-' + chapter;
});

let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => { if (study && !panel.hidden && panel.classList.contains('open')) { const [s, f] = frame(); study.reframe(s, f); } }, 150);
});

let flatMap;
function mapMarkup(){return '<button type="button" class="over-map" aria-label="Enlarge the route map"><img alt="Eight numbered stops from Dokshitz to the Brazilian Antarctic base"></button>'}
async function refreshMap(ids){
 const dest=$('.over-map img');if(!dest)return;
 if(!study){flatMap??=(await import('./scene.js')).makeMap(C.stops);flatMap.draw(ids)}
 drawMapPreview(dest,study?study.mapCanvas():flatMap.tex.image);
}
const original=$('#original');
function drawMapPreview(dest,canvas){
 if(!canvas||!dest)return;
 const serial=dest.loadId=(dest.loadId||0)+1;
 canvas.toBlob(blob=>{
   if(!blob||serial!==dest.loadId||!dest.isConnected)return;
   if(dest.src.startsWith('blob:'))URL.revokeObjectURL(dest.src);
   const src=URL.createObjectURL(blob);dest.onload=()=>URL.revokeObjectURL(src);dest.src=src;
 },'image/webp',.98);
}
function enlargeMap(){
  drawMapPreview($('img',original),study?study.mapCanvas():flatMap?.tex.image);
  $('img',original).alt='Map of eight stops';
  $('figcaption',original).textContent='From Dokshitz to São Paulo · Tap the map to zoom';
  if(!original.open)original.showModal();
}
$('img',original).onclick=()=>original.classList.toggle('detail');
original.onclose=()=>original.classList.remove('detail');
original.onclick=e=>{if(e.target===original||e.target.closest('.exit'))original.close()};
document.addEventListener('click',e=>{if(e.target.closest('.over-map,.guide-map'))enlargeMap()});
$('#return').onclick=e=>{e.preventDefault();history.replaceState(null,'',location.pathname);location.reload()};
const resume=document.createElement('a');resume.textContent='Resume tour';$('#info-menu').prepend(resume);
$('.info-btn').addEventListener('click',()=>{const i=sessionStorage.getItem('studyTourLife');resume.hidden=i===null;resume.href='#chapter-'+(+i+1);resume.textContent='Resume tour · '+(+i+1)+' of '+guide.length});
document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const scope=[original,lightbox,viewer,read,book,$('#info-menu'),panel,loader].find(x=>!x.hidden&&(x!==original||x.open)&&(x!==loader||!entered));if(!scope)return;const nodes=[...scope.querySelectorAll('a,button:not([disabled]),[tabindex="0"]')].filter(x=>x.getClientRects().length);if(nodes.length&&(!scope.contains(document.activeElement)||(e.shiftKey?nodes[0]:nodes.at(-1))===document.activeElement)){e.preventDefault();(e.shiftKey?nodes.at(-1):nodes[0]).focus()}});
boot();

// ---------- the info menu, top right ----------
{
  const btn = $('.info-btn'), menu = $('#info-menu');
  const setMenu = on => { menu.hidden = !on; btn.setAttribute('aria-expanded', String(on)); };
  btn.addEventListener('click', e => { e.stopPropagation(); setMenu(menu.hidden); if (!menu.hidden) menu.querySelector('a')?.focus({ preventScroll: true }); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  // a click anywhere else, or Esc, closes it
  addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('.info')) setMenu(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { e.stopImmediatePropagation(); setMenu(false); btn.focus(); } }, true);
}

// The controls hint shows for a few seconds after entering, then leaves the room to the view (it stays in the info menu).
{
  const done = () => document.body.classList.add('hint-done');
  const start = () => { $('#scene').addEventListener('pointerdown', () => setTimeout(done, 1500), { once: true }); };
  for (const b of ['#go-tour', '#go-explore']) $(b).addEventListener('click', start, { once: true });
}
