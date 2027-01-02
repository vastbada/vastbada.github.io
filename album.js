/* 사진첩. 친구들이 준 그림을 아래 목록에 한 줄씩 넣으면 됩니다. from 이 같은 그림끼리 한 묶음이 되고, 그 친구의 첫 그림이 표지가 된다
   src: 그림 파일, w/h: 그림 크기, from: 준 사람, x: 트위터 아이디(없으면 빼도 됨), note: 한마디(없으면 빼도 됨)
   sample: true 는 예시. 진짜 사이트에서는 안 보이고, 진짜 사진이 하나도 없으면 사진첩 칸도 숨겨진다 */
const ALBUM = [
  { src: "blanche_art2.jpg", w: 832, h: 1216, from: "친구 1", x: "friend_1", note: "생일 축하해! 늘 고마워.", sample: true },
  { src: "leon_art1.jpg", w: 1216, h: 832, from: "친구 1", sample: true },
  { src: "hajin_art2.jpg", w: 832, h: 1216, from: "친구 1", sample: true },
  { src: "raya_art4.jpg", w: 832, h: 1216, from: "친구 1", sample: true },
  { src: "badaf_art1.jpg", w: 1216, h: 832, from: "친구 2", x: "friend_2", note: "바다 생각나서 뽑아봤어.", sample: true },
  { src: "planet_art1.jpg", w: 1216, h: 832, from: "친구 2", sample: true },
  { src: "haeju_art2.jpg", w: 832, h: 1216, from: "친구 3", sample: true },
  { src: "cheongun_art1.jpg", w: 832, h: 1216, from: "친구 3", sample: true },
  { src: "haeju_art1.jpg", w: 832, h: 1216, from: "친구 3", sample: true },
  { src: "bell_art1.jpg", w: 832, h: 1216, from: "친구 4", x: "friend_4", sample: true },
  { src: "doah_art2.jpg", w: 832, h: 1216, from: "친구 5", note: "낮잠 자는 모습이 귀여워서!", sample: true },
  { src: "doah_art1.jpg", w: 832, h: 1216, from: "친구 5", sample: true },
  { src: "oscar_art1.jpg", w: 832, h: 1216, from: "친구 6", x: "friend_6", sample: true }
];
(() => {
const $ = id => document.getElementById(id), box = $('album'), wall = $('aWall'), view = $('view'), live = /(^|\.)github\.io$/.test(location.hostname), el = (t, txt, c) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (c) e.className = c; return e; };
const pics = live ? ALBUM.filter(p => !p.sample) : ALBUM;
if (!pics.length) { box.remove(); document.querySelector('.nav a[href="#album"]').remove(); return; }
LANG.data(pics); $('aSample').hidden = !pics.some(p => p.sample);
/* 친구별 묶음 */
const packs = [...pics.reduce((m, p) => m.set(p.from, [...(m.get(p.from) || []), p]), new Map())].map(([from, list]) => ({ from, list, x: (list.find(p => p.x) || {}).x, sample: list[0].sample }));
const img = p => { const i = el('img'); i.src = p.src; i.width = p.w; i.height = p.h; i.loading = 'lazy'; i.alt = T('{0}에게 받은 그림', p.from); return i; };

/* 벽: 왼쪽 위부터 차례로, 제일 짧은 줄 아래에 붙인다 */
const TILT = [-1.6, 1.2, -.7, 1.9, -1.2, .8, -2, 1.5];
const prints = packs.map((k, n) => {
  const b = el('button', null, 'print'), s = el('span', null, 'paper'), c = el('span', null, 'cap'); b.style.setProperty('--r', TILT[n % TILT.length] + 'deg');
  c.append(el('b', k.from)); if (k.list.length > 1) c.append(el('i', T('{0}장', k.list.length))); s.append(img(k.list[0]), c); for (let i = Math.min(2, k.list.length - 1); i > 0; i--) b.append(el('span', null, 'under u' + i)); b.append(s); b.onclick = () => open(n); return b;
});
let cols = 0;
const lay = () => { const n = innerWidth > 1200 ? 4 : innerWidth > 760 ? 3 : 2; if (n === cols) return; cols = n; const C = Array.from({ length: n }, () => ({ h: 0, e: el('div') })); prints.forEach((b, i) => { const c = C.reduce((a, x) => x.h < a.h - .01 ? x : a), p = packs[i].list[0]; c.h += p.h / p.w + .3; c.e.append(b); }); wall.replaceChildren(...C.map(c => c.e)); };
lay(); addEventListener('resize', lay);

/* 누르면 그 친구가 준 그림이 모두 펼쳐지고(all), 하나를 누르면 크게 보인다(one). 한 장뿐이면 바로 크게 */
let pack = packs[0], who = 0, at = 0, one = false;
const link = a => { a.hidden = !pack.x; a.textContent = '@' + pack.x; if (pack.sample) a.removeAttribute('href'); else a.href = 'https://x.com/' + pack.x; };
const mode = b => { one = b; $('vAll').hidden = b; $('vOne').hidden = !b; $('vPrev').hidden = $('vNext').hidden = !b || pack.list.length < 2; $('vNum').hidden = !b || pack.list.length < 2; $('vShut').setAttribute('aria-label', b && pack.list.length > 1 ? T('모아 보기로') : T('닫기')); };
const show = n => { const L = pack.list; at = (n + L.length) % L.length; const p = L[at], i = $('vPic'); i.src = p.src; i.width = p.w; i.height = p.h; i.alt = T('{0}에게 받은 그림', p.from); $('vFrom').textContent = p.from; $('vNote').textContent = p.note || ''; $('vNote').hidden = !p.note; link($('vX')); $('vNum').textContent = `${at + 1} / ${L.length}`; };
const spread = () => { $('wFrom').textContent = pack.from; $('wNum').textContent = T('{0}장', pack.list.length); link($('wX')); $('wGrid').replaceChildren(...pack.list.map((p, n) => { const b = el('button', null, p.w > p.h ? 'wide' : ''); b.style.setProperty('--a', p.w / p.h); b.append(img(p)); if (p.note) b.append(el('span', p.note)); b.onclick = () => { SFX.play('pick'); show(n); mode(true); $('vShut').focus(); }; return b; })); $('vAll').scrollTop = 0; };
const open = n => { SFX.play('pick'); who = n; pack = packs[n]; spread(); if (pack.list.length < 2) { show(0); mode(true); } else mode(false); view.showModal(); };
const turn = d => { SFX.play('move'); show(at + d); }, out = () => { SFX.play('back'); if (one && pack.list.length > 1) { mode(false); $('wGrid').children[at].focus({ preventScroll: false }); } else view.close(); };
$('vPrev').onclick = () => turn(-1); $('vNext').onclick = () => turn(1); $('vShut').onclick = out;
view.onclick = e => { if (['vAll', 'vOne', 'wGrid', 'view'].includes(e.target.id)) out(); };
view.oncancel = e => { if (one && pack.list.length > 1) { e.preventDefault(); out(); } };
view.onclose = () => prints[who].focus();
const many = () => one && pack.list.length > 1;
view.onkeydown = e => { if (e.key === 'Escape' && many()) { e.preventDefault(); return out(); } if (many() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); } };
let x0 = null; view.addEventListener('touchstart', e => { x0 = many() && e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true }); view.addEventListener('touchend', e => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) turn(d > 0 ? -1 : 1); });
})();
