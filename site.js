/* 소개, 캐릭터, 프롬프트 화면. 글은 profile.js 에서 고치면 됩니다. */
{
const $ = id => document.getElementById(id), el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
/* 자관 짝: 늘 나란히. 한 줄이 세 칸이든 두 칸이든 줄이 갈리지 않는 가장 가까운 앞자리로 */
const PAIR = ['lucien', 'nox'], beside = ids => { let at = ids.indexOf(PAIR[0]); if (!PAIR.every(p => ids.includes(p))) return ids; while (at % 6 !== 0 && at % 6 !== 4) at--; const rest = ids.filter(i => !PAIR.includes(i)); rest.splice(at, 0, ...PAIR); return rest; };
const site = $('site'), order = [...ORDER, ...CAST.map(c => c.id).filter(i => !ORDER.includes(i))].filter(i => ABOUT[i]), who = id => CAST.find(c => c.id === id);
const face = c => { const i = new Image(); i.alt = ''; if (ABOUT[c.id].face) { i.src = ABOUT[c.id].face; if ('at' in ABOUT[c.id]) i.style.objectPosition = `50% ${ABOUT[c.id].at}%`; } else if (c.sprite) i.src = `ink_${c.id}.webp`; else i.src = ART.shade(c.shape || 'short').toDataURL(); return i; };

$('meName').textContent = ME.name; $('meHello').textContent = ME.hello; $('meX').href = ME.x; $('meDuck').href = ME.caveduck; $('arc').href = $('arc0').href = ME.archive;
$('meList').replaceChildren(...ME.list.map(([k, v]) => { const d = el('div'); d.append(el('dt', k), el('dd', v)); return d; }));

/* 캐릭터 목록 */
let kind = '전체';
const list = () => {
  $('pick').replaceChildren(...['전체', '남', '여'].map(k => { const n = order.filter(i => k === '전체' || ABOUT[i].who === T(k)).length, b = el('button', `${T(k === '전체' ? k : k + '캐')} ${n}`, k === kind ? 'on' : ''); b.setAttribute('aria-pressed', k === kind); b.onclick = () => { kind = k; SFX.play('move'); list(); $('pick').querySelector('.on').focus(); }; return b; }));
  $('cast').replaceChildren(...beside(order.filter(i => kind === '전체' || ABOUT[i].who === T(kind))).map(id => { const c = who(id), b = el('button', null, ABOUT[id].face ? 'art port' : c.sprite ? 'art' : 'none'), i = face(c); if (!ABOUT[id].face) i.style.transform = `translateX(${-(c.face || .5) * 100}%)`; b.append(i, el('b', c.name)); b.onclick = () => show(id); return b; }));
};
const show = id => {
  const c = who(id), a = ABOUT[id], i = face(c); SFX.play('pick');
  const drawn = a.face || c.sprite;
  i.alt = drawn ? T('{0} 그림', c.name) : T('아직 그림이 없는 캐릭터의 실루엣'); i.className = a.face ? 'port' : ''; $('cPic').className = drawn ? '' : 'none'; $('cPic').replaceChildren(i);
  $('cName').textContent = c.name; $('cLine').textContent = a.line; $('cPrompt').textContent = PROMPT[id];
  
  const hang = (box, list, t) => box.lastElementChild.replaceChildren(...(list || []).map(s => { const p = new Image(); p.src = s; p.alt = T(t, c.name); return p; })), f = OUTFIT[id];
  $('cArt').hidden = !a.art; hang($('cArt'), a.art, '{0} 그림'); $('cFit').hidden = !f; $('cFitText').textContent = f ? f.text : ''; hang($('cFit'), f && f.art, '{0} 옷 그림'); $('copyFit').hidden = !f; $('cFit').hidden = !(f && f.art && f.art.length); $('cPrompt').className = $('cFitText').className = 'tuck'; $('copy').dataset.was = T('복사하기'); $('copyFit').dataset.was = T('옷 복사하기');
  $('copyFit').textContent = T('옷 복사하기');
  $('copy').textContent = T('복사하기'); $('card').showModal(); $('card').scrollTop = 0;
};
const copy = async (from, b) => {
  const was = b.dataset.was ||= b.textContent; let ok = true; try { await navigator.clipboard.writeText(from.textContent); } catch (e) { const r = document.createRange(); r.selectNodeContents(from); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } }
  b.textContent = ok ? T('복사했어요') : T('글을 길게 눌러 복사해 주세요'); if (ok) SFX.play('weak'); else { from.classList.remove('tuck'); from.removeAttribute('aria-hidden'); } clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 2200);
};
$('copy').onclick = () => copy($('cPrompt'), $('copy')); $('copyFit').onclick = () => copy($('cFitText'), $('copyFit'));
/* 바다 소개 */
const row = ([k, v, cls]) => { const d = el('div'); d.append(el('dt', k), el('dd', v, cls)); return d; };
$('sName').textContent = ME.name; $('sList').replaceChildren(...ME.about.map(row)); $('sX').href = ME.x; $('sDuck').href = ME.caveduck;
const self1 = () => { SFX.play('pick'); $('self').showModal(); $('self').scrollTop = 0; };
$('more').onclick = self1; 
/* 큰 그림은 손가락이 지나가므로, 그림이 있는 자리를 누르면 소개를 연다 */
{ const box = $('about'), pic = box.querySelector('.hero'), on = e => { if (e.target.closest('a, button, .id, .rest, .langs')) return false; const r = pic.getBoundingClientRect(); return e.clientX > r.left + r.width * .3 && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
  box.addEventListener('click', e => { if (on(e)) self1(); }); box.addEventListener('mousemove', e => { box.style.cursor = on(e) ? 'pointer' : ''; }); }
 $('home').onclick = () => { SFX.play('back'); $('self').close(); };
$('pM').textContent = PROMPT.bada; $('pF').textContent = PROMPT.badaf; $('self').querySelectorAll('[data-copy]').forEach(b => { b.onclick = () => copy($(b.dataset.copy), b); });
$('close').onclick = () => $('card').close(); $('card').onclick = e => { if (e.target === $('card')) $('card').close(); };

/* 게임 미리보기 */
{ const c = $('demo'), m = ART.stage.sun(370, 150, 141); c.width = 370; c.height = 120; const g = c.getContext('2d'); g.drawImage(m, 0, -30);
  const k = ART.cloud[''], w = document.createElement('canvas'); w.width = k.width; w.height = k.height; const f = w.getContext('2d'); f.translate(k.width, 0); f.scale(-1, 1); f.drawImage(k, 0, 0); /* 가는 쪽(오른쪽)을 보게 뒤집음 */ $('line').replaceChildren(w); }

/* 언어 고르기. 바꾸면 새로 열린다 */
$('langs').replaceChildren(...LANG.list.map(l => { const b = el('button', { ko: 'KR', en: 'EN', ja: 'JP' }[l]); b.lang = l; b.setAttribute('aria-pressed', l === LANG.now); b.setAttribute('aria-label', { ko: '한국어', en: 'English', ja: '日本語' }[l]); b.onclick = () => LANG.set(l); return b; }));
const links = [...site.querySelectorAll('.nav a')], secs = links.map(a => $(a.hash.slice(1)));
/* 메뉴를 누르면 그 칸만 보인다. 스크롤로는 다음 칸으로 넘어가지 않는다 */
const go = h => {
  const n = Math.max(0, links.findIndex(a => a.isConnected && a.hash === h)), foot = site.querySelector('.foot');
  secs.forEach((s, i) => { s.hidden = i !== n; }); links.forEach((a, i) => { a.classList.toggle('on', i === n); i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  foot.hidden = !['#characters', '#album', '#guest'].includes(links[n].hash); site.scrollTop = 0;
};
links.concat([...site.querySelectorAll('.p1')]).forEach(a => a.onclick = e => { e.preventDefault(); SFX.play('move'); if (!$(a.hash.slice(1)).hidden) return void (site.scrollTop = 0); go(a.hash); site.classList.remove('rise'); site.classList.add('swapin'); try { history.pushState(null, '', a.hash === '#about' ? location.pathname + location.search : a.hash); } catch (x) {} });
addEventListener('popstate', () => { if (!site.hidden) go(location.hash); });

const fresh = () => { const n = GAME.count(); $('prog').textContent = n ? T('{1}명 중에 지금까지 {0}명을 만났어요.', n, PLAY.length) : ''; $('prog').hidden = !n; $('play').textContent = n ? T('이어서 하기') : T('게임 시작'); };
let back = null;
const SITE = window.SITE = { open: () => { site.hidden = false; SEA.at(true); fresh(); list(); if (back == null) go(location.hash); else site.scrollTop = back; GAME.site(true); site.focus({ preventScroll: true }); } };
$('play').onclick = () => { back = site.scrollTop; site.hidden = true; SEA.at(false); GAME.play(); };
/* 홈 소리: 물결 단추는 끄고 켜기, 막대는 크기. 폰에서는 물결을 누르면 막대가 펼쳐진다 */
const seaBox = $('sound'), seaBtn = $('sea'), seaVol = $('vol'), small = matchMedia('(max-width:760px)');
const seaPaint = () => { seaBox.classList.toggle('off', !SEA.on); seaBtn.setAttribute('aria-pressed', SEA.on); seaBtn.title = SEA.on ? T('음악 끄기') : T('음악 켜기'); seaVol.value = SEA.on ? SEA.vol : 0; seaVol.style.setProperty('--v', seaVol.value + '%'); };
seaBtn.onclick = () => { if (small.matches && !seaBox.classList.contains('open')) return seaBox.classList.add('open'); SEA.toggle(); seaPaint(); };
seaVol.oninput = () => { SEA.set(+seaVol.value); seaPaint(); }; addEventListener('pointerdown', e => { if (!seaBox.contains(e.target)) seaBox.classList.remove('open'); }); seaPaint();
$('leave').onclick = () => { if (GAME.busy()) return; SFX.play('back'); SITE.open(); };

/* ── 첫 로딩: 빈 글씨에 물이 차오르고, 다 차면 위로 걷힘 ── */
(async () => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, pic = s => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = s; });
  GAME.site(true); let done = 0; const jobs = [pic('letters.webp'), pic('hero_bada.webp'), pic('ground_bada.webp'), pic('peek2.webp'), document.fonts.load('900 60px "Bodoni Moda"', 'BADA'), document.fonts.load('800 30px Pretendard', '바다')].map(p => Promise.resolve(p).catch(() => 0).then(() => done++));
  const s = performance.now(); let go = 0;  /* go: 물이 차오르기 시작한 때 */
  /* 물: 화면 전체에 차오르며 출렁이고, 방울이 올라와 물 위에서 튄다. 글자를 채우는 물과 같은 수면을 쓴다 */
  const sea = $('gSea'), top = $('gDrops'), a = sea.getContext('2d'), d = top.getContext('2d'), bub = [], drop = []; let vw = 0, vh = 0, k = 0, last = s, on = true;
  const fit = () => { const q = Math.min(devicePixelRatio || 1, 2); vw = innerWidth; vh = innerHeight; for (const c of [sea, top]) { c.width = vw * q; c.height = vh * q; c.getContext('2d').setTransform(q, 0, 0, q, 0, 0); } }; fit(); addEventListener('resize', fit);
  const amp = () => calm ? 0 : Math.min(30, 12 + vw * .014);
  const face = (x, t, p = 0) => vh * (1.06 - k * 1.2) + amp() * (Math.sin(x / vw * 5.2 + t / 430 + p) + .5 * Math.sin(x / vw * 11 - t / 310 + p * 2)) + amp() * 1.5 * (x / vw - .5) * Math.sin(t / 520 + p);
  const body = (t, p, up, color) => { a.fillStyle = color; a.beginPath(); a.moveTo(0, vh); for (let x = 0; x <= vw + 12; x += 12) a.lineTo(x, face(x, t, p) - up); a.lineTo(vw + 12, vh); a.fill(); };
  const paint = now => {
    const t = now - s, dt = Math.min(50, now - last) / 16.7; last = now;
    a.clearRect(0, 0, vw, vh); body(t, 1.9, amp() * .9, '#070d38'); body(t, 0, 0, '#0a155c');
    const pts = []; for (let i = 0; i <= 40; i++) { const x = vw * i / 40; pts.push(`${x}px ${face(x, t)}px`); } $('fill').style.clipPath = `polygon(${pts.join()},100% 100%,0 100%)`;
    if (calm) return;
    if (go && bub.length < (vw > 760 ? 46 : 26) && Math.random() < .75 * dt) bub.push({ x: Math.random() * vw, y: vh + 20, r: 3 + Math.random() ** 2 * (vw > 760 ? 20 : 13), v: 8 + Math.random() * 6, w: Math.random() * 6 });
    d.clearRect(0, 0, vw, vh); d.strokeStyle = d.fillStyle = '#f4f6fc';
    for (let i = bub.length; i--;) { const o = bub[i]; o.y -= o.v * dt; const x = o.x + Math.sin(t / 260 + o.w) * o.r * .6, y = face(x, t);
      if (o.y - o.r < y) { bub.splice(i, 1); if (y > -20) for (let n = 0; n < 3 + o.r / 3; n++) drop.push({ x, y, r: 2 + Math.random() * o.r * .3, vx: (Math.random() - .5) * 5, vy: -3 - Math.random() * 6 }); continue; }
      d.lineWidth = Math.max(1.5, o.r * .14); d.beginPath(); d.arc(x, o.y, o.r, 0, 7); d.stroke(); if (o.r > 6) { d.beginPath(); d.arc(x - o.r * .36, o.y - o.r * .36, o.r * .17, 0, 7); d.fill(); } }
    for (let i = drop.length; i--;) { const o = drop[i]; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += .38 * dt; if (o.vy > 0 && o.y > face(o.x, t)) { drop.splice(i, 1); continue; } d.beginPath(); d.arc(o.x, o.y, o.r, 0, 7); d.fill(); }
  };
  /* 소리는 한 번 눌러야 난다. 소리를 꺼 뒀거나 그냥 나는 브라우저면 바로 차오른다 */
  const gate = $('gate'), rise = () => { if (go) return; gate.classList.remove('wait'); $('gText').textContent = T('바다에 물이 차오르는 중'); go = performance.now(); SEA.surge(calm ? .6 : 3.2); };
  gate.onclick = rise; const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rise(); } }; addEventListener('keydown', key);
  let quick = false; try { quick = sessionStorage.getItem('bada-quick') === '1'; sessionStorage.removeItem('bada-quick'); } catch (e) {}   /* 언어를 바꿔 다시 열렸으면 기다리지 않는다 */
  (quick || !SEA.on ? Promise.resolve(true) : SEA.free()).then(f => { if (f) rise(); else if (!go) { $('gText').textContent = T('화면을 누르면 바다가 열려요'); gate.classList.add('wait'); } });
  await new Promise(end => { const step = () => { if (!on) return; const now = performance.now(), u = go ? now - go : 0, to = !go ? .1 * Math.min(1, (now - s) / 900) : u > 7000 ? 1 : Math.min(done / jobs.length, u / (calm ? 300 : quick ? 700 : 3200)); k = calm ? to : Math.min(Math.max(to, k), k + .03); paint(now); $('gBar').style.width = k * 100 + '%'; $('gPct').textContent = Math.round(k * 100); if (k >= 1 && end) { end(); end = null; } if (on && !(calm && k >= 1)) requestAnimationFrame(step); }; step(); });
  await new Promise(r => setTimeout(r, calm ? 0 : 260)); removeEventListener('keydown', key); SITE.open(); if (!location.hash) site.classList.add('rise'); $('gate').classList.add('out'); setTimeout(() => { on = false; removeEventListener('resize', fit); $('gate').remove(); }, calm ? 0 : 800);
})();
}
