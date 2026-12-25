/* Packman outside the shop. It is the same suitcase as in the shop, in three other moods:
   at the end of the story his face is the whole screen, under "Things I don't eat" he keeps his zip shut and refuses what is thrown at him,
   and in the footer he sleeps on the name until someone comes near.
   One loop drives all three. It only runs while one of them is on screen and the shop drawer is closed. */
{
  const $ = i => document.getElementById(i), P = window.Packman, W = window.Wear, C = P.C, still = matchMedia('(prefers-reduced-motion:reduce)'), root = document.documentElement;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => cl((t - a) / (b - a)), ez = t => t * t * (3 - 2 * t), hump = t => Math.sin(cl(t) * Math.PI), r1 = n => Math.round(n * 10) / 10, r3 = n => Math.round(n * 1e3) / 1e3, h = n => Math.round(n * 50) / 50;
  const hum = (...a) => { if (window.packSound) packSound.cue(...a); }, A = (e, o) => { for (const k in o) if (e['_' + k] !== o[k]) { e['_' + k] = o[k]; e.setAttribute(k, o[k]); } };
  // ---------- one Packman: x y are his feet in pixels, s his size ----------
  const man = (g, fixed) => {
    const m = { x: 0, y: 0, s: 1, tilt: 0, sq: 0, lid: .46, lx: 0, ly: 0, smile: 1, puff: 0, turn: 0, air: 0, wink: 3, awake: 1 }; let was = '';
    m.go = (o, k, dt) => { const q = still.matches ? 1 : 1 - Math.exp(-dt * k); for (const n in o) m[n] += (o[n] - m[n]) * q; };
    m.paint = dt => {
      if ((m.wink -= dt) < -.15) m.wink = 2.4 + Math.random() * 3; const lift = cl(-m.ly) * .32, o = { ...fixed, slide: 0, lid: h(m.wink < 0 && m.awake > .5 ? 1 : cl(m.lid - lift * m.awake)), look: h(cl(m.lx, -1, 1)), lookY: h(cl(m.ly, -1, 1) * .8), smile: h(m.smile), puff: h(m.puff), turn: h(m.turn) }, key = JSON.stringify(o);
      if (key !== was) { was = key; g.innerHTML = P.draw(o); } A(g, { transform: `translate(${r1(m.x)},${r1(m.y)}) rotate(${r1(m.tilt)}) scale(${r3(m.s * (1 + m.sq * .5))},${r3(m.s * (1 - m.sq))})` });
    };
    return m;
  };
  // where the visitor's mouse or finger is
  const hand = { x: 0, y: 0, t: -1e9 }; addEventListener('pointermove', e => { hand.x = e.clientX; hand.y = e.clientY; hand.t = performance.now(); }, { passive: true });
  const eyes = (svg, m, up) => { const r = svg.getBoundingClientRect(), k = 300 * Math.max(.6, m.s); return [cl((hand.x - r.left - m.x) / k, -1, 1), cl((hand.y - r.top - m.y + up * m.s) / k, -1, 1)]; }, lately = ms => performance.now() - hand.t < ms;
  const speak = (b, t, ms = 1500) => { clearTimeout(b._t); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (ms) b._t = setTimeout(() => b.classList.remove('pop'), ms); }, hang = (b, x, y, w) => { b.style.translate = `${r1(cl(x - b.offsetWidth - 14, 8, w - b.offsetWidth - 8))}px ${r1(Math.max(8, y))}px`; };
  const scenes = [], scene = (svg, m, layout, step) => { const q = { svg, m, on: false, W: 0, H: 0, step }; q.size = () => { const w = svg.clientWidth, z = svg.clientHeight; if (w === q.W && z === q.H) return; q.W = w; q.H = z; svg.setAttribute('viewBox', `0 0 ${w} ${z}`); layout(w, z); }; scenes.push(q); new IntersectionObserver(e => { q.on = e.at(-1).isIntersecting; wake(); }).observe(svg); return q; };

  // ---------- the end of the story: his face is the page ----------
  {
    const svg = $('face'), fin = $('fin'); svg.innerHTML = '<g></g>'; const m = man(svg.firstChild, { bare: 1 }); let t = 0;
    const q = scene(svg, m, (w, z) => { const tall = w < z, top = tall ? svg.nextElementSibling.offsetTop - 14 : 0; m.s = tall ? Math.min(w * .92 / 264, (top - 84) / 236) : Math.min(w * .52 / 224, z * .74 / 224); m.x = tall ? w / 2 + 6 * m.s : w * .70; m.y0 = (tall ? (84 + top) / 2 : z * .53) + 146 * m.s; m.y = m.y0; }, dt => { t += dt; const [x, y] = lately(5000) ? eyes(svg, m, 180) : [Math.sin(t * .7) * .7, .25]; m.go({ lx: x, ly: y, smile: 1 + Math.sin(t * 1.4) * .05 }, 9, dt); m.y = m.y0 + Math.sin(t * 1.4) * 5; });
    Object.defineProperty(q, 'live', { get: () => fin.classList.contains('on') });
  }

  // ---------- things he doesn't eat ----------
  {
    const drops = (n, o = '') => Array.from({ length: n }, (_, i) => `<path ${o} d="M0 -13Q11 2 0 9Q-11 2 0 -13Z" fill="var(--mid-l)" transform="translate(${[-44, 4, 42, -20, 26][i]},${[62, 78, 58, 88, 92][i]}) scale(${[1, 1.25, .9, .8, .7][i]})"/>`).join('');
    const THINGS = [
      `<path d="M-24 -40Q-34 -78 0 -78T24 -40" fill="none" stroke="${C.deep}" stroke-width="17"/><path d="M-44 -42H44Q52 -42 54 -34L70 50Q72 62 60 62H-60Q-72 62 -70 50L-54 -34Q-52 -42 -44 -42Z" fill="${C.deep}"/><text y="33" text-anchor="middle" font-family="Gabarito,Arial Black,sans-serif" font-weight="900" font-size="52" fill="#fff">KG</text>`,
      `<g>${W.tee('var(--cloth)', 'var(--cloth-d)')}<path d="M-30 58V34Q-20 20 -8 34T14 34T34 28V58Z" fill="var(--main-d)"/></g>${drops(3)}`,
      W.jacket('#A4623A', '#844A28', C.deep),
      `<g transform="rotate(45)"><path d="M0 -44V86" stroke="var(--deep)" stroke-width="8" stroke-linecap="round"/><path d="M0 40V88" stroke="var(--deep)" stroke-width="4"/><circle cy="-52" r="26" fill="var(--body)"/><circle cx="-8" cy="-60" r="7" fill="#fff" opacity=".8"/></g>`
    ], SAYS = ['Bhaari hai!', 'Geela hai!', 'Chamra? Nahi!', 'Chubhega!'], LONG = [3.1, 3.1, 3.2, 2.7];
    const svg = $('refuse'), box = $('no-s'), bub = $('no-b'), rows = [...$('nos').children]; rows.forEach((e, i) => { e.firstElementChild.innerHTML = THINGS[i]; });
    svg.innerHTML = `<ellipse fill="var(--deep)" opacity=".22"/><ellipse fill="var(--light)" opacity=".75"/><g></g><ellipse fill="var(--deep)" opacity=".18"/><g></g><path fill="#fff"/>`;
    const [shade, wet, body, low, it, splash] = svg.children, m = man(body, { trim: 'var(--main)' }); let floor = 0, home = 0, k = 1, w = 0, z = 0, t = 0, idle = 1, now = -1, next = 0, seen = 0, asked = false, hit = {}, wob = 0;
    const start = (i, by) => { if (now === i && t < LONG[i] - .5) return; now = i; next = (i + 1) % 4; t = 0; hit = {}; asked = by; it.innerHTML = THINGS[i]; it.style.display = 'none'; rows.forEach((e, j) => e.classList.toggle('on', j === i)); wake(); }, once = (n, f) => { if (!hit[n]) { hit[n] = 1; f(); } };
    const show = (x, y, r = 0, sx = 1, sy = sx, a = 1) => { it.style.display = ''; A(it, { transform: `translate(${r1(x)},${r1(y)}) rotate(${r1(r)}) scale(${r3(k * sx)},${r3(k * sy)})`, opacity: r3(a) }); const f = cl(1 - (floor - y) / (z * .8)); A(low, { cx: r1(x), cy: r1(floor + 5 * k), rx: r1(66 * k * f), ry: r1(9 * k), opacity: r3(.2 * f * a) }); }, no = (i, x) => { m.sq = .09; m.x += x * m.s; speak(bub, SAYS[i], 1500); if (asked) hum('refuse'); };
    const q = scene(svg, m, (a, b) => { w = a; z = b; floor = z * (w < z * .9 ? .93 : .9); m.s = Math.min(z * .72 / 345, w * (w < z * .9 ? .47 : .52) / 330); k = m.s * .92; home = w * .59; m.y = floor; if (!seen) m.x = w + 220 * m.s; if (still.matches) m.x = home; }, dt => {
      if (!w) return; seen += dt; let want = { tilt: 0, lid: .42, smile: .3, puff: 0 }, lx = Math.sin(seen * .8) * .6, ly = 0, turn = 0, hop = 0, x = home; if (lately(4000)) [lx, ly] = eyes(svg, m, 180);
      m.sq *= Math.exp(-dt * 9); A(wet, { opacity: 0 }); A(splash, { d: '' });
      // he hops in from the right the first time
      if (seen < 1.1) { const e = seg(seen, .1, 1); m.x = mix(w + 220 * m.s, home, e); hop = hump(e * 2 % 1 || (e >= 1 ? 1 : 0)) * 40; lx = -1; if (e >= 1) once('in', () => { m.sq = .12; }); }
      else if (now < 0) { if (!still.matches && (idle -= dt) < 0) start(next); }
      else {
        t += dt; const i = now, cx = home - 6 * m.s, cy = floor - 112 * m.s, x0 = -90 * k, end = seg(t, LONG[i] - .45, LONG[i]);
        if (i < 2) { // the weight and the wet shirt bounce off his shut zip and drop to the floor
          const T = .72, u = seg(t, 0, T), v = t - T, G = [2600, 1500][i] * m.s, lie = floor - [58, 20][i] * k, dx = [-262, -285][i] * m.s, fall = [.62, .85][i], g = cl(v / fall), vy = (lie - cy) / fall - G * fall / 2;
          if (v < 0) show(mix(x0, cx, u), mix(z * .30, cy, u * u) - hump(u) * z * .12, mix(-50, 8, u)); else { const s = i ? ez(seg(g, .6, 1)) : 0; show(cx + dx * g, g < 1 ? cy + vy * v + G * v * v / 2 : lie, mix(8, i ? -6 : 0, ez(g)) - hump(g) * 60, 1 + s * .14, 1 - s * .58, 1 - end); }
          if (v < 0) { [lx, ly] = [mix(-1, -.3, u), mix(-.3, .8, u)]; want = { tilt: 5 * u, lid: .22, smile: -.1, puff: 0 }; }
          else {
            once('hit', () => no(i, 16)); lx = mix(-.7, -1, g); ly = .7; turn = Math.sin((v - .1) * 13) * Math.exp(-v * 1.3) * (v > .1); want = { tilt: i ? 7 : 3, lid: i ? .62 : .4, smile: -.32, puff: 0 };
            if (i) { const f = seg(v, 0, .5); if (f < 1) A(splash, { d: Array.from({ length: 11 }, (_, n) => { const a = -Math.PI * (n + .5) / 11, R = (60 + n * 37 % 60) * m.s * (.3 + f * 1.5), r = r1(9 * k * (1 - f)); return `M${r1(cx + Math.cos(a) * R - r)} ${r1(cy + Math.sin(a) * R + f * f * 120 * m.s)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }).join('') }); const p = ez(seg(v, fall, fall + .7)); A(wet, { cx: r1(cx + dx), cy: r1(floor + 2), rx: r1(112 * k * p), ry: r1(13 * k * p), opacity: r3(.8 * (1 - end) * (p > 0)) }); }
            // it hits the floor so hard that he bounces
            else if (g >= 1) { once('thud', () => { m.sq = .1; if (asked) hum('thump'); }); const b = seg(v - fall, 0, .38); hop = hump(b) * 34; if (b >= 1) once('back', () => { m.sq = .1; }); }
          }
        } else if (i === 2) { // the jacket hangs about in front of him; he turns up his nose until it goes away
          const a = ez(seg(t, 0, .85)), b = ez(seg(t, 2.2, 3.1)), X = cx - 235 * m.s; show(mix(mix(x0, X, a), x0, b), floor - 175 * m.s - hump(a) * 60 * m.s + Math.sin(t * 3) * 6 * m.s, mix(-18, 0, a) + Math.sin(t * 9) * 7 * hump(seg(t, .9, 2.1)) - b * 14, 1); const off = ez(seg(t, .8, 1.1)) * (1 - ez(seg(t, 2.35, 2.7)));
          lx = mix(-1, 1, off); ly = mix(0, -.75, off); turn = off * .9; want = { tilt: 7 * off, lid: mix(.25, .5, off), smile: mix(.1, -.3, off), puff: 0 }; if (t > .95) once('say', () => no(2, 6));
        } else { // the pin shoots along the floor and he jumps it
          const u = seg(t, .28, 1.2), j = seg(t, .36, 1.12); if (t < 1.25) show(mix(x0, w + 120 * k, u), floor - 30 * k, -135 + Math.sin(t * 40) * 2); else { it.style.display = 'none'; A(low, { opacity: 0 }); }
          hop = hump(j) * 128; if (j > 0) once('jump', () => { speak(bub, SAYS[3], 1500); if (asked) hum('jump'); }); if (j >= 1) once('land', () => { m.sq = .15; if (asked) hum('thump'); }); lx = u < .75 ? mix(-1, .2, u / .75) : 1; ly = .9 - .6 * seg(t, 1.2, 1.6); want = { tilt: j < 1 ? -hump(j) * 5 : 0, lid: t < 1.5 ? 0 : .42, smile: t < 1.4 ? -.3 : .5, puff: 0 };
        }
        if (t > LONG[i]) { now = -1; idle = asked ? 2.4 : .7; asked = false; it.style.display = 'none'; A(low, { opacity: 0 }); rows.forEach(e => e.classList.remove('on')); }
      }
      if (seen >= 1.1) m.go({ x }, 9, dt); m.go(want, 10, dt); m.go({ lx, ly }, 13, dt); m.turn += (turn - m.turn) * (1 - Math.exp(-dt * 24)); m.y = floor - hop * m.s; const a = cl(hop / 130);
      A(shade, { cx: r1(m.x), cy: r1(floor + 2), rx: r1(150 * m.s * (1 - a * .35)), ry: r1(15 * m.s), opacity: r3(.24 - a * .1) }); hang(bub, m.x - 90 * m.s, m.y - 330 * m.s, w);
    });
    if (still.matches) q.calm = () => { it.style.display = 'none'; m.smile = -.3; m.lx = -.9; seen = 2; };
    rows.forEach((e, i) => { e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse' && !still.matches && seen > 1) start(i, true); }); e.addEventListener('click', () => { if (!still.matches) start(i, true); }); }); svg.addEventListener('click', () => { if (!still.matches) start(now < 0 ? next : (now + 1) % 4, true); });
  }

  // ---------- the footer: full, asleep on his own name ----------
  {
    const svg = $('sleep'), bub = $('bed-b'); svg.innerHTML = `<g></g><g fill="#fff" font-family="Gabarito,Arial Black,sans-serif" font-weight="900">${'<text>z</text>'.repeat(3)}</g><rect class="hit" fill="transparent"/>`; const [body, zs, pad] = svg.children, m = man(body, { trim: 'var(--blue)' }), btn = document.querySelector('.foot [data-shop]'); let w = 0, z = 0, t = 0, up = 0, hold = 0, hop = 9, near = false; m.awake = 0; m.lid = 1; m.smile = .7;
    scene(svg, m, (a, b) => { w = a; z = b; m.s = Math.min(z * .97 / 345, w * .4 / 330); m.x = w * .765; m.y = z + 3 * m.s; A(pad, { x: r1(m.x - 175 * m.s), y: r1(m.y - 340 * m.s), width: r1(350 * m.s), height: r1(340 * m.s) }); }, dt => {
      if (!w) return; t += dt; hop += dt; const r = svg.getBoundingClientRect(), close = lately(6000) && matchMedia('(hover:hover)').matches && Math.hypot(hand.x - r.left - m.x, hand.y - r.top - m.y + 160 * m.s) < 270 * m.s; hold -= dt; const awake = close || near || hold > 0;
      if (awake && !up) { up = 1; hop = 0; speak(bub, 'Phir bhook lagi!', 0); } if (!awake && up) { up = 0; bub.classList.remove('pop'); }
      m.awake += (up - m.awake) * (1 - Math.exp(-dt * 12)); const q = m.awake, [x, y] = lately(6000) ? eyes(svg, m, 180) : [0, .3], breath = Math.sin(t * 1.7);
      m.go({ lid: mix(1, .28, up), lx: up ? x : 0, ly: up ? y : 0, tilt: up ? 0 : -4 + breath * .7, puff: up ? 0 : .34 + breath * .22, smile: up ? 1 : .7 }, up ? 12 : 4, dt); const j = seg(hop, 0, .4); m.y = z + 3 * m.s - hump(j) * 46 * m.s; m.sq = hop < .4 ? 0 : .12 * Math.exp(-(hop - .4) * 9) - (1 - q) * breath * .012;
      [...zs.children].forEach((e, i) => { const f = (t / 3.4 + i / 3) % 1; A(e, { transform: `translate(${r1(m.x - (96 + f * 90 + Math.sin(f * 7 + i) * 9) * m.s)},${r1(m.y - (292 + f * 112) * m.s)}) rotate(${r1(-12 + Math.sin(f * 6) * 10)})`, 'font-size': r1((26 + f * 46) * m.s), opacity: r3(Math.min(f * 5, (1 - f) * 2.4, 1) * (1 - q)) }); }); hang(bub, m.x - 100 * m.s, m.y - 300 * m.s, w);
    });
    ['pointerenter', 'focus'].forEach(k => btn.addEventListener(k, () => { near = true; wake(); })); ['pointerleave', 'blur'].forEach(k => btn.addEventListener(k, () => { near = false; })); pad.addEventListener('click', () => { hold = 1.2; wake(); hum('order'); setTimeout(() => packShop.open(), still.matches ? 0 : up ? 0 : 480); });
  }

  // ---------- the loop ----------
  let raf = 0, last = 0;
  const live = q => q.on && (!('live' in q) || q.live), paint = dt => scenes.forEach(q => { if (!live(q)) return; q.size(); if (q.calm) q.calm(); q.step(dt); q.m.paint(dt); });
  const loop = n => { const dt = cl(n - last, 1, 40) / 1000; last = n; raf = 0; paint(dt); if (!still.matches && !root.classList.contains('shopping') && scenes.some(live)) raf = requestAnimationFrame(loop); };
  function wake() { if (!raf && !root.classList.contains('shopping')) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  addEventListener('resize', wake); window.packMates = { wake };
}
