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

const panel = $('#panel'), pbody = $('.panel-body', panel), book = $('#book'), tag = $('#tag'), loader = $('#loader'), read = $('#read');
let study = null, entered = false, firstHome = true, chapter = -1, lastChapter = -1, bookTimer = 0;
const bk = { id: 'albums', i: -1 };

const TITLES = {
  barmitzvah: 'the Bar Mitzvah letter', chana: 'the letters from Rebbetzin Chana', dollars: 'the hundred dollars', stamps: 'the airmail stamps', 'files-l': 'the files', 'files-r': 'the files',
  about: 'about Rabbi Alpern', albums: 'his story album', family: 'the family album', 'album-2': 'the Beit Chabad Central album',
  videos: 'the video library', wedding: 'the Sheva Brachos photograph', yael: 'the photograph of Mrs. Yael Alpern', rebbe: 'encounters with the Rebbe', 'rebbe-photos': 'the photographs with the Rebbe', timeline: 'the timeline', luach: 'the pocket luach',
  map: 'the route map', writings: 'his writings', archive: 'press and honours', letters: 'letters from Rio', blessings: 'the mashke and the cup',
  building: 'the model of Beit Chabad Central', tanyas: 'the 100 Tanyas', antarctica: 'Antarctica and Suriname', felicidade: 'Projeto Felicidade and Lev',
  esther: 'the portrait of Rebbetzin Esther', together: 'the photograph by the door', award: 'the award of the Americas', 'bush-signed': 'the photograph with President Bush', 'oval-office': 'the Oval Office photograph', 'card-40': 'the card for forty years',
  'wall-letter-1': 'the letter for the new Chabad House', 'wall-letter-6': 'the letter for the multiple inauguration', 'decree-2': 'the decree naming Rua Chabad',
};

// ---------- small renderers ----------

function fig(id, todo) {
  const p = id ? C.photos[id] : null;
  const img = p && p.src ? `<img src="assets/photos/${esc(p.src)}" alt="${esc(plain(p.en))}" loading="lazy" data-photo="${esc(id)}" title="View full screen">` : '';
  const mount = `<div class="mount${img ? '' : ' empty'}${p?.tall ? ' tall' : ''}">${img || `<span>${esc(todo || 'Photograph to come')}</span>`}</div>`;
  if (!p) return `<figure class="ph">${mount}</figure>`;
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
const canPlay = v => !!(v.file || v.yt) && v.embed !== false;
function playOnScreen(i) {
  const v = C.videos[i];
  if (!canPlay(v)) return;
  if (location.hash !== '#videos') { pendingPlay = i; location.hash = 'videos'; return; }
  // on a phone the sheet steps down so the screen can be seen
  if (narrow()) { document.body.classList.add('film'); const [s, f] = frame(); study?.reframe(s, f); }
  study?.play(v.file ? { file: v.file, vtt: v.vtt, lang: v.lang } : v.yt, plain(v.title));
  $$('.vid', panel).forEach(x => x.classList.toggle('playing', +x.dataset.i === i));
  const st = $('.vid-stop', panel); if (st) st.hidden = false;
}
let pendingPlay = -1;

const R = {
  about: () => `<p class="meta">His study</p><h2>${esc(C.site.name)}</h2><p class="he" lang="he" dir="rtl">${esc(C.site.hebrew)}</p>${C.photos.office?.src ? fig('office') : ''}
    <p class="lede">${fmt(C.site.lede)}</p>
    <dl class="facts">${C.about.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${fmt(v)}</dd>`).join('')}</dl>
    ${C.about.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    <p><a class="btn primary" href="#tour">Take the tour of his life</a></p>`,

  videos: () => `<p class="meta">On the iMac</p><h2>Videos</h2><p>Films and talks in which Rabbi Alpern tells his story. Most play right on the screen of his iMac; each is also summarised here in our own words.</p>
    ${C.videos.map((v, i) => `<div class="vid" data-i="${i}"><div class="thumb"></div><div><h4>${fmt(v.title)}</h4><p>${fmt(v.text)}</p><p class="k">${esc(v.by)}${v.len ? ' · ' + esc(v.len) : ''}</p>${v.ytNote && canPlay(v) ? `<p class="k">${fmt(v.ytNote)}</p>` : ''}${v.yt && !canPlay(v) ? `<p class="k">Its owner lets it play only on YouTube itself, so it cannot play here.</p>` : ''}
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
    ${years.map(y => `<section class="rp-year"><h3>${y}<span>${y - 3761}–${String(y - 3760).slice(2)}</span></h3><div class="rp-grid">${RP.photos.filter(p => p.year === y).map(p => `<button type="button" class="rp-th" data-rp="${p.id}" data-people="${p.who.join(' ')}" aria-label="${esc(rpWho(p))}, ${esc(p.heb)}"><img src="assets/photos/rebbe/t/${p.id}.jpg" alt="" loading="lazy" decoding="async"><span>${esc(p.heb.replace(/ \d{4}$/, ''))}</span></button>`).join('')}</div></section>`).join('')}
    <p class="src">Photographs from the archive of JEM (Jewish Educational Media), with its records of names, dates, places and photographers. JEM's marks are kept on every image.</p>`;
  },

  timeline: () => `<p class="meta">His life</p><h2>Timeline</h2><p>Ninety years, in Hebrew and civil dates.</p>
    <ul class="list tl">${C.timeline.map(([h, g, t]) => `<li><b>${esc(g)}<span class="h">${esc(h)}</span></b><span>${fmt(t)}</span></li>`).join('')}</ul>`,

  map: () => `<p class="meta">The map on the wall</p><h2>From Dokshitz to São Paulo</h2><p>The places are numbered in the order he came to them. Choose one to light it on the map, with its story beside it.</p>
    <ul class="list stops">${C.stops.map((s, i) => `<li data-s="${esc(s.id)}"><button type="button"><b>${i + 1} · ${esc(s.years)}</b><span><strong>${esc(s.name)}</strong><br>${fmt(s.text)}</span></button></li>`).join('')}</ul>`,

  writings: () => `<p class="meta">The bookcase</p><h2>Writings</h2><p>Rabbi Alpern's essays in Portuguese, and the periodicals Beit Chabad has published since 1973. Click any title on the shelves, or choose one here.</p>
    <p class="shelf-pick">${Object.keys(C.shelfItems).map(k => `<a href="#${k}">${esc(C.shelfItems[k].title.replace(/\*/g, ''))}</a>`).join('')}</p>
    ${C.publications.map(p => `<div class="card"><span class="k">${esc(p.kind)}</span><h4>${fmt(p.title)}</h4><p class="pt" lang="pt">“${esc(p.pt)}”</p><p>${fmt(p.en)}</p><button type="button" class="btn small" data-view="pub:${C.publications.indexOf(p)}">Read here</button></div>`).join('')}
    <h3>Periodicals</h3><ul class="list">${C.periodicals.map(([a, b, c]) => `<li><b>${esc(b)}</b><span><strong>${esc(a)}</strong>. ${fmt(c)}</span></li>`).join('')}</ul>
    <h3>On the shelves</h3><p class="src">The bookcase is a reconstruction: it holds Beit Chabad's books and the magazines a shliach's office receives, not a record of his own shelves.</p>
    <ul class="list">${C.shelf.books.map(([a, b, c]) => `<li><b>${esc(b || 'Seforim')}</b><span><strong>${fmt(a)}</strong>. ${fmt(c)}</span></li>`).join('')}</ul>
    <h3>Magazines</h3><ul class="list">${C.shelf.magazines.map(([a, b, c]) => `<li><b>${esc(b)}</b><span><strong>${esc(a)}</strong>. ${fmt(c)}</span></li>`).join('')}</ul>`,

  archive: () => `<p class="meta">The archive tray</p><h2>Press and honours</h2>
    <h3>Honours</h3><ul class="list">${C.honors.map(h => `<li><b>${esc(h.year || 'ALESP')}</b><span><strong>${fmt(h.title)}</strong>, ${esc(h.by)}<br><span class="src">${fmt(h.note)}</span></span></li>`).join('')}</ul>
    <h3>In the press</h3>${C.press.map(p => `<div class="clip"><div class="pub">${esc(p.pub)}<span>${esc(p.date)}</span></div><h4>${fmt(p.head)}</h4>${p.quote ? `<blockquote>“${esc(p.quote)}”</blockquote>` : ''}<p>${fmt(p.note)}</p><button type="button" class="btn small" data-view="press:${C.press.indexOf(p)}">Read here</button></div>`).join('')}
    <h3>In academic research</h3><ul class="list">${C.academic.map(a => `<li><b>${esc(a.where)}</b><span><strong>${esc(a.who)}</strong>. ${fmt(a.note)}</span></li>`).join('')}</ul>`,

  sources: () => `<p class="meta">Sources</p><h2>Where this comes from</h2><p>Every fact in this study comes from a published source. Dates follow the sources; where they disagree, the primary oral history is used.</p>
    <ul class="list">${C.sources.map(([t, u], i) => `<li><b>${i + 1}</b><span>${ext(u, t)}</span></li>`).join('')}</ul>`,
};

function story(key) {
  const s = C.stories[key];
  return `<p class="meta">${esc(s.meta)}</p><h2>${fmt(s.title)}</h2>${s.photo && C.photos[s.photo]?.src ? fig(s.photo) : ''}
    ${s.steps ? `<ol class="steps">${s.steps.map(([a, b]) => `<li><b>${esc(a)}</b><span>${fmt(b)}</span></li>`).join('')}</ol>` : ''}
    ${(s.body || []).map(p => `<p>${fmt(p)}</p>`).join('')}
    ${s.links ? `<p class="src">Source: ${s.links.map(l => esc(l.label)).join(' · ')}</p>` : ''}${s.see ? `<p><a class="look" href="#${esc(s.see[0])}">${esc(s.see[1])} →</a></p>` : ''}<p><a class="look" href="#read">Read his whole story →</a></p>`;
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

function photoHTML(key) {
  const p = C.photos[key];
  return `<p class="meta">On the wall</p><h2>${fmt(p.title || plain(p.en).replace(/\.$/, ''))}</h2>${fig(key)}<p><button type="button" class="btn small" data-photo="${esc(key)}">View full screen</button> <a class="look" href="#albums">Open the albums →</a></p>`;
}

// the Oval Office story, opened from either photograph
function presidentHTML(photo) {
  const s = C.stories.president, other = photo === 'bush-signed' ? ['oval-office', 'The delegation in the Oval Office'] : ['bush-signed', 'The signed photograph of the two of them'];
  return `<p class="meta">${esc(s.meta)}</p><h2>${fmt(s.title)}</h2>${fig(photo)}${s.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    <p class="src">Source: ${s.links.map(l => esc(l.label)).join(' · ')}</p><p><a class="look" href="#${other[0]}">${esc(other[1])} →</a></p>`;
}
// a framed letter or decree on the wall by the door
function docHTML(id) {
  const d = C.docs[id];
  return `<p class="meta">${esc(d.meta)}</p><h2>${fmt(d.title)}</h2>${fig(d.photo)}${d.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    <p><button type="button" class="btn small" data-photo="${esc(d.photo)}">View full screen</button></p>
    <p class="src">Identified from photographs of the office wall. Where a line cannot be read, we say so instead of guessing.</p>${d.see ? `<p><a class="look" href="#${esc(d.see[0])}">${esc(d.see[1])} →</a></p>` : ''}`;
}

function filesHTML(id) {
  return `<p class="meta">In the bottom drawer</p><h2>The files, ${id === 'files-l' ? 'A to L' : 'M to Z'}</h2><p>Every folder labelled, every folder in its place.</p><ul class="list">${C.files[id].map(([a, b, h]) => `<li><b>${esc(a)}</b><span><a href="#${esc(h)}">${esc(b)} →</a></span></li>`).join('')}</ul>`;
}

const OBJ = {
  about: { render: R.about }, videos: { render: R.videos }, rebbe: { render: R.rebbe }, timeline: { render: R.timeline },
  map: { render: R.map, after: () => study?.setMapStops(C.stops.map(s => s.id)) }, writings: { render: R.writings }, archive: { render: R.archive },
  wedding: { render: () => story('wedding') }, esther: { render: () => story('esther') }, award: { render: () => story('award') }, luach: { render: () => story('pocket') },
  'bush-signed': { render: () => presidentHTML('bush-signed') }, 'oval-office': { render: () => presidentHTML('oval-office') }, 'card-40': { render: () => story('card40') }, letters: { render: () => story('letters') }, blessings: { render: () => story('blessings') },
  building: { render: () => story('building') }, tanyas: { render: () => story('tanyas') }, antarctica: { render: () => story('antarctica') },
  felicidade: { render: () => story('felicidade') }, yael: { render: () => story('yael') }, together: { render: () => story('together') },
  barmitzvah: { render: () => story('barmitzvah') }, chana: { render: () => story('chana') }, dollars: { render: () => story('dollars') }, stamps: { render: () => story('stamps') },
  cabinet: { render: R.archive }, 'rebbe-photos': { render: R.rebbePhotos, view: 'rebbe' }, 'files-l': { render: () => filesHTML('files-l') }, 'files-r': { render: () => filesHTML('files-r') },
  albums: { book: true }, family: { book: true }, 'album-2': { book: true },
};
for (const id in C.docs) OBJ[id] = { render: () => docHTML(id) };
// a title taken down from the bookcase: its own page, a way to read it if the site has it, and the rest of the shelf
function shelfHTML(id) {
  const s = C.shelfItems[id], others = Object.keys(C.shelfItems).filter(k => k !== id);
  return `<p class="meta">The bookcase · ${esc(s.meta)}</p><h2>${fmt(s.title)}</h2>${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}
    ${s.body.map(p => `<p>${fmt(p)}</p>`).join('')}
    ${s.pub != null ? `<p><button type="button" class="btn small" data-view="pub:${s.pub}">Read here</button></p>` : ''}
    ${s.see ? `<p><a class="look" href="#${esc(s.see[0])}">${esc(s.see[1])} →</a></p>` : ''}
    <h3>More on the shelves</h3><p class="shelf-pick">${others.map(k => `<a href="#${k}">${esc(C.shelfItems[k].title.replace(/\*/g, ''))}</a>`).join('')}</p>
    <p><a class="look" href="#writings">The whole bookcase →</a></p>`;
}
for (const id in C.shelfItems) { OBJ[id] = { render: () => shelfHTML(id) }; TITLES[id] = C.shelfItems[id].title.replace(/\*/g, ''); }

function chapterHTML(i) {
  const ch = C.chapters[i], n = C.chapters.length;
  const look = ch.object ? `<a class="look" href="#${ch.object}">Look closer: ${esc(TITLES[ch.object])} →</a>` : `<a class="look" href="#read">Read the whole story as a page →</a>`;
  return `<div class="ch-top"><span>Chapter ${i + 1} of ${n}</span><span>The tour</span></div>
    <p class="ch-era">${esc(ch.era)}</p><h2>${fmt(ch.title)}</h2><p class="ch-date">${esc(ch.heb)} · ${esc(ch.greg)}</p>
    ${ch.body.map(p => `<p>${fmt(p)}</p>`).join('')}${quoteHTML(ch.quote)}
    ${ch.more ? `<p class="src">${fmt(ch.more)}</p>` : ''}${look}
    <nav class="ch-nav" aria-label="Tour"><button type="button" class="prev" ${i ? '' : 'disabled'}>← Back</button>
    <div class="dots">${C.chapters.map((c, k) => `<button type="button" data-k="${k}" class="${k === i ? 'on' : k < i ? 'past' : ''}" aria-label="Chapter ${k + 1}: ${esc(plain(c.title))}" title="${esc(c.era)} · ${esc(plain(c.title))}"></button>`).join('')}</div>
    <button type="button" class="next">${i < n - 1 ? 'Next →' : 'Finish'}</button></nav>`;
}

// ---------- panel and camera framing ----------

function frame() {
  if (narrow()) return ['bottom', document.body.classList.contains('film') ? 0.36 : 0.56];
  return ['right', (Math.min(480, innerWidth * 0.42) + 32) / innerWidth];
}

function setOpen(on) { document.body.classList.toggle('panel-open', on); }

function openPanel(html) {
  closeBook(true);
  document.body.classList.remove('film');
  const backLabel = chapter < 0 && lastChapter >= 0 ? 'Back to the tour' : 'Back to the desk';
  $('.close', panel).innerHTML = `${backLabel} <kbd>Esc</kbd>`;
  pbody.innerHTML = html;
  panel.hidden = false; panel.scrollTop = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('open')));
  setOpen(true);
}
function closePanel() {
  document.body.classList.remove('film');
  panel.classList.remove('open');
  setTimeout(() => { if (!panel.classList.contains('open')) panel.hidden = true; }, 600);
}

function back() {
  if (chapter < 0 && lastChapter >= 0) location.hash = 'chapter-' + (lastChapter + 1);
  else { lastChapter = -1; location.hash = ''; }
}

// ---------- albums ----------

function leftHTML(id, i) {
  const al = C.albums[id];
  if (i < 0) return `<div class="inside"><div><p class="bk-t">${esc(al.title)}</p><p class="bk-s">${esc(al.sub)}</p><p class="exl">${esc(C.site.name)} · <span lang="he" dir="rtl">${esc(C.site.hebrew)}</span></p></div></div>`;
  const sp = al.spreads[i];
  return fig(sp.photo, sp.todo) + `<span class="num">${i * 2 + 1}</span>`;
}
function rightHTML(id, i) {
  const al = C.albums[id];
  if (i < 0) return `<p class="era">Contents</p><h3>${esc(al.title)}</h3><ol class="toc">${al.spreads.map((s, k) => `<li><button type="button" data-k="${k}"><span>${k + 1}</span>${fmt(s.title)}</button></li>`).join('')}</ol>`;
  const sp = al.spreads[i];
  return `<p class="era">${fmt(sp.era)}</p><h3>${fmt(sp.title)}</h3><p>${fmt(sp.text)}</p><span class="num">${i * 2 + 2}</span>`;
}
function updBookNav() {
  const n = C.albums[bk.id].spreads.length;
  $('.count', book).textContent = bk.i < 0 ? 'Contents' : `Spread ${bk.i + 1} of ${n}`;
  $('.prev', book).disabled = bk.i < 0;
  $('.next', book).disabled = bk.i >= n - 1;
}
function turn(to) {
  const n = C.albums[bk.id].spreads.length;
  if (to < -1 || to >= n || to === bk.i) return;
  const from = bk.i; bk.i = to;
  const pl = $('.pl', book), pr = $('.pr', book), spread = $('.spread', book);
  updBookNav();
  if (narrow() || reduced) { pl.innerHTML = leftHTML(bk.id, to); pr.innerHTML = rightHTML(bk.id, to); spread.scrollTop = 0; return; }
  const fwd = to > from, leaf = document.createElement('div');
  leaf.className = 'leaf ' + (fwd ? 'fwd' : 'bwd');
  if (fwd) { leaf.innerHTML = `<div class="page pr">${rightHTML(bk.id, from)}</div><div class="page pl back">${leftHTML(bk.id, to)}</div>`; pr.innerHTML = rightHTML(bk.id, to); }
  else { leaf.innerHTML = `<div class="page pl">${leftHTML(bk.id, from)}</div><div class="page pr back">${rightHTML(bk.id, to)}</div>`; pl.innerHTML = leftHTML(bk.id, to); }
  spread.appendChild(leaf);
  requestAnimationFrame(() => requestAnimationFrame(() => { leaf.style.transform = `rotateY(${fwd ? -180 : 180}deg)`; }));
  setTimeout(() => { if (fwd) pl.innerHTML = leftHTML(bk.id, to); else pr.innerHTML = rightHTML(bk.id, to); leaf.remove(); }, 780);
}
function openBook(id) {
  const already = !book.hidden && book.classList.contains('open');
  bk.id = id; bk.i = -1;
  $('.book', book).dataset.c = C.albums[id].color;
  $$('.book-tabs button', book).forEach(b => b.setAttribute('aria-selected', String(b.dataset.a === id)));
  $('.pl', book).innerHTML = leftHTML(id, -1); $('.pr', book).innerHTML = rightHTML(id, -1);
  updBookNav();
  clearTimeout(bookTimer);
  book.hidden = false; setOpen(true);
  if (already) return;
  book.classList.remove('open');
  bookTimer = setTimeout(() => book.classList.add('open'), reduced ? 30 : 1100);
}
function closeBook(quick) {
  clearTimeout(bookTimer);
  book.classList.remove('open');
  setTimeout(() => { if (!book.classList.contains('open')) book.hidden = true; }, quick ? 0 : 450);
}

// ---------- views ----------

function showObject(id) {
  chapter = -1; firstHome = false;
  study?.setScreen(null);
  study?.setMapStops(null);
  if (OBJ[id].book) { closePanel(); study?.focus(id, 'none', 0); openBook(id); return; }
  const [side, frac] = frame();
  study?.focus(OBJ[id].view || id, side, frac);
  openPanel(OBJ[id].render());
  OBJ[id].after?.();
  if (id === 'videos' && pendingPlay >= 0) { const i = pendingPlay; pendingPlay = -1; setTimeout(() => playOnScreen(i), 60); }
}

function showSources() {
  chapter = -1;
  const [side, frac] = frame();
  study?.home(side, frac);
  openPanel(R.sources());
}

function showChapter(i) {
  chapter = i; lastChapter = i; firstHome = false;
  const ch = C.chapters[i];
  const [side, frac] = frame();
  study?.focus(ch.object || '', side, frac);
  study?.setMapStops(ch.stops || null);
  study?.setScreen({ era: ch.era, title: plain(ch.title) });
  openPanel(chapterHTML(i));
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
  const h = decodeURIComponent(location.hash.slice(1));
  setNav(h);
  if (h === 'read') return showRead();
  hideRead();
  if (!entered) return;
  tag.hidden = true;
  if (h === 'tour') return showChapter(0);
  const m = /^chapter-(\d+)$/.exec(h);
  if (m) return showChapter(Math.max(0, Math.min(C.chapters.length - 1, +m[1] - 1)));
  if (h === 'sources') return showSources();
  if (/^photo-/.test(h) && C.photos[h.slice(6)]?.src && !OBJ[h]) OBJ[h] = { render: () => photoHTML(h.slice(6)) };
  if (OBJ[h]) return showObject(h);
  lastChapter = -1;
  goHome();
}

// ---------- reading version ----------

function buildRead() {
  const life = C.chapters.map(c => `<h3>${fmt(c.title)}</h3><p class="r-meta">${esc(c.heb)} · ${esc(c.greg)}</p>${c.body.map(p => `<p>${fmt(p)}</p>`).join('')}${c.quote ? `<blockquote>${c.quote.he || c.quote.yi || c.quote.pt ? `<p>${esc(c.quote.he || c.quote.yi || c.quote.pt)}</p>` : ''}<p><em>“${esc(c.quote.en)}”</em></p></blockquote>` : ''}${c.more ? `<p class="r-meta">${fmt(c.more)}</p>` : ''}`).join('');
  const albums = ['family', 'album-2'].map(id => { const a = C.albums[id]; return `<h3>${esc(a.title)}</h3><p class="r-meta">${esc(a.sub)}</p><ul>${a.spreads.map(s => `<li><strong>${fmt(s.title)}</strong> (${fmt(s.era)}). ${fmt(s.text)}</li>`).join('')}</ul>`; }).join('');
  const sec = [['r-life', 'His life'], ['r-rebbe', 'The Rebbe'], ['r-albums', 'Family and Beit Chabad'], ['r-writings', 'Writings'], ['r-press', 'Press and honours'], ['r-videos', 'Videos'], ['r-time', 'Timeline'], ['r-sources', 'Sources']];
  read.innerHTML = `<div class="r-top"><b>${esc(C.site.name)}</b><a href="#">Enter the study</a></div>
  <div class="r-wrap">
    <header class="r-head"><p class="r-he" lang="he" dir="rtl">${esc(C.site.hebrew)}</p><h1>${esc(C.site.name)}</h1><p class="r-lede">${fmt(C.site.lede)}</p></header>
    <nav class="scroll" aria-label="Sections">${sec.map(([id, t]) => `<a href="#read" data-go="${id}">${esc(t)}</a>`).join('')}</nav>
    <h2 id="r-life">His life</h2>${life}
    <h2 id="r-rebbe">Encounters with the Rebbe</h2><ul>${C.encounters.map(e => `<li><strong>${esc(e.when)}.</strong> ${fmt(e.what)}</li>`).join('')}</ul><p><a href="#rebbe-photos">${RP.photos.length} photographs of the family with the Rebbe, 5749–5752 →</a></p>
    <h2 id="r-albums">Family and Beit Chabad</h2>${albums}
    <h2 id="r-writings">Writings</h2><ul>${C.publications.map(p => `<li>${ext(p.url, p.title)} (${esc(p.kind)}). ${fmt(p.en)}</li>`).join('')}</ul>
    <h2 id="r-press">Press and honours</h2><ul>${C.honors.map(h => `<li><strong>${fmt(h.title)}</strong>${h.year ? ' (' + esc(h.year) + ')' : ''}, ${esc(h.by)}. ${fmt(h.note)}</li>`).join('')}</ul>
    <ul>${C.press.map(p => `<li>${ext(p.url, p.pub)}${p.date ? ', ' + esc(p.date) : ''}: ${fmt(p.head)}. ${fmt(p.note)}</li>`).join('')}</ul>
    <h2 id="r-videos">Videos</h2><ul>${C.videos.map(v => `<li>${ext(v.url, v.title)} (${esc(v.by)}). ${fmt(v.text)}</li>`).join('')}</ul>
    <h2 id="r-time">Timeline</h2><table><tbody>${C.timeline.map(([h, g, t]) => `<tr><td>${esc(g)}<br>${esc(h)}</td><td>${fmt(t)}</td></tr>`).join('')}</tbody></table>
    <h2 id="r-sources">Sources</h2><ol>${C.sources.map(([t, u]) => `<li>${ext(u, t)}</li>`).join('')}</ol>
  </div>`;
}
function showRead() {
  document.body.classList.add('reading');
  read.hidden = false; loader.classList.add('gone');
  closePanel(); closeBook(true);
  scrollTo(0, 0);
}
function hideRead() {
  if (!document.body.classList.contains('reading')) return;
  document.body.classList.remove('reading');
  read.hidden = true;
  if (!entered) loader.classList.remove('gone');
}

// ---------- loading ----------

function setLoad(f, label) {
  $('.load-bar span').style.width = Math.round(f * 100) + '%';
  $('.load-bar').setAttribute('aria-valuenow', String(Math.round(f * 100)));
  if (label) $('.load-label').textContent = label;
}
function failLoad(msg) {
  setLoad(1, msg + ' You can still read his whole story.');
  $('.load-bar').hidden = true;
  $('.load-read').textContent = 'Read his story';
  $('.load-read').classList.add('btn', 'primary');
}

function onHover(id, label, x, y) {
  if (!id || !label || !entered || document.body.classList.contains('reading') || !book.hidden) { tag.hidden = true; return; }
  if (tag.textContent !== label) tag.textContent = label;
  tag.hidden = false;
  const w = tag.offsetWidth;
  tag.style.transform = `translate(${Math.min(x + 20, innerWidth - w - 12)}px, ${Math.min(y + 18, innerHeight - 50)}px)`;
}

function enter(tour) {
  if (entered) return;
  entered = true;
  loader.classList.add('gone');
  nav3d.hidden = false;
  if (tour && location.hash !== '#tour') location.hash = 'tour';
  else route();
}

function photoLabels() {
  const out = {};
  for (const [k, p] of Object.entries(C.photos)) { if (!p.src) continue; let t = p.title || plain(p.en).replace(/\s*\(.*?\)/g, '').split(/[.;:]/)[0]; if (t.length > 58) t = t.slice(0, 56).replace(/\s+\S*$/, '') + '…'; out['photo-' + k] = 'Photograph · ' + t; }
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
    <figure><img src="assets/photos/rebbe/t/${p.id}.jpg" alt="${esc(rpWho(p))}"><figcaption>${rpCaption(p, i + 1, list.length)}</figcaption></figure>`;
  const img = $('img', lightbox), cap = $('figcaption', lightbox);
  const size = () => {
    const cs = getComputedStyle(lightbox), padV = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const k = Math.max(0.1, Math.min((innerWidth - (narrow() ? 20 : 150)) / p.w, (innerHeight - padV - cap.offsetHeight - 14) / p.h, 1.4));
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
    const k = Math.min((innerWidth - 40) / nw, (innerHeight - 190) / nh, 2.2);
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
  buildRead();
  route();
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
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
  try { mod = await import('./scene.js'); } catch (e) { console.error(e); return failLoad('The 3D engine could not load.'); }
  try {
    study = await mod.createStudy($('#scene'), {
      onProgress: (f, l) => setLoad(0.12 + f * 0.86, l + '…'),
      photos: C.photos, labels: { ...C.objects, ...photoLabels() }, loop: C.screenLoop, stops: C.stops, reduced, files: C.files,
      canMove: () => entered && !document.body.classList.contains('reading') && book.hidden && viewer.hidden && lightbox.hidden,
      arrowsFree: () => chapter < 0 && book.hidden && lightbox.hidden,
    });
  } catch (e) { console.error(e); return failLoad('The 3D study could not start on this device.'); }
  study.onHover(onHover);
  study.onPick(id => {
    if (id) { location.hash = id; return true; }
    if (location.hash.length > 1 && location.hash !== '#read') { back(); return true; }
    return false;
  });
  study.onToggle(() => { if (location.hash.length > 1) { history.replaceState(null, '', location.pathname + location.search); chapter = -1; lastChapter = -1; closePanel(); closeBook(true); setOpen(false); } });
  study.onNav(updNav);
  study.start();
  setLoad(1, 'The study is ready.');
  $('.load-actions').hidden = false;
  $('#go-tour').focus({ preventScroll: true });
}

// ---------- moving around: places and the way back ----------
const PLACE_NAMES = { overview: 'Overview', desk: 'Desk', chair: 'His chair', letters: 'Letters', windows: 'Windows', sofa: 'Sofa', front: 'Front wall' };
const nav3d = document.createElement('nav');
nav3d.className = 'nav3d'; nav3d.setAttribute('aria-label', 'Move around the study'); nav3d.hidden = true;
nav3d.innerHTML = `<button type="button" class="n-back" disabled aria-label="Back">← Back</button><div class="n-places">${Object.entries(PLACE_NAMES).map(([k, t]) => `<button type="button" data-place="${k}">${esc(t)}</button>`).join('')}</div>`;
document.body.append(nav3d);
function updNav(st) {
  nav3d.hidden = !entered;
  $('.n-back', nav3d).disabled = !st.canBack;
  $$('[data-place]', nav3d).forEach(b => b.setAttribute('aria-current', String(b.dataset.place === st.place && st.kind !== 'obj')));
}
nav3d.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !study) return;
  if (location.hash.length > 1 && location.hash !== '#read') { history.replaceState(null, '', location.pathname + location.search); chapter = -1; lastChapter = -1; closePanel(); closeBook(true); setOpen(false); }
  if (b.classList.contains('n-back')) study.back(); else study.go(b.dataset.place);
});

// ---------- events ----------

addEventListener('hashchange', route);
$('.bar a[href="#"]')?.addEventListener('click', () => setTimeout(() => study?.reset(), 0));
$('#go-tour').addEventListener('click', () => enter(true));
$('#go-explore').addEventListener('click', () => enter(false));

panel.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.classList.contains('close')) return back();
  if (b.closest('.ch-nav')) {
    if (b.classList.contains('prev')) location.hash = 'chapter-' + chapter;
    else if (b.classList.contains('next')) { if (chapter < C.chapters.length - 1) location.hash = 'chapter-' + (chapter + 2); else { lastChapter = -1; location.hash = ''; } }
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
    study?.setMapStops([li.dataset.s]);
    $$('li[data-s]', panel).forEach(x => x.classList.toggle('on', x === li));
  }
});

book.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) { if (e.target === book) back(); return; }
  if (b.classList.contains('close')) back();
  else if (b.classList.contains('prev')) turn(bk.i - 1);
  else if (b.classList.contains('next')) turn(bk.i + 1);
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
  if (e.key === 'Escape') { if (!lightbox.hidden) return closePhoto(); if (!viewer.hidden) return closeViewer(); if (location.hash && location.hash !== '#') back(); else study?.back(); return; }
  if (!lightbox.hidden) { if (e.key === 'ArrowRight') stepGal(1); else if (e.key === 'ArrowLeft') stepGal(-1); return; }
  if (!entered || document.body.classList.contains('reading')) return;
  if (!book.hidden) {
    if (e.key === 'ArrowRight') turn(bk.i + 1);
    if (e.key === 'ArrowLeft') turn(bk.i - 1);
    return;
  }
  if (chapter < 0) return;
  if (e.key === 'ArrowRight') location.hash = 'chapter-' + Math.min(C.chapters.length, chapter + 2);
  else if (e.key === 'ArrowLeft' && chapter > 0) location.hash = 'chapter-' + chapter;
});

let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => { if (study && !panel.hidden && panel.classList.contains('open')) { const [s, f] = frame(); study.reframe(s, f); } }, 150);
});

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
  const start = () => { setTimeout(done, 10000); $('#scene').addEventListener('pointerdown', () => setTimeout(done, 1500), { once: true }); };
  for (const b of ['#go-tour', '#go-explore']) $(b).addEventListener('click', start, { once: true });
}
