// Models of the keepsakes that each carry one story, and the light tables they stand on.
// scene.js passes in its own helpers and materials, so everything here matches the rest of the room.
import * as THREE from 'three';

export function keepsakes({ put, RB, CY, B, std, ctex, rng, M, SERIF, SANS, HAND, agedPaper, scribble, soft }) {
  const TAU = Math.PI * 2, V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const lathe = (pts, mat, parent, x = 0, y = 0, z = 0, n = 56) => put(new THREE.LatheGeometry(pts.map(p => V2(...p)), n), mat, parent, x, y, z);
  // a turned profile, smoothed; profiles run from the foot upwards so their faces point outwards
  const turned = (pts, n = 48) => new THREE.SplineCurve(pts.map(p => V2(...p))).getPoints(n).map(p => [Math.max(0, p.x), p.y]);
  const ringAt = (r, t, mat, parent, x, y, z) => { const m = put(new THREE.TorusGeometry(r, t, 8, 56), mat, parent, x, y, z); m.rotation.x = Math.PI / 2; return m; };
  const flat = (w, h, map, parent, x, y, z, o = {}) => { const m = put(new THREE.PlaneGeometry(w, h), std('#ffffff', { map, roughness: .86, ...o }), parent, x, y, z); m.rotation.x = -Math.PI / 2; return m; };

  // An open table: a thin top, a slim apron, four square tapered legs on brass feet, and a stretcher.
  function openTable(parent, x0, x1, z0, z1, top, o = {}) {
    const mat = o.mat || M.maple, edge = o.edge || M.mapleEdge;
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, in_ = .045;
    put(RB(w, .03, d, .008), mat, parent, cx, top - .015, cz);
    put(RB(w - .012, .006, d - .012, .002), M.oldBrass, parent, cx, top - .033, cz);
    for (const s of [-1, 1]) {
      put(RB(w - 2 * in_, .07, .018, .003), edge, parent, cx, top - .071, cz + s * (d / 2 - in_));
      put(RB(.018, .07, d - 2 * in_, .003), edge, parent, cx + s * (w / 2 - in_), top - .071, cz);
    }
    const h = top - .036, leg = new THREE.CylinderGeometry(.034, .02, h - .03, 4).toNonIndexed(); leg.computeVertexNormals();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = cx + sx * (w / 2 - in_), z = cz + sz * (d / 2 - in_);
      put(leg, mat, parent, x, .03 + (h - .03) / 2, z).rotation.y = Math.PI / 4;
      const foot = put(CY(.021, .018, .03, 4), M.oldBrass, parent, x, .015, z); foot.rotation.y = Math.PI / 4;
    }
    for (const sx of [-1, 1]) put(RB(.02, .024, d - 2 * in_, .003), edge, parent, cx + sx * (w / 2 - in_), .17, cz);
    put(RB(w - 2 * in_, .024, .026, .003), edge, parent, cx, .17, cz);
  }

  // The bottle of mashke and the kiddush cup, together on a walnut tray.
  function mashke(g) {
    put(RB(.27, .012, .17, .005), M.walnut, g, 0, .006, 0);
    for (const s of [-1, 1]) {
      put(RB(.27, .013, .008, .003), M.walnut, g, 0, .0165, s * .081);
      put(RB(.008, .013, .17, .003), M.walnut, g, s * .131, .0165, 0);
    }
    const b = new THREE.Group(); b.position.set(-.058, .0125, -.008); g.add(b);
    const shell = [[0, 0], [.034, 0], [.0375, .004], [.038, .02], ...turned([[.038, .146], [.0368, .162], [.031, .177], [.0215, .19], [.016, .202], [.014, .216], [.0135, .232]], 30), [.0135, .246]];
    lathe(shell, soft ? std('#d9b98a', { transparent: true, opacity: .32, roughness: .06, depthWrite: false })
      : new THREE.MeshPhysicalMaterial({ color: '#d8a45c', transparent: true, opacity: .2, roughness: .05, clearcoat: 1, clearcoatRoughness: .03, depthWrite: false }), b).castShadow = false;
    lathe([[0, .006], [.032, .006], [.0352, .011], ...turned([[.0352, .145], [.034, .16], [.0285, .1745], [.0205, .1855]], 20), [0, .186]],
      std('#6b2a05', { roughness: .16, emissive: '#7a2f02', emissiveIntensity: .16 }), b);
    lathe([[0, .206], [.0168, .206], [.0166, .22], [.0162, .235], [.0162, .2805], [.0155, .283], [.0135, .284], [0, .284]], std('#5a1e22', { roughness: .42, metalness: .15 }), b);
    for (const y of [.2095, .277]) ringAt(.0163, .0006, M.brass, b, 0, y, 0);
    const label = ctex(1024, 460, (c, w, h) => {
      const r = rng(613); agedPaper(c, w, h, r, '#f1e5c8');
      c.strokeStyle = '#a97a34'; c.lineWidth = 7; c.strokeRect(12, 14, w - 24, h - 28); c.strokeStyle = '#5a1e22'; c.lineWidth = 2; c.strokeRect(26, 28, w - 52, h - 56);
      c.textAlign = 'center'; c.fillStyle = '#5a1e22';
      c.font = `italic 700 104px ${SERIF}`; c.fillText('L’chaim', w / 2, 218);
      c.font = `600 60px ${SERIF}`; c.fillText('לחיים', w / 2, 306);
      c.fillStyle = '#a97a34'; c.fillRect(w / 2 - 120, 336, 240, 3);
      c.fillStyle = '#6a5136'; c.font = `500 34px ${SERIF}`; c.fillText('5734 · 1973', w / 2, 388);
      c.strokeStyle = '#a97a34'; c.lineWidth = 3;
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(w / 2 + s * (18 + i * 24), 100 - i * 4, 7, 15, s * (.5 + i * .12), 0, TAU); c.stroke(); }
    });
    put(CY(.0384, .0384, .072, 64, true, -Math.PI * .42, Math.PI * .84), std('#ffffff', { map: label, roughness: .74 }), b, 0, .078, 0);

    // the cup: a flared bowl with an engraved band, a knop on the stem, and its saucer
    const c = new THREE.Group(); c.position.set(.06, .0125, .012); g.add(c);
    const silver = std('#e6e5e1', { metalness: .94, roughness: .23 }), gilt = std('#d8b061', { metalness: .95, roughness: .27, side: THREE.BackSide });
    lathe([[0, 0], [.04, .001], [.0505, .0075], [.051, .0095], [.049, .0095], [.04, .005], [.026, .003], [0, .003]], silver, c);
    lathe([[0, .0045], [.027, .0045], [.0275, .008], [.021, .0125], [.0095, .019], [.0065, .029], [.0062, .035], [.0105, .0385], [.0105, .0425], [.0062, .046], ...turned([[.0072, .05], [.0165, .056], [.0255, .067], [.0292, .083], [.0298, .1], [.0304, .11], [.0316, .117]], 36), [.031, .1177], [.0305, .117]], silver, c);
    lathe([[0, .0605], ...turned([[.0145, .0605], [.0242, .07], [.028, .085], [.0287, .1], [.0294, .11], [.0306, .1172]], 30)], gilt, c);
    const band = ctex(1024, 128, (x, w, h) => {
      x.fillStyle = '#d6d5d0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5d5b57'; x.lineWidth = 4;
      for (const y of [8, h - 8]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
      x.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const cx = i * 64 + 32; x.beginPath(); x.moveTo(cx - 32, 64); x.bezierCurveTo(cx - 14, 14, cx + 14, 114, cx + 32, 64); x.stroke();
        for (const [dx, dy] of [[-8, 34], [0, 26], [8, 34], [0, 42]]) { x.beginPath(); x.arc(cx + 14 + dx, dy + (i % 2 ? 50 : 0), 5, 0, TAU); x.stroke(); }
      }
    });
    put(new THREE.CylinderGeometry(.0307, .0302, .019, 64, 1, true), std('#ffffff', { map: band, bumpMap: band, bumpScale: 1.2, metalness: .85, roughness: .32 }), c, 0, .0975, 0);
    for (const y of [.0875, .1075]) ringAt(.0305, .0007, silver, c, 0, y, 0);
    return g;
  }

  // The key to the first house: warded, on a ring with its tag.
  function houseKey(g) {
    const brass = std('#b98f47', { metalness: .92, roughness: .36 }), steel = std('#b9bbbd', { metalness: .95, roughness: .33 });
    lathe([[0, 0], [.058, 0], ...turned([[.06, .001], [.0685, .0065], [.0715, .0128], [.0702, .0148], [.0685, .0135], [.0635, .0075], [.052, .0035]], 30), [0, .003]], M.walnut, g);
    const k = new THREE.Group(); k.position.set(.004, .0135, .002); k.rotation.y = .5; k.rotation.z = .06; g.add(k);
    const bow = new THREE.Shape(); bow.absellipse(0, 0, .0125, .0145, 0, TAU);
    for (const [x, y, rx, ry] of [[-.0052, .0035, .0035, .0055], [.0052, .0035, .0035, .0055], [0, -.0072, .0042, .0032]]) { const h = new THREE.Path(); h.absellipse(x, y, rx, ry, 0, TAU); bow.holes.push(h); }
    const head = put(new THREE.ExtrudeGeometry(bow, { depth: .0026, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0008, bevelSegments: 3, curveSegments: 28 }), brass, k, -.034, -.0013, 0); head.rotation.x = -Math.PI / 2; head.rotation.z = Math.PI / 2;
    const shaft = put(CY(.0026, .0024, .05, 20), brass, k, .004, 0, 0); shaft.rotation.z = Math.PI / 2;
    for (const x of [-.0195, -.0165, .0135]) { const c = put(CY(.0038, .0038, .0018, 20), brass, k, x, 0, 0); c.rotation.z = Math.PI / 2; }
    for (const [x, d, w] of [[.0185, .012, .003], [.0225, .0085, .0032], [.0265, .012, .003]]) put(B(w, .0022, d), brass, k, x, 0, d / 2);
    put(B(.011, .0022, .005), brass, k, .0225, 0, .0035);
    const loop = put(new THREE.TorusGeometry(.0125, .0009, 10, 56), steel, g, -.034, .0145, .022); loop.rotation.set(Math.PI / 2 - .1, .08, 0);
    // a card tag, its corners cut, tied through a brass eyelet
    const tag = ctex(420, 210, (c, w, h) => {
      const r = rng(9); agedPaper(c, w, h, r, '#e7d5ab');
      c.fillStyle = '#26304e'; c.font = `600 42px ${HAND}`; c.textAlign = 'left';
      c.fillText('Rua Giácomo', 92, 78); c.fillText('Garrini, 9', 92, 124); c.fillStyle = '#7a2c2c'; c.font = `600 32px ${HAND}`; c.fillText('Chanucá 5734', 92, 172);
    });
    const s = new THREE.Shape(); s.moveTo(-.03, -.009); s.lineTo(-.023, -.0165); s.lineTo(.034, -.0165); s.lineTo(.034, .0165); s.lineTo(-.023, .0165); s.lineTo(-.03, .009); s.closePath();
    const eye = new THREE.Path(); eye.absarc(-.0225, 0, .0022, 0, TAU); s.holes.push(eye);
    const tg = new THREE.ShapeGeometry(s, 16), p = tg.attributes.position, uv = tg.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + .03) / .064, (p.getY(i) + .0165) / .033);
    const t = put(tg, std('#ffffff', { map: tag, roughness: .85, side: THREE.DoubleSide }), g, .014, .0115, .037); t.rotation.set(-Math.PI / 2 + .1, 0, -.12);
    return k;
  }

  // The school bell: a turned handle, a cast bell, and the clapper that swings inside it.
  function schoolBell(g) {
    const swing = new THREE.Group(); g.add(swing);
    const cast = std('#c79a4b', { metalness: .93, roughness: .28, side: THREE.DoubleSide }), wood = std('#7d4526', { roughness: .3 });
    lathe([[.0505, .0015], ...turned([[.052, 0], [.0535, .002], [.052, .007], [.0445, .018], [.0375, .035], [.0335, .053], [.0305, .066], [.024, .0745], [.012, .0785], [0, .0795]], 60)], cast, swing, 0, 0, 0, 72);
    lathe([[.0485, .002], [.041, .019], [.0345, .036], [.0305, .054], [.027, .066], [0, .073]], cast, swing, 0, 0, 0, 72);
    for (const [r, y] of [[.0506, .0095], [.0476, .0135], [.0342, .053]]) ringAt(r, .0007, cast, swing, 0, y, 0);
    lathe([[0, .0785], [.0065, .0785], [.0125, .0805], [.0125, .088], [.0085, .0935], [.0075, .1], [0, .1]], cast, swing);
    lathe([[0, .0995], ...turned([[.0088, .0995], [.0084, .1025], [.0118, .109], [.0128, .122], [.0098, .138], [.0082, .155], [.0108, .169], [.0145, .1815], [.0138, .191], [.008, .1985], [0, .2]], 60)], wood, swing);
    ringAt(.0091, .001, cast, swing, 0, .1025, 0);
    const clap = new THREE.Group(); clap.position.y = .068; swing.add(clap);
    put(CY(.0013, .0013, .05, 10), M.chrome, clap, 0, -.026, 0); put(new THREE.SphereGeometry(.0085, 20, 14), M.chrome, clap, 0, -.053, 0);
    return { swing, clap };
  }

  // The visitor's shoes, with the pointed toes that had gone out of style.
  function pointedShoes(g) {
    const along = (pts, t) => { // smooth interpolation through [t, value] pairs
      let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
      const [a, b] = [pts[i], pts[i + 1]], k = THREE.MathUtils.clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
      const m = j => { const l = pts[Math.max(0, j - 1)], n = pts[Math.min(pts.length - 1, j + 1)]; return (n[1] - l[1]) / (n[0] - l[0]); };
      const d = b[0] - a[0], k2 = k * k, k3 = k2 * k;
      return (2 * k3 - 3 * k2 + 1) * a[1] + (k3 - 2 * k2 + k) * d * m(i) + (-2 * k3 + 3 * k2) * b[1] + (k3 - k2) * d * m(i + 1);
    };
    const W = [[0, .0045], [.05, .012], [.14, .0235], [.28, .0405], [.38, .046], [.5, .043], [.64, .034], [.78, .0315], [.9, .0312], [.96, .0235], [.988, .0125], [1, 0]];
    const H = [[0, .015], [.08, .024], [.2, .034], [.33, .05], [.45, .073], [.52, .083], [.65, .078], [.8, .075], [.93, .085], [1, .084]];
    const L = .31, zAt = t => L * (.5 - t);
    const hide = new THREE.MeshPhysicalMaterial({ color: '#3a1c10', roughness: .34, clearcoat: soft ? 0 : .7, clearcoatRoughness: .2, side: THREE.DoubleSide });
    const lining = std('#b48a5c', { roughness: .8, side: THREE.DoubleSide }), soleM = std('#1c1310', { roughness: .55 }), welt = std('#7b5128', { roughness: .6 }), lace = std('#1f120c', { roughness: .75 });
    function shoe(side) {
      const s = new THREE.Group(); g.add(s);
      const cx = t => side * .009 * Math.sin(Math.PI * Math.min(1, t * 1.15)), LIFT = .011;
      // where the upper stops: closed over the toes, open at the ankle
      const open = t => Math.PI / 2 - .62 * THREE.MathUtils.smoothstep(t, .47, .56);
      const upper = (t, a, shrink = 0) => { const w = along(W, t) - shrink, h = along(H, t) - shrink; return [cx(t) + w * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .78), LIFT + h * Math.pow(Math.abs(Math.sin(a)), .82), zAt(t)]; };
      function half(sign, mat, shrink) {
        const nu = 60, nv = 18, p = [], idx = [];
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const t = i / nu, a = open(t) * j / nv; p.push(...upper(t, sign > 0 ? a : Math.PI - a, shrink)); }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = i * (nv + 1) + j; idx.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(idx); geo.computeVertexNormals(); put(geo, mat, s);
      }
      for (const k of [-1, 1]) { half(k, hide, 0); half(k, lining, .0022); }
      const outline = (grow, t0 = 0) => { const pts = [], n = 48; for (let i = 0; i <= n; i++) { const t = t0 + (1 - t0) * i / n; pts.push(V2(cx(t) + along(W, t) + grow, -zAt(t))); } for (let i = n; i >= 0; i--) { const t = t0 + (1 - t0) * i / n; pts.push(V2(cx(t) - along(W, t) - grow, -zAt(t))); } return new THREE.Shape(pts); };
      const slab = (shape, y, h, mat) => { put(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }), mat, s, 0, y, 0).rotation.x = -Math.PI / 2; };
      slab(outline(.004), .0075, .004, welt); slab(outline(.0034), .003, .005, soleM); slab(outline(.0028, .7), -.017, .021, soleM);
      slab(outline(-.003), LIFT, .003, lining);
      // topline, toe-cap seam, facings and laces
      const tube = (pts, r, m) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), pts.length * 4, r, 7), m, s);
      const run = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
      for (const k of [0, 1]) tube(run(22, q => { const t = .5 + .492 * q; return upper(t, k ? Math.PI - open(t) : open(t)); }), .0016, hide);
      for (const t of [.235, .245]) tube(run(17, q => upper(t, .08 + q * (Math.PI - .16), -.0004)), .0006, lace);
      for (const k of [-1, 1]) tube(run(9, q => upper(.335 + .15 * q, Math.PI / 2 + k * (.2 + .1 * q), -.0004)), .0007, lace);
      for (let i = 0; i < 5; i++) { const t = .35 + i * .03; tube(run(7, q => upper(t, Math.PI / 2 - .3 + .6 * q, -.0014)), .0014, lace); }
      for (const k of [-1, 1]) tube(run(12, q => { const a = q * TAU; return [cx(.48) + k * (.011 - .011 * Math.cos(a)), LIFT + along(H, .47) + .004 - .004 * q, zAt(.47) + .008 * Math.sin(a)]; }), .0012, lace);
      return s;
    }
    const l = shoe(-1), r = shoe(1);
    // heels stand on the tray; the soles rest at the ball of the foot
    for (const [s, x, a] of [[l, -.062, .06], [r, .062, -.09]]) { s.position.set(x, .0245, 0); s.rotation.set(.07, a, 0, 'YXZ'); }
    r.position.z = .012;
  }

  // The visit to New York: an airline ticket in its folder, with the four cities noted on a card.
  function airTicket(g) {
    const folder = ctex(840, 380, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, w, h); sky.addColorStop(0, '#13487a'); sky.addColorStop(1, '#2d7fae'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(0, h); c.lineTo(w, h * .2); c.lineTo(w, h * .52); c.lineTo(w * .4, h); c.fill();
      c.save(); c.translate(w * .73, h * .42); c.rotate(-.42); c.fillStyle = '#f7f3e8';
      c.beginPath(); c.moveTo(112, 0); c.quadraticCurveTo(100, -11, 60, -11); c.lineTo(20, -11); c.lineTo(-34, -78); c.lineTo(-52, -78); c.lineTo(-22, -11); c.lineTo(-72, -9); c.lineTo(-92, -34); c.lineTo(-106, -34); c.lineTo(-94, 0);
      c.lineTo(-106, 34); c.lineTo(-92, 34); c.lineTo(-72, 9); c.lineTo(-22, 11); c.lineTo(-52, 78); c.lineTo(-34, 78); c.lineTo(20, 11); c.lineTo(60, 11); c.quadraticCurveTo(100, 11, 112, 0); c.fill(); c.restore();
      c.fillStyle = '#f7f3e8'; c.textAlign = 'left'; c.font = `700 40px ${SANS}`; c.fillText('PASSAGEM AÉREA', 48, 84); c.font = `400 26px ${SANS}`; c.fillText('Air ticket', 50, 122);
      c.fillStyle = '#d2453a'; c.fillRect(48, 150, 150, 7);
      c.fillStyle = '#f7f3e8'; c.font = `600 34px ${SANS}`; c.fillText('Rio de Janeiro', 48, 272); c.fillText('New York', 48, 320);
      const r = rng(4); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${r() * .08})`; c.fillRect(r() * w, r() * h, 2, 2); }
    });
    const coupon = ctex(840, 360, (c, w, h) => {
      const r = rng(77); agedPaper(c, w, h, r, '#f0e6cd'); c.strokeStyle = '#b44a40'; c.lineWidth = 2; c.strokeRect(20, 20, w - 40, h - 40);
      for (const y of [96, 172, 248]) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
      for (const x of [330, 560]) { c.beginPath(); c.moveTo(x, 96); c.lineTo(x, h - 20); c.stroke(); }
      c.fillStyle = '#b44a40'; c.font = `700 28px ${SANS}`; c.fillText('BILHETE DE PASSAGEM', 40, 68);
      c.font = `500 15px ${SANS}`; for (const [t, x, y] of [['PASSAGEIRO', 34, 116], ['DE', 344, 116], ['PARA', 574, 116]]) c.fillText(t, x, y);
      c.fillStyle = '#2b3352'; c.font = `600 34px ${HAND}`; c.fillText('Sra. E. Alpern', 40, 158); c.fillText('Rio', 350, 158); c.fillText('New York', 580, 158); c.fillText('New York', 350, 234); c.fillText('Rio', 580, 234);
    });
    const card = ctex(400, 300, (c, w, h) => {
      const r = rng(41); agedPaper(c, w, h, r, '#f7f0dd'); c.fillStyle = '#26304e'; c.font = `600 40px ${HAND}`; c.textAlign = 'left';
      ['Worcester', 'Boston', 'Springfield', 'Providence'].forEach((t, i) => { c.fillText(t, 74, 68 + i * 62); c.strokeStyle = '#3f6b4a'; c.lineWidth = 5; c.beginPath(); c.moveTo(34, 56 + i * 62); c.lineTo(43, 67 + i * 62); c.lineTo(58, 42 + i * 62); c.stroke(); });
    });
    put(RB(.2, .0016, .09, .0006), std('#13487a', { roughness: .5 }), g, 0, .0008, 0);
    const slip = new THREE.Group(); g.add(slip); flat(.186, .08, coupon, slip, .012, .0021, -.004);
    flat(.2, .09, folder, g, 0, .0032, 0, { roughness: .42 }).rotation.z = .012;
    const note = flat(.076, .057, card, g, .112, .0046, -.004); note.rotation.z = -.12;
    return { slip, note };
  }

  // A corner torn from a letter, lying on the envelope it was handed over in. The writing is suggested, not legible.
  function tornCorner(g) {
    const envelope = ctex(420, 280, (c, w, h) => { const r = rng(12); agedPaper(c, w, h, r, '#efe7d3'); c.strokeStyle = 'rgba(110,86,54,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * .58); c.lineTo(w, 0); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(0, 3); c.lineTo(w / 2, h * .58 + 3); c.lineTo(w, 3); c.stroke(); });
    flat(.13, .087, envelope, g, 0, .001, 0);
    const paper = ctex(400, 330, (c, w, h) => {
      const r = rng(58); agedPaper(c, w, h, r, '#fbf6e8');
      scribble(c, 30, 60, 300, 4, 32, r, 'rgba(40,46,70,.55)', 1.7);   // the end of his own letter
      scribble(c, 60, 218, 210, 3, 38, r, 'rgba(24,42,120,.92)', 3);   // the note added beneath it
    });
    const W = .084, H = .068, r = rng(17), pts = [V2(0, 0), V2(W, 0), V2(W, H * .86)];
    for (let i = 1; i < 26; i++) { const t = i / 26; pts.push(V2(W * (1 - t) + (r() - .5) * .003, H * (.86 + .14 * t) - .017 * t * t + (r() - .5) * .0036)); }
    pts.push(V2(.002, H * .8), V2(0, H * .6));
    const geo = new THREE.ShapeGeometry(new THREE.Shape(pts)), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W, p.getY(i) / H);
    const lift = new THREE.Group(); lift.position.set(-.004, .0036, .004); lift.rotation.y = .16; g.add(lift);
    const m = put(geo, std('#ffffff', { map: paper, roughness: .9, side: THREE.DoubleSide }), lift, -W / 2, 0, H / 2); m.rotation.x = -Math.PI / 2;
    const under = put(geo, std('#cdbd97', { roughness: 1, side: THREE.DoubleSide }), lift, -W / 2 + .0007, -.0008, H / 2 - .0007); under.rotation.x = -Math.PI / 2;
    return lift;
  }

  // The cousin's letter from East Germany, half out of its envelope.
  function cousinsLetter(g) {
    const env = ctex(660, 430, (c, w, h) => {
      const r = rng(84); agedPaper(c, w, h, r, '#d8d3c2');
      const rough = c.createLinearGradient(0, 0, w, h); rough.addColorStop(0, 'rgba(90,100,90,.12)'); rough.addColorStop(1, 'rgba(120,96,60,.12)'); c.fillStyle = rough; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fbf9f0'; c.fillRect(w - 134, 26, 104, 126); for (let i = 0; i < 9; i++) for (const y of [26, 152]) { c.fillStyle = '#d8d3c2'; c.beginPath(); c.arc(w - 128 + i * 12, y, 3.6, 0, TAU); c.fill(); }
      c.fillStyle = '#7d2d2a'; c.fillRect(w - 126, 34, 88, 110); c.fillStyle = '#e8dcc0'; c.textAlign = 'center'; c.font = `800 31px ${SANS}`; c.fillText('DDR', w - 82, 134); c.font = `700 24px ${SANS}`; c.fillText('35', w - 58, 60);
      c.fillStyle = '#c9a76a'; c.fillRect(w - 112, 76, 60, 32); c.fillStyle = '#7d2d2a'; for (let i = 0; i < 4; i++) c.fillRect(w - 106 + i * 14, 82, 7, 14);
      c.strokeStyle = 'rgba(30,30,34,.72)'; c.lineWidth = 3; for (const q of [44, 33]) { c.beginPath(); c.arc(w - 160, 108, q, 0, TAU); c.stroke(); } c.fillStyle = 'rgba(30,30,34,.75)'; c.font = `700 17px ${SANS}`; c.fillText('1984', w - 160, 114);
      c.save(); c.translate(44, 44); c.strokeStyle = '#1f4e8c'; c.lineWidth = 4; c.strokeRect(0, 0, 176, 54); c.fillStyle = '#1f4e8c'; c.textAlign = 'left'; c.font = `800 25px ${SANS}`; c.fillText('LUFTPOST', 18, 37); c.restore();
      c.textAlign = 'left'; c.fillStyle = '#22283f'; c.font = `600 40px ${HAND}`; ['Rabbiner S. Alpern', 'São Paulo', 'Brasilien'].forEach((t, i) => c.fillText(t, 190 + i * 14, 244 + i * 52));
    });
    const page = ctex(620, 400, (c, w, h) => { const r = rng(85); agedPaper(c, w, h, r, '#ece6d2'); for (let y = 40; y < h; y += 26) { c.strokeStyle = 'rgba(70,96,130,.22)'; c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); } scribble(c, 40, 58, w - 90, 12, 26, r, 'rgba(26,28,50,.86)', 2.2); });
    const slip = new THREE.Group(); g.add(slip); flat(.142, .09, page, slip, .006, .0012, -.014).rotation.z = -.03;
    put(RB(.155, .0014, .1, .0005), std('#d2ccba', { roughness: .92 }), g, 0, .0026, 0); flat(.155, .1, env, g, 0, .0036, 0);
    return slip;
  }

  // His honours in an open presentation case: the citizen's scroll, the state medal and the Assembly's collar.
  function honoursCase(g) {
    const velvet = std('#152a4d', { roughness: .95 }), red = std('#a52227', { roughness: .6 }), white = std('#faf7ed', { roughness: .7 }), ink = std('#171b20', { roughness: .5 });
    const W = .34, D = .2;
    put(RB(W, .02, D, .004), M.walnut, g, 0, .01, 0);
    for (const s of [-1, 1]) { put(RB(W, .022, .011, .003), M.walnut, g, 0, .03, s * (D / 2 - .0055)); put(RB(.011, .022, D, .003), M.walnut, g, s * (W / 2 - .0055), .03, 0); }
    put(RB(W - .024, .008, D - .024, .003), velvet, g, 0, .023, 0);
    const lid = new THREE.Group(); lid.position.set(0, .041, -D / 2 + .004); lid.rotation.x = -.32; g.add(lid);
    put(RB(W, D, .012, .004), M.walnut, lid, 0, D / 2, -.006); put(RB(W - .026, D - .026, .005, .002), std('#f1e9d8', { roughness: .6 }), lid, 0, D / 2, .001);
    const plate = ctex(700, 240, (c, w, h) => { c.fillStyle = '#d4ad5c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6b4a16'; c.lineWidth = 4; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#3d2a0c'; c.textAlign = 'center'; c.font = `600 56px ${SERIF}`; c.fillText('São Paulo', w / 2, 100); c.font = `500 42px ${SERIF}`; c.fillText('1976 · 2003 · 2018', w / 2, 172); });
    put(new THREE.PlaneGeometry(.14, .048), std('#ffffff', { map: plate, metalness: .55, roughness: .36 }), lid, 0, D / 2, .0042);
    const Y = .0275;
    // 1976: the citizen's scroll, tied in the city's red
    const scroll = put(CY(.0115, .0115, .12, 32), M.paper, g, -.105, Y + .0115, .002); scroll.rotation.x = Math.PI / 2;
    for (const z of [-.058, .062]) { const e = put(CY(.0075, .0075, .001, 24), std('#cdbd97'), g, -.105, Y + .0115, z); e.rotation.x = Math.PI / 2; }
    put(CY(.0121, .0121, .011, 32), red, g, -.105, Y + .0115, .002).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const t = put(RB(.006, .0012, .034, .0004), red, g, -.105 + s * .008, Y + .001, .034); t.rotation.y = s * .22; }
    put(CY(.009, .0095, .003, 28), std('#8d1c22', { roughness: .4 }), g, -.105, Y + .024, .002);
    // a ribbon folded to a point, in the state's red, white and black
    const ribbon = x => { for (const s of [-1, 1]) [ink, white, red].forEach((m, i) => { const b = put(B(.0055, .0012, .062), m, g, x + s * (.0135 + i * .0055 - .0055), Y + .0012 + i * .0001, -.043); b.rotation.y = s * .3; }); ringAt(.0045, .0011, M.brass, g, x, Y + .004, -.012); };
    // 2003: the bandeirante medal, struck in silver
    ribbon(0);
    const face = ctex(360, 360, (c, w, h) => {
      const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#f6f4ec'); q.addColorStop(.5, '#b9b6ae'); q.addColorStop(1, '#ece9e0'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#6a665d'; c.lineWidth = 4; for (const a of [166, 140]) { c.beginPath(); c.arc(180, 180, a, 0, TAU); c.stroke(); }
      c.fillStyle = '#6a665d'; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; c.beginPath(); c.arc(180 + 153 * Math.cos(a), 180 + 153 * Math.sin(a), 3, 0, TAU); c.fill(); }
      c.beginPath(); c.ellipse(180, 98, 46, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(180, 88, 22, 18, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(180, 114, 17, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(148, 142); c.quadraticCurveTo(180, 126, 212, 142); c.lineTo(222, 228); c.lineTo(202, 228); c.lineTo(208, 286); c.lineTo(186, 286); c.lineTo(180, 238); c.lineTo(172, 286); c.lineTo(150, 286); c.lineTo(158, 228); c.lineTo(138, 228); c.closePath(); c.fill();
      c.lineWidth = 6; c.beginPath(); c.moveTo(232, 126); c.lineTo(214, 292); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(108, 290); c.lineTo(252, 290); c.stroke();
    });
    const disc = put(new THREE.CylinderGeometry(.0275, .0275, .0045, 72), [M.silver, std('#ffffff', { map: face, bumpMap: face, bumpScale: .8, metalness: .72, roughness: .34 }), M.silver], g, 0, Y + .003, .02); disc.rotation.y = 0;
    ringAt(.0272, .0011, M.chrome, g, 0, Y + .0052, .02);
    // 2018: the Assembly's collar, a white cross edged in red around a gilt centre
    ribbon(.1);
    const arm = new THREE.Shape([V2(-.0055, .006), V2(.0055, .006), V2(.0125, .0262), V2(0, .0225), V2(-.0125, .0262)]), core = new THREE.Shape([V2(-.003, .008), V2(.003, .008), V2(.0085, .0222), V2(0, .0196), V2(-.0085, .0222)]);
    const cross = new THREE.Group(); cross.position.set(.1, Y, .02); g.add(cross);
    for (let i = 0; i < 4; i++) {
      const a = new THREE.Group(); a.rotation.y = i * Math.PI / 2; cross.add(a);
      put(new THREE.ExtrudeGeometry(arm, { depth: .003, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0006, bevelSegments: 2 }), white, a, 0, .001, 0).rotation.x = -Math.PI / 2;
      put(new THREE.ExtrudeGeometry(core, { depth: .001, bevelEnabled: false }), red, a, 0, .0046, 0).rotation.x = -Math.PI / 2;
    }
    put(CY(.0115, .0115, .005, 40), M.brass, cross, 0, .005, 0); put(CY(.009, .009, .0012, 40), ink, cross, 0, .0078, 0); put(CY(.0045, .0045, .0014, 5), M.brass, cross, 0, .0085, 0);
    return lid;
  }

  // The family's suitcase from the escape to America: rubbed leather, two straps, a paper label.
  function suitcase(g) {
    const W = .37, H = .235, D = .125;
    const hide = ctex(700, 460, (c, w, h) => {
      const r = rng(1939); c.fillStyle = '#80522c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { c.fillStyle = r() < .5 ? `rgba(255,216,160,${r() * .08})` : `rgba(28,12,4,${r() * .12})`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 2); }
      c.lineCap = 'round'; for (let i = 0; i < 46; i++) { c.strokeStyle = `rgba(${r() < .6 ? '226,184,128' : '40,18,6'},${.1 + r() * .22})`; c.lineWidth = .8 + r() * 1.6; const x = r() * w, y = r() * h, a = r() * TAU, l = 14 + r() * 70; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + 5, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      const v = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(36,14,4,.5)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
    });
    const body = std(new THREE.Color(1.55, 1.5, 1.45), { map: hide, bumpMap: hide, bumpScale: .6, roughness: .58 }), dark = std('#3b2010', { roughness: .5 }), stitch = std('#c9a673', { roughness: .8 });
    put(RB(W, H, D, .016, 5), body, g, 0, H / 2, 0);
    put(RB(W + .0025, H + .0025, .005, .002), dark, g, 0, H / 2, .012);                     // the join of lid and case
    for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) put(RB(.042, .042, .02, .009, 3), dark, g, sx * (W / 2 - .0195), sy ? H - .0195 : .0195, sz * (D / 2 - .0085));
    for (const sx of [-1, 1]) {
      const x = sx * .098;
      put(RB(.021, H + .006, D + .006, .004), dark, g, x, H / 2, 0);
      for (const e of [-.0083, .0083]) for (let i = 0; i < 17; i++) put(B(.0011, .0065, .0006), stitch, g, x + e, .018 + i * .0124, D / 2 + .0032);
      const b = new THREE.Group(); b.position.set(x, H * .66, D / 2 + .005); g.add(b);       // the buckle
      for (const [bx, by, w, h] of [[0, .013, .031, .003], [0, -.013, .031, .003], [-.014, 0, .003, .028], [.014, 0, .003, .028]]) put(RB(w, h, .003, .001), M.oldBrass, b, bx, by, 0);
      put(CY(.0012, .0012, .026, 8), M.oldBrass, b, 0, .001, .0018);
      put(RB(.026, .02, .004, .0015), M.oldBrass, g, sx * .048, H - .012, D / 2 + .0015); put(RB(.012, .008, .005, .002), M.oldBrass, g, sx * .048, H - .017, D / 2 + .0035);
      const lug = put(new THREE.TorusGeometry(.007, .0016, 8, 24), M.oldBrass, g, sx * .046, H + .004, .012); lug.rotation.y = Math.PI / 2;
    }
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.046, .008, .012], [-.041, .022, .012], [-.022, .03, .012], [.022, .03, .012], [.041, .022, .012], [.046, .008, .012]].map(([x, y, z]) => V3(x, H + y, z))), 40, .0062, 12), dark, g);
    const label = ctex(520, 360, (c, w, h) => {
      const r = rng(40); agedPaper(c, w, h, r, '#e6d6b0'); c.strokeStyle = '#8d3a2a'; c.lineWidth = 7; c.strokeRect(16, 16, w - 32, h - 32); c.lineWidth = 2; c.strokeRect(28, 28, w - 56, h - 56);
      c.fillStyle = '#2b3150'; c.textAlign = 'center'; c.font = `600 66px ${HAND}`; c.fillText('Dokshitz', w / 2, 142); c.font = `600 54px ${HAND}`; c.fillText('America', w / 2, 264);
      c.strokeStyle = '#8d3a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, 166); c.lineTo(w / 2, 206); c.moveTo(w / 2 - 12, 194); c.lineTo(w / 2, 208); c.lineTo(w / 2 + 12, 194); c.stroke();
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(110,70,30,.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, TAU); c.fill(); }
    });
    const tag = put(new THREE.PlaneGeometry(.1, .069), std('#ffffff', { map: label, roughness: .9 }), g, .002, H * .36, D / 2 + .0012); tag.rotation.z = -.05; tag.castShadow = false;
  }

  // The home film of their Sheva Brachos: its tin, and the reel with the end of the film run out on the shelf.
  function filmReel(g) {
    const tinM = std('#aeb2b4', { metalness: .85, roughness: .36 }), R = .086;
    const tin = new THREE.Group(); tin.position.set(-.028, .0005, -.03); tin.rotation.x = -.17; g.add(tin);
    const disc = (r, d, mat, z, y = R) => { const m = put(CY(r, r, d, 72), mat, tin, 0, y, z); m.rotation.x = Math.PI / 2; return m; };
    disc(R, .017, tinM, 0); disc(R + .0016, .009, tinM, .0065);
    for (const [r, z] of [[R - .004, .0112], [R - .014, .0112]]) put(new THREE.TorusGeometry(r, .0011, 8, 72), tinM, tin, 0, R, z);
    const label = ctex(560, 560, (c, w, h) => {
      const r = rng(60); c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, TAU); c.clip(); agedPaper(c, w, h, r, '#efe4c6');
      c.strokeStyle = '#27466b'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 22, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 36, 0, TAU); c.stroke();
      c.fillStyle = '#27466b'; c.textAlign = 'center'; c.font = `700 30px ${SANS}`; c.fillText('HOME MOVIE', w / 2, 128);
      c.fillStyle = '#2b2a35'; c.font = `600 68px ${HAND}`; c.fillText('Sheva Brachos', w / 2, 262); c.font = `600 50px ${HAND}`; c.fillText('Kislev 5721', w / 2, 338); c.fillText('1960', w / 2, 402);
    });
    const face = put(new THREE.CircleGeometry(.064, 64), std('#ffffff', { map: label, roughness: .85 }), tin, 0, R, .0114); face.castShadow = false;
    const reel = new THREE.Group(); reel.position.set(.062, .0585, .034); reel.rotation.set(-.2, -.22, 0, 'YXZ'); g.add(reel);
    const spin = new THREE.Group(); reel.add(spin);
    const flange = new THREE.Shape(); flange.absarc(0, 0, .058, 0, TAU);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, h = new THREE.Path(); h.absarc(.0325 * Math.cos(a), .0325 * Math.sin(a), .0135, 0, TAU); flange.holes.push(h); }
    const hub = new THREE.Path(); hub.absarc(0, 0, .0042, 0, TAU); flange.holes.push(hub);
    const fg = new THREE.ExtrudeGeometry(flange, { depth: .0011, bevelEnabled: true, bevelSize: .0005, bevelThickness: .0004, bevelSegments: 2, curveSegments: 40 });
    for (const z of [-.0062, .0046]) put(fg, tinM, spin, 0, 0, z);
    const wound = std('#241c1a', { roughness: .3 });
    put(CY(.05, .05, .0092, 72), wound, spin).rotation.x = Math.PI / 2;
    for (const r of [.05, .044, .036, .028]) put(new THREE.TorusGeometry(r, .0004, 6, 72), std('#4a3a33', { roughness: .4 }), spin, 0, 0, .0045);
    put(CY(.013, .013, .0126, 40), tinM, spin).rotation.x = Math.PI / 2;
    // the loose end: a ribbon of 8 mm film, holes down one side
    const strip = ctex(1024, 64, (c, w, h) => { c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h); const r = rng(8); for (let x = 4; x < w; x += 32) { c.fillStyle = '#e9dcc0'; c.fillRect(x + 10, 5, 9, 10); const q = 90 + r() * 80; c.fillStyle = `rgb(${q},${q * .82 | 0},${q * .62 | 0})`; c.fillRect(x, 20, 28, 38); } });
    const path = new THREE.CatmullRomCurve3([[.112, .066, .032], [.117, .03, .034], [.112, .0065, .042], [.085, .001, .06], [.045, .001, .071], [0, .001, .068], [-.03, .005, .076], [-.045, .016, .086]].map(p => V3(...p)));
    const p = [], uv = [], idx = [], n = 90, side = V3(-.2, 0, .98).normalize();
    for (let i = 0; i <= n; i++) { const c = path.getPointAt(i / n); for (const s of [-1, 1]) { p.push(c.x + side.x * s * .0042, c.y, c.z + side.z * s * .0042); uv.push(i / n, s > 0 ? 1 : 0); } if (i < n) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
    put(rg, std('#ffffff', { map: strip, roughness: .32, side: THREE.DoubleSide }), g);
    return spin;
  }

  // Seventeen kippot, one for each of the Bar Mitzvah in Suriname: a stack of twelve and five laid beside it.
  function seventeenKippot(g) {
    const r0 = .078, h0 = .04, R = (r0 * r0 + h0 * h0) / (2 * h0), th = Math.asin(r0 / R);
    const cap = new THREE.SphereGeometry(R, 60, 16, 0, TAU, 0, th); cap.translate(0, h0 - R, 0);
    const satin = (bg, trim, seed) => ctex(768, 256, (c, w, h) => {
      const r = rng(seed); c.fillStyle = bg; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * .05})`; c.fillRect(r() * w, r() * h, 1.4, 12); }
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(i * w / 6 - 1.5, 0, 3, h); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(i * w / 6 + 2, 0, 1.5, h); }
      c.fillStyle = trim; c.fillRect(0, h - 30, w, 5); for (let x = 0; x < w; x += 16) { c.beginPath(); c.arc(x + 8, h - 14, 4, 0, TAU); c.fill(); }
    });
    const mats = [['#f3f0e6', '#c5a04e', 1], ['#1f3b70', '#dfe5ee', 2], ['#6d1f2c', '#e4c57c', 3]].map(([bg, trim, s]) => [std('#ffffff', { map: satin(bg, trim, s), roughness: .44, side: THREE.DoubleSide }), std(trim, { roughness: .5 }), std(bg, { roughness: .5 })]);
    const rim = new THREE.TorusGeometry(r0, .0013, 7, 72), knob = new THREE.SphereGeometry(.004, 14, 8);
    const one = (k, x, y, z, ax = 0, az = 0) => { const q = new THREE.Group(), [m, t, b] = mats[k % 3]; q.position.set(x, y, z); q.rotation.set(ax, k * 1.3, az, 'ZXY'); g.add(q); put(cap, m, q); put(rim, t, q, 0, .001, 0).rotation.x = Math.PI / 2; put(knob, b, q, 0, h0 + .001, 0).scale.y = .55; return q; };
    const r = rng(17), top = [];
    for (let i = 0; i < 12; i++) top.push(one(i, -.052 + (r() - .5) * .004, .0015 + i * .0082, -.01 + (r() - .5) * .004, (r() - .5) * .03, (r() - .5) * .03));
    for (let i = 0; i < 5; i++) one(i + 1, .098 + (r() - .5) * .003, .0015 + i * .0082, .022 + (r() - .5) * .003, (r() - .5) * .03, (r() - .5) * .03);
    return top[11];
  }

  return { suitcase, filmReel, seventeenKippot, openTable, mashke, houseKey, schoolBell, pointedShoes, airTicket, tornCorner, cousinsLetter, honoursCase, lathe, flat };
}
