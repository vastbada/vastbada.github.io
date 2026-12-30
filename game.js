/* 게임 진행. 내용을 바꿀 때는 data.js만 고치면 됩니다. */
{
const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
const cv = $('cv'), cx = cv.getContext('2d'), rnd = Math.random, sfx = (n, x) => SFX.play(n, x), WK = Object.keys(WEATHER);
const zoneOf = id => ZONES.find(z => z.id === id), castOf = id => CAST.filter(c => c.zone === id && (!c.after || save.met.includes(c.after) || save.met.includes(c.id))).sort((a, b) => !!a.after - !!b.after);   /* 부대장이 대장보다 먼저 */

/* 진행 저장 (이 브라우저에만) */
let save = { met: [], wear: '' };
try { const s = JSON.parse(localStorage.getItem('gureumi') || 'null'); if (s && Array.isArray(s.met)) save = { met: s.met.filter(i => PLAY.some(c => c.id === i)), wear: s.wear || '', at: s.at }; } catch (e) {}
const keep = () => { try { localStorage.setItem('gureumi', JSON.stringify(save)); return true; } catch (e) { return false; } };
const champ = () => PLAY.every(c => save.met.includes(c.id));  /* 모두 만났나 */
/* 구역의 모두를 만나야 그 날씨(색)를 얻음. 넷을 다 모으면 무지개 */
const met = c => save.met.includes(c.id), owned = () => WK.filter(w => CAST.filter(c => c.zone === w).every(met));
const looks = () => { const o = owned(); return o.length === 4 ? [...o, 'rainbow'] : o; };
const locked = c => c.boss && c.zone !== 'deep' && !met(c) && CAST.some(x => x.zone === c.zone && !x.boss && !met(x));

/* ── 화면 ── */
let S = 3, W = 0, H = 0, area = 0, ground = 0, bx = 0, px = 0, cam = 0, world, mapImg, stages = {};
const st = { scene: 'world', zone: 'deep', foe: null, img: null, broken: null, shake: 0, flash: 0, fall: 0, hurt: 0, shots: [], bits: [], cx: 0, cy: 0, tx: 0, ty: 0, wipe: 0, wear: '' };
const size = () => {
  const m = innerWidth <= 760, panel = m ? 336 : 206;
  S = Math.max(1, Math.min(Math.floor((innerHeight - panel) / 168), Math.floor(innerWidth / (m ? 172 : 230)), 4));
  W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S); cv.width = W * S; cv.height = H * S; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
  area = H - Math.ceil((panel + 46) / S); ground = area - 3; const gap = Math.min(W * .24, 110); bx = Math.round(W / 2 - gap); px = Math.round(W / 2 + gap * 1.05);
  world = ART.deep(W, H, ground); mapImg = ART.map(W, H, area); stages = {}; if (st.scene === 'map') { tags(); aim(); st.cx = st.tx; st.cy = st.ty; }
  finTop(); loadPics().then(() => { if (foe && st.img) dress(); });
};
const stageImg = z => stages[z] = stages[z] || ART.stage[z](W, H, ground);

const dots = Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd(), v: .3 + rnd() }));
const burst = (x, y, n, col) => { for (let i = 0; i < n; i++) st.bits.push({ x, y, vx: (rnd() - .5) * 3, vy: -rnd() * 2.4, l: 30 + rnd() * 30, c: col[i % col.length], s: 1 + (rnd() * 3 | 0) }); };
const ring = (x, y, r) => { cx.fillStyle = '#e9fbff'; for (let a = 0; a < 16; a++) cx.fillRect(x + Math.cos(a * .393) * r | 0, y + Math.sin(a * .393) * r | 0, 1, 1); };
const mist = (y, h, col, sp) => { cx.fillStyle = col; for (let i = 0; i < 5; i++) { const w = 90 + i * 22, X = ((i * 97 + t * sp * (i % 2 ? 1 : .6)) % (W + w * 2)) - w; for (let b = 0; b < h; b += 2) { const k = Math.sin((b + 1) / h * Math.PI) * w / 2; cx.fillRect(X - k | 0, y + b + (i % 3) * 7 | 0, k * 2 | 0, 1); } } };
/* 번개: 위에서 아래로 꺾이며 내려치고, 가지가 갈라지고, 닿은 곳에 불꽃이 튐 */
let bolts = [], nextBolt = 40;
const spark = (x, y, n, k) => { for (let i = 0; i < n; i++) st.bits.push({ x, y, vx: (rnd() - .5) * k, vy: -rnd() * k * .55, g: .09, l: 9 + rnd() * 8, c: i % 2 ? '#fffbe0' : '#c79bff', s: 1 }); };
const strike = (x0, y0, x1, y1, w, fall, sparks) => {
  const path = (a, b, c, d, n, j) => { const P = [[a, b]]; for (let i = 1; i < n; i++) P.push([a + (c - a) * i / n + (rnd() - .5) * j, b + (d - b) * i / n]); P.push([c, d]); return P; };
  const h = y1 - y0, n = Math.max(4, h / 13 | 0), main = path(x0, y0, x1, y1, n, Math.min(26, h * .3)), arms = [];
  for (let i = 1; i < n - 1; i++) if (rnd() < .4) { const [a, b] = main[i], d = rnd() < .5 ? -1 : 1, l = h * (.1 + rnd() * .16); arms.push(path(a, b, a + d * l * .9, b + l, 3, 6)); }
  bolts.push({ main, arms, w, fall, n: sparks, age: 0, hit: false, l: 14 });
};
const line = (P, w, col, skip, upto = 1) => { cx.fillStyle = col; const all = P.length - 1; for (let i = 1; i <= all; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.max(Math.abs(c - a), Math.abs(d - b)) | 0 || 1; for (let k = 0; k <= n; k++) { if ((i - 1 + k / n) / all > upto) return; if (!skip || (k + i) % 3) cx.fillRect(a + (c - a) * k / n - w / 2 | 0, b + (d - b) * k / n | 0, w, 1); } } };
/* 위에서부터 내려오다가 땅에 닿으면 불꽃이 튀고, 잠깐 남았다가 사라짐 */
const thunder = () => {
  for (const b of bolts) {
    const k = Math.min(1, ++b.age / b.fall); if (k === 1) { if (!b.hit) { b.hit = true; const [x, y] = b.main[b.main.length - 1]; spark(x, y, b.n, b.w); if (b.w > 1) sfx('bolt', .45); } b.l--; }
    const old = b.l < 6; line(b.main, b.w + (b.w > 2 ? 4 : 2), '#8f5fe0', true, k); if (b.hit) for (const a of b.arms) line(a, 1, '#c79bff', old); line(b.main, b.w, old ? '#d9b8ff' : '#fffbe0', old, k);
  }
  bolts = bolts.filter(b => b.l > 0);
};
/* 축하 화면: 밤바다, 불꽃놀이, 만난 상대들의 행진 */
const CROWN = ['#...#...#', '##.###.##', '#########', '#o##o##o#', '#########'];
const crown = (x, y, k) => { for (const edge of [1, 0]) for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const q = CROWN[r][c]; if (q === '.') continue; const a = Math.round(x + (c - 4) * k), b = Math.round(y + (r - 5) * k), s = Math.ceil(k); if (edge) { cx.fillStyle = '#3a3f7a'; cx.fillRect(a - s, b, s * 3, s); cx.fillRect(a, b - s, s, s * 3); } else { cx.fillStyle = q === 'o' ? '#ff6b7d' : r === 4 ? '#d99a1e' : '#ffd84d'; cx.fillRect(a, b, s, s); } } };   /* 파란 테두리를 먼저 깔고 왕관을 얹음 */
const FIRE = [['#ffd84d', '#fff3bd'], ['#ff7d8e', '#ffd0d6'], ['#7ee0ff', '#e4faff'], ['#a98bff', '#e3d9ff'], ['#8df0a8', '#e2ffe9']];
let rockets = [], embers = [], nextRocket = 0, night = null, line18 = null;
const finY = () => Math.max(46, H * (innerWidth > 760 ? .155 : .17));
const finTop = () => $('fin').style.setProperty('--top', (finY() + 36) * S + 'px');
const partyReset = () => { rockets = []; embers = []; nextRocket = 0; night = line18 = null; };
const party = () => {
  const sea = Math.round(H * (innerWidth > 760 ? .88 : .78)), tall = Math.round(Math.min(H * (innerWidth > 760 ? .21 : .3), 86));
  if (!night || night.width !== W || night.height !== H) {
    night = ART.layer(W, H); const q = night.getContext('2d'), sky = ['#0b1238', '#111c52', '#19296e', '#233a8c', '#3450a8'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = Math.min(1, y / sea) * 4, i = Math.min(3, k | 0); q.fillStyle = y >= sea ? (ART.bay(x, y) < (y - sea) / (H - sea) ? '#0a1a4a' : '#1a3f9a') : sky[k - i > ART.bay(x, y) ? i + 1 : i]; q.fillRect(x, y, 1, 1); }
    q.fillStyle = '#dfe9ff'; for (const p of dots) if (p.y < .85) q.fillRect(p.x * W | 0, p.y * sea | 0, 1, 1);
  }
  cx.drawImage(night, 0, 0);
  if (--nextRocket < 0 && rockets.length < 7) { nextRocket = calm ? 70 : rnd() < .22 ? 1 : 5 + rnd() * 11; const x = W * (.06 + rnd() * .88); rockets.push({ x, y: sea, to: H * (.06 + rnd() * .36), c: FIRE[rnd() * FIRE.length | 0], n: 54 + rnd() * 44 | 0, v: 1.7 + rnd() * 1.7, heart: rnd() < .22 }); if (rnd() < .25) sfx('fire'); }
  for (const r of rockets) { r.y -= Math.max(2.2, (r.y - r.to) * .09); cx.fillStyle = r.c[1]; cx.fillRect(r.x | 0, r.y | 0, 1, 4); cx.fillStyle = r.c[0]; cx.fillRect(r.x | 0, r.y + 4 | 0, 1, 5);
    if (r.y <= r.to + 3) { r.done = true; for (let i = 0; i < r.n; i++) { const a = i / r.n * 6.283, z = r.heart ? (i % 4 ? 1 : .6) : [1, .97, .68, .36][i % 4], ux = r.heart ? Math.sin(a) ** 3 : Math.cos(a), uy = r.heart ? -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 : Math.sin(a); embers.push({ x: r.x, y: r.y, vx: ux * r.v * z, vy: uy * r.v * z, l: 40 + rnd() * 22, c: i % 4 === 3 ? FIRE[0] : r.c, tail: 1 }); } } }
  rockets = rockets.filter(r => !r.done);
  for (const e of embers) { e.x += e.vx; e.y += e.vy; e.vx *= .962; e.vy = e.vy * .962 + .018; e.l--; if (e.l < 12 && (e.l & 2)) continue; cx.fillStyle = e.l > 26 ? e.c[1] : e.c[0]; cx.fillRect(e.x | 0, e.y | 0, e.l > 14 ? 2 : 1, e.l > 14 ? 2 : 1); if (e.l > 14) { cx.fillStyle = e.c[0]; for (let q = 1; q < 5; q++) cx.fillRect(e.x - e.vx * q * 1.7 | 0, e.y - e.vy * q * 1.7 | 0, 1, 1); } if (e.y < sea && 2 * sea - e.y < H + 40) { cx.globalAlpha = .28; cx.fillRect(e.x | 0, sea + (sea - e.y) * .28 | 0, 2, 1); cx.globalAlpha = 1; } }
  embers = embers.filter(e => e.l > 0 && e.y < sea);
  cx.fillStyle = '#6f9cf0'; for (let i = 0; i < 26; i++) { const p = dots[i], k = (t / 30 + p.v * 9) % 4; if (k < 1.5) cx.fillRect(p.x * W | 0, sea + 3 + p.y * (H - sea) * .8 | 0, 4 + k * 5 | 0, 1); }
  if (!line18 || line18.S !== S || line18.tall !== tall) { let x = 0; line18 = PLAY.map(picture).filter(Boolean).map(i => { const h = tall, w = Math.ceil(i.width * h / i.height), c = ART.layer(w * S, h * S), q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, w * S, h * S); const o = { c, w, h, x }; x += w + 7; return o; }); line18.S = S; line18.tall = tall; line18.len = x; }
  const L = line18, go = calm ? 0 : t * .55 % L.len, foot = sea + Math.round((H - sea) * (innerWidth > 760 ? .42 : .34));
  for (let k = 0; k * L.len < W + L.len * 2; k++) L.forEach((o, i) => { const x = o.x - go + (k - 0) * L.len | 0; if (x > W || x + o.w < 0) return; const hop = calm ? 0 : Math.abs(Math.sin(t / 7 + i * 1.3)) * 4 | 0; cx.fillStyle = 'rgba(5,12,44,.5)'; cx.fillRect(x + o.w * .2 | 0, foot - 1, o.w * .6 | 0, 3); cx.drawImage(o.c, x, foot - o.h - hop, o.w, o.h); });
};
let t = 0, last = 0;
const frame = now => {
  requestAnimationFrame(frame); if (now - last < 32) return; last = now; t++; if (t % 6 === 0) MUSIC.set(st.site ? '' : st.scene === 'end' ? 'end' : !$('hud').hidden ? (F && F.zone === 'deep' ? 'deep' : 'fight') : $('title').hidden && $('load').hidden ? 'map' : ''); if (st.site) return;
  const sh = st.shake > 0 && !calm ? ((st.shake-- & 1) ? 3 : -3) : (st.shake = 0), cy = Math.round(cam * 2 * H), under = st.scene === 'world' ? 2 * H - cy : 0;
  cx.setTransform(S, 0, 0, S, sh * S, 0); cx.imageSmoothingEnabled = false;
  if (st.scene === 'world') {
    cx.drawImage(world, 0, -cy); const sy = H - cy; if (sy > -8 && sy < H + 8) { cx.fillStyle = '#f2fdff'; for (let x = 0; x < W; x += 3) cx.fillRect(x, sy + (Math.sin(x / 11 + t / 9) + Math.sin(x / 5 - t / 14)) * 1.5 | 0, 3, 2); }
    if (cam > .5) { cx.fillStyle = '#d4f2f7'; for (const p of dots) { p.y = (p.y + p.v * .0012) % 1; cx.fillRect((p.x * W + Math.sin(t / 40 + p.v * 9) * 5) | 0, p.y * H + under | 0, 1, 1); }
      cx.fillStyle = '#2b6f9b'; for (let i = 0; i < 9; i++) { const X = ((t * .5 + i * 9 + (i % 3) * 5) % (W + 160)) - 60 | 0, Y = under + 46 + (i % 3) * 7 + Math.sin(t / 14 + i) * 2 | 0; cx.fillRect(X, Y, 5, 2); cx.fillRect(X - 2, Y - 1 + (t >> 3 & 1), 2, 2); } }
  } else if (st.scene === 'map') {
    cx.drawImage(mapImg, 0, 0); cx.fillStyle = '#d6f3f8'; for (let i = 0; i < 40; i++) { const p = dots[i], k = (t / 30 + p.v * 9) % 4; if (k < 1.4) cx.fillRect(p.x * W | 0, p.y * area | 0, 3 + k * 5 | 0, 1); }
    const I = ART.isles(W, area), f = I.fog; cx.fillStyle = 'rgba(225,236,240,.8)'; for (let i = 0; i < 4; i++) { const X = f[0] + Math.sin(t / 60 + i * 1.7) * f[2] * .5, Y = f[1] - 16 + i * 8; for (let b = -3; b <= 3; b++) { const k = Math.sqrt(9.5 - b * b) * f[2] * .16; cx.fillRect(X - k | 0, Y + b | 0, k * 2 | 0, 1); } }
    cx.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const p = dots[i], s = I.snow; cx.fillRect(s[0] + (p.x - .5) * s[2] * 1.8 | 0, s[1] - 40 + ((p.y * 60 + t * .25 * p.v) % 60) | 0, 1, 1); }
    { const [a, b, r] = I.bolt, ux = Math.min(W - 16, a + r * .8) | 0, uy = b - r * .6 | 0; if (--nextBolt < 0) { nextBolt = 170 + rnd() * 110; const g = ux - 3 - rnd() * r * .4, gy = b + r * .14; strike(ux - 3, uy + 4, g, gy, 1, 11, 4); }
      thunder(); for (const [c, d, k, q] of [[-7, 1, 5, '#2e2650'], [0, -1, 6, '#2e2650'], [8, 1, 5, '#2e2650'], [0, -2, 4, '#4c4377'], [7, 0, 3, '#4c4377']]) { cx.fillStyle = q; for (let y = -k; y <= Math.min(k, 4 - d); y++) { const h = Math.sqrt(k * k - y * y) | 0; cx.fillRect(ux + c - h, uy + d + y, h * 2 + 1, 1); } } }
    if (owned().length === 4) { const d = I.deep, q = (t / 2) % 22; ring(d[0], d[1] - q, 2); ring(d[0] + 9, d[1] - (q + 9) % 22, 1); ring(d[0] - 8, d[1] - (q + 15) % 22, 1); }
  } else if (st.scene === 'end') party();
  else {
    cx.drawImage(stageImg(st.zone), 0, 0);
    if (st.zone === 'snow') { cx.fillStyle = '#fff'; for (const p of dots) { p.y = (p.y + p.v * .0028) % 1; const s = p.v > 1 ? 2 : 1; cx.fillRect((p.x * W + Math.sin(t / 30 + p.v * 9) * 6) | 0, p.y * H | 0, s, s); } }
    if (st.zone === 'bolt') { cx.fillStyle = '#a99ad8'; for (const p of dots) { p.y = (p.y + p.v * .018) % 1; cx.fillRect(((p.x * W - p.y * 24) % W + W) % W | 0, p.y * H | 0, 1, 5); } if (--nextBolt < 0) { nextBolt = 170 + rnd() * 130; const a = W * (.42 + rnd() * .5), g = a + (rnd() - .5) * 50; strike(a, -4, g, ground - 11, 3, 13, 10); }
      const b = bolts[0]; if (b && !calm && b.hit && b.l > 9) { cx.fillStyle = 'rgba(214,190,255,.16)'; cx.fillRect(0, 0, W, H); } thunder(); }
    if (st.zone === 'fog') mist(ground - 96, 26, 'rgba(226,235,239,.75)', .3);
  }
  const battle = st.scene === 'stage' || (st.scene === 'world' && cam > .4);
  if (battle && st.img) {
    const img = st.fall && st.broken ? st.broken : st.img, iw = img.width, ih = img.height, den = img.den || 1, gy = ground + under, h = ih / den, w = iw / den, mid = Math.round(w * (st.foe && st.foe.foot || .5)), x = Math.max(Math.min(2, bx - (w >> 1)) < 2 ? 2 : -99, bx - mid), fx = x + mid, y = gy - Math.floor(h) + 3;
    cx.fillStyle = 'rgba(16,30,66,.45)'; cx.fillRect(fx - 28, gy, 56, 3); cx.fillRect(fx - 20, gy + 3, 40, 1); cx.save();
    if (st.fall && !st.broken) { cx.translate(bx - 8, gy); cx.rotate(-.13 * st.fall); cx.translate(-bx + 8, -gy); cx.drawImage(img, x, y + 4 * st.fall | 0, w, h); }
    else { const up = calm || st.fall ? 0 : (Math.sin(t / 17) > .1 ? 1 : 0), cut = Math.round(Math.min(118, h | 0) * den) / den; cx.drawImage(img, 0, cut * den, iw, ih - cut * den, x, y + cut, w, h - cut); cx.drawImage(img, 0, 0, iw, cut * den, x, y + up, w, cut); }
    if (st.flash > 0) { st.flash--; if (st.flash & 2) { const f = ART.layer(iw, ih), q = f.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, iw, ih); cx.drawImage(f, x, y, w, h); } }
    cx.restore();
    if (st.foe && st.foe.id === 'bada' && !st.fall && !st.veil) for (let i = 0; i < 4; i++) { const k = (t * .6 + i * 19) % 76; ring(x + 68 + Math.sin(k / 8) * 2 + k * .32, y + 84 - k, 1 + i % 2); }
  }
  if (st.scene === 'stage' && st.zone === 'fog') mist(ground - 14, 20, 'rgba(226,235,239,.8)', .5);
  /* 구름이 */
  let big = 1;
  if (st.scene === 'world') { const k = Math.min(1, Math.max(0, cam)), e = k * k * (3 - 2 * k); if (cam < .02) big = Math.max(2, Math.min(4, Math.floor(W / 80))); st.cx = W / 2 + (px - W / 2) * e; st.cy = H * .42 + (ground - 58 - H * .42) * e; }
  if (st.scene === 'end') { big = 2; st.cx = W / 2; st.cy = finY(); }
  if (st.scene === 'world' || st.scene === 'end') ; else if (st.scene === 'stage') { st.cx = px; st.cy = ground - 58; } else { st.cx += (st.tx - st.cx) * .14; st.cy += (st.ty - st.cy) * .14; }
  if (st.hurt > 0) st.hurt--;
  const X = Math.round(st.cx) + (st.hurt ? 4 : 0), Y = Math.round(st.cy + Math.sin(t / 15) * 3), w = st.wear;
  if (!(st.hurt & 2)) { cx.drawImage(ART.cloud[w], X - 28 * big, Y - 16 * big, 56 * big, 32 * big);
    if (st.scene === 'end' || (st.scene === 'map' && champ())) crown(X - 4 * big, Y - 9 * big, big)   /* 구름의 제일 큰 봉우리, 두 눈 사이 위에 씌움 */;
    if (w === 'snow') { cx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) cx.fillRect(X - 18 + i * 7, Y + 17 + (t * .4 + i * 7) % 16 | 0, i % 2 + 1, i % 2 + 1); }
    if (w === 'rainbow') { const Q = ['#ffb3bd', '#fff0a8', '#bdeeb9', '#aee3f7', '#e0bdfb']; for (let i = 0; i < 5; i++) { const k = (t / 26 + i * 1.3) % 5; if (k < 1.6) { const a = X - 34 + i * 17, b = Y - 18 + (i % 2) * 34; cx.fillStyle = Q[i]; cx.fillRect(a - 1, b, 3, 1); cx.fillRect(a, b - 1, 1, 3); } } }
    if (w === 'bolt' && t % 70 < 22) { cx.fillStyle = '#ffe58a'; for (const [a, b, c, d] of [[0, 0, 5, 5], [-3, 5, 5, 4], [-1, 8, 6, 3], [0, 11, 3, 5], [-2, 15, 3, 3]]) cx.fillRect(X + a, Y + 15 + b, c, d); }
    if (w === 'fog') for (let i = 0; i < 5; i++) {   /* 작은 안개 뭉치가 둘레를 떠다니며 옅어졌다 짙어진다 */
      const k = t / 46 + i * 1.257, a = Math.round(X + Math.cos(k) * 34), b = Math.round(Y + 12 + Math.sin(k) * 7), s = 2 + i % 2; if (Math.sin(k) < -.55) continue; cx.globalAlpha = .5 + .35 * Math.sin(k);
      cx.fillStyle = '#eef4f6'; cx.fillRect(a - 3 - s, b, 7 + s * 2, 3); cx.fillRect(a - 2 - s, b + 3, 5 + s * 2, 1); cx.fillRect(a - 2, b - 2, 4 + s, 2); cx.fillStyle = '#b4c6cf'; cx.fillRect(a - 2 - s, b + 3, 5 + s * 2, 1); cx.globalAlpha = 1;
    }
    if (w === 'sun') { cx.fillStyle = '#ffe58a'; for (let i = 0; i < 4; i++) { const k = (t / 22 + i * 1.6) % 6.3; if (k < 2) cx.fillRect(X - 32 + i * 21, Y - 16 + (i % 2) * 22 - k * 3 | 0, 2, 2); } } }
  for (const s of st.shots) { s.x += 7; ring(s.x, s.y + Math.sin(s.x / 9) * 2, 5); ring(s.x - 8, s.y, 2); } st.shots = st.shots.filter(s => s.x < st.cx - 14);
  for (const b of st.bits) { b.x += b.vx; b.y += b.vy; b.vy += b.g || -.02; b.vx *= .95; b.l--; cx.fillStyle = b.c; cx.fillRect(b.x | 0, b.y | 0, b.s, b.s); } st.bits = st.bits.filter(b => b.l > 0);
  if (st.wipe > 0) { cx.setTransform(S, 0, 0, S, 0, 0); cx.fillStyle = '#0d1b33'; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) if (ART.bay(x / 8, y / 8) < st.wipe) cx.fillRect(x, y, 8, 8); }
};
const run = (ms, f) => new Promise(r => { if (calm) { f(1); return r(); } const s = performance.now(), go = () => { const k = Math.min(1, (performance.now() - s) / ms); f(k); k < 1 ? requestAnimationFrame(go) : r(); }; go(); });
const glide = (to, ms) => { const a = cam; return run(ms, k => cam = a + (to - a) * k * k * (3 - 2 * k)); };
const wipe = async f => { for (const i of ['map', 'zone', 'hud', 'rec', 'fin']) $(i).hidden = true; sfx('wipe'); await run(320, k => st.wipe = k); await f(); await wait(60); await run(320, k => st.wipe = 1 - k); st.wipe = 0; };

/* ── 지도 ── */
let at = ZONES.some(z => z.id === save.at) ? save.at : 'sun', moving = false;
const aim = () => { const [x, y] = ART.isles(W, area)[at]; st.tx = x; st.ty = y - (at === 'deep' ? 9 : 3); };  /* 어느 섬이든 한가운데 */
const openZone = z => z !== 'deep' || owned().length === 4;
const tags = () => { const I = ART.isles(W, area); $('tags').replaceChildren(...ZONES.map(z => { const i = I[z.id], b = el('button', z.name, 'tag' + (z.id === at ? ' sel' : '') + (openZone(z.id) ? '' : ' lock')); b.style.left = i[0] * S + 'px'; b.style.top = (i[1] + (z.id === 'deep' ? i[2] * .5 : i[2] * .52)) * S + 6 + 'px'; b.onclick = () => { if (moving) return; if (at === z.id && openZone(at)) return enter(); at = save.at = z.id; keep(); sfx('hop'); showMap(); }; return b; })); };
const weatherChip = (w, have) => { const b = el('button', w === 'rainbow' ? T('무지개') : WEATHER[w].name, have ? '' : 'none'), i = new Image(); i.alt = ''; i.src = ART.icon(w, w === 'rainbow' ? '#ffb3bd' : have ? WEATHER[w].color : '#8fb0c9').toDataURL(); b.prepend(i); return b; };
const showMap = () => {
  $('map').hidden = false; bar(); tags(); aim(); const z = zoneOf(at), L = castOf(at), o = owned(), p = $('zText');
  p.replaceChildren(el('small', z.weather ? T('{0}, {1} 속성', z.name, WEATHER[z.weather].name) : z.name), document.createElement('br'), openZone(at) ? z.text : T('네 구역을 다 채우면 열린다. 지금 {0}/4', o.length), ...(openZone(at) ? [document.createElement('br'), T('{0}/{1}명', L.filter(met).length, L.length) + (!z.weather ? '' : L.every(met) ? T(', 다 만났다') : T(', 다 만나면 {0} 구름', WEATHER[z.weather].cloud))] : []));
  $('enter').disabled = !openZone(at);
  $('bag').replaceChildren(...[...WK, ...(o.length === 4 ? ['rainbow'] : [])].map(w => { const have = looks().includes(w), b = weatherChip(w, have); if (have) { b.classList.toggle('sel', st.wear === w); b.onclick = () => { st.wear = save.wear = st.wear === w ? '' : w; if (st.wear) sfx(w === 'rainbow' ? 'sun' : w); keep(); showMap(); }; } else { b.disabled = true; b.title = T('아직 못 얻은 날씨'); } return b; }));
  $('medal').hidden = !champ(); $('medal').textContent = T('칭호: {0}', ENDING.title);
};
/* 모두 만난 뒤의 축하 화면. 지도에서 칭호를 누르면 다시 볼 수 있다 */
const ending = async () => {
  if (moving) return; const id = ++runId, dead = () => id !== runId; moving = true; $('fHead').replaceChildren(); for (const i of ['fText', 'fPlate', 'fBack']) $(i).classList.remove('on');
  await wipe(() => { bolts = []; st.bits = []; st.shots = []; st.img = null; st.fall = 0; st.scene = 'end'; st.wear = 'rainbow'; $('sys').hidden = true; partyReset(); finTop(); }); moving = false; if (dead()) return;
  $('fText').textContent = ENDING.text; $('fGot').textContent = ENDING.got; $('fTitle').textContent = ENDING.title; $('fHead').setAttribute('aria-label', ENDING.head);
  $('fHead').replaceChildren(...[...ENDING.head].map((c, i) => { const s = el('span', c); s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); return s; })); $('fin').hidden = false; sfx('fanfare');
  await wait(calm ? 100 : 1700); if (dead()) return; $('fText').classList.add('on'); await wait(calm ? 100 : 1000); if (dead()) return; $('fPlate').classList.add('on'); sfx('title'); if (!calm) st.shake = 8;
  burst(W / 2, H * .55, 60, ['#ffd84d', '#fff', '#ff7d8e', '#7ee0ff']); await wait(calm ? 100 : 700); if (dead()) return; $('fBack').classList.add('on'); $('fBack').focus({ preventScroll: true });
};
$('fBack').onclick = () => { if (moving) return; sfx('pick'); at = 'deep'; toMap(); }; $('medal').onclick = ending;
const rest = () => { st.wear = looks().includes(save.wear) ? save.wear : ''; };
const toMap = async () => { runId++; rest(); moving = true; await wipe(() => { bolts = []; st.bits = []; nextBolt = 25; st.scene = 'map'; st.img = null; st.fall = 0; aim(); st.cx = st.tx; st.cy = st.ty; }); moving = false; showMap(); };
$('enter').onclick = () => enter();

/* 아래 메뉴. 저장은 이길 때마다 저절로도 된다 */
const bar = () => { $('sys').hidden = false; $('sCount').textContent = champ() ? T('{0} 구름이, 만난 상대 {1}/{2}', ENDING.title, save.met.length, PLAY.length) : T('만난 상대 {0}/{1}', save.met.length, PLAY.length); };
let sure = 0, told = 0;
const calmDown = () => { clearTimeout(sure); sure = 0; $('reset').textContent = T('처음부터'); $('reset').classList.remove('ask'); };
$('save').onclick = () => { save.at = at; const ok = keep(); sfx('ready'); $('save').textContent = ok ? T('저장했어요') : T('저장 안 됨'); clearTimeout(told); told = setTimeout(() => $('save').textContent = T('저장'), 1600); };
$('reset').onclick = () => { if (moving) return; if (!sure) { sfx('move'); $('reset').textContent = T('다 지울까요?'); $('reset').classList.add('ask'); sure = setTimeout(calmDown, 3000); return; } calmDown(); save = { met: [], wear: '' }; keep(); at = 'sun'; toMap(); };
$('sys').addEventListener('click', e => { if (e.detail) e.target.blur(); });  /* 눌러도 싸움 중 엔터가 이 단추로 가지 않게 */

/* ── 구역 안에서 상대 고르기 ── */
var foe = null, pics = {}, packs = {};
function loadPics() {
  packs.all = packs.all || Promise.all(PLAY.flatMap(c => [[c.id, c.sprite], [c.id + '_b', c.broken], [c.id + '_f', c.fine]].filter(p => p[1]).map(([k, f]) => load(f).then(i => { if (i && i.height > 200) i.den = i.height / 160; return [k, i]; })))).then(Object.fromEntries);
  return packs.all.then(p => { pics = p; });
}
const picture = c => (S % 2 === 0 && pics[c.id + '_f']) || pics[c.id] || ART.shade(c.shape || 'short');
const lit = (i, z) => { const o = ART.light(i, z); o.den = i.den || 1; return o; };
function dress() { if (st.veil) { const w = zoneOf(foe.zone).weather; const P = picture(foe); st.img = ART.veil(P, w === 'sun' ? '#ffd873' : w === 'snow' ? '#e4f3ff' : w === 'fog' ? '#cfdde2' : w === 'bolt' ? '#c79bff' : '#8fd6df', P.den || 1, foe.face); st.img.den = P.den || 1; st.broken = null; return; } st.img = lit(picture(foe), foe.zone); st.broken = pics[foe.id + '_b'] ? lit(pics[foe.id + '_b'], foe.zone) : null; }
const stand = c => { foe = st.foe = c; st.fall = 0; st.veil = !met(c); dress(); };
const enter = async () => {
  if (moving || !openZone(at)) return; moving = true; const L = castOf(at), first = L.find(c => !met(c) && !locked(c)) || L[0];
  await wipe(() => { bolts = []; nextBolt = 40; stand(first); if (at === 'deep') { st.scene = 'world'; cam = .35; } else { st.scene = 'stage'; st.zone = at; } });
  if (at === 'deep') { sfx('dive'); await glide(1, 1500); } moving = false; showZone();
};
const label = c => save.met.includes(c.id) ? c.name : '???';
const showZone = () => {
  $('zone').hidden = false; if (st.veil !== !met(foe)) { st.veil = !met(foe); dress(); } const z = zoneOf(at), L = castOf(at), no = locked(foe), left = L.filter(c => !c.boss && !met(c)).length;
  $('cText').replaceChildren(el('small', label(foe) + (foe.boss ? T(', {0}의 대장', z.name) : foe.sub ? T(', {0}의 부대장', z.name) : '')), document.createElement('br'), met(foe) ? (foe.secret ? T('비밀: {0}', foe.secret) : T('이미 마음을 연 상대다.')) : no ? T('나머지를 다 만나야 나선다. {0}명 남았다.', left) : foe.boss && z.weather ? T('약점 셋을 순서대로 건드려야 한다. 대답을 잘 들어 보자.') : foe.sub ? T('약점 셋을 순서대로. 용기는 둘 이상 내야 막아 준다.') : foe.boss ? T('약점 일곱을 순서대로. 날씨도 네 번 다 써야 한다.') : T('누군지 아직 모른다.'));
  $('fight').disabled = no; $('fight').textContent = no ? T('아직 못 만난다') : T('다가가기');
  $('roster').replaceChildren(...castOf(at).map(c => { const b = el('button', c.boss ? T('대장 {0}', label(c)) : c.sub ? T('부대장 {0}', label(c)) : label(c), c === foe ? 'sel' : ''); b.onclick = () => { sfx('move'); stand(c); showZone(); }; return b; }));
};

/* ── 전투 ── */
let F, shield, hp, bp, use, found, usedW, open, sel, busy, turnNo, runId = 0, said = {}, clue = '';  /* clue: 대장이 준 귀띔 */
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);
/* 대장: 약점 셋을 차례대로. 공통 행동(또는 자기 행동) 사이에 끼워 넣고, 같은 이름이면 바꿔 넣는다 */
const ordered = c => {
  const O = c.order.map((o, i) => ({ ...o, step: i, weak: o.w ? WEATHER[o.w].name : o.weak })), M = (c.menu || COMMON).map(m => m.items ? { name: m.name, items: m.items.map(i => ({ name: i.name, line: i.line })) } : { name: m.name, line: m.line });
  for (const o of O) if (!o.w) { const L = o.in ? M.find(m => m.name === o.in).items : M, k = L.findIndex(m => m.name === o.name); k >= 0 ? L[k] = o : L.splice(o.in ? 1 + o.step % 2 : L.length, 0, o); }
  return { ...c, attr: zoneOf(c.zone).weather, shield: O.length, still: c.still || null, menu: M, order: O };
};
const build = c => {
  if (c.order) return ordered(c);
  if (c.menu) return { still: ['...'], ...c, attr: zoneOf(c.zone).weather };
  if (c.point) { const P = c.point; return { ...c, attr: zoneOf(c.zone).weather, shield: c.shield || 2, still: c.still || null, menu: COMMON.map(m => !m.items ? { name: m.name } : { name: m.name, items: m.name === P.in ? [...m.items.filter(i => i.name !== P.name).slice(0, 1).map(i => ({ name: i.name })), P, ...m.items.filter(i => i.name !== P.name).slice(1).map(i => ({ name: i.name }))] : m.items.map(i => ({ name: i.name })) }) }; }
  const all = COMMON.flatMap(m => m.items || [m]), n = c.boss ? 3 : 2, h = hash(c.id), step = [2, 4, 5, 7][h % 4], ids = Array.from({ length: n }, (_, i) => (h + i * step) % all.length);
  const mk = i => ({ name: i.name, weak: ids.includes(all.indexOf(i)) ? i.key || i.name : '' });
  return { ...c, attr: zoneOf(c.zone).weather, shield: n, still: null, menu: COMMON.map(m => m.items ? { name: m.name, items: m.items.map(mk) } : mk(m)) };
};
const need = () => F.need || 1;   /* 틀려도 숨이 안 닳으려면 내야 하는 용기 */
const stepNow = () => F.order.length - shield;
const weakList = () => F.order ? F.order.map(o => o.weak) : F.menu.flatMap(m => m.items ? m.items.map(i => i.weak) : [m.weak]).filter(Boolean);
const pips = (id, n, max, u = 0) => $(id).replaceChildren(...Array.from({ length: max }, (_, i) => el('i', null, i < n ? (i >= n - u ? 'use' : 'on') : '')));
const draw = () => {
  $('foeName').textContent = label(F) + (F.attr ? ` (${WEATHER[F.attr].name})` : '');
  $('weak').replaceChildren(Object.assign(el('span', T('실드 {0}', shield), 'shield'), { title: T('남은 실드') }), ...weakList().map((w, i) => el('span', (i ? '' : T('약점 ')) + (F.order ? i + 1 : '') + (F.order && F.order.length > 3 && innerWidth <= 760 ? '' : (F.order ? ' ' : '') + (found.has(w) ? w : '?')), found.has(w) ? 'hit' : '')));
  pips('hp', hp, 6); pips('bp', bp, 5, use);
  $('turn').replaceChildren(...Array.from({ length: 6 }, (_, i) => { const me = (i + turnNo) % 2 === 0; return el('span', me ? T('구름이') : label(F), me ? 'me' : ''); }));
};
const say = async (who, text) => { const p = $('msg'), n = document.createTextNode(''); p.replaceChildren(); if (who) p.append(el('small', who), document.createElement('br')); p.append(n); let i = 0; const pitch = who ? 130 + hash(F.id) % 9 * 22 : 0; for (const c of text) { if (!n.isConnected) return; n.data += c; if (pitch && !/[\s.,!?]/.test(c) && i++ % 2 === 0) sfx('voice', F.id === 'bada' ? 124 : pitch); if (!calm) await wait(20); } };
const pop = (text, x, y, cls = '') => { const e = el('div', text, 'pop shade ' + cls); e.style.left = x * S + 'px'; e.style.top = y * S + 'px'; $('pops').append(e); setTimeout(() => e.remove(), 950); };
const top = () => [...F.menu, ...(owned().length ? [{ name: T('날씨 부르기'), items: owned().map(w => ({ name: WEATHER[w].name, w })) }] : [])];
const back = () => { sfx('back'); sel = top().findIndex(m => m.name === open.name); open = null; menu(); };
const list = () => open ? [...open.items.map(i => ({ name: i.w && usedW.has(i.w) ? T('{0} (씀)', i.name) : i.name, off: i.w && usedW.has(i.w), go: () => act(i) })), { name: T('뒤로'), go: back }] : top().map(m => ({ name: m.name, go: () => m.items ? (sfx('pick'), open = m, sel = 0, menu()) : act(m) }));
const menu = () => {
  const L = list(); sel = Math.max(0, Math.min(sel, L.length - 1));
  $('cmd').replaceChildren(...L.map((o, i) => { const b = el('button', o.name, i === sel ? 'sel' : ''); b.setAttribute('role', 'menuitem'); if (o.off) b.style.opacity = .45;
    b.onpointerenter = e => { if (!busy && e.pointerType === 'mouse' && sel !== i) { sfx('move'); sel = i; [...$('cmd').children].forEach((c, k) => c.classList.toggle('sel', k === i)); } };
    b.onclick = () => { if (!busy && !o.off) { sel = i; o.go(); } }; return b; }));
  $('cmd').classList.toggle('off', busy); $('cmd').children[sel].scrollIntoView({ block: 'nearest' });
};
const boost = d => { if (!busy) { sfx('boost'); use = Math.max(0, Math.min(3, bp, use + d)); draw(); } };
const bpBox = $('bp').parentElement; bpBox.style.cssText = 'pointer-events:auto;cursor:pointer'; bpBox.title = T('눌러서 용기를 쓰면 약점을 더 세게 찔러요. 대장한테는 틀려도 숨이 닳지 않아요');
bpBox.onclick = () => { if (!busy) { use = use >= Math.min(3, bp) ? 0 : use + 1; sfx(use ? 'boost' : 'back'); draw(); } };

const act = async a => {
  const id = runId, dead = () => id !== runId; sfx(a.w || 'pick'); busy = true; open = null; sel = 0; menu(); const spent = use; bp -= spent; use = 0; const y0 = ground - 104, x0 = Math.min(bx + 78, W - 34);
  let hit = 0, bad = false, word = '', told = null;  /* told: 대장이 이번에 할 말 */
  if (a.w) {
    const turn = F.order && F.order.some(o => o.w); st.wear = a.w; const w = WEATHER[a.w]; burst(st.cx, st.cy, 18, [w.color, '#fff']); if (!turn) usedW.add(a.w);
    if (turn) { const o = F.order[stepNow()]; if (o.w === a.w) { hit = 1; found.add(o.weak); told = o.line; usedW.add(a.w); word = T('날씨가 통했다!'); } else { bad = spent < need(); told = F.notNow; word = T('아직 아니다'); } } else if (w.beats === F.attr) { hit = F.order ? 1 : 2; word = T('딱 맞는 날씨!'); if (F.order) { const o = F.order[stepNow()]; found.add(o.weak); told = o.line; } } else if (F.attr && WEATHER[F.attr].beats === a.w) { bad = true; word = T('밀렸다'); } else word = T('별 반응 없다');
    await say('', T('구름이가 {0} 날씨가 됐다.', w.name));
  } else { await say('', spent ? T('{0}. 용기를 {1}만큼 냈다.', a.name, spent) : a.name + '.'); if (F.order && a.weak) { const n = stepNow(); if (a.step === n) { hit = 1; word = T('마음이 열린다!'); found.add(a.weak); told = a.line; } else if (a.step < n) { word = T('이미 열었다'); told = T('그건 아까 했잖아.'); } else { bad = spent < need(); word = T('아직 아니다'); told = a.early; } } else if (a.weak) { word = found.has(a.weak) ? T('통했다!') : T('약점 발견!'); found.add(a.weak); hit = 1; } else { bad = !(F.order && spent >= need()); word = T('안 통한다'); } }
  await wait(320); if (dead()) return;
  if (hit) { shield = Math.max(0, shield - hit - (F.order ? 0 : spent)); if (F.rage && stepNow() === F.rage) { st.shake = 14; setTimeout(() => { if (!dead()) { pop(T('바다가 거칠어졌다'), W / 2, H * .28, 'big'); sfx('hit'); } }, 700); } st.flash = 10; st.shake = 6; burst(bx, ground - 90, 16, ['#fff', '#a9e4f2', '#1c63ea']); }
  sfx(hit ? (word === T('통했다!') ? 'hit' : 'weak') : bad ? 'miss' : 'back'); pop(word, x0, y0); draw();
  const line = told ? told : a.w ? F.weatherLine && F.weatherLine[a.w] : Array.isArray(a.line) ? a.line[Math.min(a.line.length - 1, said[a.name] = (said[a.name] ?? -1) + 1)] : a.line; line ? await say(label(F), line) : await say('', hit ? T('상대가 움찔했다.') : T('꿈쩍도 하지 않는다.'));
  if (hit && told) clue = told;
  await wait(hit && told ? 1100 : 700); if (dead()) return; if (shield <= 0) return win(id);
  turnNo++; draw();
  if (bad) { F.shot ? await say(label(F), F.shot) : await say('', T('상대가 밀어냈다.')); if (dead()) return; sfx('shoot'); st.shots.push({ x: bx + 2, y: ground - 26 }); await wait(Math.min(900, (px - bx) / 7 * 34)); if (dead()) return; const pain = F.rage && stepNow() >= F.rage ? 2 : 1; hp = Math.max(0, hp - pain); sfx('hurt'); st.hurt = 14; st.shake = 5; burst(st.cx, st.cy, 10, ['#fff', '#cfeef7']); pop(T('숨 -' + pain), st.cx, st.cy - 34); }
  else if (hit && told) ;   /* 귀띔을 다른 말로 덮지 않는다 */
  else F.still ? await say(label(F), F.still[rnd() * F.still.length | 0]) : await say('', T('상대가 가만히 바라본다.'));
  draw(); await wait(600); if (dead()) return;
  if (hp <= 0) { sfx('lose'); await say('', T('숨이 다해서 물러났다.')); await wait(700); if (dead()) return; $('hud').hidden = true; runId++; rest(); return showZone(); }
  turnNo++; bp = Math.min(5, bp + 1); busy = false; draw(); menu(); if (clue) { if (!(hit && told)) say(label(F), clue); } else say('', T('무엇을 할까?'));
};
let feast = false;
const win = async id => {
  sfx('down');  st.shake = 16; st.flash = 18; burst(bx, ground - 80, 46, ['#fff', '#ff9a3d', '#1c63ea', '#a9e4f2']); pop(F.id === 'bada' ? T('무장 해제') : T('마음을 열었다'), W / 2, H * .28, 'big');
  await run(320, k => st.fall = k); await wait(800); if (id !== runId) return; F.breakLine ? await say(label(F), F.breakLine) : await say('', T('이제 이름을 알 수 있다.')); await wait(1000); if (id !== runId) return;
  runId++; const had = owned().length; const before = champ(); if (!save.met.includes(F.id)) save.met.push(F.id); feast = champ() && (!before || F.id === 'bada');   /* 다시 깨도 엔딩을 볼 수 있음 */ const fresh = F.attr && owned().length > had; if (fresh) st.wear = save.wear = had === 3 ? 'rainbow' : F.attr; else rest(); keep(); bar(); record(fresh); $('back').textContent = feast ? T('다음') : T('돌아가기'); $('again').hidden = feast;
};
const record = fresh => {
  $('hud').hidden = true; $('rec').hidden = false; $('rName').textContent = F.name;
  $('rList').replaceChildren(...(F.record || [[T('구역'), zoneOf(F.zone).name], ...(F.attr ? [[T('속성'), WEATHER[F.attr].name]] : []), ...(ABOUT[F.id] && ABOUT[F.id].line ? [[T('소개'), ABOUT[F.id].line]] : [])]).map(([k, v]) => { const d = el('div'); d.append(el('dt', k), el('dd', v)); return d; }));
  $('gain').hidden = !fresh; if (fresh) { sfx('gain'); const all = st.wear === 'rainbow'; $('gain').textContent = all ? T('네 색을 다 모았다! 구름이가 무지개색이 됐다.') : T('모두 만났다! 구름이가 {0}이 됐다.', WEATHER[F.attr].cloud); burst(st.cx, st.cy, 40, all ? ['#ffb3bd', '#fff0a8', '#bdeeb9', '#aee3f7', '#e0bdfb'] : [WEATHER[F.attr].color, '#fff']); }
  $('rSecret').textContent = F.secret || T('이기면 열리는 비밀 설정 자리예요.'); $('back').focus();
};
const start = async () => {
  const id = ++runId; F = build(foe); shield = F.shield; hp = 6; bp = 1; use = 0; found = new Set(); said = {}; usedW = new Set(); clue = ''; open = null; sel = 0; busy = true; turnNo = 0; st.fall = 0; st.shots = [];
  $('zone').hidden = $('rec').hidden = true; $('hud').hidden = false; sfx('meet'); draw(); menu(); if (st.veil) { const pop1 = () => burst(bx, ground - 60, 34, ['#fff', '#ffd873', '#a9e4f2', '#1c63ea']); st.shake = 5; await wait(260); if (id !== runId) return; st.veil = false; dress(); st.flash = 16; pop1(); await wait(420); if (id !== runId) return; } F.intro ? await say(label(F), F.intro) : await say('', T('누군가 앞을 막아섰다.')); if (id !== runId) return;
  /* 첫인사는 고를 때까지 그대로 둔다. 하는 법은 맨 처음 싸움에서만 이어서 알려 준다 */
  if (save.met.length) { await wait(300); if (id !== runId) return; busy = false; return menu(); }
  await wait(2200); if (id !== runId) return; busy = false; menu(); say('', T('약점을 찾아 실드를 0으로 만들자. 용기를 누르면 더 세게 찌른다.'));
};
document.querySelectorAll('.tomap').forEach(b => b.onclick = () => { if (moving) return; if (feast) { feast = false; return ending(); } sfx('move'); toMap(); });
$('fight').onclick = start; $('again').onclick = start; $('back').onclick = () => { if (feast) { feast = false; return ending(); } $('rec').hidden = true; st.fall = 0; F.boss && F.zone !== 'deep' ? toMap() : (foe = CAST.find(c => c.zone === at && !met(c) && !locked(c) && (!c.after || save.met.includes(c.after))) || CAST.find(c => c.after === foe.id) || foe, stand(foe), showZone()); };
$('skip').onclick = () => { runId++; $('hud').hidden = true; st.fall = 0; rest(); showZone(); };
addEventListener('keydown', e => {
  if ($('hud').hidden || busy) return; const n = $('cmd').children.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { sel = (sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; sfx('move'); menu(); e.preventDefault(); }
  else if (e.key === 'ArrowRight') boost(1); else if (e.key === 'ArrowLeft') boost(-1); else if (e.key === 'Escape' && open) back();
  else if ((e.key === 'Enter' || e.key === ' ') && !$('hud').contains(document.activeElement.closest('.skip')) && !$('sys').contains(document.activeElement)) { e.preventDefault(); const o = list()[sel]; if (!o.off) o.go(); }
});

/* ── 시작: 구름 터치, 로딩바, 지도 ── */
size(); addEventListener('resize', size); requestAnimationFrame(frame);
let done = 0; const jobs = [loadPics(), document.fonts.load('20px Galmuri9', '바다').catch(() => 0)].map(j => Promise.resolve(j).then(() => done++));
let begun = false;
$('title').onclick = async () => {
  begun = true;
  $('title').hidden = true; $('load').hidden = false; sfx('touch'); let step = 0; const s = performance.now();
  for (let p = 0; p < 100;) { const u = performance.now() - s; p = Math.max(p, Math.min(u > 6000 ? 100 : done / jobs.length * 100, u / 16)); $('bar').style.setProperty('--p', p + '%'); if (p / 10 > step + 1) sfx('tick', ++step); $('pct').textContent = Math.min(100, p | 0) + '%'; await wait(40); }
  sfx('ready'); await wait(260); $('load').hidden = true; rest(); toMap();
};

/* 사이트(site.js)에서 게임을 켜고 끌 때 쓰는 것 */
window.GAME = { met: id => save.met.includes(id), count: () => save.met.length, picture: id => pics[id],
  site: on => { st.site = on; if (on) { runId++; bolts = []; st.bits = []; st.shots = []; st.img = null; st.scene = 'world'; for (const i of ['map', 'zone', 'hud', 'rec', 'fin']) $(i).hidden = true; $('title').hidden = $('load').hidden = $('sys').hidden = true; } }, busy: () => moving,
  /* 처음엔 구름을 누르는 화면부터, 다음부터는 바로 지도 */
  play: () => { st.site = false; if (begun) return toMap(); st.scene = 'world'; cam = 0; $('title').hidden = false; $('title').focus({ preventScroll: true }); } };
}
