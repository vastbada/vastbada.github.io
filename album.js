/* 사진첩. 친구들이 준 그림을 아래 목록에 한 줄씩 넣으면 됩니다.
   src: 그림 파일, w/h: 그림 크기, from: 준 사람, x: 트위터 아이디(없으면 빼도 됨), note: 한마디(없으면 빼도 됨)
   sample: true 는 예시. 진짜 사이트에서는 안 보이고, 진짜 사진이 하나도 없으면 사진첩 칸도 숨겨진다 */
const ALBUM = [
  { src: "blanche_art2.jpg", w: 832, h: 1216, from: "친구 1", x: "friend_1", note: "생일 축하해! 늘 고마워.", sample: true },
  { src: "badaf_art1.jpg", w: 1216, h: 832, from: "친구 2", x: "friend_2", note: "바다 생각나서 뽑아봤어.", sample: true },
  { src: "haeju_art2.jpg", w: 832, h: 1216, from: "친구 3", sample: true },
  { src: "bell_art1.jpg", w: 832, h: 1216, from: "친구 4", x: "friend_4", sample: true },
  { src: "leon_art1.jpg", w: 1216, h: 832, from: "친구 1", x: "friend_1", sample: true },
  { src: "doah_art2.jpg", w: 832, h: 1216, from: "친구 5", note: "낮잠 자는 모습이 귀여워서!", sample: true },
  { src: "planet_art1.jpg", w: 1216, h: 832, from: "친구 2", x: "friend_2", sample: true },
  { src: "oscar_art1.jpg", w: 832, h: 1216, from: "친구 6", x: "friend_6", sample: true },
  { src: "cheongun_art1.jpg", w: 832, h: 1216, from: "친구 3", sample: true }
];
(() => {
const $ = id => document.getElementById(id), box = $('album'), wall = $('aWall'), view = $('view'), live = /(^|\.)github\.io$/.test(location.hostname), el = (t, txt, c) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (c) e.className = c; return e; };
const pics = live ? ALBUM.filter(p => !p.sample) : ALBUM;
if (!pics.length) { box.remove(); document.querySelector('.nav a[href="#album"]').remove(); return; }
LANG.data(pics); $('aSample').hidden = !pics.some(p => p.sample);

/* 왼쪽 위부터 차례로, 제일 짧은 줄 아래에 붙인다 */
const TILT = [-1.6, 1.2, -.7, 1.9, -1.2, .8, -2, 1.5];
const prints = pics.map((p, n) => {
  const b = el('button', null, 'print'), i = el('img'); i.src = p.src; i.width = p.w; i.height = p.h; i.loading = 'lazy'; i.alt = T('{0}에게 받은 그림', p.from); b.style.setProperty('--r', TILT[n % TILT.length] + 'deg'); b.append(i, el('b', p.from)); b.onclick = () => open(n); return b;
});
let cols = 0;
const lay = () => { const n = innerWidth > 1200 ? 4 : innerWidth > 760 ? 3 : 2; if (n === cols) return; cols = n; const C = Array.from({ length: n }, () => ({ h: 0, e: el('div') })); prints.forEach((b, i) => { const c = C.reduce((a, x) => x.h < a.h - .01 ? x : a); c.h += pics[i].h / pics[i].w + .3; c.e.append(b); }); wall.replaceChildren(...C.map(c => c.e)); };
lay(); addEventListener('resize', lay);

/* 크게 보기: 화살표, 좌우 키, 손가락으로 넘긴다 */
let at = 0;
const show = n => { at = (n + pics.length) % pics.length; const p = pics[at], i = $('vPic'); i.src = p.src; i.width = p.w; i.height = p.h; i.alt = T('{0}에게 받은 그림', p.from); $('vFrom').textContent = p.from; $('vNote').textContent = p.note || ''; $('vNote').hidden = !p.note; $('vX').hidden = !p.x; $('vX').textContent = '@' + p.x; if (p.sample) $('vX').removeAttribute('href'); else $('vX').href = 'https://x.com/' + p.x; $('vNum').textContent = `${at + 1} / ${pics.length}`; };
const open = n => { SFX.play('pick'); show(n); view.showModal(); }, turn = d => { SFX.play('move'); show(at + d); };
$('vPrev').hidden = $('vNext').hidden = pics.length < 2; $('vPrev').onclick = () => turn(-1); $('vNext').onclick = () => turn(1); $('vShut').onclick = () => view.close();
view.onclick = e => { if (e.target === view || e.target.classList.contains('vbox')) view.close(); };
view.onclose = () => prints[at].focus({ preventScroll: false });
view.onkeydown = e => { if (pics.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); } };
let x0 = null; view.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true }); view.addEventListener('touchend', e => { if (x0 == null || pics.length < 2) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) turn(d > 0 ? -1 : 1); });
})();
