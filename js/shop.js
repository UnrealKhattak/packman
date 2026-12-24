/* The shop page that Packman turns into: the side panel that adds and removes bags in the 3D scene and the order form. */
{
  const $ = i => document.getElementById(i), Q = window.Parts, S = window.SHOP, still = matchMedia('(prefers-reduced-motion:reduce)');
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), r1 = n => Math.round(n * 10) / 10;
  const at = (x, y, s, g, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${g}</g>`;
  const box = $('box'), end = $('end'), pile = window.packPile, has = n => typeof n === 'number' && n >= 0, rs = n => 'Rs ' + Number(n).toLocaleString('en-PK');
  // without WebGL the scene is a drawing
  if (pile.flat) $('flat').innerHTML = [[1, 108, ['BRgw', 'wrbY', 'gybr']], [.8, 96, ['gwYrb', 'bRwg']], [.8, 96, ['Brwy', 'wgbR']], [.7, 90, ['yRgw', 'wbrY']], [.7, 90, ['bwGr', 'yRbw']]].map(([f, h, q], i, a) => at(300, 562 - a.slice(0, i).reduce((s, b) => s + b[1] - 5, 0), 1, Q.packed(440 * f, h, q))).join('') + at(645, 540, 1.12, Q.pump({ solid: 1 }));
  // Packman's speech bubble hangs next to his head
  const bubble = $('bubble'); let bubbleT = 0; pile.onframe = ([x, y], mode) => { const w = bubble.offsetWidth; bubble.classList.toggle('under', mode === 'full'); bubble.style.translate = mode === 'full' ? `${r1((box.clientWidth - w) / 2)}px ${r1(Math.max(10, y - 96))}px` : `${r1(cl(x - w - 6, 10, box.clientWidth - w - 10))}px ${r1(Math.max(12, y - 4))}px`; };
  function cheer(t, keep) { clearTimeout(bubbleT); bubble.textContent = t; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); if (!keep) bubbleT = setTimeout(() => bubble.classList.remove('pop'), 2400); }

  const hum = (...a) => { if (window.packSound) packSound.cue(...a); };
  // ---------- the side panel ----------
  const SET = { m: 2, l: 2, x: 1, p: 1 }, MAX = { m: 9, l: 9, x: 9, p: 2 }, NAME = { m: ['medium', 'medium'], l: ['large', 'large'], x: ['extra large', 'extra large'], p: ['hand pump', 'hand pumps'] }, KEY = { m: 'medium', l: 'large', x: 'extraLarge', p: 'pump' }, rows = [...document.querySelectorAll('.rows li')], n = { ...SET };
  // as many whole sets as fit at the set price, the rest at the single prices; nothing if a price is missing
  const price = () => { const ks = Object.keys(SET), sets = has(S.price) ? Math.min(...ks.map(q => Math.floor(n[q] / SET[q]))) : 0, one = S.prices || {}, left = ks.map(q => [n[q] - sets * SET[q], one[KEY[q]]]); return left.every(([c, p]) => !c || has(p)) ? left.reduce((s, [c, p]) => s + (c ? c * p : 0), sets * (S.price || 0)) : null; };
  const list = () => Object.keys(n).filter(k => n[k]).map(k => `${n[k]} ${NAME[k][+(n[k] > 1)]}`).join(', ');
  const tally = () => {
    rows.forEach(e => { const k = e.dataset.k, [a, b] = e.querySelectorAll('button'); e.querySelector('output').textContent = n[k]; a.disabled = !n[k]; b.disabled = n[k] >= MAX[k]; e.classList.toggle('none', !n[k]); });
    const bags = n.m + n.l + n.x, p = price(), any = bags + n.p > 0; $('total').textContent = !any ? 'Nothing yet' : p === null ? 'Price coming soon' : rs(p); $('many').textContent = any ? [bags && `${bags} bag${bags > 1 ? 's' : ''}`, n.p && `${n.p} pump${n.p > 1 ? 's' : ''}`].filter(Boolean).join(' + ') : 'Add a bag to start'; $('buy').disabled = !any; $('again').hidden = Object.keys(SET).every(k => n[k] === SET[k]);
    const sum = [[list(), p === null ? 'Price coming soon' : rs(p)], ['Delivery', has(S.delivery) ? (S.delivery ? rs(S.delivery) : 'Free') : 'Confirmed by phone']]; if (p !== null && has(S.delivery)) sum.push(['Pay on delivery', rs(p + S.delivery), 1]);
    $('sum').replaceChildren(...sum.flatMap(([a, b, t]) => [['dt', a], ['dd', b]].map(([q, v]) => { const e = document.createElement(q); e.textContent = v; if (t) e.className = 't'; return e; })));
  };
  rows.forEach(e => { const p = (S.prices || {})[KEY[e.dataset.k]]; if (has(p)) { const t = document.createElement('em'); t.textContent = rs(p); const i = e.querySelector('i'); if (i.textContent) i.append(' · '); i.append(t); } });
  const change = o => { Object.assign(n, o); tally(); pile.set({ ...n }); };
  rows.forEach(e => { const k = e.dataset.k; e.querySelectorAll('button').forEach(b => { b.onclick = () => { const by = +b.dataset.by; change({ [k]: cl(n[k] + by, 0, MAX[k]) }); if (b.disabled) e.querySelector(`button[data-by="${-by}"]`).focus({ preventScroll: true }); cheer(n.m + n.l + n.x + n.p === 0 ? 'Bhookha hoon!' : by > 0 ? ['Aur!', 'Mazaydaar!', 'Aur lao!'][(n[k] + k.charCodeAt(0)) % 3] : 'Arey!'); }; }); e.onpointerenter = q => { if (q.pointerType === 'mouse') pile.hot(k); }; e.onpointerleave = () => pile.hot(''); });
  $('again').onclick = () => { change(SET); $('buy').focus({ preventScroll: true }); }; const buy = $('buy'); ['pointerenter', 'focus'].forEach(k => buy.addEventListener(k, () => pile.hungry(true))); ['pointerleave', 'blur'].forEach(k => buy.addEventListener(k, () => pile.hungry(false)));
  const calm = still.matches ? 'auto' : 'smooth', part = (id, focus) => { ['pick', 'form', 'done'].forEach(k => { $(k).hidden = k !== id; }); end.dataset.part = id; if (focus) $(focus).focus({ preventScroll: true }); const y = $('top').offsetTop + packScene.travel; if (Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: calm }); };
  buy.onclick = () => { hum('order'); part('form', 'form-h'); cheer('Kahan bhejoon?'); }; $('back').onclick = () => { hum('back'); part('pick'); buy.focus({ preventScroll: true }); };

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
    busy('Packing…'); cheer('Mera!'); scrollTo({ top: $('top').offsetTop + packScene.travel, behavior: calm }); await pile.chomp(); pile.hungry(false); busy(); form.reset(); $('done-t').textContent = said; $('done-n').hidden = !demo; $('done-sum').replaceChildren(...[...$('sum').children].map(e => e.cloneNode(true))); part('done', 'done-h'); cheer('Burp.', true); hum('burp'); setTimeout(() => hum('done'), 1250);
  };
  $('more').onclick = () => { hum('order'); Object.assign(n, SET); tally(); bubble.classList.remove('pop'); pile.reset({ ...n }); part('pick'); buy.focus({ preventScroll: true }); };

  tally(); pile.set({ ...n }); if (end.classList.contains('on')) pile.show(true);
  window.packShop = { get count() { return { ...n }; }, cheer };
}
