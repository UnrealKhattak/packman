/* The shop page that Packman turns into: the side panel that adds and removes bags in the 3D scene, the order form, the two fold-outs and the practice bag. */
{
  const $ = i => document.getElementById(i), P = window.Packman, W = window.Wear, Q = window.Parts, C = P.C, S = window.SHOP, still = matchMedia('(prefers-reduced-motion:reduce)');
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), ez = t => t * t * (3 - 2 * t), hump = t => Math.sin(cl(t) * Math.PI), r1 = n => Math.round(n * 10) / 10;
  const at = (x, y, s, g, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${g}</g>`;
  // run fn(0..1) over ms; resolves at the end. Visitors who ask for less motion get the end state at once
  const play = (ms, fn) => new Promise(done => { if (still.matches) { fn(1); return done(); } const t0 = performance.now(), f = t => { const k = cl((t - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });

  const A = (e, k, v) => e.setAttribute(k, v), box = $('box'), end = $('end'), pile = window.packPile, has = n => typeof n === 'number' && n >= 0, rs = n => 'Rs ' + Number(n).toLocaleString('en-PK');
  // without WebGL the scene is a drawing
  if (pile.flat) $('flat').innerHTML = [[1, 108, ['BRgw', 'wrbY', 'gybr']], [.8, 96, ['gwYrb', 'bRwg']], [.8, 96, ['Brwy', 'wgbR']], [.7, 90, ['yRgw', 'wbrY']], [.7, 90, ['bwGr', 'yRbw']]].map(([f, h, q], i, a) => at(300, 562 - a.slice(0, i).reduce((s, b) => s + b[1] - 5, 0), 1, Q.packed(440 * f, h, q))).join('') + at(645, 540, 1.12, Q.pump({ solid: 1 }));
  // Packman's speech bubble hangs next to his head
  const bubble = $('bubble'); let bubbleT = 0; pile.onframe = ([x, y], mode) => { const w = bubble.offsetWidth; bubble.classList.toggle('under', mode === 'full'); bubble.style.translate = mode === 'full' ? `${r1((box.clientWidth - w) / 2)}px ${r1(Math.max(10, y - 96))}px` : `${r1(cl(x - w - 6, 10, box.clientWidth - w - 10))}px ${r1(Math.max(12, y - 4))}px`; };
  function cheer(t, keep) { clearTimeout(bubbleT); bubble.textContent = t; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); if (window.packSound) packSound.voice(t); if (!keep) bubbleT = setTimeout(() => bubble.classList.remove('pop'), 2400); }

  const hum = (...a) => { if (window.packSound) packSound.cue(...a); };
  // ---------- the side panel ----------
  const SET = { m: 2, l: 2, x: 1, p: 1 }, MAX = { m: 9, l: 9, x: 9, p: 2 }, NAME = { m: ['medium', 'medium'], l: ['large', 'large'], x: ['extra large', 'extra large'], p: ['hand pump', 'hand pumps'] }, KEY = { m: 'medium', l: 'large', x: 'extraLarge', p: 'pump' }, rows = [...document.querySelectorAll('.rows li')], n = { ...SET };
  // the set price when it is exactly the set (or several of them), otherwise the single prices, otherwise nothing
  const price = () => { const k = n.x, sets = k > 0 && Object.keys(SET).every(q => n[q] === SET[q] * k); if (sets && has(S.price)) return S.price * k; const one = S.prices || {}; return Object.keys(n).every(q => !n[q] || has(one[KEY[q]])) ? Object.keys(n).reduce((s, q) => s + n[q] * (one[KEY[q]] || 0), 0) : null; };
  const list = () => Object.keys(n).filter(k => n[k]).map(k => `${n[k]} ${NAME[k][+(n[k] > 1)]}`).join(', ');
  const tally = () => {
    rows.forEach(e => { const k = e.dataset.k, [a, b] = e.querySelectorAll('button'); e.querySelector('output').textContent = n[k]; a.disabled = !n[k]; b.disabled = n[k] >= MAX[k]; e.classList.toggle('none', !n[k]); });
    const bags = n.m + n.l + n.x, p = price(), any = bags + n.p > 0; $('total').textContent = !any ? 'Nothing yet' : p === null ? 'Price coming soon' : rs(p); $('many').textContent = any ? [bags && `${bags} bag${bags > 1 ? 's' : ''}`, n.p && `${n.p} pump${n.p > 1 ? 's' : ''}`].filter(Boolean).join(' + ') : 'Add a bag to start'; $('buy').disabled = !any; $('again').hidden = Object.keys(SET).every(k => n[k] === SET[k]);
    const sum = [[list(), p === null ? 'Price coming soon' : rs(p)], ['Delivery', has(S.delivery) ? (S.delivery ? rs(S.delivery) : 'Free') : 'Confirmed by phone']]; if (p !== null && has(S.delivery)) sum.push(['Pay on delivery', rs(p + S.delivery), 1]);
    $('sum').replaceChildren(...sum.flatMap(([a, b, t]) => [['dt', a], ['dd', b]].map(([q, v]) => { const e = document.createElement(q); e.textContent = v; if (t) e.className = 't'; return e; })));
  };
  const change = o => { trying(false); Object.assign(n, o); tally(); pile.set({ ...n }); };
  rows.forEach(e => { const k = e.dataset.k; e.querySelectorAll('button').forEach(b => { b.onclick = () => { const by = +b.dataset.by; change({ [k]: cl(n[k] + by, 0, MAX[k]) }); if (b.disabled) e.querySelector(`button[data-by="${-by}"]`).focus({ preventScroll: true }); cheer(n.m + n.l + n.x + n.p === 0 ? 'Bhookha hoon!' : by > 0 ? ['Aur!', 'Mazaydaar!', 'Aur lao!'][(n[k] + k.charCodeAt(0)) % 3] : 'Arey!'); }; }); e.onpointerenter = q => { if (q.pointerType === 'mouse') pile.hot(k); }; e.onpointerleave = () => pile.hot(''); });
  $('again').onclick = () => { change(SET); $('buy').focus({ preventScroll: true }); }; const buy = $('buy'); ['pointerenter', 'focus'].forEach(k => buy.addEventListener(k, () => pile.hungry(true))); ['pointerleave', 'blur'].forEach(k => buy.addEventListener(k, () => pile.hungry(false)));
  const calm = still.matches ? 'auto' : 'smooth', part = (id, focus) => { ['pick', 'form', 'done'].forEach(k => { $(k).hidden = k !== id; }); end.dataset.part = id; if (focus) $(focus).focus({ preventScroll: true }); const y = $('top').offsetTop + packScene.travel; if (Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: calm }); };
  buy.onclick = () => { hum('order'); trying(false); part('form', 'form-h'); cheer('Kahan bhejoon?'); }; $('back').onclick = () => { hum('back'); part('pick'); buy.focus({ preventScroll: true }); };

  // ---------- the order ----------
  const form = $('form'), status = $('status'), phone = v => { let d = v.replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); if (d.length === 10 && d[0] === '3') d = '0' + d; return /^03\d{9}$/.test(d) ? d : ''; };
  const rules = { name: v => v.length < 3 && 'Enter your full name.', phone: v => !phone(v) && 'Enter an 11-digit mobile number that starts with 03.', address: v => v.length < 10 && 'Add the house, street and area so the rider can find you.', city: v => v.length < 2 && 'Enter your city.' };
  const check = k => { const m = rules[k]($(k).value.trim()) || ''; $(k + '-e').textContent = m; $(k).setAttribute('aria-invalid', !!m); $(k).setAttribute('aria-describedby', k + '-e'); return !m; };
  Object.keys(rules).forEach(k => { $(k).onblur = () => $(k).value && check(k); $(k).oninput = () => $(k).getAttribute('aria-invalid') === 'true' && check(k); });
  const send = $('send'), sample = $('sample'), busy = t => { send.disabled = $('back').disabled = sample.disabled = !!t; send.textContent = t || 'Place order'; };
  // demo mode: one click fills the form with made-up details and plays the whole order through, without sending anything
  let trial = false; sample.hidden = !S.sample; sample.onclick = async () => {
    if (sample.disabled) return; busy('Place order'); for (const [k, v] of [['name', 'Sample Customer'], ['phone', '0300 0000000'], ['address', 'House 12, Street 4, Model Town'], ['city', 'Lahore']]) { if (!$(k).value.trim() || !check(k)) { $(k).value = v; check(k); hum('type'); } if (!still.matches) await new Promise(r => setTimeout(r, 170)); }
    busy(); trial = true; form.requestSubmit(send);
  };
  form.onsubmit = async ev => {
    ev.preventDefault(); const demo = trial || (S.sample && !S.orderEndpoint && !S.whatsapp); trial = false; status.textContent = ''; const bad = Object.keys(rules).filter(k => !check(k)); if (bad.length) { hum('refuse'); return $(bad[0]).focus(); }
    const p = price(), o = { items: Object.fromEntries(Object.keys(n).map(k => [KEY[k], n[k]])), name: $('name').value.trim(), phone: phone($('phone').value), city: $('city').value.trim(), address: $('address').value.trim(), note: $('note').value.trim(), payment: 'Cash on delivery', total: p !== null && has(S.delivery) ? p + S.delivery : null }; let said;
    if (demo) said = 'Order placed. We’ll call you to confirm before it ships.';
    else if (S.orderEndpoint) {
      busy('Sending…'); pile.hungry(true);
      try { const r = await fetch(S.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); if (!r.ok) throw 0; said = 'Order received. We’ll call you to confirm before it ships.'; }
      catch { busy(); pile.hungry(false); hum('refuse'); status.textContent = 'That didn’t go through, so nothing was ordered. Check your connection and try again.'; return; }
    } else if (S.whatsapp) {
      const t = `New Packman order\n${list()}\nName: ${o.name}\nPhone: ${o.phone}\nCity: ${o.city}\nAddress: ${o.address}${o.note ? '\nNote: ' + o.note : ''}\nCash on delivery`;
      open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); said = 'WhatsApp is opening with your order. Press send there to place it.';
    } else said = 'Online ordering isn’t switched on yet, so this order was not sent.';
    // Packman eats what was ordered, then the panel says what happened
    busy('Packing…'); cheer('Mera!'); scrollTo({ top: $('top').offsetTop + packScene.travel, behavior: calm }); await pile.chomp(); pile.hungry(false); busy(); form.reset(); $('done-t').textContent = said; $('done-n').hidden = !demo; $('done-sum').replaceChildren(...[...$('sum').children].map(e => e.cloneNode(true))); part('done', 'done-h'); cheer('Burp.', true); hum('burp'); setTimeout(() => hum('done'), 620);
  };
  $('more').onclick = () => { hum('order'); Object.assign(n, SET); tally(); bubble.classList.remove('pop'); pile.reset({ ...n }); part('pick'); buy.focus({ preventScroll: true }); };

  // ---------- fold-outs: each closes with its own little zip ----------
  // an opened fold-out that ends below the screen is scrolled into view, its button never goes above the header
  const bring = f => { const r = f.getBoundingClientRect(), up = small.matches ? r.top - 92 : Math.min(r.top - 92, box.getBoundingClientRect().top - 84), d = up < -4 ? up : Math.min(r.bottom + 18 - innerHeight, r.top - 92); if (Math.abs(d) > 4) scrollBy({ top: d, behavior: still.matches ? 'auto' : 'smooth' }); };
  const folds = [...document.querySelectorAll('.fold')], open = (f, on) => { f.classList.toggle('unfold', on); f.querySelector('button').setAttribute('aria-expanded', on); };
  folds.forEach(f => { f.querySelector('button').onclick = () => { const on = !f.classList.contains('unfold'); hum('fold', on); folds.forEach(o => open(o, o === f && on)); if (f.id === 'how') trying(on, true); else trying(false); if (on) setTimeout(() => bring(f), still.matches ? 0 : 420); }; });

  // ---------- try it: fill, zip and pump a bag ----------
  const tryBox = $('try'), art = $('try-art'), act = $('try-act'), steps = [...document.querySelectorAll('.steps li')], BW = 420, FULL = 330, FLAT = 112, X0 = 300, Y0 = 486;
  // piece, start x y tilt, place in the bag x y tilt, tone, slab x width row
  const IT = [['razai', [], 90, 120, -12, -92, 52, 3, 'r', -110, 200, 0], ['pillow', [], 560, 150, 10, 88, 52, -4, 'w', 104, 190, 0], ['hoodie', [], 210, 80, 8, -104, 142, -8, 'g', -140, 130, 1], ['jacket', [], 470, 70, -8, 92, 140, 8, 'y', 134, 140, 1], ['jeans', [], 335, 95, 12, -6, 140, 4, 'b', -2, 136, 1], ['kurta', [], 48, 200, -14, -84, 226, 10, 'w', -134, 120, 2], ['tee', [C.blue, 'var(--blue-d)'], 596, 270, 14, 14, 222, -8, 'r', -18, 104, 2], ['beanie', [], 575, 410, 10, 104, 226, 12, 'b', 82, 88, 2], ['sock', [C.yellow, '#fff', C.shade], 38, 380, -18, 150, 160, 24, 'y', 160, 62, 2]];
  const film = 'fill="#fff" stroke-linejoin="round"'; art.innerHTML = `<ellipse cx="${X0}" cy="${Y0 + 3}" rx="225" ry="11" fill="#000" opacity=".13"/><g transform="translate(${X0},${Y0})"><path id="t-back" ${film} fill-opacity=".6"/><path id="t-tb" fill="none" stroke="var(--blue-d)" stroke-width="13" stroke-linecap="round"/></g><g id="t-cl">${IT.map(([k, c]) => `<g><g>${W[k](...c)}</g><g></g></g>`).join('')}</g><g transform="translate(${X0},${Y0})"><path id="t-front" ${film} stroke="#fff" stroke-width="7"/><path id="t-cr" fill="#fff"/><g id="t-v">${Q.valve(30)}</g><path id="t-tf" fill="none" stroke="var(--blue-d)" stroke-width="13" stroke-linecap="round"/><path id="t-tt" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="6 8"/><g id="t-sl">${Q.slider(0, 0, .74)}</g><g id="t-p">${Q.pump({ id: 't-' })}</g></g><g id="t-air"></g>`;
  let had = 0;
  const T = {}; art.querySelectorAll('[id^=t-]').forEach(e => T[e.id.slice(2)] = e); const items = [...T.cl.children], lay = (FLAT - 30) / 3; IT.forEach((q, i) => { items[i].children[1].innerHTML = Q.slab(q[10], lay + 5, ...Q.TONES[q[8]], q[0], i); });
  const smooth = p => { const n = p.length, k = .17; let d = `M${r1(p[0][0])} ${r1(p[0][1])}`; for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; d += `C${r1(b[0] + (c[0] - a[0]) * k)} ${r1(b[1] + (c[1] - a[1]) * k)} ${r1(c[0] - (e[0] - b[0]) * k)} ${r1(c[1] - (e[1] - b[1]) * k)} ${r1(c[0])} ${r1(c[1])}`; } return d + 'Z'; };
  const v = { fill: 0, zip: 0, air: 1, up: 0, pump: 0, pull: 0 }, VX = 78; let step = 0, strokes = 0, acting = false;
  function draw() {
    if (window.packSound) { packSound.flow('try', { zip: v.zip, up: v.up, air: v.air }); const k = IT.filter((_, i) => v.fill >= i * .07 + .36).length; if (k > had && acting) hum('puff', k); had = k; }
    const H = mix(FLAT, FULL, v.air), c = 1 - v.air, L = -BW / 2, sag = x => c * (Math.sin(x * 9.2) * 7 + 5) + v.pull * 16 * Math.exp(-(((x - .68) / .16) ** 2)) - v.fill * 5 * hump(x) * v.air, lip = x => x <= v.zip ? 0 : 25 * (1 - v.zip * .4) * hump((x - v.zip) / (1 - v.zip || 1)), top = (x, q) => [L + 6 + (BW - 12) * x, -H + sag(x) + q * lip(x)], SY = [.12, .34, .58, .8], IN = [30, 10, 28, 12], puff = [-6, -17, -19, -10];
    const side = (s, q) => SY.map((t, i) => [s * (BW / 2 - mix(puff[i] * mix(.4, 1, v.fill), IN[(i + (s > 0 ? 1 : 0)) % 4] * cl(H / FULL * 1.7, .5, 1), c)), -H * (1 - t)]), shape = q => smooth([...Array.from({ length: 11 }, (_, i) => top(i / 10, q)), ...side(1), [BW / 2 - 34, 0], [0, 0], [-BW / 2 + 34, 0], ...side(-1).reverse()]);
    A(T.back, 'd', shape(-1)); A(T.front, 'd', shape(1)); A(T.front, 'fill-opacity', r1(mix(.3, .04, c) * 100) / 100);
    const run = (a, b, q) => Array.from({ length: 21 }, (_, i) => { const m = top(mix(a, b, i / 20), q); return (i ? 'L' : 'M') + r1(m[0]) + ' ' + r1(m[1]); }).join(''); A(T.tb, 'd', v.zip < .98 ? run(v.zip, 1, -1) : ''); A(T.tf, 'd', run(0, 1, 1)); A(T.tt, 'd', run(.01, .99, 1) + (v.zip < .98 ? run(Math.max(v.zip, .01), .99, -1) : ''));
    const u = mix(.03, .97, v.zip), m = top(u, 0); A(T.sl, 'transform', `translate(${r1(m[0])},${r1(m[1])}) rotate(${r1(Math.atan2(sag(u + .03) - sag(u - .03), .06 * BW) * 57.3)})`);
    const vy = -H * mix(.52, .48, c); A(T.v, 'transform', `translate(${VX},${r1(vy)})`); A(T.cr, 'd', c > .02 ? [[-162, 175], [-122, 95], [-60, 80], [-18, 92], [32, 84], [118, 100], [164, 185]].map(([a, r]) => Q.crease(VX, vy, a, 30, 32 + (c * .8 + v.pull * .4) * r * .8, 5, cl(H / FULL * 1.25, .45, 1))).join('') : ''); A(T.cr, 'opacity', r1(cl(c * 2) * 80) / 100);
    T.p.style.display = v.pump > 0 ? '' : 'none'; A(T.p, 'transform', `translate(${r1(VX + (1 - v.pump) * 60)},${r1(vy + 6 - (1 - v.pump) * 330)}) rotate(${r1((1 - v.pump) * 18)}) scale(.62)`); A(T.piston, 'transform', `translate(0,${r1(-v.up * Q.TRAVEL)})`);
    items.forEach((e, i) => {
      const [k, , x0, y0, r0, bx, by, br, , sx, , row] = IT[i], f = seg(v.fill, i * .07, i * .07 + .42), t = ez(f), d = ez(seg(c, .22, .85)), h = by / 260, x1 = X0 + bx, y1 = Y0 - mix(by, 52 + h * (H - 104), c) - v.fill * 0;
      let x, y, r, s = 1; if (f < 1) { const lx = X0 + bx * .55, ly = Y0 - H - 46, q = 1 - t; x = q * q * x0 + 2 * q * t * lx + t * t * x1; y = q * q * y0 + 2 * q * t * (ly - 30) + t * t * y1; r = mix(r0, br, t) + hump(t) * 30; s = mix(.86, 1, t); } else { x = mix(x1, X0 + sx, d); y = mix(y1, Y0 - 13 - lay * (row + .5), d); r = mix(br, 0, d); }
      // in front of the bag until it is over the mouth, inside it after that
      const home = f < .55 ? T.air : T.cl; if (e.parentNode !== home) home.insertBefore(e, items.slice(i + 1).find(n => n.parentNode === home) || null);
      if (v.pull && f === 1) { const dx = X0 + VX - x, dy = Y0 + vy - y, n = Math.hypot(dx, dy) || 1; x += dx / n * 9 * v.pull; y += dy / n * 9 * v.pull; }
      A(e, 'transform', `translate(${r1(x)},${r1(y)}) rotate(${r1(r)})`); const a = e.children[0], b = e.children[1], ga = 1 - seg(d, .6, .95), gb = seg(d, .3, .7); a.style.display = ga ? '' : 'none'; b.style.display = gb ? '' : 'none'; a.style.opacity = ga; b.style.opacity = gb; A(a, 'transform', `scale(${r1(s * mix(1, IT[i][10] / 130, d) * 100) / 100},${r1(s * mix(1, lay / 118, d) * 100) / 100})`);
    });
  }
  const LABEL = ['Put the clothes in', 'Zip it shut', 'Pump', 'Do it again'], to = (o, ms, e = ez) => { const from = { ...v }; return play(ms, k => { for (const n in o) v[n] = mix(from[n], o[n], e(k)); draw(); }); };
  const show = () => { act.textContent = step === 2 && strokes ? ['', 'Pump again', 'One more'][strokes] : LABEL[step]; steps.forEach((e, i) => { const b = e.querySelector('button'); i === step ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); e.classList.toggle('did', i < step); }); art.classList.toggle('can-zip', step === 1); };
  const START = [{ fill: 0, zip: 0, air: 1, up: 0, pump: 0, pull: 0 }, { fill: 1, zip: 0, air: 1, up: 0, pump: 0, pull: 0 }, { fill: 1, zip: 1, air: 1, up: 0, pump: 1, pull: 0 }, { fill: 1, zip: 1, air: 0, up: 0, pump: 0, pull: 0 }];
  const jump = async n => { if (acting) return; acting = true; step = n; strokes = 0; show(); await to(START[n], 420); acting = false; };
  const shut = async () => { await to({ zip: 1 }, 700 * (1 - v.zip) + 80); step = 2; show(); await to({ pump: 1 }, 380); hum('cup'); };
  async function next() {
    if (acting) return; acting = true;
    if (step === 0) { await to({ fill: 1 }, 1250, t => t); step = 1; } else if (step === 1) await shut();
    else if (step === 2) { const a = [.52, .2, 0][strokes]; await to({ up: 1, pull: 1, air: a }, 460, t => t * t * (1.7 - .7 * t)); if (strokes === 2) hum('seals'); hum('huff'); await to({ up: 0, pull: 0 }, 260); strokes++; if (strokes > 2) { hum('away'); await to({ pump: 0 }, 360); step = 3; strokes = 0; cheer('Sab flat.'); } else cheer(['', 'Aur!', 'Aur!'][strokes]); }
    else { step = 0; strokes = 0; await to(START[0], 700); }
    acting = false; show();
  }
  act.onclick = next; steps.forEach((e, i) => { e.querySelector('button').onclick = () => { if (!box.classList.contains('trying') && !small.matches) trying(true); jump(i); if (small.matches) tryBox.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }; });
  // the slider can be dragged along the zip; a tap anywhere on the drawing does the next thing
  const spot = e => { const m = art.getScreenCTM().inverse(); return new DOMPoint(e.clientX, e.clientY).matrixTransform(m); }; let zipDrag = false, moved = false;
  art.addEventListener('pointerdown', e => { moved = false; if (step === 1 && !acting) { const q = spot(e); if (Math.abs(q.x - (X0 - BW / 2 + BW * mix(.03, .97, v.zip))) < 46 && Math.abs(q.y - (Y0 - FULL)) < 60) { zipDrag = true; art.setPointerCapture(e.pointerId); } } });
  art.addEventListener('pointermove', e => { if (!zipDrag) return; const z = cl((spot(e).x - (X0 - BW / 2)) / BW); if (Math.abs(z - v.zip) > .01) { moved = true; v.zip = z; draw(); } if (z > .94) { zipDrag = false; acting = true; shut().then(() => { acting = false; show(); }); } });
  ['pointerup', 'pointercancel'].forEach(k => art.addEventListener(k, () => { zipDrag = false; })); art.onclick = () => { if (!moved) next(); moved = false; };
  // on wide screens the bag takes over the big box, on phones it sits right above the steps
  const small = matchMedia('(max-aspect-ratio:1/1)'), place = () => { (small.matches ? $('try-here') : box).append(tryBox); tryBox.hidden = !small.matches && !box.classList.contains('trying'); };
  function trying(on, fresh) { if (!on && !box.classList.contains('trying') && !fresh) { place(); return; } if (!on && $('how').classList.contains('unfold') && !small.matches) open($('how'), false); box.classList.toggle('trying', on && !small.matches); packPile.show(!(on && !small.matches) && end.classList.contains('on')); place(); if (on && fresh) { Object.assign(v, START[0]); step = strokes = 0; show(); draw(); } }
  small.addEventListener('change', () => trying($('how').classList.contains('unfold'))); draw(); show(); place();

  tally(); pile.set({ ...n }); if (end.classList.contains('on')) pile.show(true);
  window.packShop = { next, jump, get step() { return step; }, get busy() { return acting; }, get bag() { return { ...v }; }, get count() { return { ...n }; }, cheer };
}
