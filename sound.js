/* 효과음. 파일 없이 코드로 만드는 게임기 소리. 전체 크기는 VOLUME 하나로 조절 */
{
const VOLUME = 1.1;
/* 삑 소리 하나: f 시작 음높이, to 끝 음높이, t 길이(초), v 크기, at 몇 초 뒤 */
const kit = (ac, out) => {
  const tone = (f, t, { to = f, v = .2, type = 'square', at = 0 } = {}) => {
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at; o.type = type;
    o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .004); g.gain.exponentialRampToValueAtTime(.0008, s + t);
    o.connect(g).connect(out); o.start(s); o.stop(s + t + .02);
  };
  const noise = (t, { v = .2, from = 2000, to = from, at = 0, type = 'lowpass', rise = .004 } = {}) => {
    const n = Math.ceil(ac.sampleRate * t), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let hold = 0;
    for (let i = 0; i < n; i++) { if (i % 3 === 0) hold = Math.random() * 2 - 1; d[i] = hold; }
    const s = ac.currentTime + at, q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = b; f.type = type;
    f.frequency.setValueAtTime(from, s); f.frequency.exponentialRampToValueAtTime(to, s + t);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + rise); g.gain.exponentialRampToValueAtTime(.0008, s + t); q.connect(f).connect(g).connect(out); q.start(s);
  };
  const run = (list, step, o = {}) => list.forEach((f, i) => tone(f, o.t || step * 1.6, { v: .16, ...o, at: (o.at || 0) + i * step }));
  const C = 523.3, D = 587.3, E = 659.3, G = 784, A = 880, C2 = 1046.5, E2 = 1318.5, G2 = 1568;
  return {
    touch: () => { tone(420, .16, { to: 980, v: .2, type: 'triangle' }); tone(980, .12, { v: .07, at: .1 }); },
    tick: k => tone(300 + k * 45, .05, { v: .07 }),
    ready: () => run([G, C2, E2], .07, { v: .12 }),
    move: () => tone(620, .035, { v: .045 }),
    pick: () => { tone(620, .05, { v: .09 }); tone(930, .08, { v: .09, at: .045 }); },
    back: () => { tone(620, .05, { v: .072 }); tone(410, .08, { v: .072, at: .045 }); },
    hop: () => tone(330, .17, { to: 760, v: .16, type: 'triangle' }),
    wipe: () => noise(.32, { v: .1, from: 500, to: 3200, rise: .12 }),
    dive: () => { tone(520, 1.2, { to: 90, v: .13, type: 'triangle' }); for (let i = 0; i < 6; i++) tone(260 + i * 60, .09, { to: 520 + i * 90, v: .07, type: 'sine', at: .25 + i * .15 }); },
    meet: () => run([196, 196, 262], .1, { v: .13, t: .13 }),
    boost: () => run([C, G], .05, { v: .1 }),
    weak: () => { noise(.12, { v: .2, from: 3000, to: 500 }); run([E, A, E2], .06, { v: .15, at: .04 }); },
    hit: () => { noise(.12, { v: .22, from: 2600, to: 400 }); tone(300, .14, { to: 110, v: .15 }); },
    miss: () => { tone(180, .1, { v: .13 }); tone(140, .16, { v: .13, at: .1 }); },
    shoot: () => { noise(.1, { v: .16, from: 1800, to: 300 }); tone(240, .3, { to: 700, v: .12, type: 'sine', at: .05 }); },
    hurt: () => { tone(420, .24, { to: 90, v: .18 }); noise(.14, { v: .12, from: 1200, to: 300 }); },
    lose: () => run([392, 330, 262, 196], .16, { v: .13, t: .24, type: 'triangle' }),
    sun: () => run([C, E, G, C2, E2], .06, { v: .13, t: .2, type: 'triangle' }),
    snow: () => run([G2, E2, C2 * 1.5, C2, G2], .08, { v: .08, t: .3, type: 'sine' }),
    fog: () => { noise(.8, { v: .13, from: 300, to: 900, rise: .35 }); tone(196, .8, { to: 165, v: .09, type: 'triangle' }); },
    bolt: (k = 1) => { noise(.09, { v: .26 * k, from: 7000, to: 2500 }); noise(.75, { v: .3 * k, from: 900, to: 70, at: .05 }); tone(110, .5, { to: 38, v: .2 * k, type: 'triangle', at: .05 }); },
    far: () => { noise(.05, { v: .05, from: 5000, to: 2500 }); noise(.5, { v: .09, from: 420, to: 70, at: .06 }); },
    down: () => { noise(.35, { v: .24, from: 3500, to: 120 }); tone(520, .45, { to: 60, v: .18 }); run([C, E, G, C2], .1, { v: .14, t: .18, at: .45 }); },
    gain: () => { run([C, C, C, E, G, E, G, C2], .1, { v: .13, t: .16 }); run([262, 262, 262, 330, 392, 330, 392, 523], .1, { v: .1, t: .16, type: 'triangle' }); tone(C2, .5, { v: .12, at: .8 }); tone(E2, .5, { v: .08, at: .8 }); },
    fire: () => { tone(300, .5, { to: 1300, v: .035, type: 'sine' }); noise(.5, { v: .1, from: 2600, to: 180, at: .5 }); },
    fanfare: () => { const m = [[C, 0], [C, .15], [C, .3], [G, .45], [E, .75], [G, .9], [C2, 1.05], [A, 1.5], [C2, 1.65], [D * 2, 1.8], [E2, 1.95], [G2, 2.4]]; for (const [f, at] of m) { tone(f, at === 2.4 ? 1.3 : .26, { v: .12, at }); tone(f / 2, at === 2.4 ? 1.3 : .26, { v: .1, type: 'triangle', at }); } for (const [f, at] of [[131, 0], [175, .75], [196, 1.5], [262, 2.4]]) tone(f, .7, { v: .14, type: 'triangle', at }); for (const f of [C2, E2]) tone(f, 1.3, { v: .06, at: 2.4 }); },
    title: () => { noise(.25, { v: .2, from: 3000, to: 200 }); run([C2, E2, G2, C2 * 2], .07, { v: .12, t: .35, type: 'triangle' }); },
    voice: f => tone(f * (.94 + Math.random() * .12), .035, { v: .055 })
  };
};
/* 홈에 깔리는 소리들. 처음엔 file 맨 앞부터 나오고, 그 뒤로는 from초와 to초 사이를 끊김 없이 돈다. 크기는 vol */
const HOME_SOUNDS = [{ file: 'bgm.mp3', from: 3.2, to: 116.47, vol: .42 }];
const shore = (ac, out) => {
  const main = ac.createGain(); main.gain.value = 0; main.connect(out); let live = false; const ready = {};
  const get = f => ready[f] = ready[f] || fetch(f).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => { delete ready[f]; return null; });
  const tracks = HOME_SOUNDS.map(h => ({ ...h, pos: 0, node: null, gain: null, t0: 0 }));
  const ramp = (v, s) => { const t = ac.currentTime; main.gain.cancelScheduledValues(t); main.gain.setValueAtTime(main.gain.value, t); main.gain.linearRampToValueAtTime(v, t + s); };
  return { start: () => {
    if (live) return; live = true; ramp(1, 1.2);
    for (const k of tracks) get(k.file).then(b => { if (!b || !live || k.node) return; if (k.old) { k.old.g.gain.value = 0; k.old = null; } const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; n.loop = true; n.loopStart = k.from; n.loopEnd = k.to; g.gain.value = k.vol; n.connect(g).connect(main); n.start(0, k.pos); k.t0 = ac.currentTime - k.pos; k.node = n; k.gain = g; });
  }, stop: () => { if (!live) return; live = false; ramp(0, 1); for (const k of tracks) if (k.node) { const p = ac.currentTime - k.t0; k.pos = p < k.to ? p : k.from + (p - k.from) % (k.to - k.from); k.old = { n: k.node, g: k.gain }; k.node.stop(ac.currentTime + 1.05); k.node = null; } } };  /* 돌아오면 듣던 데부터 */
};
/* 로딩에서 물이 차오를 때만 나는 파도: sec초 동안 밀려와 부서지고, 화면이 걷히면 빠진다. 보글보글 방울도 함께. 크기는 WAVE_VOLUME(파도), BUBBLE_VOLUME(방울) */
const WAVE_VOLUME = .36, BUBBLE_VOLUME = .8;
const surge = (ac, out, sec) => {
  const n = ac.sampleRate * 7 | 0, buf = ac.createBuffer(2, n, ac.sampleRate), at = ac.currentTime + .03, end = sec + 3.6, sea = ac.createGain(), pop = ac.createGain(); sea.gain.value = WAVE_VOLUME; pop.gain.value = BUBBLE_VOLUME; sea.connect(out); pop.connect(out);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .997 * a + w * .03; b = .963 * b + w * .1; c = .57 * c + w * .4; d[i] = (a + b + c + w * .15) * .3; } }
  const part = (type, f, g, q) => { const s = ac.createBufferSource(), F = ac.createBiquadFilter(), G = ac.createGain(); s.buffer = buf; s.loop = true; F.type = type; F.Q.value = q; F.frequency.setValueAtTime(f[0][1], at); f.slice(1).forEach(([t, v]) => F.frequency.exponentialRampToValueAtTime(v, at + t)); G.gain.setValueAtTime(.0001, at); g.forEach(([t, v]) => G.gain.exponentialRampToValueAtTime(Math.max(.0001, v), at + t)); s.connect(F).connect(G).connect(sea); s.start(at, Math.random() * 3); s.stop(at + end + .1); };
  part('lowpass', [[0, 240], [sec, 1300], [sec + .5, 1600], [end, 260]], [[.5, .2], [sec * .7, .5], [sec, 1], [sec + .5, .85], [sec + 2, .2], [end, 0]], .4);
  part('bandpass', [[0, 800], [sec, 2500], [sec + .4, 3400], [end, 1400]], [[sec * .8, .12], [sec + .2, .7], [sec + 1.6, .28], [end, 0]], .5);
  part('highpass', [[0, 5200], [end, 6800]], [[sec, .04], [sec + .7, .26], [sec + 2, .12], [end, 0]], .3);
  for (let i = 0; i < 26; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = at + .25 + Math.random() * (sec - .3), f = 260 + Math.random() * 620; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.1, t + .07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03 + Math.random() * .035, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + .09); o.connect(g).connect(pop); o.start(t); o.stop(t + .1); }
};
/* 게임 배경음. 악보를 글자로 적어 두고 게임기 소리로 연주한다. 한 칸은 8분음표, 점은 이어 끌기, 빗금은 쉼. 크기는 MUSIC_VOLUME */
const MUSIC_VOLUME = .5;
const SONGS = {
  map: { bpm: 112, beat: 'k.h.s.hh', bass: 'bounce', arp: .035, duty: .25,
    chords: 'C G Am F C Em F G F G Em Am Dm G C G',
    tune: 'G4 . C5 D5 E5 . D5 C5 | D5 . B4 . G4 . . - | C5 . E5 G5 A5 . G5 E5 | F5 . E5 . C5 . . - | G4 . C5 D5 E5 . G5 E5 | G5 . E5 . B4 . . - | A4 . C5 . F5 . E5 D5 | D5 . . E5 D5 . B4 - | A5 . F5 . C5 . F5 A5 | B5 . G5 . D5 . . - | G5 . E5 . B4 . E5 G5 | A5 . . . E5 . . - | F5 . D5 . A4 . D5 F5 | G5 . F5 . D5 . B4 - | C5 . E5 . G5 . E5 . | C5 . . . - - G4 .' },
  fight: { bpm: 150, beat: 'k.hhs.hk', bass: 'drive', arp: .04, duty: .125,
    chords: 'Am Am F G Am Am F E Dm Dm Am Am F G E E',
    tune: 'A5 . E5 . C5 . E5 . | A5 . B5 . C6 . B5 A5 | A5 . F5 . C5 . F5 . | G5 . A5 . B5 . G5 . | E5 . A5 . G5 . E5 . | C5 . D5 . E5 . . - | F5 . E5 . D5 . C5 . | B4 . . . E5 . G#5 . | F5 - F5 E5 D5 . A4 . | D5 . F5 . A5 . . - | E5 - E5 D5 C5 . A4 . | C5 . E5 . A5 . . - | A5 . G5 . F5 . C5 . | B5 . A5 . G5 . D5 . | G#5 . . . B5 . . . | E5 . . F5 E5 D5 C5 B4' },
  deep: { bpm: 88, beat: 'k...s..h', bass: 'long', arp: .04, duty: .5, echo: true,
    chords: 'Dm Bb F C Dm Bb Gm A',
    tune: 'D5 . . . F5 . . E5 | D5 . . . Bb4 . . - | C5 . . . A4 . C5 . | G4 . . . E5 . . - | D5 . . . A5 . . G5 | F5 . . . D5 . . - | Bb4 . D5 . G5 . F5 . | E5 . . . C#5 . . -' },
  end: { bpm: 118, beat: 'k.h.s.h.', bass: 'bounce', arp: .045, duty: .25, wait: 3.9,
    chords: 'F G Em Am F G C C',
    tune: 'A5 . . G5 F5 . C5 . | B4 . D5 . G5 . . - | G5 . . F5 E5 . B4 . | C5 . E5 . A5 . . - | A5 . . B5 C6 . A5 . | B5 . G5 . D5 . G5 . | E5 . G5 . C6 . . . | . . - - G5 . . -' }
};
const KEYS = { C: 0, 'C#': 1, D: 2, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
const band = (ac, out) => {
  const hz = m => 440 * 2 ** ((m - 69) / 12), midi = n => KEYS[n.slice(0, -1)] + 12 * (+n.slice(-1) + 1), pulse = {};
  for (const d of [.125, .25, .5]) { const N = 24, re = new Float32Array(N), im = new Float32Array(N); for (let k = 1; k < N; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * d); pulse[d] = ac.createPeriodicWave(re, im); }
  const nb = ac.createBuffer(1, ac.sampleRate / 2 | 0, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0, h = 0; i < nd.length; i++) { if (i % 2 === 0) h = Math.random() * 2 - 1; nd[i] = h; }
  let bus = null, song = null, name = '', bar = 0, next = 0, timer = 0;
  const note = (m, at, len, v, kind) => { const o = ac.createOscillator(), g = ac.createGain(); kind === 'tri' ? o.type = 'triangle' : o.setPeriodicWave(pulse[kind]); o.frequency.value = hz(m); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .006); g.gain.linearRampToValueAtTime(v * .62, at + Math.min(.09, len * .5)); g.gain.setValueAtTime(v * .62, at + Math.max(.095, len - .03)); g.gain.linearRampToValueAtTime(0, at + Math.max(.12, len)); o.connect(g).connect(bus); o.start(at); o.stop(at + Math.max(.13, len + .02)); return o; };
  const drum = (c, at) => { if (c === 'k') { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(170, at); o.frequency.exponentialRampToValueAtTime(46, at + .11); g.gain.setValueAtTime(.34, at); g.gain.exponentialRampToValueAtTime(.001, at + .13); o.connect(g).connect(bus); o.start(at); o.stop(at + .15); return; }
    const q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), sn = c === 's', t = sn ? .13 : .035; q.buffer = nb; f.type = sn ? 'bandpass' : 'highpass'; f.frequency.value = sn ? 2100 : 7500; f.Q.value = .5; g.gain.setValueAtTime(sn ? .2 : .055, at); g.gain.exponentialRampToValueAtTime(.001, at + t); q.connect(f).connect(g).connect(bus); q.start(at, Math.random() * .3); q.stop(at + t + .01); };
  const parse = s => ({ ...s, bars: s.tune.split('|').map(b => b.trim().split(/\s+/)), harm: s.chords.split(' ').map(c => { const m = c.endsWith('m'), r = KEYS[m ? c.slice(0, -1) : c]; return [r, r + (m ? 3 : 4), r + 7]; }) });
  const book = Object.fromEntries(Object.entries(SONGS).map(([k, v]) => [k, parse(v)]));
  const play = (at, st) => {
    const i = bar % song.bars.length, line = song.bars[i], [r, th, fi] = song.harm[i], low = 36 + (r > 7 ? r - 12 : r);
    line.forEach((n, k) => { if (n === '.' || n === '-') return; let L = 1; while (line[k + L] === '.') L++; if (k + L === 8 && song.bars[(i + 1) % song.bars.length][0] === '.') L += 2; const m = midi(n), o = note(m, at + k * st, L * st * .94, .15, song.duty); if (L > 2) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = 5.5; d.gain.setValueAtTime(0, at + k * st); d.gain.linearRampToValueAtTime(hz(m) * .008, at + (k + 2) * st); l.connect(d).connect(o.frequency); l.start(at + k * st); l.stop(at + (k + L) * st); } note(m, at + (k + (song.echo ? 1.5 : .75)) * st, L * st * .7, song.echo ? .055 : .032, song.duty); });
    for (let k = 0; k < 16; k++) note(60 + [r, th, fi, r + 12, fi, th][k % 6] - (r > 7 ? 12 : 0), at + k * st / 2, st * .42, song.arp, .25);
    if (song.bass === 'long') { note(low, at, st * 5.6, .3, 'tri'); note(low + 7, at + 6 * st, st * 1.8, .24, 'tri'); }
    else for (let k = 0; k < 8; k++) if (song.bass === 'drive') note(low + (k % 2 ? 12 : 0), at + k * st, st * .8, .26, 'tri'); else if (k % 2 === 0) note(low + [0, 7, 12, 7][k / 2], at + k * st, st * 1.5, .28, 'tri');
    [...song.beat].forEach((c, k) => c !== '.' && drum(c, at + k * st)); if (i === song.bars.length - 1 || (song.bars.length > 8 && i === 7)) { drum('s', at + 7 * st); drum('s', at + 7.5 * st); }
  };
  const plan = () => { const st = 30 / song.bpm; if (next < ac.currentTime - .5) next = ac.currentTime + .05; while (next < ac.currentTime + Math.max(1.2, st * 8)) { play(next, st); next += st * 8; bar++; } };
  return { set: want => {
    if (want === name) return; name = want; clearInterval(timer); const t = ac.currentTime;
    if (bus) { const b = bus; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + .35); setTimeout(() => b.disconnect(), 450); bus = null; }
    if (!want) return; song = book[want]; bus = ac.createGain(); bus.gain.value = MUSIC_VOLUME; bus.connect(out); bar = 0; next = t + (song.wait || .3); plan(); timer = setInterval(plan, 250);
  } };
};
/* 게임 소리: 단추를 누를 때마다 크게, 보통, 작게, 꺼짐 */
const STEPS = [[1, '크게'], [.55, '보통'], [.25, '작게'], [0, '꺼짐']];
const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
let ac = null, fx = null, step = 0; { const v = mem('gureumi-sound'); step = v === 'off' ? 3 : STEPS[+v] ? +v : 0; }
let game = null, tunes = null, scene = ''; const loud = () => STEPS[step][0], tuneUp = () => { if (tunes && (ac.state === 'running' || !loud())) tunes.set(loud() ? scene : ''); };
window.MUSIC = { band, set: n => { scene = n; tuneUp(); } };
/* 홈 소리: 사이트가 열려 있을 때만. 크기는 0에서 100, 화면의 막대로 고른다. 브라우저가 첫 터치 전에는 소리를 막는다 */
let sea = null, home = null, seaOn = mem('bada-sea') !== 'off', vol = Math.min(100, Math.max(0, +(mem('bada-vol') ?? 60))), ashore = false; if (!(vol >= 0)) vol = 60;
const level = () => seaOn ? (vol / 60) ** 1.6 : 0, flow = () => { if (!sea) return; home.gain.setTargetAtTime(level(), ac.currentTime, .06); level() && ashore ? sea.start() : sea.stop(); };
const wake = () => {
  if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const g = ac.createGain(), c = ac.createDynamicsCompressor(); game = ac.createGain(); home = ac.createGain(); game.gain.value = loud(); home.gain.value = level(); game.connect(ac.destination); home.connect(ac.destination); g.gain.value = VOLUME; g.connect(c).connect(game); fx = kit(ac, g); tunes = band(ac, game); sea = shore(ac, home); } catch (e) { ac = null; }
  if (ac && ac.state === 'suspended' && !document.hidden) ac.resume(); flow();
};
window.SEA = { at: v => { ashore = v; flow(); }, get on() { return level() > 0; }, get vol() { return vol; },
  toggle: () => { if (level()) seaOn = false; else { seaOn = true; if (!vol) vol = 60; } mem('bada-sea', seaOn ? 'on' : 'off'); mem('bada-vol', vol); flow(); },
  set: v => { vol = v; seaOn = v > 0; mem('bada-sea', seaOn ? 'on' : 'off'); mem('bada-vol', vol); flow(); },
  free: async () => { wake(); await new Promise(r => setTimeout(r, 200)); return !!ac && ac.state === 'running'; },   /* 누르지 않아도 소리가 나는 브라우저인가 */
  surge: sec => { if (ac && level()) surge(ac, home, sec); } };
window.SFX = { kit, play: (n, x) => { if (loud() && fx && !document.hidden) fx[n](x); } };
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true); addEventListener('click', wake, true);
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
const paint = () => document.querySelectorAll('.snd').forEach(b => { b.textContent = T('소리 ' + STEPS[step][1]); b.setAttribute('aria-label', T('소리 크기: {0}', T('소리 ' + STEPS[step][1]))); });
document.querySelectorAll('.snd').forEach(b => b.onclick = () => { step = (step + 1) % 4; mem('gureumi-sound', step); if (game) game.gain.setTargetAtTime(loud(), ac.currentTime, .03); paint(); tuneUp(); SFX.play('pick'); }); paint();
}
