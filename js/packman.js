/* Packman, the hungry suitcase. One drawing, every pose. Works in browsers and Node.
   draw(options) -> SVG group centred on x=0, wheels on y=0, about 340 tall and 320 wide. */
(function (root) {
  // on the page he wears the brand colours from style.css
  const C = typeof document !== 'undefined' ? { green: 'var(--main)', deep: 'var(--deep)', yellow: 'var(--body)', shade: 'var(--shade)', blue: 'var(--blue)', mint: 'var(--light)', white: '#FFFFFF' } : { green: '#0B4A3A', deep: '#0B3B30', yellow: '#FFC61A', shade: '#EFA900', blue: '#4FA3FF', mint: '#D9F0E3', white: '#FFFFFF' };
  const f = n => String(Math.round(n * 10) / 10); let uid = 0;
  const mix = (a, b, t) => a + (b - a) * t;
  function draw(o = {}) {
    const q = Object.assign({ w: 320, h: 262, open: 0, lid: .46, look: .3, lookY: .15, smile: 1, slide: 1, joy: 0, puff: 0, trim: C.blue, body: C.yellow, shade: C.shade, ink: C.deep, teeth: C.white, eye: C.white, tongue: C.shade, tab: C.blue, flat: 0, wide: 0, gape: 0, turn: 0, bare: 0 }, o);
    const { w, h } = q, B = -16, T = B - h - q.puff * 6, W = w / 2 + q.puff * 13, r = Math.min(58, h * .24) * (1 + q.puff * .5), id = 'pk' + (++uid), p = 0;
    const body = `M${f(-W + r)} ${f(T)}Q0 ${f(T - p * .7)} ${f(W - r)} ${f(T)}Q${f(W)} ${f(T)} ${f(W)} ${f(T + r)}Q${f(W + p)} ${f((T + B) / 2)} ${f(W)} ${f(B - r)}Q${f(W)} ${f(B)} ${f(W - r)} ${f(B)}Q0 ${f(B + p * .25)} ${f(-W + r)} ${f(B)}Q${f(-W)} ${f(B)} ${f(-W)} ${f(B - r)}Q${f(-W - p)} ${f((T + B) / 2)} ${f(-W)} ${f(T + r)}Q${f(-W)} ${f(T)} ${f(-W + r)} ${f(T)}Z`;
    const hh = 58 * Math.min(1, h / 200);
    // turn moves his face to one side, so he can shake his head; bare draws the face alone
    let s = q.bare ? '' : `<path d="M-54 ${f(T + 14)}V${f(T - hh + 26)}Q-54 ${f(T - hh)} -28 ${f(T - hh)}H28Q54 ${f(T - hh)} 54 ${f(T - hh + 26)}V${f(T + 14)}" fill="none" stroke="${q.trim}" stroke-width="22"/>` +
      [-1, 1].map(d => `<rect x="${f(d * W * .57 - 22)}" y="${f(B - 16)}" width="44" height="32" rx="13" fill="${q.trim}"/>`).join('') + `<path d="${body}" fill="${q.body}"/>`;
    if (!q.flat && !q.bare) s += `<clipPath id="${id}b"><path d="${body}"/></clipPath><path clip-path="url(#${id}b)" d="M${f(W * .6)} ${f(T - 20)}H${f(W + 30)}V${f(B + 10)}H${f(W * .6)}Q${f(W * .82)} ${f(mix(T, B, .72))} ${f(W * .82)} ${f(mix(T, B, .5))}T${f(W * .6)} ${f(T - 20)}Z" fill="${q.shade}"/>`;
    // eyes
    const er = Math.min(43, h * .165), ey = mix(T, B, .355 - q.open * .055), ex = -4 + q.turn * 38;
    [-1, 1].forEach((d, i) => {
      const x = ex + d * (er + 5);
      if (q.joy) { s += `<path d="M${f(x - er * .72)} ${f(ey + er * .3)}Q${f(x)} ${f(ey - er * .95)} ${f(x + er * .72)} ${f(ey + er * .3)}" fill="none" stroke="${q.ink}" stroke-width="17" stroke-linecap="round"/>`; return; }
      s += `<clipPath id="${id}${i}"><circle cx="${f(x)}" cy="${f(ey)}" r="${f(er)}"/></clipPath><g clip-path="url(#${id}${i})"><circle cx="${f(x)}" cy="${f(ey)}" r="${f(er)}" fill="${q.eye}"/><circle cx="${f(x + q.look * er * .55)}" cy="${f(ey + q.lookY * er * .6)}" r="${f(er * .5)}" fill="${q.pupil || q.ink}"/><rect x="${f(x - er - 2)}" y="${f(ey - er - 2)}" width="${f(er * 2 + 4)}" height="${f(er * 2 * q.lid + 2)}" fill="${q.flat ? q.body : q.shade}"/></g>`;
      if (q.flat && q.lid > .1) s += `<path d="M${f(x - er)} ${f(ey - er + 2 * er * q.lid)}H${f(x + er)}" stroke="${q.ink}" stroke-width="9" stroke-linecap="round"/>`;
    });
    if (q.mouth === 0) return `<g>${s}</g>`;
    // mouth
    const mw = W * mix(.64, .91, q.wide), my = mix(T, B, .635 - q.open * .025), mx = -4 + q.turn * 30;
    if (q.open > .03) {
      const d = q.open * h * .32, t = Math.min(16, d * .5), n = 9, tw = mw * 2 / n;
      const mouth = `M${f(mx - mw)} ${f(my)}H${f(mx + mw)}Q${f(mx + mw * .98)} ${f(my + d)} ${f(mx)} ${f(my + d)}T${f(mx - mw)} ${f(my)}Z`;
      s += `<clipPath id="${id}m"><path d="${mouth}"/></clipPath><path d="${mouth}" fill="${q.ink}" stroke="${q.ink}" stroke-width="12" stroke-linejoin="round"/><g clip-path="url(#${id}m)"><ellipse cx="${f(mx + 4)}" cy="${f(my + d * 1.02)}" rx="${f(mw * .5)}" ry="${f(d * .42)}" fill="${q.tongue}"/>` +
        Array.from({ length: n }, (_, i) => `<rect x="${f(mx - mw + tw * (i + .16))}" y="${f(my - 2)}" width="${f(tw * .68)}" height="${f(t + 2)}" rx="3" fill="${q.teeth}"/>`).join('') + '</g>';
    } else {
      const sg = 66 * q.smile * Math.min(1, h / 262), x1 = mx - mw, x2 = mx + mw, d = `M${f(x1)} ${f(my)}Q${f(mx)} ${f(my + sg * 2 * .82)} ${f(x2)} ${f(my)}`;
      const u = mix(.02, .975, q.slide), run = (e, a, b) => Array.from({ length: 25 }, (_, i) => { const t = mix(a, b, i / 24), k = Math.min(1, t / u); return `${f(mix(x1, x2, t))} ${f(my + 4 * t * (1 - t) * sg * .82 + e * q.gape * Math.min(1, u * 2) * Math.sin(Math.PI * k ** .6))}`; });
      // not zipped shut yet: the part the zip head has still to pass (left of it) stands a little open
      const lips = q.gape * u > .5 ? [`M${run(-1, 0, 1).join('L')}`, `M${run(1, 0, 1).join('L')}`] : [d]; if (lips[1]) s += `<path d="M${[...run(-1, 0, u), ...run(1, u, 0)].join('L')}Z" fill="${q.ink}"/>`;
      s += lips.map(d => `<path d="${d}" fill="none" stroke="${q.ink}" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + lips.map((d, i) => `<path d="${lips[1] ? 'M' + run(i ? 1 : -1, 0, i ? 1 : u).slice(2).join('L') : d}" fill="none" stroke="${q.teeth}" stroke-width="9" stroke-dasharray="8 9.5" stroke-dashoffset="-4"/>`).join('');
      const sx = mix(x1, x2, u), sy = my + 4 * u * (1 - u) * sg * .82, lean = Math.atan2(sg * 3.28 * (1 - 2 * u), x2 - x1) * 180 / Math.PI; // the zip head sits square to the track
      s += `<rect x="${f(sx - 12)}" y="${f(sy - 20)}" width="24" height="40" rx="9" fill="${q.tab}" stroke="${q.ink}" stroke-width="8" transform="rotate(${f(lean)} ${f(sx)} ${f(sy)})"/>`;
    }
    return `<g>${s}</g>`;
  }
  const poses = { grin: {}, hungry: { open: 1, lid: .4 }, bite: { open: .5, lid: .3, look: -.6 }, wow: { lid: 0, open: .62, look: 0, lookY: 0 }, stuffed: { puff: 1, lid: .62, look: 0, lookY: .4, smile: .55 }, happy: { joy: 1, smile: 1.1 }, side: { lid: .52, look: -.95, smile: .5 } };
  const api = { C, draw, poses, pose: (n, o) => draw(Object.assign({}, poses[n], o)) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Packman = api;
})(typeof window !== 'undefined' ? window : globalThis);
