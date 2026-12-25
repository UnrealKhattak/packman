/* The shop: a drawer that rises from the bottom, whatever part of the page is on screen. Any button with data-shop opens it, a link ending in #order too,
   and it comes up once by itself when the story has played. In it: the panel that adds and removes bags in the 3D scene, the order form and the receipt. */
{
  const $ = i => document.getElementById(i), Q = window.Parts, S = window.SHOP, still = matchMedia('(prefers-reduced-motion:reduce)');
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), r1 = n => Math.round(n * 10) / 10;
  const at = (x, y, s, g, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${g}</g>`;
  const box = $('box'), sheet = $('sheet'), inner = $('shop'), pile = window.packPile, has = n => typeof n === 'number' && n >= 0, rs = n => 'Rs ' + Number(n).toLocaleString('en-PK');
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
  const sets = () => Math.min(...Object.keys(SET).map(k => Math.floor(n[k] / SET[k]))), saved = (() => { const one = S.prices || {}, ks = Object.keys(SET); return has(S.price) && ks.every(k => has(one[KEY[k]])) ? ks.reduce((s, k) => s + SET[k] * one[KEY[k]], 0) - S.price : 0; })();
  const list = () => Object.keys(n).filter(k => n[k]).map(k => `${n[k]} ${NAME[k][+(n[k] > 1)]}`).join(', ');
  const tally = () => {
    rows.forEach(e => { const k = e.dataset.k, [a, b] = e.querySelectorAll('button'); e.querySelector('output').textContent = n[k]; a.disabled = !n[k]; b.disabled = n[k] >= MAX[k]; e.classList.toggle('none', !n[k]); });
    const bags = n.m + n.l + n.x, p = price(), any = bags + n.p > 0; $('total').textContent = !any ? 'Nothing yet' : p === null ? 'Price coming soon' : rs(p); $('many').textContent = any ? [bags && `${bags} bag${bags > 1 ? 's' : ''}`, n.p && `${n.p} pump${n.p > 1 ? 's' : ''}`].filter(Boolean).join(' + ') : 'Add a bag to start'; $('buy').disabled = !any; $('again').hidden = Object.keys(SET).every(k => n[k] === SET[k]);
    const s = sets(); $('fee').textContent = any && p !== null && has(S.delivery) ? (S.delivery ? `+ ${rs(S.delivery)} delivery` : 'Free delivery') : ''; $('save').hidden = !(s && saved > 0); $('save').textContent = `Set saves ${rs(s * saved)}`; $('again').textContent = !s && saved > 0 ? `Get the set, save ${rs(saved)}` : 'Back to the set';
    const sum = [[list(), p === null ? 'Price coming soon' : rs(p)], ['Delivery', has(S.delivery) ? (S.delivery ? rs(S.delivery) : 'Free') : 'Confirmed by phone']]; if (p !== null && has(S.delivery)) sum.push(['Pay on delivery', rs(p + S.delivery), 1]);
    $('sum').replaceChildren(...sum.flatMap(([a, b, t]) => [['dt', a], ['dd', b]].map(([q, v]) => { const e = document.createElement(q); e.textContent = v; if (t) e.className = 't'; return e; })));
  };
  rows.forEach(e => { const p = (S.prices || {})[KEY[e.dataset.k]]; if (has(p)) { const t = document.createElement('em'); t.textContent = rs(p); const i = e.querySelector('i'); if (i.textContent) i.append(' · '); i.append(t); } });
  const change = o => { Object.assign(n, o); tally(); keep(); pile.set({ ...n }); };
  rows.forEach(e => { const k = e.dataset.k; e.querySelectorAll('button').forEach(b => { b.onclick = () => { const by = +b.dataset.by; change({ [k]: cl(n[k] + by, 0, MAX[k]) }); if (b.disabled) e.querySelector(`button[data-by="${-by}"]`).focus({ preventScroll: true }); cheer(n.m + n.l + n.x + n.p === 0 ? 'Bhookha hoon!' : by > 0 ? ['Aur!', 'Mazaydaar!', 'Aur lao!'][(n[k] + k.charCodeAt(0)) % 3] : 'Arey!'); }; }); e.onpointerenter = q => { if (q.pointerType === 'mouse') pile.hot(k); }; e.onpointerleave = () => pile.hot(''); });
  $('again').onclick = () => { change(SET); $('buy').focus({ preventScroll: true }); }; const buy = $('buy'); ['pointerenter', 'focus'].forEach(k => buy.addEventListener(k, () => pile.hungry(true))); ['pointerleave', 'blur'].forEach(k => buy.addEventListener(k, () => pile.hungry(false)));
  // bags and details survive a refresh, in this tab only; they are cleared once the order is placed
  const FIELDS = ['name', 'phone', 'address', 'city', 'note'], keep = () => { try { sessionStorage.setItem('order', JSON.stringify({ n, f: Object.fromEntries(FIELDS.map(k => [k, $(k).value])) })); } catch {} }, drop = () => { try { sessionStorage.removeItem('order'); } catch {} };
  const calm = still.matches ? 'auto' : 'smooth'; let shown = 'pick'; const lift = () => inner.scrollTo({ top: 0, behavior: calm }), part = (id, focus) => { shown = id; ['pick', 'form', 'done'].forEach(k => { $(k).hidden = k !== id; }); inner.dataset.part = id; if (focus) $(focus).focus({ preventScroll: true }); lift(); };

  // ---------- the drawer ----------
  const root = document.documentElement, behind = [...document.querySelectorAll('.skip,header,main,footer')]; let up = false, came = false, from = null, gone = false, again = false, placed = false;
  const depth = () => (history.state || {}).d || 0, rise = quick => {
    if (up) return; up = came = true; from = document.activeElement; if (shown === 'done' && placed) restart(true); sheet.classList.toggle('quick', !!quick); root.classList.add('shopping'); behind.forEach(e => { e.inert = true; }); inner.scrollTop = 0; hum('rise');
    $(shown + '-h').focus({ preventScroll: true }); pile.show(true);
  }, sink = () => {
    if (!up) return; up = false; sheet.classList.remove('quick'); root.classList.remove('shopping'); behind.forEach(e => { e.inert = false; }); pile.show(false); bubble.classList.remove('pop'); if (from && from !== document.body && from.isConnected) from.focus({ preventScroll: true }); else document.activeElement.blur(); if (window.packMates) packMates.wake();
  };
  // it is a step in the browser's history as well, so the phone's back button closes it instead of leaving the site
  const openShop = quick => { if (up) return; if (gone) { again = true; return; } if (shown === 'form') part('pick'); history.pushState({ part: shown === 'done' && !placed ? 'done' : 'pick', d: 1 }, ''); rise(quick); };
  const shutShop = () => { if (!up || send.disabled) return; hum('back'); const d = depth(); sink(); if (d) { gone = true; history.go(-d); } else if (step()) history.replaceState(null, ''); };
  document.querySelectorAll('[data-shop]').forEach(b => { b.addEventListener('click', () => { hum('order'); openShop(); }); }); $('shut').onclick = $('veil').onclick = shutShop;
  addEventListener('keydown', e => { if (!up || e.defaultPrevented) return; if (e.key === 'Escape') shutShop(); else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key) && inner.scrollHeight <= inner.clientHeight + 1 && !e.target.closest('input,textarea')) e.preventDefault(); });
  // nothing done in the drawer may move the page behind it
  const fixed = e => { if (up && e.cancelable && !e.ctrlKey && !(e.touches && e.touches.length > 1) && (!inner.contains(e.target) || inner.scrollHeight <= inner.clientHeight + 1) && !e.target.closest('textarea')) e.preventDefault(); }; [sheet, $('veil')].forEach(q => ['wheel', 'touchmove'].forEach(k => q.addEventListener(k, fixed, { passive: false })));
  // the 3D scene stands still beside the panel, so turning the wheel over it scrolls the panel
  $('gallery').addEventListener('wheel', e => { if (!e.ctrlKey) inner.scrollTop += e.deltaY * [1, 34, 500][e.deltaMode]; }, { passive: true });
  // pull the bar down to close it
  { const bar = $('bar'); let y0 = 0, dy = 0, t0 = 0, held = false; bar.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; held = true; y0 = e.clientY; dy = 0; t0 = performance.now(); bar.setPointerCapture(e.pointerId); sheet.classList.add('held'); });
    bar.addEventListener('pointermove', e => { if (!held) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; });
    ['pointerup', 'pointercancel'].forEach(k => bar.addEventListener(k, () => { if (!held) return; held = false; sheet.classList.remove('held'); void sheet.offsetWidth; sheet.style.transform = ''; if (k === 'pointerup' && (dy > 120 || (dy > 30 && dy / (performance.now() - t0) > .5))) shutShop(); })); }
  // a phone keyboard covers part of the drawer: leave room under the form for it, and keep the box being typed in where it can be seen
  { const vv = window.visualViewport, seek = () => { if (!up) return; const kb = vv && vv.scale < 1.02 ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0; inner.style.setProperty('--kb', (kb > 80 ? Math.round(kb) : 0) + 'px'); const f = document.activeElement; if (!f || !f.matches('#form input,#form textarea')) return; const r = f.getBoundingClientRect(), a = inner.getBoundingClientRect().top + 34, b = innerHeight - (kb > 80 ? kb : 0) - 12; if (r.top < a || r.bottom > b) inner.scrollTop += (r.top + r.bottom - a - b) / 2; }; addEventListener('resize', seek); if (vv) vv.addEventListener('resize', seek); }

  // the form is a step of its own in the browser's history, so the phone's back button returns to the bags instead of leaving the shop
  const step = () => (history.state || {}).part, toForm = () => { part('form', 'form-h'); cheer('Kahan bhejoon?'); }, toPick = () => { part('pick'); buy.focus({ preventScroll: true }); };
  buy.onclick = () => { hum('order'); history.replaceState({ part: 'pick', d: depth() }, ''); history.pushState({ part: 'form', d: depth() + 1 }, ''); toForm(); };
  $('back').onclick = () => { hum('back'); toPick(); if (step() === 'form') history.back(); };
  addEventListener('popstate', e => { if (gone) { gone = false; if (again) { again = false; openShop(); } return; } const p = (e.state || {}).part; if (send.disabled) return; if (!p) return sink(); if (!up) { if (shown === 'form') part('pick'); rise(); }
    if (p === 'form' && shown === 'pick' && !buy.disabled) toForm(); else if (p === 'pick' && shown === 'form') toPick(); else if (p === 'pick' && shown === 'done') restart(); });

  // ---------- the order ----------
  const form = $('form'), status = $('status'), phone = v => { let d = v.replace(/[\u06F0-\u06F9\u0660-\u0669]/g, c => c.charCodeAt(0) & 15).replace(/\D/g, ''); if (d.startsWith('0092')) d = d.slice(4); else if (d.startsWith('92') && d.length === 12) d = d.slice(2); if (d.length === 10 && d[0] === '3') d = '0' + d; return /^03\d{9}$/.test(d) ? d : ''; };
  // what the receipt lists: whole sets at the set price, then every extra on its own line
  const BAG = { m: ['Medium bag', '70 × 50 cm'], l: ['Large bag', '80 × 60 cm'], x: ['Extra large bag', '100 × 80 cm'], p: ['Hand pump', ''] };
  const bill = () => { const one = S.prices || {}, s = has(S.price) ? sets() : 0, out = s ? [[s, 'Packman set', `${s > 1 ? 'Each has ' : ''}${Object.keys(SET).map(k => `${SET[k]} ${NAME[k][0]}`).join(', ')}`, s * S.price]] : []; Object.keys(SET).forEach(k => { const c = n[k] - s * SET[k], p = one[KEY[k]]; if (c) out.push([c, BAG[k][0], [BAG[k][1], c > 1 && has(p) && rs(p) + ' each'].filter(Boolean).join(', '), has(p) ? c * p : null]); }); return out; };
  const put = (id, list) => $(id).replaceChildren(...list.map(([a, b, c]) => { const w = document.createElement('div'); if (c) w.className = c; [['dt', a], ['dd', b]].forEach(([q, v]) => { const e = document.createElement(q); e.textContent = v; w.append(e); }); return w; }));
  const receipt = (o, tag) => {
    $('done-tag').textContent = tag; $('done-nr').textContent = o.number; $('done-when').textContent = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
    $('done-items').replaceChildren(...bill().map(([c, name, sub, sum]) => { const r = document.createElement('tr'), [a, b, d] = [0, 1, 2].map(() => r.appendChild(document.createElement('td'))); a.textContent = c; b.textContent = name; if (sub) { const q = document.createElement('small'); q.textContent = sub; b.append(q); } d.textContent = sum === null ? 'To confirm' : rs(sum); return r; }));
    const p = price(), s = sets(); put('done-sum', [['Subtotal', p === null ? 'To confirm' : rs(p)], ['Delivery', has(S.delivery) ? (S.delivery ? rs(S.delivery) : 'Free') : 'To confirm'], ['Cash on delivery', o.total === null ? 'To confirm' : rs(o.total), 'all'], ...(s && saved > 0 && p !== null ? [['You saved with the set', rs(s * saved), 'less']] : [])]);
    put('done-to', [['Name', o.name], ['Mobile', nice(o.phone)], ['Address', o.address], ['City', o.city], ...(o.note ? [['Note', o.note]] : [])]);
  };
  const nice = d => d.slice(0, 4) + ' ' + d.slice(4);
  const rules = { name: v => v.length < 3 && 'Enter your full name.', phone: v => !phone(v) && 'Enter an 11-digit mobile number that starts with 03.', address: v => v.length < 10 && 'Add the house, street and area so the rider can find you.', city: v => v.length < 2 && 'Enter your city.' };
  const check = k => { const m = rules[k]($(k).value.trim()) || ''; $(k + '-e').textContent = m; $(k).setAttribute('aria-invalid', !!m); $(k).setAttribute('aria-describedby', k + '-e'); return !m; };
  Object.keys(rules).forEach(k => { $(k).onblur = () => $(k).value && check(k); $(k).oninput = () => $(k).getAttribute('aria-invalid') === 'true' && check(k); });
  $('phone').addEventListener('blur', () => { const d = phone($('phone').value); if (d) $('phone').value = nice(d); }); form.addEventListener('input', keep);
  const send = $('send'), sample = $('sample'), busy = t => { send.disabled = $('back').disabled = sample.disabled = !!t; send.textContent = t || 'Place order'; };
  // every order gets a number of its own; trying again after a failure sends the same one, so whoever receives the orders can spot a repeat
  const WAIT = 15000; let ref = ''; const number = () => ref ||= 'PM-' + [...crypto.getRandomValues(new Uint8Array(5))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  const waLink = t => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`;
  // demo mode: one click fills the form with made-up details and plays the whole order through, without sending anything
  let trial = false; sample.hidden = !S.sample; sample.onclick = async () => {
    if (sample.disabled) return; busy('Place order'); for (const [k, v] of [['name', 'Sample Customer'], ['phone', '0300 0000000'], ['address', 'House 12, Street 4, Model Town'], ['city', 'Lahore']]) { if (!$(k).value.trim() || !check(k)) { $(k).value = v; check(k); hum('type'); } if (!still.matches) await new Promise(r => setTimeout(r, 170)); }
    busy(); trial = true; form.requestSubmit(send);
  };
  form.onsubmit = async ev => {
    ev.preventDefault(); const demo = trial || (S.sample && !S.orderEndpoint && !S.whatsapp); trial = false; status.textContent = ''; const bad = Object.keys(rules).filter(k => !check(k)); if (bad.length) { hum('refuse'); return $(bad[0]).focus(); }
    const p = price(), wa = $('done-wa'), o = { number: number(), items: Object.fromEntries(Object.keys(n).map(k => [KEY[k], n[k]])), name: $('name').value.trim(), phone: phone($('phone').value), city: $('city').value.trim(), address: $('address').value.trim(), note: $('note').value.trim(), payment: 'Cash on delivery', total: p !== null && has(S.delivery) ? p + S.delivery : null }; let said, title = 'Sab kha gaya.', open2 = '', tag = 'Order placed'; wa.hidden = true;
    if (demo) { said = `We’ll call ${nice(o.phone).replace(' ', '\u00a0')} to confirm before it ships.`; tag = 'Sample order'; }
    else if (S.orderEndpoint) {
      busy('Sending…'); pile.hungry(true);
      let r = null, late; try { r = await Promise.race([fetch(S.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }), new Promise((_, no) => { late = setTimeout(no, WAIT); })]); } catch {} clearTimeout(late);
      if (!r || !r.ok) { busy(); pile.hungry(false); hum('refuse'); status.textContent = r ? 'That didn’t go through, so nothing was ordered. Please try again.' : 'We couldn’t confirm that your order arrived. Check your connection and press Place order again. We call before anything ships.'; return; }
      said = `We’ll call ${nice(o.phone).replace(' ', '\u00a0')} to confirm before it ships.`; if (S.whatsapp) { open2 = waLink(`About Packman order ${o.number}: `); wa.textContent = 'Ask us on WhatsApp'; }
    } else if (S.whatsapp) {
      const t = `New Packman order ${o.number}\n${list()}\nName: ${o.name}\nPhone: ${o.phone}\nCity: ${o.city}\nAddress: ${o.address}${o.note ? '\nNote: ' + o.note : ''}${o.total !== null ? '\nTotal with delivery: ' + rs(o.total) : ''}\nCash on delivery`;
      open2 = waLink(t); open(open2, '_blank', 'noopener'); title = 'Bas ek step baaki.'; tag = 'Not sent yet'; said = 'Press send in WhatsApp to place your order. If it didn’t open, use the button below.'; wa.textContent = 'Open WhatsApp';
    } else { said = 'Online ordering isn’t switched on yet, so this order was not sent.'; tag = 'Not sent'; title = 'Abhi nahi.'; }
    // Packman eats what was ordered, then the panel says what happened
    busy('Packing…'); cheer('Mera!'); lift(); await pile.chomp(); pile.hungry(false); busy(); $('done-h').textContent = title; if (open2) { wa.href = open2; wa.hidden = false; }
    receipt(o, tag); $('done-t').textContent = said; $('done-n').hidden = !demo;
    // a WhatsApp order isn't placed until they press send there, so nothing they typed is thrown away yet
    placed = title === 'Sab kha gaya.'; if (placed) { form.reset(); drop(); } history.replaceState({ part: 'done', d: depth() }, ''); ref = ''; part('done', 'done-h'); setTimeout(() => hum('done'), 260);
  };
  const restart = quiet => { placed = false; if (quiet !== true) hum('order'); form.reset(); drop(); Object.assign(n, SET); tally(); bubble.classList.remove('pop'); pile.reset({ ...n }); part('pick', 'pick-h'); }; $('more').onclick = restart;

  // back after a refresh: the same bags and details, on the same step
  let old = null; try { old = JSON.parse(sessionStorage.getItem('order')); } catch {}
  if (old && old.n) { Object.keys(n).forEach(k => { if (Number.isInteger(old.n[k])) n[k] = cl(old.n[k], 0, MAX[k]); }); FIELDS.forEach(k => { $(k).value = (old.f || {})[k] || ''; }); }
  if (step() === 'form' && Object.values(n).some(Boolean)) part('form'); else if (step()) history.replaceState({ part: 'pick', d: depth() }, '');
  if (has(S.price)) $('offer').textContent = `Five vacuum bags and a hand pump, ${rs(S.price)}.`;
  tally(); pile.set({ ...n }); if (step()) rise(true); else if (location.hash === '#order') { history.replaceState(null, '', location.pathname + location.search); openShop(true); }
  let soon = 0; window.packShop = { get count() { return { ...n }; }, get up() { return up; }, cheer, open: openShop, shut: shutShop, arrive() { if (came || soon) return; soon = setTimeout(() => { soon = 0; if (!came && packScene.at === 1 && !packScroll.trip) openShop(); }, 420); } };
}
