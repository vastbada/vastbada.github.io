/* 도트 배경, 지도, 구름이, 실루엣을 그리는 파일. 고칠 일이 없으면 그대로 두세요. */
{
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B[(y & 3) * 4 + (x & 3)] + .5) / 16;
const pal = (...a) => a.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
/* 적은 색을 디더링으로 섞어 채움. fn(x,y) => [팔레트, 값] */
const dither = (w, h, fn) => {
  const c = layer(w, h), g = c.getContext('2d'), im = g.createImageData(c.width, c.height), d = im.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const o = fn(x, y); if (!o) continue; const v = Math.max(0, Math.min(o[0].length - 1, o[1]));
    const q = o[0][Math.min(o[0].length - 1, Math.floor(v) + (v % 1 > bay(x, y) ? 1 : 0))], i = (y * c.width + x) * 4;
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
};
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const disc = (g, c, x, y, r, k = 1) => { g.fillStyle = c; for (let b = -r; b <= r; b++) { const a = Math.sqrt(r * r - b * b) | 0; g.fillRect(x - a | 0, y + b * k | 0, a * 2 + 1, 1); } };
/* 하늘 구름: 동그라미를 이어 붙이고 바닥은 평평하게 */
const puff = (g, X, Y, s) => {
  const P = [[8, 13, 6], [20, 8, 10], [36, 5, 13], [51, 11, 8]].map(p => p.map(v => v * s)), base = Math.round(17 * s), wide = 60 * s;
  for (let x = -4; x < wide + 4; x++) for (let y = Math.floor(-9 * s); y <= base; y++) {
    const inn = (k, dy) => P.some(([a, b, r]) => (x - a) ** 2 + (y - dy - b) ** 2 <= (r - k) ** 2) || (y > base - 5 * s && x > 4 * s && x < 55 * s && y <= base);
    if (!inn(0, 0) || (y === base && (x < 5 * s || x > 54 * s))) continue; const low = (y - base + 7 * s) / (7 * s);
    R(g, low > 0 && low > bay(X + x & 3, Y + y & 3) * 1.1 ? '#dcf0fa' : '#ffffff', X + x, Y + y, 1, 1);
  }
};
const pine = (g, x, y, h, c, s) => { for (let i = 0; i < h; i++) { const w = ((i % (h / 3 | 0)) * .45 + i * .22) | 0; R(g, c, x - w, y - h + i, w * 2 + 1, 1); if (s && i % (h / 3 | 0) < 3) R(g, s, x - w, y - h + i, w * 2 + 1, 1); } R(g, c, x - 1, y, 3, 4); };
const lamp = (g, x, y, h, c, glow, lit = '#d9ecc4') => {
  R(g, c, x, y - h, 3, h); R(g, c, x - 3, y - 5, 9, 6); R(g, c, x, y - h, 18, 2); R(g, c, x + 14, y - h, 9, 4);
  if (glow) { R(g, '#fff3c4', x + 15, y - h + 4, 7, 3); for (let q = 0; q < 46; q++) for (let p = -q * .34 - 3; p < q * .34 + 3; p++) { const X = x + 18 + p | 0, Y = y - h + 7 + q; if (bay(X, Y) < .3 - q / 160) R(g, lit, X, Y, 1, 1); } }
};
const rail = (g, W, y, c, st, hh) => { R(g, c, 0, y - hh, W, 2); R(g, c, 0, y - hh * .5, W, 1); for (let x = 6; x < W; x += st) R(g, c, x, y - hh - 2, 2, hh + 2); };

/* ── 하늘에서 바닷속까지 (첫 화면과 심해) ── */
const deep = (W, H, ground) => {
  const r = seeded(11), T = H * 3, floor = 2 * H + ground - 12;
  const SKY = pal('#6fbbe0', '#8acce8', '#a9dcef', '#cdecf5', '#e6f6fa'), SEA = pal('#8fd6df', '#6fc3d6', '#54aecb', '#4298bd', '#3583ad', '#2c709c', '#265f8b', '#21517a'), SAND = pal('#6fa6b4', '#558fa4', '#417a94', '#326584');
  const shaft = Array.from({ length: 7 }, (_, i) => [(i + .2 + r() * .6) * W / 6 - W * .1, 8 + r() * W * .045]);
  const c = dither(W, T, (x, y) => {
    if (y < H) return [SKY, y / H * 4.4];
    if (y < floor + Math.sin(x / 31) * 2 + Math.sin(x / 13 + 2)) { let v = .4 + (y - H) / (floor - H) * 6.2; for (const [sx, sw] of shaft) { const u = x - sx + (y - 2 * H) * .34; if (u > 0 && u < sw) v -= 1.25 * (1 - (y - 2 * H) / H * .75); } return [SEA, v]; }
    return [SAND, (y - floor) / 26 + Math.sin(x / 9 + Math.sin(y / 3) * 2 + y / 2) * .35];
  }), g = c.getContext('2d');
  rail(g, W, floor + 1, '#2a6a94', 22, 24);
  lamp(g, W * .06, floor + 2, 120, '#255f88'); lamp(g, W * .52, floor + 2, 138, '#1f527a', true); lamp(g, W * .93, floor + 2, 112, '#255f88');
  for (let i = 0; i < W / 14; i++) { const x = r() * W, y = floor + 6 + r() * (H - ground + 6), w = 2 + r() * 6; R(g, '#2b5c7c', x, y, w, 2); R(g, '#8bbcc4', x, y - 1, w - 1, 1); }
  return c;
};

/* ── 구역 전투 배경 ── */
const stage = {
  sun: (W, H, G) => {
    const f = G - 12, hz = G * .56, SKY = pal('#4fa9dc', '#74c0e8', '#a3d9f0', '#d3eff7'), SEA = pal('#2f8fc0', '#46a6cf', '#6cc0da'), GR = pal('#e2d8c2', '#cdbfa5', '#b3a288', '#948470');
    const c = dither(W, H, (x, y) => y < hz ? [SKY, y / hz * 3.2] : y < f ? [SEA, (y - hz) / (f - hz) * 2 + Math.sin(x / 14 + y) * .5] : [GR, (y - f) / 30 + (((x + (y - f) * 2) % 64 < 1) || (y - f) % 26 === 0 ? 1.4 : 0)]), g = c.getContext('2d'), r = seeded(5);
    for (const [x, y, s] of [[.1, .16, 1.2], [.55, .1, .9], [.8, .24, 1.4]]) puff(g, x * W | 0, y * G | 0, s);
    for (let i = 0; i < W / 7; i++) R(g, '#dff5fa', r() * W, hz + 2 + r() * (f - hz - 6), 4 + r() * 12, 1);
    const lx = W * .52; R(g, '#7d8f99', lx - 18, hz - 4, 48, 8); R(g, '#f6f3ea', lx, hz - 74, 13, 72); R(g, '#3f7fc4', lx, hz - 58, 13, 11); R(g, '#3f7fc4', lx, hz - 30, 13, 11); R(g, '#2f5577', lx - 2, hz - 80, 17, 6); R(g, '#ffe58a', lx + 3, hz - 88, 7, 8); R(g, '#2f5577', lx + 1, hz - 92, 11, 4);
    for (let i = 0; i < W / 30 + 1; i++) { const x = i * 30 + (i % 2) * 6 - 8; for (let q = 0; q < 14; q++) R(g, q < 5 ? '#c9bda6' : '#9d9280', x + 13 - q * .9, f - 14 + q, 3 + q * 1.8, 1); }
    return c;
  },
  snow: (W, H, G) => {
    const f = G - 12, SKY = pal('#26386f', '#35508c', '#4d70a8', '#7a9dc6', '#adc9e2'), SN = pal('#f5fbff', '#dcecf7', '#bcd5ea', '#96b6d6');
    const c = dither(W, H, (x, y) => y < f + Math.sin(x / 26) * 3 ? [SKY, y / f * 4] : [SN, (y - f) / 30 + Math.sin(x / 19 + y / 5) * .25]), g = c.getContext('2d'), r = seeded(9);
    for (let i = 0; i < 40; i++) R(g, '#dcecff', r() * W, r() * G * .5, 1, 1);
    disc(g, '#5c7fb5', W * .56 | 0, G * .3 | 0, 40); disc(g, '#f3f8ff', W * .56 | 0, G * .3 | 0, 34); disc(g, '#dbe7f5', W * .56 - 10 | 0, G * .3 - 6 | 0, 6); disc(g, '#dbe7f5', W * .56 + 12 | 0, G * .3 + 9 | 0, 8);
    for (let i = 0; i < W / 20; i++) pine(g, r() * W | 0, f - 1, 30 + r() * 22 | 0, '#4a6b9d');
    for (let i = 0; i < W / 44; i++) pine(g, i * 44 + r() * 26 | 0, f + 2, 52 + r() * 34 | 0, '#2b4675', '#e6f2fc');
    return c;
  },
  fog: (W, H, G) => {
    const f = G - 12, r = seeded(21), SKY = pal('#7f97a6', '#98aebb', '#b4c6cf', '#cfdce1'), GR = pal('#7d929c', '#677d88', '#526874', '#425661');
    const c = dither(W, H, (x, y) => y < f + Math.sin(x / 20) * 2 ? [SKY, y / f * 3.3] : [GR, (y - f) / 24 + Math.sin(x / 11 + y / 3) * .3]), g = c.getContext('2d');
    const row = (col, base, n, hh) => { let x = -10; while (x < W) { const w = 14 + r() * 24, h = hh + r() * n; R(g, col, x, base - h, w, h); if (r() > .6) for (let q = 0; q < 26; q++) R(g, col, x + w / 2 - q * .24, base - h - 26 + q, q * .48 + 1, 1); if (r() > .5) R(g, '#c6d4db', x + w * .4, base - h + 10, 3, 5); x += w + r() * 16; } };
    row('#a3b7c2', f, 60, 60); row('#879dab', f, 44, 28);
    for (const x of [.08, .55, .92]) { const X = W * x | 0; R(g, '#4a5f6b', X, f - 80, 4, 82); for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1; for (let q = 0; q < 16 - k; q++) R(g, '#4a5f6b', X + 1 + s * q, f - 46 - k * 8 - q * .7, 2, 2); } }
    return c;
  },
  bolt: (W, H, G) => {
    const f = G - 12, r = seeded(33), SKY = pal('#2c2558', '#3d3275', '#57438f', '#7a58a6'), GR = pal('#574a80', '#473c6d', '#382f59', '#2c2548');
    const c = dither(W, H, (x, y) => y < f ? [SKY, y / f * 3.2] : [GR, (y - f) / 22 + Math.sin(x / 17 + y) * .25]), g = c.getContext('2d'), N = ['#ff5f8f', '#ffb14d', '#6fe0ff', '#c79bff'];
    let x = -6; while (x < W) { const w = 26 + r() * 30, h = 70 + r() * 90; R(g, '#33295f', x, f - h, w, h); for (let a = 5; a < w - 5; a += 7) for (let b = 7; b < h - 6; b += 10) if (r() > .55) R(g, r() > .5 ? '#ffd98a' : '#5b4a90', x + a, f - h + b, 3, 4); x += w + 2; }
    for (let i = 0; i < W / 62; i++) { const X = i * 62 + 8 + r() * 26 | 0, Y = f - 118 + r() * 50 | 0, h = 34 + r() * 26 | 0, col = N[i % 4]; R(g, '#1d1740', X, Y, 16, h); R(g, col, X, Y, 16, 2); R(g, col, X, Y + h - 2, 16, 2); R(g, col, X, Y, 2, h); R(g, col, X + 14, Y, 2, h); for (let k = 0; k < (h - 8) / 9 - .5; k++) { R(g, col, X + 5, Y + 6 + k * 9, 6, 2); R(g, col, X + (k % 2 ? 5 : 9), Y + 8 + k * 9, 2, 4); }
      for (let k = 0; k < 9; k++) if (k % 2) R(g, col, X + (r() - .5) * 5, f + 4 + k * 4, 14 - k, 1); }
    rail(g, W, f + 1, '#241d49', 24, 22); lamp(g, W * .5, f + 2, 132, '#1f1942', true, '#e8c9f2');
    return c;
  }
};

/* ── 바다 지도 ── */
const isles = (W, A) => { const x = W / 2, dx = Math.min(W * .29, A * .72), rx = Math.min(W * .19, A * .27, 74); return { sun: [x - dx, A * .29, rx], snow: [x + dx, A * .29, rx], fog: [x - dx, A * .74, rx], bolt: [x + dx, A * .74, rx], deep: [x, A * .5, rx * .62] }; };
const map = (W, H, A) => {
  const I = isles(W, A), SEA = pal('#a5e0ea', '#7dcbdf', '#5bb4d3', '#4aa2c8', '#3b8fba'), DEEP = pal('#4aa2c8', '#357fac', '#265f8b', '#1b426b', '#132f52');
  const L = { sun: pal('#f6e6b6', '#ecd394', '#d5b673'), snow: pal('#ffffff', '#e6f2fb', '#c6dcef'), fog: pal('#a9bbb8', '#8fa4a4', '#768c90'), bolt: pal('#6a5a98', '#574a83', '#463b6c') }, C = { sun: '#b08a50', snow: '#8fb1d2', fog: '#5a6f76', bolt: '#2e2650' };
  const [ox, oy, or] = I.deep;
  const c = dither(W, H, (x, y) => {
    const q = Math.hypot((x - ox) / or, (y - oy) / (or * .55)); if (q < 1.15) return [DEEP, (1.15 - q) * 4.4];
    let v = 2.4 + Math.sin(x / 23 + Math.sin(y / 9)) * .5 + Math.sin(y / 5 + x / 31) * .35;
    for (const k in L) { const [ix, iy, r] = I[k], d = Math.hypot((x - ix) / r, (y - iy) / (r * .52)); if (d < 1.7) v -= (1.7 - d) * 3.2; } return [SEA, v];
  }), g = c.getContext('2d');
  for (const k in L) {
    const [ix, iy, r] = I[k].map(Math.round), wob = a => .9 + .08 * Math.sin(a * 3 + ix) + .05 * Math.sin(a * 5 + iy), sh = layer(r * 2 + 8, r * 1.2 + 20);
    const land = dither(sh.width, sh.height, (x, y) => { const X = x - r - 4, Y = y - r * .52 - 4, a = Math.atan2(Y / .52, X), d = Math.hypot(X, Y / .52) / r; return d < wob(a) ? [L[k], d * 1.9 + Math.sin(x / 5 + y / 3) * .2] : null; });
    const base = layer(sh.width, sh.height), b = base.getContext('2d'); b.drawImage(land, 0, 0); b.globalCompositeOperation = 'source-in';
    const X = ix - r - 4, Y = iy - Math.round(r * .52) - 4; b.fillStyle = '#e9fbff'; b.fillRect(0, 0, base.width, base.height); g.drawImage(base, X - 1, Y + 8); g.drawImage(base, X + 1, Y + 8); b.fillStyle = C[k]; b.fillRect(0, 0, base.width, base.height); for (let i = 6; i > 0; i--) g.drawImage(base, X, Y + i); g.drawImage(land, X, Y);
    const s = r / 60, P = (x, y) => [ix + x * s | 0, iy + y * s | 0];
    if (k === 'sun') { const [a, d] = P(36, 4); R(g, '#8a7a62', a - 1, d - 16, 2, 18); for (let q = 0; q < 9; q++) for (let p = -q * 1.6; p <= q * 1.6; p++) R(g, ((p + 40) / 5 | 0) % 2 ? '#fff' : '#ff8f5a', a + p, d - 25 + q, 1, 1); const [e, h] = P(-34, -2); R(g, '#f7f4ec', e, h - 34, 9, 36); R(g, '#3f7fc4', e, h - 26, 9, 6); R(g, '#3f7fc4', e, h - 12, 9, 6); R(g, '#2f5577', e - 1, h - 38, 11, 4); R(g, '#ffe58a', e + 2, h - 43, 5, 5); }
    if (k === 'snow') { const [e, h] = P(4, 12); disc(g, '#a9cdea', e, h, 13 * s | 0, .45); for (const [x, y, q] of [[-34, 2, 26], [-20, -10, 30], [22, -8, 32], [36, 4, 24], [2, -14, 24]]) { const [a, d] = P(x, y); pine(g, a, d, Math.max(12, q * s + 4 | 0), '#33558c', '#f4faff'); } }
    if (k === 'fog') for (const [x, y, w, q] of [[-26, 5, 10, 18], [-10, -2, 12, 25], [12, 2, 11, 20], [28, 7, 9, 13]]) { const [a, d] = P(x, y); R(g, '#566b75', a, d - q, w, q + 2); R(g, '#6d838d', a, d - q, 3, q + 2); for (let i = 0; i < 8; i++) R(g, '#465a64', a + w / 2 - i * .7, d - q - 8 + i, i * 1.4 + 1, 1); }
    if (k === 'bolt') for (const [x, y, w, q, n] of [[-34, 6, 13, 18, '#ff5f8f'], [-16, -2, 14, 28, '#6fe0ff'], [4, 2, 13, 23, '#ffb14d'], [22, 8, 14, 18, '#c79bff']]) { const [a, d] = P(x, y); R(g, '#241d49', a, d - q, w, q + 2); for (let i = 5; i < q - 3; i += 6) for (let j = 2; j < w - 3; j += 4) R(g, (i + j) % 3 ? '#ffd98a' : '#4b3d80', a + j, d - q + i, 2, 3); R(g, n, a + w, d - q + 5, 3, 13); }
  }
  return c;
};

/* ── 구름이: 날씨에 따라 색이 바뀜 ── */
const cloud = (() => {
  const C = { '': ['#17385f', '#a9cfe4', '#ffffff'], sun: ['#7d5a2a', '#d9b56c', '#f6e3ae'], snow: ['#234f94', '#5fa8ea', '#a4d8ff'], fog: ['#465a68', '#869daa', '#b4c6cf'], bolt: ['#1d1740', '#4c4377', '#756aa6'], rainbow: ['#3a3f7a', '#dfe6fb', '#ffffff'] }, out = {};
  for (const k in C) {
    const c = layer(56, 32), g = c.getContext('2d'), blob = (col, dy, q) => { g.fillStyle = col; for (const [x, y, r] of [[13, 21, 9], [24, 14, 12], [37, 16, 10], [45, 22, 8]]) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= (r - q) * (r - q) + 1 && y + b + dy < 30 - q) g.fillRect(x + a, y + b + dy, 1, 1); g.fillRect(13, 20 + dy, 32, 10 - q - dy); };
    blob(C[k][0], 0, 0); blob(C[k][1], 0, 1); blob(C[k][2], -1, 2);
    /* 무지개: 흰 몸통에만 파스텔 띠를 비스듬히 입힘 */
    if (k === 'rainbow') { const P = pal('#ffb3bd', '#ffcfa3', '#fff0a8', '#bdeeb9', '#aee3f7', '#b9c4ff', '#e0bdfb'), im = g.getImageData(0, 0, 56, 32), d = im.data; for (let y = 0; y < 32; y++) for (let x = 0; x < 56; x++) { const i = (y * 56 + x) * 4; if (d[i] === 255 && d[i + 1] === 255 && d[i + 2] === 255 && d[i + 3]) { const v = Math.max(0, Math.min(6, (x + y * .5 - 9) / 7.4)), q = P[Math.min(6, Math.floor(v) + (v % 1 > .55 + bay(x, y) * .45 ? 1 : 0))]; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } } g.putImageData(im, 0, 0); }
    const e = k === 'bolt' ? '#ffe58a' : C[k][0]; if (k === 'fog') { R(g, e, 18, 20, 4, 2); R(g, e, 27, 20, 4, 2); } else { R(g, e, 19, 18, 2, 4); R(g, e, 28, 18, 2, 4); if (k === 'bolt') { R(g, C[k][0], 17, 16, 4, 1); R(g, C[k][0], 28, 16, 4, 1); } }
    if (k === 'sun') { R(g, '#ff8f5a', 14, 23, 4, 2); R(g, '#ff8f5a', 31, 23, 4, 2); }
    if (k === 'snow') { for (let x = 6; x < 51; x++) { let y = 0; const d = g.getImageData(x, 0, 1, 32).data; while (y < 32 && d[y * 4 + 3] === 0) y++; const top = y + 1; if (y < 21) R(g, '#ffffff', x, top, 1, 3 + [0, 1, 2, 2, 1, 0, 0, 1][x % 8]); } }   /* 위에 눈이 소복이 쌓임 */
    if (k === 'fog') for (const [x, y, w] of [[31, 9, 8], [35, 11, 7], [10, 25, 9], [15, 27, 6]]) R(g, '#d6e2e7', x, y, w, 1);   /* 옅은 안개 결 */
    out[k] = c;
  }
  return out;
})();

/* 날씨 아이콘 9x9 */
const ICON = { rainbow: ['.........', '..#####..', '.#.....#.', '#..###..#', '#.#...#.#', '#.#.#.#.#', '#.#.#.#.#', '.........', '.........'], sun: ['....#....', '.........', '...###...', '..#####..', '#.#####.#', '..#####..', '...###...', '.........', '....#....'], snow: ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '.#..#..#.', '....#....'], fog: ['.........', '.######..', '.........', '...######', '.........', '#######..', '.........', '..######.', '.........'], bolt: ['.....##..', '....##...', '...##....', '..#####..', '....##...', '...##....', '..##.....', '..#......', '.........'] };
const icon = (k, col) => { const c = layer(9, 9), g = c.getContext('2d'); ICON[k].forEach((l, y) => [...l].forEach((q, x) => q === '#' && R(g, col, x, y, 1, 1))); return c; };

/* ── 아직 그림이 없는 캐릭터의 실루엣 ── */
const shade = shape => {
  const c = layer(132, 164), g = c.getContext('2d'), s = new Set(shape.split(' ')), K = '#1a2442', x = 66, tri = (ax, ay, w, h, dir = 0) => { for (let i = 0; i < h; i++) R(g, K, ax - w / 2 * (i / h) + dir * (h - i) * .3, ay + i, w * (i / h) + 1, 1); };
  if (s.has('wings')) for (const d of [-1, 1]) for (let i = 0; i < 5; i++) for (let q = 0; q < 46 - i * 6; q++) disc(g, K, x + d * (12 + q) | 0, 96 - q * .7 + i * 9 | 0, 4);
  if (s.has('demon')) { for (const d of [-1, 1]) for (let q = 0; q < 52; q++) R(g, K, x + d * (10 + q), 98 - q * .75, 2, 34 - Math.abs((q % 17) - 8) * 1.6 - q * .2); }
  if (s.has('long') || s.has('ribbon')) for (let y = 44; y < 128; y++) { const w = 35 - Math.max(0, y - 100) * .35; R(g, K, x - w, y, w * 1.7, 1); }
  if (s.has('twin')) for (const d of [-1, 1]) for (let q = 0; q < 86; q++) disc(g, K, x + d * (34 + Math.sin(q / 26) * 9) | 0, 34 + q, Math.max(2, 9 - q * .08) | 0);
  if (s.has('tail')) for (let q = 0; q < 70; q++) disc(g, K, x - 24 - Math.sin(q / 24) * 8 | 0, 66 + q, Math.max(2, 7 - q * .07) | 0);
  if (s.has('braid')) for (let q = 0; q < 8; q++) disc(g, K, x - 20 + (q % 2) * 2, 74 + q * 9, 7 - (q >> 2));
  if (s.has('ribbon')) for (const [d, l] of [[4, 40], [12, 52]]) for (let q = 0; q < l; q++) R(g, K, x - 32 - q, 52 + d + Math.sin(q / 7) * 4, 2, 4);
  if (s.has('wolf') || s.has('tiger')) for (let q = 0; q < 44; q++) disc(g, K, x - 14 - q * .8 | 0, 128 - Math.sin(q / 15) * 12 - q * .5 | 0, s.has('wolf') ? 7 - Math.abs(q - 26) * .14 | 0 : 4);
  /* 머리, 앞머리, 삐친 머리 */
  if (s.has('planet')) { disc(g, K, x, 46, 33); for (let q = 0; q < 700; q++) for (const w of [0, 1, 2]) { const t = q / 700 * Math.PI * 2, u = Math.cos(t) * (61 - w * 2), v = Math.sin(t) * (13 - w); R(g, K, x + u * .95 + v * .3 | 0, 46 - u * .3 + v * .95 | 0, 2, 2); } }
  else { disc(g, K, x, 46, 34); disc(g, K, x + 2, 56, 29); for (const [a, b, l, d] of [[x + 4, 14, 18, -.5], [x + 14, 15, 15, .7], [x - 30, 62, 12, -1], [x + 29, 58, 11, 1]]) for (let i = 0; i < l; i++) disc(g, K, a + i * d | 0, b - (b < 30 ? i * .55 : -i * .8) | 0, Math.max(1, 5 - i * .3) | 0); }
  if (s.has('bob')) { R(g, K, x - 35, 46, 14, 36); R(g, K, x + 20, 46, 13, 30); }
  if (s.has('wolf') || s.has('cat')) for (const d of [-20, 18]) tri(x + d, -1 + (s.has('cat') ? 3 : 0), 22, 28);
  if (s.has('tiger')) for (const d of [-22, 20]) disc(g, K, x + d, 16, 10);
  if (s.has('demon')) for (const d of [-16, 16]) tri(x + d, 2, 9, 20, d > 0 ? 1 : -1);
  /* 몸 */
  for (let y = 80; y < 118; y++) R(g, K, x - 15 - (y - 80) * .12, y, 28 + (y - 80) * .2, 1);
  for (let y = 88; y < 122; y++) { R(g, K, x - 22 - Math.sin((y - 88) / 11) * 3, y, 9, 1); R(g, K, x + 11 + Math.sin((y - 88) / 11) * 3, y, 8, 1); }
  if (s.has('dress')) { for (let y = 106; y < 150; y++) R(g, K, x - 14 - (y - 106) * .34, y, 28 + (y - 106) * .68, 1); R(g, K, x - 9, 150, 7, 11); R(g, K, x + 3, 150, 7, 11); }
  else { R(g, K, x - 16, 116, 14, 42); R(g, K, x + 1, 116, 14, 42); R(g, K, x - 18, 154, 18, 8); R(g, K, x + 1, 154, 18, 8); }
  /* 밝은 테두리와 물음표 */
  const o = layer(c.width, c.height), q = o.getContext('2d'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) q.drawImage(c, a, b); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#c4e3f2'; q.fillRect(0, 0, o.width, o.height); q.globalCompositeOperation = 'source-over'; q.drawImage(c, 0, 0);
  ['.####.', '##..##', '....##', '...##.', '..##..', '......', '..##..'].forEach((l, y) => [...l].forEach((p, i) => p === '#' && R(q, '#c4e3f2', x - 4 + i * 2, 46 + y * 2, 2, 2)));
  return o;
};

/* 그 자리의 빛을 캐릭터에 입힘 */
const TINT = { deep: ['170,230,250,.10', '20,70,120,.26'], sun: ['255,240,190,.16', '120,90,60,.12'], snow: ['200,225,255,.18', '40,60,120,.28'], fog: ['220,232,238,.22', '90,110,122,.38'], bolt: ['200,150,255,.18', '40,25,90,.34'] };
const light = (img, k) => { const c = layer(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; const a = g.createLinearGradient(0, 0, 0, img.height); a.addColorStop(0, `rgba(${TINT[k][0]})`); a.addColorStop(1, `rgba(${TINT[k][1]})`); g.fillStyle = a; g.fillRect(0, 0, img.width, img.height); return c; };

/* 아직 안 만난 캐릭터 자리에 뜨는 물음표 */
const ask = (col, k = 6) => {
  const G = ['..#####..', '.#######.', '###...###', '###...###', '......###', '.....###.', '....###..', '...###...', '...###...', '...###...', '.........', '...###...', '...###...'], w = 9 * k + 12, h = 13 * k + 12, c = layer(w, h), g = c.getContext('2d');
  const each = (col, dx, dy, grow) => G.forEach((r, y) => [...r].forEach((v, x) => { if (v === '#') R(g, col, 4 + x * k + dx - grow, 4 + y * k + dy - grow, k + grow * 2, k + grow * 2); }));
  each('#1a2f5c', 3, 3, 2); each('#1a2f5c', 0, 0, 2); each(col, 0, 0, 0);
  G.forEach((r, y) => [...r].forEach((v, x) => { if (v !== '#') return; if ((G[y - 1] || '')[x] !== '#') R(g, '#ffffff', 4 + x * k, 4 + y * k, k, 2); if ((G[y + 1] || '')[x] !== '#') for (let q = 0; q < k; q++) for (let p = 0; p < 3; p++) if (p > 0 || (q & 1)) R(g, 'rgba(40,80,150,.32)', 4 + x * k + q, 4 + y * k + k - 3 + p, 1, 1); }));
  return c;
};
/* 캐릭터 그림을 까만 실루엣으로 만들고 얼굴 자리에 물음표를 얹음 */
const veil = (pic, col, den = 1, at = .5) => {
  const c = layer(pic.width, pic.height), g = c.getContext('2d'), w = c.width, h = c.height; g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'source-in'; R(g, '#16213f', 0, 0, w, h); g.globalCompositeOperation = 'source-over';
  const q = ask(col, Math.round(4 * den)); g.drawImage(q, Math.round(w * at - q.width / 2), Math.round(h * .3 - q.height / 2)); return c;
};
window.ART = { layer, ask, veil, bay, deep, stage, map, isles, cloud, icon, shade, light };
}
