/* Sound. Everything heard is a real recording: zips, plastic bags, towels, a carrot, a tool case. They are cut and layered by source/make_sounds.py
   and wait in js/clips.js, which is only loaded when a visitor turns sound on. Browsers only allow sound after a click, tap or key,
   so it stays off until asked for, and the choice is remembered on this device.
   packSound.story(o) follows the scroll story, packSound.flow(o) follows a zip, a pump and a shrinking bag, packSound.cue(name) plays one sound. */
{
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), any = (a, b) => a + Math.random() * (b - a), HERE = document.currentScript.src;

  // ---------- the desk ----------
  let ctx = null, on = false, ready = false, wanted = false, master, room, tail, building = null, busy = 0; const bank = {}, ch = {}, log = [];
  try { wanted = localStorage.getItem('sound') === 'on'; } catch {}
  const wire = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    master = ctx.createGain(); master.gain.value = 0; const glue = ctx.createDynamicsCompressor(); Object.entries({ threshold: -15, knee: 12, ratio: 3.2, attack: .004, release: .16 }).forEach(([k, v]) => { glue[k].value = v; });
    // the last stage bends peaks over instead of cutting them off
    const cap = ctx.createWaveShaper(), c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024 * 2; c[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .3 * Math.tanh((Math.abs(x) - .6) / .3)); } cap.curve = c; const pre = ctx.createGain(); pre.gain.value = .42; tail = cap;
    master.connect(glue).connect(pre).connect(cap).connect(ctx.destination);
    // a small room, so nothing sounds pasted on
    room = ctx.createGain(); room.gain.value = .07; const rev = ctx.createConvolver(), n = Math.round(ctx.sampleRate * .42), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += (any(-1, 1) - y) * .42; d[i] = i < 260 ? 0 : y * Math.exp(-i / ctx.sampleRate / .075); } } rev.buffer = ir; room.connect(rev).connect(master);
  };
  // fetch the recordings once, unpack them, and find where each one really starts (mp3 adds a moment of silence)
  const build = async () => {
    try {
      if (!window.CLIPS) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = new URL('clips.js', HERE); e.onload = ok; e.onerror = () => { e.remove(); no(); }; document.head.append(e); });
      const get = async k => { const t = atob(CLIPS[k]), u = Uint8Array.from(t, c => c.charCodeAt(0)), b = await new Promise((ok, no) => { const p = ctx.decodeAudioData(u.buffer, ok, no); if (p && p.catch) p.catch(no); }), d = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .07 && Math.abs(d[i]) < .004) i++; b.from = i / b.sampleRate; bank[k] = b; if (CLIPS_ROUND[k]) channel(k); };
      const first = ['pop', 'zipQuick']; await Promise.all(first.map(get)); hello(); await Promise.all(Object.keys(CLIPS).filter(k => !first.includes(k)).map(get)); ready = true;
    } catch { building = null; if (on) set(false); }
  };
  // a round-and-round sound: silent until something on screen moves
  const channel = k => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bank[k]; s.loop = true; s.loopStart = .12; s.loopEnd = .12 + CLIPS_ROUND[k]; f.type = k === 'air' ? 'lowpass' : 'allpass'; f.Q.value = .5; g.gain.value = 0; s.connect(f).connect(g).connect(master); g.connect(room); s.start(0, .12 + Math.random()); ch[k] = { s, f, g }; };
  // follow a movement: this level now, fading by itself unless the movement goes on
  const ride = (k, level, { rate, hz } = {}) => { const c = ch[k]; if (!c) return; const t = ctx.currentTime, g = c.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(level, t, level > g.value ? .018 : .04); g.setTargetAtTime(0, t + .075, .05); if (rate) c.s.playbackRate.setTargetAtTime(rate, t, .025); if (hz) c.f.frequency.setTargetAtTime(hz, t, .025); };
  const live = () => on && ctx && ctx.state === 'running';
  const play = (k, level = 1, { rate = 1, pan = 0, at = 0, wet = 1 } = {}) => {
    if (!live() || !bank[k] || busy > 26) return; const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = bank[k]; s.playbackRate.value = rate; g.gain.value = level; let o = s.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = cl(pan, -1, 1); o = o.connect(p); } o.connect(master); if (wet) o.connect(room); busy++; s.onended = () => { busy--; g.disconnect(); }; s.start(t, bank[k].from);
    if (api.trace) log.push([Math.round((performance.now() + at * 1000)), k, +level.toFixed(2)]);
  };
  const hello = () => { play('pop', .6); play('zipQuick', .5, { at: .16 }); };

  // ---------- one-off sounds ----------
  const CUES = {
    tap: () => play('pops', .4), rise: () => play('whoosh', .42, { rate: .9 }), order: () => play('pop', .6), back: () => play('pops', .4, { rate: .85 }), type: () => play('pops', .3, { rate: any(.9, 1.2) }), refuse: () => play('knock', .6),
    // the shop: bags in and out of the stack
    fall: () => play('flick2', .16, { rate: any(.95, 1.15) }), land: (k, i) => k === 'p' ? play('cup', .6) : play('slap' + i % 3, { m: .36, l: .44, x: .56 }[k], { rate: { m: 1.14, l: 1.02, x: .88 }[k] * any(.96, 1.04) }), out: () => play('flick', .5, { rate: any(1, 1.12) }),
    // he eats the order
    open: () => play('unzip', .5, { pan: .3 }), step: () => play('thump', .36, { rate: any(1.05, 1.2), pan: .3 }), slurp: i => play('slurp', .5, { rate: any(.95, 1.05) + i * .02, pan: .15 }), tuck: i => play('puff' + i % 4, .16, { rate: 1.15, pan: .2 }),
    bite: () => play('chomp', 1), seal: () => play('zipQuick', .45), chew: i => play('crunch' + i % 3, .75, { rate: any(.95, 1.05) }), jump: () => play('hop', .5), thump: () => play('drop', .5, { rate: .9 }), done: () => play('latch', .38)
  };

  // ---------- movements ----------
  // zip, handle and air as they go; each caller keeps its own memory
  const was = {}, flow = (who, { zip, up, air }) => {
    const t = performance.now(), a = was[who]; was[who] = { t, zip, up, air }; if (!live() || !a || t === a.t) return; const dt = Math.min(.1, (t - a.t) / 1000); if (t - a.t > 200) return;
    const z = Math.abs(zip - a.zip) / dt, u = (up - a.up) / dt, f = Math.abs(a.air - air) / dt;
    if (z > .02) ride('zip', 1.8 * cl(z / 2.4, .3, 1), { rate: cl(.55 + z * .17, .6, 1.7) });
    if (u > .05) ride('air', .72 * cl(u / 3.2, .15, 1), { hz: 1300 + 4200 * up });
    if (f > .02) ride('film', .8 * cl(f / 1.5, .15, 1), { rate: mix(1.08, .95, air) });
  };
  // the scroll story: single sounds at set places, in the order they are passed
  const LANDS = Array.from({ length: 9 }, (_, i) => .142 + i * .029), SPOTS = [
    [.012, () => play('whoosh', .6)], ...LANDS.map((p, i) => [p, () => play('puff' + i % 4, .36, { rate: any(.93, 1.1), pan: [-.4, .35, -.15, .4, 0, -.3, .3, -.1, .1][i] })]),
    [.470, () => play('whoosh', .4, { rate: 1.25, pan: .4 })], [.483, () => play('click', .7)], [.514, () => play('cup', .46)],
    ...[0, 1].flatMap(k => [[.52 + .1 * (k + .67), () => play('huff', .44)], [.52 + .1 * (k + .9), () => play('tok', .34)]]), [.668, () => play('seal', .58)],
    [.724, () => play('hop', .45)], ...[0, 1, 2, 3, 4].map(i => [i ? .766 + .016 * i : .784 - .003, () => play('drop', .38 + i * .04, { rate: 1.12 - i * .03, pan: -.1 })]),
    [.830, () => play('whoosh', .45, { pan: .5 })], [.838, () => play('unzip', .55, { pan: .4 })], [.900, () => play('thump', .42, { pan: .2 })], [.876, () => play('slurp', .7, { rate: .8 })], [.921, () => play('chomp', 1)], [.951, () => play('gulp', .62)], [.968, () => play('zipQuick', .4)],
    [1.034, () => [0, 1, 2].forEach(i => play('pops', .3, { at: i * .07, rate: 1 + i * .08 }))]
  ].sort((a, b) => a[0] - b[0]);
  let last = null; const story = (p, bag) => {
    const t = performance.now(), a = last; last = { p, t }; if (!live()) return; flow('story', bag); if (!a || a.p === p || t - a.t > 250) return;
    const d = p - a.p, sp = cl(Math.abs(d) / Math.max(.004, (t - a.t) / 1000) / .33, 0, 1.4), trip = window.packScroll && packScroll.trip;
    if (trip) return ride('air', .35 * cl(sp), { hz: 1800 + 1500 * p });
    if (d > 0 && d < .08) for (const [q, f] of SPOTS) if (q > a.p && q <= p) f();
    // clothes rush in, and he swells until he fills the screen
    const rush = Math.min(seg(p, .004, .08), 1 - seg(p, .33, .40)), grow = Math.min(seg(p, .985, 1.02), 1 - seg(p, 1.045, 1.075));
    if (rush > 0) { ride('air', .34 * rush * sp, { hz: 1300 + 2600 * seg(p, .02, .34) }); ride('cloth', .5 * rush * sp); }
    if (grow > 0) ride('air', .75 * grow * sp, { hz: 700 * 8 ** seg(p, .985, 1.055) });
  };
  // the stack turning under a finger
  const turn = v => { if (live() && v > .25) ride('film', .3 * cl(v / 5), { rate: .9 }); };

  // ---------- on and off ----------
  const buttons = [...document.querySelectorAll('[data-sound]')], paint = () => buttons.forEach(b => { b.setAttribute('aria-pressed', on); const l = b.querySelector('span'); if (l) l.textContent = on ? 'Sound is on' : 'Turn on sound'; });
  const start = async () => { if (!ctx) wire(); on = true; paint(); try { await ctx.resume(); } catch {} master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(1, ctx.currentTime, .02); if (!building) building = build(); else if (ready) hello(); return building; };
  const stop = () => { on = false; paint(); if (!ctx) return; master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => { if (!on) ctx.suspend(); }, 250); };
  const set = v => { wanted = v; try { localStorage.setItem('sound', v ? 'on' : 'off'); } catch {} return v ? start() : stop(); };
  buttons.forEach(b => { b.onclick = () => set(!on); });
  // someone who had it on last time: it comes back with their first click, tap or key
  if (wanted) { const kinds = ['pointerup', 'keydown'], go = e => { if (e.target.closest && e.target.closest('[data-sound]')) return off(); if (e.key && ['Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(e.key)) return; off(); if (!on && wanted) start(); }, off = () => kinds.forEach(k => removeEventListener(k, go, true)); kinds.forEach(k => addEventListener(k, go, true)); }
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  if (!(window.AudioContext || window.webkitAudioContext)) buttons.forEach(b => { b.hidden = true; });
  const api = window.packSound = { trace: false, log, story, flow, turn, cue: (k, ...a) => { if (live() && CUES[k]) CUES[k](...a); }, set, get on() { return on; }, get ready() { return ready; }, get desk() { return { ctx, master, bank, out: tail }; }, get names() { return Object.keys(bank); } };
  paint();
}
