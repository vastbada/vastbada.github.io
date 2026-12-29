/* 방명록. 글은 바다의 구글 시트에 쌓이고, 주소는 profile.js 의 ME.guest 한 줄. 비어 있으면 미리보기라 이 화면에만 남는다 */
(() => {
const $ = id => document.getElementById(id), box = $('guest'), list = $('gList'), form = $('gForm'), note = $('gNote'), send = $('gSend'), URL_ = /(^|\.)github\.io$|^localhost$/.test(location.hostname) ? ME.guest || '' : '';   /* 진짜 사이트에서만 시트와 이어진다 */
const el = (t, txt, c) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (c) e.className = c; return e; };
const chars = ORDER.map(id => PLAY.find(c => c.id === id)).filter(c => c && c.fine), by = id => chars.find(c => c.id === id) || chars[0], mem = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
/* 주소를 넣기 전에는 진짜 사이트에서 방명록을 숨긴다 */
if (!URL_ && /github\.io$/.test(location.hostname)) { box.remove(); document.querySelector('.nav a[href="#guest"]').remove(); return; }
let all = [], shown = 9, face = by(mem('bada-face')).id, busy = false;

/* 같이 남길 캐릭터 고르기 */
const pick = $('gPick');
chars.forEach(c => { const b = el('button'), i = el('img'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', c.name); b.title = c.name; i.src = c.fine; i.alt = ''; i.loading = 'lazy'; b.append(i); b.onclick = () => { face = c.id; mem('bada-face', face); mark(); SFX.play('move'); }; b.dataset.id = c.id; pick.append(b); });
const mark = () => [...pick.children].forEach(b => { const on = b.dataset.id === face; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
pick.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (chars.findIndex(c => c.id === face) + d + chars.length) % chars.length; pick.children[n].click(); pick.children[n].focus(); };
mark();

const day = t => { const d = new Date(t); return isNaN(d) ? '' : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
const card = g => {
  const a = el('article', null, g.secret ? 'lock' : ''), i = el('img'), b = el('div'), h = el('p', null, 'who'); i.src = by(g.face).fine; i.alt = by(g.face).name; i.loading = 'lazy';
  h.append(el('b', g.name), el('time', day(g.at))); b.append(h, el('p', g.secret ? T('바다만 볼 수 있는 비밀글이에요.') : g.text, 'say')); if (g.reply && !g.secret) { const r = el('p', null, 're'); r.append(el('b', T('바다')), ' ' + g.reply); b.append(r); } a.append(b, i); return a;
};
const draw = () => { list.replaceChildren(...all.slice(0, shown).map(card)); $('gMore').hidden = all.length <= shown; $('gEmpty').hidden = all.length > 0; };
$('gMore').onclick = () => { shown += 9; draw(); };
const say = (t, bad) => { note.textContent = t; note.classList.toggle('bad', !!bad); };
const ask = async (o, ms = 20000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(URL_, { ...o, signal: c.signal }); return await r.json(); } finally { clearTimeout(t); } };

/* 방명록 근처까지 내려오면 불러온다 */
let asked = false; const load = async () => {
  if (asked) return; asked = true; if (!URL_) { $('gEmpty').textContent = T('첫 글을 남겨주세요!'); draw(); return; }
  $('gEmpty').textContent = T('글을 불러오는 중이에요.'); draw();
  try { const j = await ask({}); if (!j.ok) throw 0; const mine = all; all = [...mine, ...j.list]; $('gEmpty').textContent = T('첫 글을 남겨주세요!'); } catch (e) { asked = false; $('gEmpty').textContent = T('글을 못 불러왔어요. 잠시 뒤에 새로고침해 주세요.'); } draw();
};
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) load(); }, { root: $('site'), rootMargin: '600px' }).observe(box);

const text = $('gText2'), name = $('gName'); name.value = mem('bada-nick') || ''; const count = () => $('gCount').textContent = `${text.value.length}/300`; text.oninput = () => { count(); if (note.classList.contains('bad')) say(''); }; name.oninput = () => { if (note.classList.contains('bad')) say(''); }; count();
form.onsubmit = async e => {
  e.preventDefault(); if (busy) return; const g = { name: name.value.trim(), text: text.value.trim(), face, secret: $('gSecret').checked, trap: $('gTrap').value };
  if (!g.name) { say(T('닉네임을 적어주세요.'), true); return name.focus(); } if (!g.text) { say(T('남길 말을 적어주세요.'), true); return text.focus(); }
  busy = true; send.disabled = true; send.textContent = T('남기는 중'); say('');
  try {
    if (URL_) { const j = await ask({ method: 'POST', body: JSON.stringify(g) }); if (!j.ok) throw j.why || ''; }   /* 따로 정한 종류 없이 보내야 구글이 받아 준다 */
    mem('bada-nick', g.name); all.unshift({ ...g, at: Date.now() }); text.value = ''; count(); $('gSecret').checked = false; draw(); SFX.play('ready'); say(URL_ ? T('고마워요, 잘 받았어요!') : T('미리보기라 새로고침하면 사라져요.'));
  } catch (x) { say(typeof x === 'string' && x ? T(x) : T('못 남겼어요. 잠시 뒤에 다시 해주세요.'), true); }
  busy = false; send.disabled = false; send.textContent = T('남기기');
};
})();
