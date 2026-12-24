/* Sound. Every sound is made here in code when the visitor turns sound on; there are no audio files.
   Browsers only allow sound after a click, tap or key, so it stays off until asked for, and the choice is remembered on this device.
   packSound.story(o) follows the scroll story, packSound.flow(o) follows a zip, a pump and a shrinking bag, packSound.cue(name) plays one sound. */
{
  const RATE = 44100, TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), ez = t => t * t * (3 - 2 * t);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;

  // ---------- building blocks ----------
  // a filter whose pitch can move while it runs
  const filter = (type, q) => { let a = 0, b = 0; const k = 1 / q; return (x, hz) => { const g = Math.tan(Math.PI * Math.min(hz, RATE * .45) / RATE), h = 1 / (1 + g * (g + k)), v3 = x - b, v1 = h * a + g * h * v3, v2 = b + g * h * a + g * g * h * v3; a = 2 * v1 - a; b = 2 * v2 - b; return type === 'lp' ? v2 : type === 'bp' ? v1 * k : x - k * v1 - v2; }; };
  // a tone whose pitch can move while it runs
  const tone = (shape = Math.sin) => { let ph = 0; return hz => { ph += TAU * hz / RATE; return shape(ph); }; };
  const fade = (t, up, down) => (t < up ? t / up : 1) * Math.exp(-Math.max(0, t - up) / down), sweep = (t, a, b, s) => b + (a - b) * Math.exp(-t / s);
  // draw a sound sample by sample, end it cleanly and bring it to a set level
  const make = (sec, peak, start) => { const n = Math.round(sec * RATE), d = new Float32Array(n), f = start(sec); let m = 1e-6; for (let i = 0; i < n; i++) { d[i] = f(i / RATE, i); } const out = Math.min(n, 400); for (let i = 0; i < out; i++) d[n - 1 - i] *= i / out; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= peak / m; return d; };
  // the same, but joined end to start so it can go round and round
  const loop = (sec, peak, start) => { const x = Math.round(.25 * RATE), a = make(sec + .25, 1, start), n = a.length - x, d = a.slice(0, n); for (let i = 0; i < x; i++) { const k = i / x; d[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return d.map(v => v / m * peak); };
  // plastic film: showers of tiny snaps, each ringing for a few thousandths of a second
  const snaps = (perSec, bright = 1) => { const live = []; return (t, dens = 1) => { if (rnd() < perSec * dens / RATE) live.push({ t: 0, w: TAU * (1500 + 6200 * rnd() ** 1.4) * bright / RATE, d: Math.exp(-1 / (RATE * (.0006 + rnd() ** 3 * .005))), a: .12 + rnd() ** 5 }); let y = 0; for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; y += Math.sin(s.w * s.t++) * s.a; s.a *= s.d; if (s.a < .002) live.splice(i, 1); } return y; }; };
  // something struck: a few pitches that ring out, [hz, level, seconds]
  const struck = parts => { const p = parts.map(q => [TAU * q[0] / RATE, q[1], q[2]]); return (t, i) => p.reduce((s, [w, a, d]) => s + Math.sin(w * i) * a * Math.exp(-t / d), 0); };
  // overtones on top, because small phone speakers can't play the low part
  const thud = (a, b, down, s = .035) => { const o = tone(x => Math.sin(x) + .42 * Math.sin(2 * x + .4) + .3 * Math.sin(3 * x) + .16 * Math.sin(5 * x)); return t => o(sweep(t, a, b, s)) * fade(t, .002, down); };
  // a zip: teeth passing one after another, every other one a little different
  const teeth = () => { let ph = 0, n = 0, e = 0, a = 1; const r = [filter('bp', 5), filter('bp', 7), filter('bp', 3)]; return perSec => { ph += perSec / RATE; if (ph >= 1) { ph--; n++; e = 1; a = (n % 2 ? 1 : .62) * (.8 + rnd() * .4); } e *= .985; const x = noise() * e * a; return r[0](x, 2900) + r[1](x, 5200) * .9 + r[2](x, 1300) * .55; }; };
  // Packman's voice: a low buzz shaped by a mouth
  const VOWEL = { a: [730, 1150, 2400], e: [480, 1750, 2450], i: [320, 2100, 2800], o: [480, 860, 2300], u: [340, 760, 2200] };
  const throat = () => { let ph = 0; const f = [filter('bp', 6), filter('bp', 9), filter('bp', 10)], soft = filter('lp', .7); return (hz, m, air = .04) => { ph = (ph + hz / RATE) % 1; const x = soft((ph < .55 ? Math.sin(Math.PI * ph / .55) ** 2 * (1 - ph) : 0) - .22 + noise() * air, 2600); return f[0](x, m[0]) + f[1](x, m[1]) * 1.3 + f[2](x, m[2]) * .8; }; };

  // ---------- the sounds ----------
  const say = v => () => make(.2, .5, () => { const th = throat(), m = VOWEL[v], shut = [260, 700, 2100]; return t => { const o = ez(cl(t / .045)); return th(mix(150, 128, t / .2) * (1 + Math.sin(t * 34) * .012), m.map((f, i) => mix(shut[i], f, o))) * ez(cl(t / .022)) * (1 - ez(seg(t, .12, .2))); }; });
  const puff = (lo, hz) => () => make(.24, .8, () => { const b = thud(lo * 1.9, lo, .055), f = filter('lp', .8), g = filter('bp', 1.1); return t => { const x = noise(); return b(t) * .75 + f(x, sweep(t, hz * 2.2, hz * .5, .05)) * fade(t, .005, .05) * .9 + g(x, 2600) * fade(t, .012, .045) * .22; }; });
  const RECIPES = {
    // round and round, their level and pitch follow what is on screen
    air: () => loop(3, .7, () => { let a = 0, b = 0; return () => { const x = noise(); a = a * .97 + x * .12; b = b * .72 + x * .3; return a + b * .55 + x * .12; }; }),
    cloth: () => loop(3, .7, () => { const f = filter('bp', .8), s = filter('lp', .7), h = filter('hp', .7); return () => { const x = noise(), slow = Math.abs(s(noise(), 9)) * 26; return h(f(x, 1500 + slow * 900), 380) * (.25 + slow); }; }),
    film: () => loop(3, .85, () => { const a = snaps(620), g = filter('lp', .7), hush = filter('bp', .9); return t => { const wave = cl(.55 + g(noise(), 7) * 30, .12, 1.8); return a(t, wave) + hush(noise(), 5200) * .06 * wave; }; }),
    zip: () => loop(1.5, .8, () => { const z = teeth(), b = filter('bp', 1.2); return () => z(118) + b(noise(), 3600) * .035; }),
    wheels: () => loop(2, .8, () => { const f = filter('lp', 1.4), g = filter('bp', 2.4), c = struck([[1900, .5, .004], [820, .7, .009]]); let k = 0, a = 0; return (t, i) => { if (--k <= 0) { k = RATE * (.055 + rnd() * .03); a = i; } const d = (i - a) / RATE, x = noise(); return f(x, 150) * 2.6 * (.65 + .35 * Math.exp(-d / .02)) + g(x, 420) * .5 * Math.exp(-d / .016) + c(d, i - a) * .13; }; }),
    // notes: a wooden bar, C5
    note: () => make(.9, .62, () => { const b = struck([[523.25, 1, .24], [523.25 * 3.93, .2, .055], [523.25 * 9.2, .06, .018]]), f = filter('bp', 1.4); return (t, i) => b(t, i) * cl(t / .0012) + f(noise(), 1700) * Math.exp(-t / .004) * .3; }),
    // clothes dropping into the bag
    puff0: puff(88, 820), puff1: puff(104, 1000), puff2: puff(76, 700), puff3: puff(118, 1200),
    // the zip reaches its end
    click: () => make(.07, .55, () => { const s = struck([[2350, .8, .006], [4100, .5, .004], [960, .55, .012]]); return (t, i) => s(t, i) + noise() * Math.exp(-t / .0015) * .35; }),
    tap: () => make(.05, .4, () => { const s = struck([[1250, 1, .007], [2500, .25, .004]]); return (t, i) => s(t, i) * cl(t / .0008); }),
    // rubber cup set down on the valve
    cup: () => make(.3, .85, () => { const b = thud(230, 84, .06), f = filter('lp', 1), q = filter('bp', 7); return t => b(t) + f(noise(), 1300) * fade(t, .002, .02) * .7 + q(noise(), sweep(t, 420, 1150, .05)) * fade(seg(t, .05, 1), .02, .03) * (t > .05) * .55; }),
    // pump pushed back down: air out, then the handle meets the barrel
    huff: () => make(.36, .5, () => { const f = filter('bp', .8), h = filter('hp', .7); return t => h(f(noise(), sweep(t, 2300, 900, .1)), 420) * fade(t, .02, .085); }),
    tok: () => make(.16, .7, () => { const s = struck([[318, 1, .03], [742, .55, .016], [1480, .3, .007]]); return (t, i) => s(t, i) + noise() * Math.exp(-t / .002) * .25; }),
    // the last air leaves and the film grips
    seal: () => make(.3, .75, () => { const f = filter('bp', 4.5), c = snaps(2600), b = thud(190, 70, .05); return t => f(noise(), 380 * 9 ** cl(t / .1)) * cl(t / .03) * (t < .1 ? 1 : Math.exp(-(t - .1) / .008)) * 1.7 + (t > .095 ? c(t) * Math.exp(-(t - .095) / .05) * .8 + b(t - .095) * .7 : 0); }),
    hop: () => make(.24, .4, () => { const o = tone(), q = tone(); return t => { const f = mix(210, 540, ez(cl(t / .16))); return (o(f) + q(f * 2) * .16) * ez(cl(t / .012)) * Math.exp(-t / .075); }; }),
    // a packed bag, and an empty one
    drop: () => make(.42, .95, () => { const b = thud(165, 54, .11), f = filter('lp', .8), c = snaps(2400, .8), n = filter('bp', 1); return t => { const x = noise(); return b(t) * 1.15 + f(x, sweep(t, 1900, 300, .04)) * fade(t, .002, .035) * .9 + c(t) * fade(t, .004, .055) * .8 + n(x, 950) * fade(t, .003, .02) * .5; }; }),
    slap: () => make(.36, .7, () => { const b = thud(190, 92, .04), c = snaps(3000), f = filter('bp', .8); return t => { const flap = .55 + .45 * Math.cos(t * TAU * 19) ** 2; return b(t) * .55 + c(t) * fade(t, .003, .085) * flap + f(noise(), sweep(t, 2600, 900, .05)) * fade(t, .003, .04) * .85; }; }),
    flick: () => make(.34, .5, () => { const c = snaps(2100), f = filter('bp', 1.1); return t => { const e = Math.sin(Math.PI * cl(t / .34)) ** 1.5; return c(t) * e * (.5 + .5 * Math.sin(t * 120) ** 2) + f(noise(), mix(700, 2400, t / .34)) * e * .7; }; }),
    // hinge of a big suitcase
    creak: () => make(.46, .5, () => { let ph = 0, e = 0; const r = [filter('bp', 14), filter('bp', 16), filter('bp', 12)]; return t => { ph += mix(46, 118, ez(t / .46)) * (1 + .1 * Math.sin(t * 31)) / RATE; if (ph > 1) { ph--; e = .7 + rnd() * .6; } e *= .93; return (r[0](e, 640) + r[1](e, 1180) * .8 + r[2](e, 2250) * .5) * ez(cl(t / .06)) * (1 - ez(seg(t, .3, .46))); }; }),
    // the bite: teeth, weight and a mouthful of plastic
    chomp: () => make(.75, 1, () => { const b = thud(150, 48, .1, .05), s = struck([[1240, .6, .014], [2280, .42, .009], [610, .7, .026]]), c = snaps(4200, .75), f = filter('bp', 1.1), g = filter('lp', .8); return (t, i) => { const x = noise(); return Math.tanh((b(t) * .8 + (s(t, i) + (t > .024 ? s(t - .024, i - .024 * RATE) * .7 : 0)) * 1.1 + c(t) * (Math.exp(-t / .07) + .7 * Math.exp(-(((t - .15) / .04) ** 2))) * 1.5 + f(x, 980) * Math.exp(-t / .06) * 2.2 + g(x, 170) * Math.exp(-t / .09) * .7) * 1.15); }; }),
    crunch: () => make(.2, .6, () => { const c = snaps(3600, .62), f = filter('bp', 1.3), b = thud(140, 70, .035); return t => c(t) * fade(t, .012, .05) * 1.3 + f(noise(), 1050) * fade(t, .008, .04) * 1.7 + b(t) * .3; }),
    slurp: () => make(.34, .5, () => { const f = filter('bp', 5), c = snaps(1500); return t => { const e = ez(cl(t / .1)) * (1 - ez(seg(t, .26, .34))); return f(noise(), 420 * 5.5 ** (t / .34)) * e * (.72 + .28 * Math.sin(t * TAU * 31)) * 1.9 + c(t) * e * .4; }; }),
    gulp: () => make(.42, .8, () => { const o = tone(), q = tone(), w = tone(), f = filter('lp', 1.2); return t => { const a = t < .17 ? mix(430, 150, ez(t / .17)) : mix(170, 430, ez(seg(t, .2, .3))), e = t < .19 ? ez(cl(t / .02)) * (1 - ez(seg(t, .13, .19))) : ez(seg(t, .2, .225)) * Math.exp(-Math.max(0, t - .25) / .045) * .8; return f(o(a) * .75 + q(a * 2) * .55 + w(a * 3) * .4 + noise() * .06, 1700) * e; }; }),
    burp: () => make(.62, .75, () => { const th = throat(), k = filter('lp', .7), low = filter('lp', .8); let j = 0; return t => { if (rnd() < 60 / RATE) j = noise(); const q = k(j, 40), hz = mix(104, 66, ez(t / .62)) * (1 + q * .22), m = [mix(430, 610, Math.sin(Math.PI * t / .62)), mix(820, 1080, Math.sin(Math.PI * t / .62)), 2300], e = ez(cl(t / .03)) * (1 - ez(seg(t, .42, .62))); return low(th(hz, m, .12) * (.72 + .28 * Math.sin(t * TAU * 27 + q)), 2600) * e; }; }),
    whoosh: () => make(.5, .45, () => { const f = filter('bp', 1), h = filter('hp', .7); return t => { const e = Math.sin(Math.PI * cl(t / .5)) ** 2; return h(f(noise(), 380 + 1500 * e), 220) * e; }; }),
    zipQuick: () => make(.34, .5, () => { const z = teeth(); return t => z(mix(70, 230, ez(t / .3))) * ez(cl(t / .02)) * (t < .3 ? 1 : Math.exp(-(t - .3) / .008)); }),
    va: say('a'), ve: say('e'), vi: say('i'), vo: say('o'), vu: say('u')
  };

  // ---------- the desk ----------
  let ctx = null, on = false, ready = false, wanted = false, master, room, tail, building = null, busy = 0; const bank = {}, ch = {}, log = [];
  try { wanted = localStorage.getItem('sound') === 'on'; } catch {}
  const wire = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    master = ctx.createGain(); master.gain.value = 0; const glue = ctx.createDynamicsCompressor(); Object.entries({ threshold: -15, knee: 12, ratio: 3.2, attack: .004, release: .16 }).forEach(([k, v]) => { glue[k].value = v; });
    // the last stage bends peaks over instead of cutting them off
    const cap = ctx.createWaveShaper(), c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024 * 2; c[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .3 * Math.tanh((Math.abs(x) - .6) / .3)); } cap.curve = c; const pre = ctx.createGain(); pre.gain.value = .38; tail = cap;
    master.connect(glue).connect(pre).connect(cap).connect(ctx.destination);
    // a small room, so nothing sounds pasted on
    room = ctx.createGain(); room.gain.value = .2; const rev = ctx.createConvolver(), n = Math.round(ctx.sampleRate * .42), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += (noise() - y) * .42; d[i] = i < 260 ? 0 : y * Math.exp(-i / ctx.sampleRate / .075); } } rev.buffer = ir; room.connect(rev).connect(master);
  };
  const rest = () => new Promise(r => setTimeout(r, 0));
  const build = async () => {
    const put = (k, d) => { const b = ctx.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); bank[k] = b; };
    for (const k of ['note', 'tap', ...Object.keys(RECIPES)]) if (!bank[k]) { put(k, RECIPES[k]()); if (['air', 'cloth', 'film', 'zip', 'wheels'].includes(k)) channel(k); if (k === 'note') hello(); await rest(); }
    ready = true;
  };
  // a round-and-round sound: silent until something on screen moves
  const channel = k => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bank[k]; s.loop = true; f.type = k === 'air' ? 'bandpass' : 'allpass'; f.Q.value = k === 'air' ? 1.1 : .1; g.gain.value = 0; s.connect(f).connect(g).connect(master); g.connect(room); s.start(0, rnd()); ch[k] = { s, f, g }; };
  // follow a movement: this level now, fading by itself unless the movement goes on
  const ride = (k, level, { rate, hz } = {}) => { const c = ch[k]; if (!c) return; const t = ctx.currentTime, g = c.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(level, t, level > g.value ? .018 : .04); g.setTargetAtTime(0, t + .075, .05); if (rate) c.s.playbackRate.setTargetAtTime(rate, t, .025); if (hz) c.f.frequency.setTargetAtTime(hz, t, .025); };
  const live = () => on && ctx && ctx.state === 'running';
  const play = (k, level = 1, { rate = 1, pan = 0, at = 0, wet = 1 } = {}) => {
    if (!live() || !bank[k] || busy > 26) return; const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = bank[k]; s.playbackRate.value = rate; g.gain.value = level; let o = s.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = cl(pan, -1, 1); o = o.connect(p); } o.connect(master); if (wet) o.connect(room); busy++; s.onended = () => { busy--; g.disconnect(); }; s.start(t);
    if (api.trace) log.push([Math.round((performance.now() + at * 1000)), k, +level.toFixed(2)]);
  };
  // notes of one friendly scale, so everything that lands is in tune with everything else
  const SCALE = [0, 2, 4, 7, 9], key = i => 2 ** ((SCALE[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12), note = (i, level, o = {}) => play('note', level, { ...o, rate: key(i) * (o.rate || 1) }), any = (a, b) => a + Math.random() * (b - a);
  const hello = () => { note(2, .4); note(4, .45, { at: .09 }); };

  // ---------- one-off sounds ----------
  const CUES = {
    tap: () => play('tap', .5), order: () => { play('tap', .6); note(0, .35); note(2, .35, { at: .07 }); }, back: () => { play('tap', .5); note(2, .25); note(0, .25, { at: .07 }); }, type: () => play('tap', .32, { rate: any(.9, 1.2) }),
    fold: open => play('zipQuick', .42, { rate: open ? 1.05 : .82 }), refuse: () => { note(-3, .3); note(-4, .3, { at: .1 }); },
    // the shop: bags in and out of the stack
    fall: () => play('flick', .2, { rate: any(.9, 1.15) }), land: (k, i) => { if (k === 'p') { play('cup', .55, { rate: 1.1 }); play('tok', .5); note(7, .3); return; } play('slap', { m: .5, l: .6, x: .75 }[k], { rate: { m: 1.22, l: 1.04, x: .84 }[k] * any(.95, 1.05) }); note(Math.min(i, 9), .3); },
    out: () => { play('flick', .5, { rate: any(1, 1.2) }); note(-1, .22); },
    // he eats the order
    open: () => play('creak', .5), step: () => play('puff2', .8, { rate: .9, pan: .4 }), slurp: i => { play('slurp', .55, { rate: 1 + i * .035, pan: .25 }); }, tuck: i => play('puff' + i % 4, .4, { rate: 1.1, pan: .3 }),
    bite: () => play('chomp', 1), seal: () => play('zipQuick', .5, { rate: 1.05 }), chew: i => play('crunch', .8 - i * .1, { rate: any(.88, 1.1) }), jump: () => play('hop', .5, { rate: .8 }), thump: () => { play('drop', .8, { rate: .82 }); },
    burp: () => { play('burp', .85); }, done: () => [0, 2, 3, 5].forEach((n, i) => note(n, .42, { at: i * .095 })),
    // the practice bag
    puff: i => play('puff' + i % 4, .7, { rate: any(.92, 1.1) }), cup: () => play('cup', .8), huff: () => { play('huff', .55); play('tok', .5, { at: .2 }); }, seals: () => { play('seal', .7); note(5, .3, { at: .12 }); }, away: () => play('hop', .5)
  };
  // Packman says it: one hum for each vowel in the words
  const voice = t => { if (!live() || t === 'Burp.') return; const v = (t.toLowerCase().match(/[aeiou]+/g) || []).slice(0, 5), ask = t.endsWith('?'), loud = t.endsWith('!'); v.forEach((s, i) => { const k = s === 'oo' ? 'u' : s[0], n = v.length - 1 || 1; play('v' + k, .8, { at: .05 + i * .125, rate: (ask ? mix(.95, 1.28, i / n) : loud ? mix(1.18, .98, i / n) : 1) * any(.97, 1.03) }); }); };

  // ---------- movements ----------
  // zip, handle and air as they go; each caller keeps its own memory
  const was = {}, flow = (who, { zip, up, air }) => {
    const t = performance.now(), a = was[who]; was[who] = { t, zip, up, air }; if (!live() || !a || t === a.t) return; const dt = Math.min(.1, (t - a.t) / 1000); if (t - a.t > 200) return;
    const z = Math.abs(zip - a.zip) / dt, u = (up - a.up) / dt, f = Math.abs(a.air - air) / dt;
    if (z > .02) ride('zip', 1.7 * cl(z / 2.4, .3, 1), { rate: cl(.55 + z * .17, .6, 1.7) });
    if (u > .05) ride('air', 1.15 * cl(u / 3.2, .15, 1), { hz: 420 + 1500 * up });
    if (f > .02) ride('film', .75 * cl(f / 1.5, .15, 1), { rate: mix(1.12, .92, air) });
  };
  // the scroll story: single sounds at set places, in the order they are passed
  const LANDS = Array.from({ length: 9 }, (_, i) => .142 + i * .029), SPOTS = [
    [.012, () => play('whoosh', .5)], ...LANDS.map((p, i) => [p, () => play('puff' + i % 4, .62, { rate: any(.9, 1.12), pan: [-.4, .35, -.15, .4, 0, -.3, .3, -.1, .1][i] })]),
    [.483, () => play('click', .6)], [.470, () => play('whoosh', .4, { rate: 1.3, pan: .4 })], [.514, () => play('cup', .9)],
    ...[0, 1].flatMap(k => [[.52 + .1 * (k + .67), () => play('huff', .6)], [.52 + .1 * (k + .9), () => play('tok', .6)]]), [.672, () => play('seal', .85)],
    [.724, () => play('hop', .55)], [.779, () => play('tok', .6, { pan: .35 })], [.784, () => { play('drop', .7); note(0, .34); }], ...[1, 2, 3, 4].map(i => [.766 + .016 * i, () => { play('drop', .62 + i * .05, { rate: 1.14 - i * .03, pan: -.1 }); note(i, .36); }]),
    [.832, () => play('creak', .6, { pan: .5 })], [.876, () => play('slurp', .8, { rate: .8 })], [.921, () => play('chomp', 1)], [.951, () => play('gulp', .85)], [.968, () => play('zipQuick', .45, { rate: 1.1 })],
    [1.034, () => [0, 2, 3].forEach((n, i) => note(n, .3, { at: i * .06 }))]
  ].sort((a, b) => a[0] - b[0]);
  let last = null; const story = (p, bag) => {
    const t = performance.now(), a = last; last = { p, t }; if (!live()) return; flow('story', bag); if (!a || a.p === p || t - a.t > 250) return;
    const d = p - a.p, sp = cl(Math.abs(d) / Math.max(.004, (t - a.t) / 1000) / .33, 0, 1.4), trip = window.packScroll && packScroll.trip;
    if (trip) return ride('air', .5 * cl(sp), { hz: 500 + 500 * p });
    if (d > 0 && d < .08) for (const [q, f] of SPOTS) if (q > a.p && q <= p) f();
    // clothes rush in, the suitcase rolls up, and he swells until he fills the screen
    const rush = Math.min(seg(p, .004, .08), 1 - seg(p, .33, .40)), come = 1 - seg(p, .826, .902), roll = p > .826 && p < .902, grow = Math.min(seg(p, .985, 1.02), 1 - seg(p, 1.045, 1.075));
    if (rush > 0) { ride('air', .55 * rush * sp, { hz: 420 + 900 * seg(p, .02, .34) }); ride('cloth', .6 * rush * sp); }
    if (roll) ride('wheels', 1.1 * sp * Math.min(1, come * 2.2), { rate: .75 + .4 * come });
    if (grow > 0) ride('air', 1.05 * grow * sp, { hz: 240 * 9 ** seg(p, .985, 1.055) });
  };
  // the stack turning under a finger
  const turn = v => { if (live() && v > .25) ride('film', .3 * cl(v / 5), { rate: .9 }); };

  // ---------- on and off ----------
  const buttons = [...document.querySelectorAll('[data-sound]')], paint = () => buttons.forEach(b => { b.setAttribute('aria-pressed', on); const l = b.querySelector('span'); if (l) l.textContent = on ? 'Sound is on' : 'Turn on sound'; });
  const start = async () => { if (!ctx) wire(); on = true; paint(); try { await ctx.resume(); } catch {} master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(1, ctx.currentTime, .02); if (!building) building = build(); else if (bank.note) hello(); return building; };
  const stop = () => { on = false; paint(); if (!ctx) return; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => { if (!on) ctx.suspend(); }, 250); };
  const set = v => { wanted = v; try { localStorage.setItem('sound', v ? 'on' : 'off'); } catch {} return v ? start() : stop(); };
  buttons.forEach(b => { b.onclick = () => set(!on); });
  // someone who had it on last time: it comes back with their first click, tap or key
  if (wanted) { const kinds = ['pointerup', 'keydown'], go = e => { if (e.target.closest && e.target.closest('[data-sound]')) return off(); if (e.key && ['Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(e.key)) return; off(); if (!on && wanted) start(); }, off = () => kinds.forEach(k => removeEventListener(k, go, true)); kinds.forEach(k => addEventListener(k, go, true)); }
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  if (!(window.AudioContext || window.webkitAudioContext)) buttons.forEach(b => { b.hidden = true; });
  const api = window.packSound = { trace: false, log, story, flow, turn, voice, cue: (k, ...a) => { if (live() && CUES[k]) CUES[k](...a); }, set, get on() { return on; }, get ready() { return ready; }, get desk() { return { ctx, master, bank, out: tail }; }, names: Object.keys(RECIPES), recipe: k => RECIPES[k]() };
  paint();
}
