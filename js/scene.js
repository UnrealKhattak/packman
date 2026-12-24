/* The packing scene, short cut. render(p) draws the whole story for one scroll position, 0 to 1, so scrolling back rewinds it.
   The clothes stream off at once, the bag comes up through them .045 to .33 and swallows them as it enters .09 to .34, zip .42, pump lands .50, two strokes .52 to .72,
   the flat bag becomes the bottom of the pile and the pump hops down beside it .73, four more bags drop .83,
   Packman comes in from the right .83, bites the lot .92, gulps, grows until his colour fills the screen 1.05, and that is the shop page 1.12
   Layout: the animation owns a stage of about two thirds of the screen (right on wide screens, below on phones); words keep the rest. */
{
  const $ = i => document.getElementById(i), P = window.Packman, W = window.Wear, Q = window.Parts, C = P.C, stick = $('stick'), stage = $('stage'), story = $('top'), root = document.documentElement;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), ez = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, hump = t => Math.sin(cl(t) * Math.PI), r1 = n => Math.round(n * 10) / 10, r3 = n => Math.round(n * 1e4) / 1e4;
  const BL = 'var(--cloth)', BD = 'var(--cloth-d)', CD = 'var(--blue-d)', G2 = 'var(--main-l)';
  // kind, colours, start x and y (share of the screen), size, tilt, place in the bag (x, height), tilt in the bag, tone when packed
  const I = [
    ['razai', [], 0.12, 0.8, 1.35, -10, -98, 62, 3, 'r'], ['pillow', [], 0.925, 0.84, 1.2, 12, 92, 58, -4, 'w'], ['jeans', [], 0.955, 0.5, 1.2, 14, -128, 150, 84, 'b'], ['hoodie', [], 0.04, 0.5, 1.3, -12, 4, 146, -6, 'g'],
    ['jacket', [], 0.79, 0.82, 1.3, 8, 122, 152, 8, 'y'], ['kurta', [], 0.305, 0.86, 1.2, -9, -84, 236, 12, 'w'], ['razai', [BL, BD], 0.655, 0.93, 1.1, 5, 30, 226, -8, 'b'], ['tee', [C.blue, CD], 0.425, 0.84, 1.1, 10, -10, 270, -10, 'r'],
    ['scarf', [BL, BD], 0.905, 0.22, 1.1, 18, 142, 262, 8, 'b'], ['tee', [C.yellow, C.shade], 0.4, 0.12, 1, -16, 88, 300, 14, 'y'], ['hoodie', [C.blue, CD, '#fff'], 0.275, 0.17, 1.15, 7, -124, 330, -12, 'r'], ['kurta', [C.green, C.deep, C.yellow], 0.7, 0.205, 1.15, 12, 20, 344, -10, 'g'],
    ['tee', [], 0.08, 0.21, 1.1, -18, -48, 380, 8, 'w'], ['sock', [G2, '#fff', C.green], 0.8, 0.26, 0.9, 20, 84, 392, -24, 'g'], ['beanie', [], 0.54, 0.13, 1.05, -10, 146, 372, 14, 'b'], ['sock', [C.yellow, '#fff', C.shade], 0.165, 0.27, 0.85, 24, -132, 428, 40, 'y'],
    ['cap', [], 0.605, 0.17, 0.9, -8, 26, 442, -6, 'r'], ['beanie', [C.blue, CD, '#fff'], 0.225, 0.79, 0.95, -14, 112, 428, -12, 'r']
  ], N = I.length;
  // the same pieces once the air is out: four layers, left to right
  const ROWS = [[2, 0, 3, 1], [5, 7, 6, 4], [10, 11, 9, 8], [15, 12, 16, 13, 14, 17]], WIDE = { razai: 1.45, pillow: 1.2, jacket: 1.3, jeans: 1.1, hoodie: 1.2, kurta: 1.2, tee: 1, scarf: .95, sock: .8, beanie: .9, cap: .85 }, SLOT = [];
  // every piece sets off at the first touch of scroll; IN is when it goes through the mouth, LAND when it settles inside
  const IN = I.map((_, i) => .090 + i * .0145), LAND = IN.map(a => a + .052);
  // the bag outline: full of air, and with the film pulled in
  const SY = [.08, .28, .5, .72, .92], AIR = [-8, -26, -34, -26, -4], LV = [40, 12, 34, 8, 24], RV = [34, 14, 36, 10, 28], ZA = [0, -3, -5, -7, -8, -7, -5, -3, 0], ZV = [0, 9, 14, 10, 5, 13, 23, 18, 6], ZN = 12;
  const along = (a, x) => { const t = cl(x) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(t)), f = t - i, g = k => a[cl(k, 0, a.length - 1)], m0 = (g(i + 1) - g(i - 1)) / 2, m1 = (g(i + 2) - g(i)) / 2; return (2 * f ** 3 - 3 * f * f + 1) * g(i) + (f ** 3 - 2 * f * f + f) * m0 + (3 * f * f - 2 * f ** 3) * g(i + 1) + (f ** 3 - f * f) * m1; };
  const smooth = p => { let d = `M${r1(p[0][0])} ${r1(p[0][1])}`; const n = p.length, k = .17; for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; d += `C${r1(b[0] + (c[0] - a[0]) * k)} ${r1(b[1] + (c[1] - a[1]) * k)} ${r1(c[0] - (e[0] - b[0]) * k)} ${r1(c[1] - (e[1] - b[1]) * k)} ${r1(c[0])} ${r1(c[1])}`; } return d + 'Z'; };
  // two strokes: the big crush, then the last squeeze
  const S0 = .52, SL = .10, HS = [1, .60, .335], CS = [0, .85, 1], LS = [0, .8, .7], FL = .335;
  function pumping(p) {
    const st = cl((p - S0) / SL, 0, 2), k = Math.min(1, Math.floor(st)), f = st >= 2 ? 1 : st - k, last = k === 1;
    const t = seg(f, .10, .50), pull = last ? (t < .28 ? .3 * ez(t / .28) : t < .62 ? .3 + Math.sin(t * 95) * .014 : .3 + .7 * out((t - .62) / .38)) : t * t * (1.6 - .6 * t), push = ez(seg(f, .66, .92));
    const g = last ? seg(f, .345, .56) : seg(f, .16, .56), give = g * g * 1.05 - .05 * ez(seg(f, .56, .66)), brace = hump(f / .10);
    return { on: st > 0 && st < 2, f, pulling: t > 0 && t < 1, H: mix(HS[k], HS[k + 1], give) * (1 + brace * .008), c: mix(CS[k], CS[k + 1], ez(last ? g : seg(f, .16, .46))), lines: mix(LS[k], LS[k + 1], give) + .15 * hump(seg(f, .3, .72)), up: pull * (1 - push), brace, tug: hump(g), puff: seg(f, .68, .94), grip: mix([0, .3][k], [.3, 0][k], ez(g)) + hump(g) * [.8, .4][k], lean: k === 0 ? hump(f / .66) * 1.6 : last ? hump(f / .66) * 2.4 : 0 };
  }
  // Packman as an open suitcase: one drawing cut along the mouth, hinged on the right
  const END = 1.14, COME = .826, SHUT = .922, GROW = .985, CUT = -112, openMan = P.draw({ mouth: 0, lid: .1, look: -.92, lookY: .35 }), teeth = `<path d="M-148 ${CUT}H142" stroke="${C.deep}" stroke-width="25" stroke-linecap="round"/><path d="M-146 ${CUT}H142" stroke="#fff" stroke-width="9" stroke-dasharray="8 9.5"/>`;
  // the set: one extra large, two large, two medium; up to four layers each, top layer first
  const SET = [['XL  100 × 80 cm', 1, ['BRgw', 'wrbY', 'rgyb', 'ywrg']], ['L  80 × 60 cm', .89, ['gwYrb', 'bRwgy', 'wbrGy', 'yRgbw']], ['L  80 × 60 cm', .89, ['Brwyg', 'wgbRy', 'rYwbg', 'gwrBy']], ['M  70 × 50 cm', .77, ['yRgw', 'wbry', 'gwBr', 'rygb']], ['M  70 × 50 cm', .77, ['bwGr', 'rywB', 'wRbg', 'ygrw']]];
  const layers = (rows, n, k) => rows.slice(0, n).map(q => q.slice(0, k)), setAt = i => .720 + i * .016, FALL = .046;
  const film = 'fill="#fff" stroke-linejoin="round"';
  // one open half of the zip: a blue tape with teeth along the side that faces the other half
  const track = k => `<path id="sc-tp${k}" fill="none" stroke="${CD}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path id="sc-tt${k}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="6 9"/>`;
  stage.innerHTML = `<defs><clipPath id="sc-wc"><circle id="sc-wcc"/></clipPath><clipPath id="sc-in"><path id="sc-inp"/></clipPath><clipPath id="sc-in2"><path id="sc-inq"/></clipPath><clipPath id="sc-lo"><rect x="-260" y="${CUT}" width="520" height="140"/></clipPath><clipPath id="sc-hi"><rect x="-260" y="-420" width="520" height="${420 + CUT}"/></clipPath></defs>
   <circle id="sc-disc"/><circle id="sc-wash"/><g clip-path="url(#sc-wc)"><circle id="sc-disc2"/></g><ellipse id="sc-sh" fill="#000" opacity=".12"/><ellipse id="sc-sh2" fill="#000" opacity=".14"/>
   <path id="sc-ghost" fill="#fff" fill-opacity=".34" stroke="${C.deep}" stroke-opacity=".55" stroke-width="5" stroke-dasharray="2 17" stroke-linecap="round"/><path id="sc-air" fill="none" stroke="#fff" stroke-linecap="round"/>
   <path id="sc-back" ${film}/><g id="sc-openb">${track('b')}</g><g id="sc-cl"><g id="sc-got" clip-path="url(#sc-in)"></g><g id="sc-loose">${I.map((i, k) => `<g id="sc${k}"><g id="sc-a${k}">${W[i[0]](...i[1])}</g><g id="sc-b${k}"></g></g>`).join('')}</g></g><path id="sc-front" ${film} stroke="#fff" stroke-width="7"/>
   <g clip-path="url(#sc-in2)" id="sc-film"><path id="sc-wr" fill="#fff"/></g>
   <g id="sc-top"><path id="sc-shine" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="14"/><g id="sc-openf">${track('f')}</g><path id="sc-z0" fill="none" stroke="#fff" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/><path id="sc-z1" fill="none" stroke="${CD}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path id="sc-z2" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="7 9"/><g id="sc-sl">${Q.slider(0, 0, .74)}</g><g id="sc-v">${Q.valve(38)}<circle id="sc-vo" r="21" fill="#fff"/></g></g>
   <g id="sc-p"><path id="sc-puff" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>${Q.pump({ id: 'sc-' })}</g>
   <g id="sc-hole"><path id="sc-dark" fill="${C.deep}"/></g><g id="sc-set">${SET.map((s, i) => `<g id="sc-s${i}"></g>`).join('')}<g id="sc-s5">${Q.pump({ id: 'sc-f', solid: 1, cup: C.mint, cupD: 'var(--pump-d)' })}</g></g>
   <g id="sc-man"><g clip-path="url(#sc-lo)">${openMan}</g>${teeth}<g id="sc-lid"><g clip-path="url(#sc-hi)">${openMan}</g>${teeth}</g></g><g id="sc-pm"></g>`;
  const E = {}; stage.querySelectorAll('[id^=sc]').forEach(e => E[e.id.slice(2)] = e);
  const el = k => E['-' + k], A = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); }, show = (k, v) => { el(k).style.display = v ? '' : 'none'; };
  const cap = $('cap'), end = $('end'), hero = $('open'), cue = $('cue'), pop = (e, t, y = 46) => { e.style.opacity = r3(cl(t * 1.6)); e.style.transform = t >= 1 ? '' : `translateY(${r1((1 - out(t)) * y)}px)`; };
  const pops = [$('gallery'), ...end.querySelectorAll('[data-pop]')]; let on = false, travel = 1, leaving = false, inBag = 0, vw = 0, vh = 0, tall = false, u = 1, lastCap = -2, lastPm = '';
  let ax = 0, aw = 0, ah = 0, floor = 0, BW = 440, BH = 520, FEED = .8, GS = 1.1, SH = 92, STEP = 86, SW = 560, SG = 1, PK = 1, pileX = 0, pumpX = 0, full = '', MK = 1, MX = 0, MY = 0, GX = 0;
  const captions = [[.10, .418, 'Feed.', 'Everything goes in the bag.'], [.425, .738, 'Zip. Pump.', 'The air goes. The clothes stay.', 'Illustration. How flat it goes depends on what you pack.']];
  // from, to, old ground, new ground, wash height, old stage disc, new stage disc
  const D0 = 'var(--disc)', D2 = 'var(--disc-body)', D3 = 'var(--disc-main)', grounds = [[.428, .475, C.mint, C.yellow, .7, D0, D2], [.735, .785, C.yellow, C.green, 1.2, D2, D3]];

  // the bag's outline for a given state; d is +1 for the front lip, -1 for the back
  function outline(b, d) {
    const { H, c, v, w, z, swell, extra, grip } = b, L = -w / 2, R = w / 2, tidy = mix(1, .35, seg(v, .62, 1)), amp = cl(H / BH * 1.7, .55, 1) * tidy * 1.2;
    const sag = b.sag = x => mix(along(ZA, x) * swell * 1.4, along(ZV, x) * mix(1.3, .62, seg(v, .62, 1)), c) + grip * 18 * Math.exp(-(((x - .7) / .16) ** 2)), lip = x => x <= z ? 0 : 44 * (b.ajar ?? 1) * (1 - z * .45) * 4 * ((x - z) / (1 - z)) * (1 - (x - z) / (1 - z));
    b.zipAt = (x, q) => [L + w * x, -H + sag(x) + q * lip(x)];
    const left = SY.map((t, i) => [L + mix(AIR[i] * swell - extra * (i > 0 && i < 4), LV[i] * amp, c) + (i === 2 ? 10 : 0) * grip, -H * (1 - t)]), right = SY.map((t, i) => [R - mix(AIR[i] * swell - extra * (i > 0 && i < 4), RV[i] * amp, c) - (i === 1 || i === 2 ? 18 : 0) * grip, -H * (1 - t)]);
    return smooth([...Array.from({ length: ZN + 1 }, (_, i) => b.zipAt(i / ZN, d)), ...right, [R - mix(44, 40, c), 0], [0, -3 * c], [L + mix(44, 40, c), 0], ...left.reverse()]);
  }

  function render(at) {
    const p = at * END;
    // ground colour, and the big disc that marks the stage
    const g = grounds.filter(q => p > q[0]).pop(), wash = g ? ez(seg(p, g[0], g[1])) : 0, wy = g ? vh * g[4] : 0, wr = wash * Math.hypot(Math.max(ax, vw - ax), Math.max(wy, vh * .75)) * 1.04, dark = g && g[3] === C.green && wr > Math.hypot(vw * .40, wy - 40) && p < GROW + .03;
    stick.style.background = g ? g[2] : C.mint; if (g) A(el('wash'), { cx: r1(ax), cy: r1(wy), r: r1(wr), fill: g[3] }); show('wash', g);
    const disc = { cx: r1(mix(ax, vw / 2, ez(seg(p, .735, .785)))), cy: r1(tall ? floor - ah * .46 : vh * .54), r: r1((tall ? Math.max(vw * .60, ah * .5) : aw * .51) * out(seg(p, .0, .10))) }; A(el('disc'), { ...disc, fill: g ? g[5] : D0 }); show('disc2', g); if (g) { A(el('disc2'), { ...disc, fill: g[6] }); A(el('wcc'), { cx: r1(ax), cy: r1(wy), r: r1(wr) }); }
    root.style.setProperty('--hb', leaving ? C.yellow : 'transparent'); root.style.setProperty('--nv', r3(1 - seg(p, COME, COME + .02) * (1 - seg(p, GROW + .05, GROW + .07)))); root.style.setProperty('--hc', dark ? '#fff' : C.deep); root.style.setProperty('--bb', dark ? C.yellow : C.green); root.style.setProperty('--bc', dark ? C.deep : '#fff');

    // ---- the bag
    const S = pumping(p), rise = 1 - (1 - seg(p, .045, .33)) ** 1.6, z = ez(seg(p, .418, .485)), fed = seg(p, .12, .40), taut = hump(seg(p, .478, .506)), dent = hump(seg(p, .506, .520)), cam = mix(FEED, 1, ez(seg(p, .10, .30)));
    let bump = 0; for (let i = 0; i < N; i++) bump += hump(seg(p, LAND[i] - .012, LAND[i] + .018)); bump = Math.min(1.5, bump);
    const H = S.H * BH - dent * 14, FLAT = BH * FL, c = S.c, v = cl((BH - H) / (BH - FLAT)), w = mix(BW, BW * .955, v), bag = { H, c, v, w, z, swell: mix(.2, 1, fed), extra: bump * 9 + taut * 12 + S.brace * 6 * (1 - c), grip: S.grip, ajar: 1 - .5 * ez(seg(p, .385, .418)) };
    const front = outline(bag, 1), rear = z < 1 ? outline(bag, -1) : front, { zipAt, sag } = bag, L = -w / 2;
    // where it is: up from below, then over to its place at the bottom of the pile
    const home = ez(seg(p, .732, .784)), hit1 = hump(seg(p, .780, .800)), bx = mix(ax, pileX, home), by = floor + (1 - rise) * (BH * FEED + 170) * u - hump(home) * vh * .05, bs = mix(u * cam, SW * SG / w, home), sq = mix(1, SH * w / (SW * H), home) * (1 - hit1 * .06);
    const T = `translate(${r1(bx)},${r1(by)}) rotate(${r1(hump(home) * -3)}) scale(${r3(bs)},${r3(bs * sq)})`, bagOn = p > .045 && p < .806, mouthY = by - H * bs;
    ['back', 'openb', 'front', 'film', 'top'].forEach(k => show(k, bagOn));
    let PT = ''; const vx = .20 * w, vy = -H * mix(.56, .47, v);
    if (bagOn) {
      A(el('back'), { d: rear, transform: T, 'fill-opacity': r3(mix(mix(.46, .72, c), .96, seg(v, .5, .95))) }); A(el('front'), { d: front, transform: T, 'fill-opacity': r3(mix(.28, .03, c)) }); A(el('top'), { transform: T }); A(el('inq'), { d: front, transform: T });
      let zd = ''; for (let i = 0; i <= 28; i++) { const q = zipAt(.012 + (z - .024) * i / 28, 0); zd += (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); } ['z0', 'z1', 'z2'].forEach(k => show(k, z > .03)); A(el('z0'), { d: zd, opacity: r3(Math.max(seg(v, .5, .9), 0)) }); A(el('z1'), { d: zd }); A(el('z2'), { d: zd });
      // the open part of the zip: two toothed tracks a little apart, joining at the slider
      const ajar = z < .97; show('openb', ajar); show('openf', ajar);
      if (ajar) [['b', -1], ['f', 1]].forEach(([k, q]) => { let a = '', t = ''; const from = Math.max(z, .03); for (let i = 0; i <= 24; i++) { const m = zipAt(from + (.985 - from) * i / 24, q), c = (i ? 'L' : 'M') + r1(m[0]) + ' '; a += c + r1(m[1]); t += c + r1(m[1] - q * 4); } A(el('tp' + k), { d: a }); A(el('tt' + k), { d: t }); }); A(el('openb'), { transform: T });
      const sx = mix(.03, .965, z), sp = zipAt(sx, 0); A(el('sl'), { transform: `translate(${r1(sp[0])},${r1(sp[1])}) rotate(${r1(Math.atan2(sag(sx + .03) - sag(sx - .03), .06 * w) * 180 / Math.PI)})` });
      A(el('shine'), { d: `M${r1(L + 26)} ${r1(-H * .82)}Q${r1(L + 4)} ${r1(-H * .6)} ${r1(L + 12)} ${r1(-H * .38)}`, opacity: r3(.85 * cl(1 - c / .5)) });
      A(el('v'), { transform: `translate(${r1(vx)},${r1(vy)}) scale(1,${r3(1 / sq)})` }); A(el('vo'), { r: r1(p < .50 || p > .745 ? 0 : 21 * (1 - ez(seg(p, .730, .742)))) });
      const flat = cl(H / BH * 1.25, .45, 1), sc = BW / 560; A(el('wr'), { d: S.lines > .01 ? [[-160, 150], [-118, 90], [-62, 84], [-20, 120], [28, 110], [72, 92], [126, 104], [163, 170]].map(([a, r]) => Q.crease(vx, vy, a, 40, 42 + S.lines * r * sc, 6, flat)).join('') : '', transform: T, opacity: r3(.85 * cl(S.lines * 2)) });
      // ---- the pump: in from the right, then a hop down to its place beside the pile
      const pin = seg(p, .474, .516), hopP = seg(p, .722, .780), he = ez(hopP), pon = pin > 0 && p < .792; show('p', pon);
      if (pon) {
        const vX = ax + vx * u * cam, vY = floor + (vy + 14) * u * cam, ox = (1 - out(seg(pin, 0, .72))) * vw * .6, oy = -(1 - ez(seg(pin, .66, 1))) * 90 * u - hump(hopP) * 120 * u, squash = 1 - hump(seg(p, .513, .524)) * .05 - hump(seg(p, .777, .792)) * .06, q = S.puff, py0 = -65 - S.up * Q.TRAVEL, ps = mix(u * cam, PK, he);
        PT = `translate(${r1(mix(vX, pumpX, he) + ox)},${r1(mix(vY, floor - 24 * PK, he) + oy)}) rotate(${r1(S.lean + (1 - out(pin)) * 14 + hump(hopP) * 10)}) scale(${r3(ps * (2 - squash))},${r3(ps * squash)})`; A(el('p'), { transform: PT });
        A(el('piston'), { transform: `translate(0,${r1(-S.up * Q.TRAVEL + 5 * S.brace)})` });
        A(el('dots'), { d: S.pulling && S.up > .1 ? [0, 1, 2, 3, 4, 5].map(i => { const a = (S.f * 6 + i * .37) % 1; return `M${r1([-20, 14, -4, 24, -14, 6][i])} ${r1(mix(-52, py0 + 22, a))}h.1`; }).join('') : '' });
        A(el('puff'), { d: q > 0 && q < 1 ? [-1, 0, 1].map(i => `M${r1(-72 - q * 66)} ${r1(-208 + i * 26 + i * q * 20)}h${r1(-36 * (1 - q) - 3)}`).join('') : '', opacity: r3(1 - q) });
      }
    } else show('p', false);
    // the bag's old size stays behind it while it shrinks
    const go = ez(seg(p, .545, .575)) * (1 - seg(p, .728, .745)); show('ghost', go > 0); if (go > 0) A(el('ghost'), { d: full, transform: `translate(${r1(ax)},${r1(floor)}) scale(${r3(u)})`, opacity: r3(go) });

    // ---- clothes: scattered, lifted clear, dropped in, then pressed into layers by the film
    const big = Math.min(vw / (tall ? 640 : 1000), vh / 700);
    I.forEach(([kind, , ix, iy, s, r, slx, sly, slr], i) => {
      const e = E[i], a = E['-a' + i], b = E['-b' + i];
      if (p < LAND[i]) {
        // one move: drift, race along a curve to the mouth wherever it is by then, stretch, squeeze in, settle
        const x0 = (tall && iy > .75 ? .5 + (ix - .5) * 1.5 : ix) * vw, y0 = (tall ? (iy < .55 ? .10 + iy * .52 : .68 + (iy - .74) * 1.3) : iy) * vh, t = seg(p, .003, IN[i]), g = .30 * t + .70 * t ** 2.6, h = 1 - g, inn = seg(p, IN[i], LAND[i]), fall = 1 - (1 - inn) ** 2;
        const ex = bx + slx * BW / 440 * bs * .62, ey = mouthY + 8 * u, top = Math.min(ey, vh) - 150 * u, ux = ex - x0, uy = top - y0, c1x = x0 + ux * .35 - uy * .20, c1y = y0 + uy * .35 + ux * .10, tx = bx + slx * BW / 440 * bs, ty = by - (GS * 52 + (sly - 58) / 384 * (H - GS * 118)) * bs;
        const k0 = h * h * h, k1 = 3 * h * h * g, k2 = 3 * h * g * g, k3 = g * g * g; let x = k0 * x0 + k1 * c1x + k2 * ex + k3 * ex, y = k0 * y0 + k1 * c1y + k2 * top + k3 * ey; const dx = 3 * h * h * (c1x - x0) + 6 * h * g * (ex - c1x), dy = 3 * h * h * (c1y - y0) + 6 * h * g * (top - c1y) + 3 * g * g * (ey - top);
        // whatever is over the rising mouth rides up on it and spills in, never behind the bag
        y = Math.min(y, mouthY + 8 * u - 70 * u * Math.min(1, h * 4) + Math.max(0, Math.abs(x - bx) - BW * .5 * bs) * 2.2);
        x = mix(x, tx, fall); y = mix(y, ty, fall) + Math.sin(p * 40 + i * 1.7) * 5 * hump(t);
        const way = inn > 0 ? 90 : r1(Math.atan2(dy, dx) * 180 / Math.PI), st = 1 + (inn > 0 ? .5 * (1 - inn) ** 2 : .5 * t ** 2.5), sc = mix(mix(s * big, GS * bs * .84, ez(g)), GS * bs, fall), ro = mix(r + (30 + 25 * Math.sin(i * 2.3)) * hump(g), slr, ez(cl(g * .7 + fall * .3)));
        e.setAttribute('transform', `translate(${r1(x)},${r1(y)}) rotate(${way}) scale(${r3(st)},${r3(1 / Math.sqrt(st))}) rotate(${r1(ro - way)}) scale(${r3(sc)})`); a.removeAttribute('transform'); a.style.opacity = ''; a.style.display = ''; b.style.display = 'none'; return;
      }
      const n = (sly - 58) / 384, d = ez(cl(seg(v, .28, .82) * 1.35 - (1 - n) * .35)), jeans = kind === 'jeans', land = hump(seg(p, LAND[i], LAND[i] + .02)), since = p - LAND[i], o = SLOT[i], lay = (H - 40) / 4;
      let x = mix(slx * BW / 440 * mix(1, .92, c), o.x * w / BW, d), y = -mix(GS * 52 + n * (H - GS * mix(118, 96, v)), 13 + lay * (o.row + .5), d) + (since > 0 ? Math.min(1, bump) * 6 * cl(since / .01) : 0); const dx = vx - x, dy = vy - y, m = Math.hypot(dx, dy) || 1;
      if (S.tug > 0 && m < 230) { x += dx / m * 12 * S.tug * (1 - m / 260); y += dy / m * 12 * S.tug * (1 - m / 260); }
      e.setAttribute('transform', `${T} translate(${r1(x)},${r1(y)}) rotate(${r1(mix(slr, jeans ? 90 : o.tilt, d) * (jeans ? 1 : 1))})`);
      const ga = 1 - seg(d, .62, .95), gb = seg(d, .35, .72); a.style.display = ga > 0 ? '' : 'none'; b.style.display = gb > 0 ? '' : 'none';
      if (ga > 0) { a.style.opacity = ga < 1 ? r3(ga) : ''; const fx = o.w / 130, fy = lay / 118; a.setAttribute('transform', jeans ? `scale(${r3(mix(GS, fy, d))},${r3(mix(GS, fx, d))})` : `scale(${r3(mix(GS, fx, d) * (1 + land * .08))},${r3(mix(GS, fy, d) * (1 - land * .16))})`); }
      if (gb > 0) { b.style.opacity = gb < 1 ? r3(gb) : ''; b.setAttribute('transform', `rotate(${jeans ? r1(-90 * d + (1 - d) * -84) : 0}) scale(${r3(w / BW)},${r3(lay / o.lay)})`); }
    });
    show('cl', p < .806); const got = IN.filter(d => p >= d).length; while (inBag < got) el('got').appendChild(E[inBag++]); while (inBag > got) el('loose').insertBefore(E[--inBag], el('loose').firstChild);
    if (got && bagOn) A(el('inp'), { d: rear + (z < 1 ? `M-4000 ${r1(-H + 1)}V-6000H4000V${r1(-H + 1)}Z` : ''), transform: T });

    // the pull itself: streaks of air running into the mouth
    const air = Math.min(seg(p, .004, .05), 1 - seg(p, .33, .38)); show('air', air > 0); if (air > 0) A(el('air'), { opacity: r3(air * .9), 'stroke-width': r1(9 * u), d: [-78, -58, -40, -22, -6, 12, 30, 50, 72].map((deg, i) => { const f = (p * 15 + i * .37) % 1, a = deg * Math.PI / 180, R = q => mix(BW * .62, 24, q) * u, at = q => `${r1(bx + Math.sin(a * (1 - q * .25)) * R(q) * 1.15 + deg / 78 * BW * .22 * bs)} ${r1(Math.min(mouthY, vh) - Math.cos(a) * R(q) * .8 - 6 * u)}`, f0 = f * f, f1 = Math.min(1, f0 + .05 + f * .2); return `M${at(f0)}L${at(f1)}`; }).join('') });
    // ---- the pile: the flat bag is its first bag, the pump is already on its way, four more bags drop on top
    const drop = (i, e) => { const t = seg(p, setAt(i), setAt(i) + FALL), hit = hump(seg(p, setAt(i) + FALL, setAt(i) + FALL + .03)); e.style.display = t > 0 ? '' : 'none'; if (t > 0) { e.style.opacity = r3(cl(t * (tall ? 1.6 : 6))); A(e, { transform: `translate(${r1(pileX + [0, 7, -6, 8, -4][i] * SG)},${r1(floor - i * STEP * SG - (1 - t * t) * (tall ? ah * (.47 - .055 * i) : vh))}) scale(${r3(SG * (1 + hit * .03))},${r3(SG * (1 - hit * .07))})` }); } };
    const pile = p > .73 && p < SHUT; show('set', pile); if (pile) { for (let i = 1; i < 5; i++) drop(i, el('s' + i)); const f0 = seg(p, .783, .791), f5 = seg(p, .752, .782); el('s0').style.opacity = r3(f0); el('s0').style.display = f0 ? '' : 'none'; A(el('s0'), { transform: `translate(${r1(pileX)},${r1(floor)}) scale(${r3(SG)},${r3(SG * (1 - hit1 * .06))})` }); el('s5').style.opacity = r3(f5); el('s5').style.display = f5 ? '' : 'none'; A(el('s5'), { transform: PT || `translate(${r1(pumpX)},${r1(floor - 24 * PK)}) scale(${r3(PK)})` }); }
    // ---- Packman: in from the right with his mouth open, one bite, a gulp, then he grows until he is the page
    const manOn = p > COME && p < SHUT, pmOn = p >= SHUT; show('hole', manOn); show('man', manOn); show('pm', pmOn);
    if (manOn) {
      const come = 1 - (1 - seg(p, COME, .902)) ** 2, snap = seg(p, .900, SHUT) ** 2, ang = mix(26, 58, ez(seg(p, COME, .872))) * (1 - snap), a = ang * Math.PI / 180, M = `translate(${r1(mix(vw + 170 * MK, MX, come))},${r1(MY - hump(come) * 10 * u)}) scale(${r3(MK)})`, tx = 150 - 292 * Math.cos(a), ty = CUT - 292 * Math.sin(a);
      A(el('hole'), { transform: M }); A(el('man'), { transform: M }); A(el('lid'), { transform: `rotate(${r1(ang)} 150 ${CUT})` }); A(el('dark'), { d: `M-142 -78V${CUT}Q${r1((tx - 142) / 2 + 70)} ${r1((ty + CUT) / 2)} ${r1(tx)} ${r1(ty)}L150 ${CUT}V-78Z` });
      const pull = ez(seg(p, .872, SHUT)); A(el('set'), { transform: `translate(${r1(GX + pull * 26 * MK)},${r1(floor)}) scale(${r3(1 - pull * .12)},${r3((1 + hump(seg(p, .872, .905)) * .04) * (1 - snap * .55))}) translate(${r1(-GX)},${r1(-floor)})` });
    } else el('set').removeAttribute('transform');
    if (pmOn) {
      const hit = hump(seg(p, SHUT, SHUT + .014)), up = ez(seg(p, SHUT + .004, SHUT + .034)), gulp = seg(p, SHUT + .026, SHUT + .060), wob = Math.sin(gulp * Math.PI * 2) * .05 * (1 - gulp * .4), fill = ez(seg(p, SHUT, SHUT + .014)), puff = fill * (1 - ez(gulp)), e = ez(seg(p, GROW, GROW + .068));
      const o = { puff: r3(puff), lid: r3(mix(.1, mix(.46, .62, puff), fill)), look: r3(mix(-.92, 0, fill)), lookY: r3(mix(.35, .4 * puff, fill)), smile: r3(fill * mix(1, .55, puff)), slide: r3(1 - ez(seg(p, SHUT + .044, SHUT + .068))), wide: r3(1 - fill), gape: r3(15 * (1 - seg(p, SHUT + .060, SHUT + .068))) }, key = JSON.stringify(o); if (key !== lastPm) { lastPm = key; el('pm').innerHTML = P.draw(o); }
      // he grows towards his forehead, the one part with nothing drawn on it, so the page ends up plain
      const KF = vh / 40, fx = tall ? 84 : 98 - vw / 2 / KF, fy = -253, sy = 1 - hit * .08 + wob, line = Math.min(vh - 70, Math.max(84 + 166 * MK, vh * .55)), px = mix(MX, vw / 2, up), py = mix(MY, line - CUT * MK, up) - hump(up) * 20 * u, s = MK * (KF / MK) ** e;
      A(el('pm'), { transform: `translate(${r1(mix(px + fx * MK, vw / 2, e) - fx * s)},${r1(mix(py + fy * MK, vh / 2, e) - fy * s)}) scale(${r3(s * (2 - sy))},${r3(s * sy)})` });
    }
    // shadows
    const lift = hump(home); show('sh', p < .90); A(el('sh'), { cx: r1(bx), cy: r1(floor + mix(4, 3, home)), rx: r1(mix(BW * .56 * u * cam * seg(rise, .86, 1) * mix(1, .94, v), SW * .54 * SG, home) * (1 - lift * .15)), ry: r1(mix(16 * u, 12 * SG, home)) });
    const psh = seg(p, .755, .782); show('sh2', psh > 0 && p < .90); A(el('sh2'), { cx: r1(pumpX), cy: r1(floor + 3), rx: r1(92 * PK * psh), ry: r1(9 * PK) });

    if (window.packSound) packSound.story(p, { zip: z, up: S.up, air: 1 - v });
    // ---- words
    // the headline goes the same way as the clothes
    const o = seg(p, .012, .085), o2 = o * o; hero.style.opacity = r3(1 - seg(o, .55, 1)); hero.style.visibility = o < 1 ? '' : 'hidden'; hero.style.transform = o ? `translate(${r1((bx - vw / 2) * o2)}px,${r1((Math.min(mouthY, vh) - vh / 2) * o2)}px) scale(${r3(1 - .88 * o2)})` : ''; cue.style.opacity = r3(1 - seg(p, .008, .03));
    const ci = captions.findIndex(([a, b]) => p >= a && p < b); if (ci !== lastCap) { lastCap = ci; if (ci >= 0) { const q = captions[ci]; cap.children[0].textContent = q[2]; cap.children[1].textContent = q[3]; cap.children[2].textContent = q[4] || '';  } }
    if (ci < 0) cap.style.opacity = 0; else { const [a0, b] = captions[ci], a = tall && !ci ? .135 : a0, i = out(seg(p, a, a + .03)), q = seg(p, b - .018, b); cap.style.opacity = r3(i * (1 - q)); cap.style.transform = `translateY(${r1((1 - i) * 46 - q * 30)}px)`; }
    const shop = p > GROW + .045; end.style.visibility = shop ? 'visible' : 'hidden'; if (shop !== on) { on = shop; end.classList.toggle('on', on); if (window.packPile) packPile.show(on); } if (shop) pops.forEach((e, i) => { const t = seg(p, 1.032 + i * .011, 1.080 + i * .011); e.style.opacity = t >= 1 ? '' : r3(cl(t * 2)); e.style.transform = t >= 1 ? '' : `scale(${r3(mix(e.id ? .5 : .75, 1, back(t)))})`; });
  }

  // fit everything to the screen: the stage first, words in what is left
  function size() {
    vw = stick.clientWidth; vh = stick.clientHeight; travel = Math.max(1, story.offsetHeight - end.offsetHeight); tall = vw < vh; floor = vh - (tall ? 28 : 34);
    aw = tall ? vw : vw * .66; ax = tall ? vw / 2 : vw * .975 - aw / 2; ah = tall ? floor - Math.max(196, vh * .225) : floor - 84;
    BH = tall ? 600 : 700; const need = BH * .56 + 296 + Q.TRAVEL; u = ah / need; BW = tall ? cl(aw / u - 62, 440, 580) : cl(aw / u - 84, 540, 980); u = Math.min(u, aw / (BW + (tall ? 62 : 84))); FEED = tall ? .76 : .68; GS = 1.1 * (BW * BH / (440 * 520)) ** .42;
    const lay = (BH * FL - 40) / 4; ROWS.forEach((row, j) => { const W0 = BW - (j === 3 ? 58 : 40), sum = row.reduce((s, i) => s + WIDE[I[i][0]], 0); let x = -W0 / 2; row.forEach((i, k) => { const g = W0 * WIDE[I[i][0]] / sum; SLOT[i] = { x: x + g / 2, w: g, row: j, lay, tilt: (k + j) % 2 ? 1 : -1 }; E['-b' + i].innerHTML = Q.slab(g + 4, lay + 4, ...Q.TONES[I[i][9]], I[i][0], k + j); x += g; }); });
    full = outline({ H: BH, c: 0, v: 0, w: BW, z: 1, swell: 1, extra: 0, grip: 0 }, 1);
    // the set: pile and pump share the floor
    const room = tall ? floor - 150 : ah * .97, wide = tall ? vw * .96 : vw * .62; SW = 440; PK = Math.min(room * .78 / 320, wide * (tall ? .28 : .33) / 156); const gap = wide * (tall ? -.065 : .03), pileW = Math.min(wide - 156 * PK - gap, room * 1.25), all = pileW + 156 * PK + gap, left = vw / 2 - all / 2; SG = pileW / (SW + 14); STEP = Math.min(room / SG / 5 - 1.2, SW * .31); SH = STEP + 6; pileX = left + pileW / 2; pumpX = left + pileW + gap + 78 * PK;
    // Packman is big enough to take the whole lot between his teeth
    MK = Math.max(all / 276, (STEP * 5 + 10) * SG * .62 / 166); MX = left + 138 * MK; MY = floor + 6 - CUT * MK; GX = vw / 2;
    const deep = cl(Math.round((SH - 34) / 27), 2, 4); SET.forEach(([, f, q], i) => { el('s' + i).innerHTML = Q.packed(SW * f, SH, layers(q, deep, 4)); });
    stage.setAttribute('viewBox', `0 0 ${vw} ${vh}`); render(now);
  }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, VARS = ['--hb', '--hc', '--bb', '--bc'], clear = () => VARS.forEach(v => root.style.removeProperty(v)); let now = 0, goal = 0, raf = 0, last = 0;
  // follow the scroll on a damped spring: it eases in as well as out, runs at the same speed on every screen, and a flick can't skip the strokes
  // top speed of the story in screens a second, slower while the pump works; glide.js holds the page to it too
  const limit = at => { const p = at * END; return p > S0 - .02 && p < S0 + SL * 2 ? .85 : p > COME && p < GROW + .03 ? .75 : 1.05; };
  let pace = 0; const FOLLOW = 90;
  const step = dt => { const most = limit(now) * 1.25 * vh / travel / 1000 * (window.packScroll && packScroll.trip ? 40 : leaving ? 12 : 1), w = 2 / FOLLOW, e = Math.exp(-w * dt), d = cl(now - goal, -most * FOLLOW, most * FOLLOW), to = now - d, m = (pace + w * d) * dt; pace = (pace - w * m) * e; const n = to + (d + m) * e; if ((goal - now) * (n - goal) > 0) { now = goal; pace = 0; } else now = n; };
  const tick = t => { let dt = Math.min(500, t - last || 16); last = t; for (; dt > 0 && now !== goal; dt -= 16) step(Math.min(16, dt)); if (Math.abs(goal - now) < .00004) { now = goal; pace = 0; } render(now); raf = now === goal ? 0 : requestAnimationFrame(tick); };
  // after a refresh or the back button the browser puts the page back where it was: be there at once instead of playing the story up to it
  let fresh = (performance.getEntriesByType('navigation')[0] || {}).type !== 'navigate'; if (fresh) { const f = () => { fresh = false; }; setTimeout(f, 1500); ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(k => addEventListener(k, f, { once: true, passive: true, capture: true })); }
  const read = () => { const b = story.getBoundingClientRect(); goal = cl(-b.top / travel); if (fresh) { now = goal; pace = 0; } leaving = -b.top > travel + 2; if (b.bottom < 74) { cancelAnimationFrame(raf); raf = 0; pace = 0; if (now !== goal) { now = goal; render(now); } clear(); return; } if (now === goal) render(now); else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  // a keyboard that shrinks the page, or turning the phone, changes how long the story is. Whatever the visitor was looking at stays put, and the box they are typing in stays in sight
  // positions come from the layout, because the panel may be in the middle of popping in
  let spot = { p: 0 }; const topOf = e => { let y = -scrollY; for (; e; e = e.offsetParent) y += e.offsetTop; return y; }, mark = () => { const y = scrollY, o = story.offsetTop + travel; if (y <= o + 2) { spot = { p: Math.min(1, y / o) }; return; } for (const e of [$('faq'), $('tips'), $('panel')]) { const top = topOf(e); if (top < innerHeight * .5 || e.id === 'panel') { spot = { e, top }; return; } } };
  const hold = () => { const w = vw, h = vh; size(); if (w === vw && h === vh) return; const go = y => scrollTo({ top: y, behavior: 'instant' }), f = document.activeElement;
    const o = story.offsetTop + travel; go(spot.e ? scrollY + topOf(spot.e) - spot.top : o * spot.p);
    if (f && f.matches('#form input,#form textarea')) { if (scrollY < o) go(o); const y = topOf(f), b = y + f.offsetHeight; if (y < 104 || b > innerHeight - 10) go(Math.max(o, scrollY + (y + b) / 2 - (74 + innerHeight) / 2)); }
    mark(); };
  if (still) { root.classList.add('still'); now = goal = 1; size(); addEventListener('resize', hold); addEventListener('scroll', mark, { passive: true }); const s = () => { if (story.getBoundingClientRect().bottom < 74) clear(); else render(1); }; addEventListener('scroll', s, { passive: true }); } else { size(); read(); now = goal; render(now); addEventListener('scroll', () => { mark(); read(); }, { passive: true }); addEventListener('resize', () => { hold(); read(); }); mark(); }
  window.packScene = { limit, get travel() { return travel; }, get at() { return now; }, get settled() { return now === goal; }, render: p => { now = goal = p; render(p); } };
}
