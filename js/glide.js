/* Scrolling sets a speed, not a position. The wheel, a finger or the arrow keys push the page; it builds up, coasts and eases to a stop.
   Inside the story there is a top speed (packScene.limit), so however hard someone scrolls every scene plays through in order.
   The page comes to rest at the end of the story: what is left of that scroll is dropped. After .6 seconds a new one, or pushing on for a second, moves past it.
   The scroll bar, Home and End stay native, and so does touch below the story. Off when the visitor asks for less motion, and while the shop drawer is open. */
{
  const root = document.scrollingElement, story = document.getElementById('top'), still = matchMedia('(prefers-reduced-motion:reduce)'), cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const RAMP = .11, COAST = .45, SWIPE = .8, BELOW = 4.5; // seconds to pick up speed, seconds to lose it (wheel, finger), top speed below the story in screens a second
  let pos = 0, speed = 0, push = 0, coast = COAST, raf = 0, last = 0, trip = null, wrote = 0, hand = null, rest = -1e4, pushed = -1e4, tick = 0, jam = 0, kept = 0;
  const shop = () => document.documentElement.classList.contains('shopping');
  const end = () => root.scrollHeight - innerHeight, out = () => story.offsetTop + packScene.travel, put = y => { pos = y; scrollTo({ top: y, behavior: 'instant' }); wrote = root.scrollTop; };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; speed = push = 0; trip = null; };
  // top speed here, in pixels a second; it opens up over the first half screen after the story
  const most = () => { const o = out(), a = cl((pos - o) / (innerHeight * .5), 0, 1), s = packScene.limit(cl(pos / o, 0, 1)); return (s + (BELOW - s) * a * a * (3 - 2 * a)) * innerHeight * (pos < o ? cl(.35 + (o - pos) / (innerHeight * .4), .35, 1) : 1); };
  // around the landing at the end of the story: note how long the device freezes, so a freeze is not taken for the visitor pausing
  const watch = () => { const now = performance.now(); jam = Math.max(jam, now - tick); tick = now; if (now - rest < 4000) requestAnimationFrame(watch); };
  const frame = t => {
    // something else moved the page (scroll bar, focus, find in page): let it
    if (Math.abs(root.scrollTop - wrote) > 3 || shop()) return stop();
    const now = performance.now(); jam = Math.max(now - tick, jam * .8); tick = now;
    const dt = cl(t - last, 1, 50) / 1000; last = t; // a slow frame waits, it never skips ahead
    if (trip) { // a menu link: ease in, ease out
      const k = cl((t - trip.t0) / trip.ms, 0, 1), to = trip.to(); put(trip.from + (to - trip.from) * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2));
      if (k === 1) return stop();
    } else {
      const m = most(), held = hand && t - hand.t > 70; push = cl(push, -m, m); push *= Math.exp(-dt / (held ? .12 : coast)); push -= Math.sign(push) * Math.min(Math.abs(push), 30 * dt);
      const was = speed; speed = cl(push + (speed - push) * Math.exp(-dt / RAMP), -Math.max(m, Math.abs(was) - 6 * innerHeight * dt), Math.max(m, Math.abs(was) - 6 * innerHeight * dt));
      const y = pos + (was + speed) / 2 * dt, e = end(), o = out(); if (pos < o - .5 && y >= o - .5) { put(o); rest = performance.now(); jam = Math.max(jam, rest - tick); tick = rest; kept = 0; requestAnimationFrame(watch); return stop(); } put(cl(y, 0, e)); if (y < 0 || y > e || (Math.abs(push) < 3 && Math.abs(speed) < 3)) return stop();
    }
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf) { pos = wrote = root.scrollTop; last = tick = performance.now(); raf = requestAnimationFrame(frame); } };
  // add to the speed; turning round drops the old direction first, so it answers at once
  const shove = (px, c, ts) => { const now = performance.now(), since = ts - pushed, gap = since - Math.max(jam, now - tick); pushed = ts;
    if (px > 0 && (now - rest < 600 || (now - rest < 4000 && gap < 200 && (kept += cl(since, 0, 120)) < 1000))) { jam = 0; return; } rest = -1e4; if (trip) stop(); if (!raf) { pos = root.scrollTop; if (px > 0 ? pos >= end() - .5 : pos <= 0) return; } coast = c; if (push * px < 0) push = 0; push += px * 1.15 / c; const m = most(); push = cl(push, -m, m); go(); };
  const inner = (e, dy) => { for (let n = e.target; n && n !== document.body && n !== root; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true; return false; };
  addEventListener('wheel', e => {
    if (still.matches || shop() || e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    const dy = e.deltaY * [1, 34, innerHeight * .9][e.deltaMode]; if (inner(e, dy)) return;
    e.preventDefault(); shove(dy, COAST, e.timeStamp);
  }, { passive: false });
  // a press catches a gliding page. Inside the story a finger brakes it by resting, so flick after flick keeps one smooth speed
  ['touchstart', 'pointerdown'].forEach(k => addEventListener(k, e => { if (raf && !(!trip && (k === 'touchstart' || e.pointerType === 'touch') && story.contains(e.target))) stop(); }, { passive: true, capture: true }));
  // a finger inside the story. The browser's own flick is switched off there, or it would run past the top speed; pinch zoom and pull to refresh stay
  const head = document.querySelector('header'), zoomed = () => !!window.visualViewport && visualViewport.scale > 1.01;
  const grip = () => { const y = root.scrollTop, on = !still.matches && !zoomed(), a = !on ? '' : 'pinch-zoom', set = (e, v) => { if (e.dataset.grip === v) return; e.dataset.grip = v; e.style.touchAction = v.replace('pan-up ', ''); if (/pan-up/.test(v)) e.style.touchAction = v; }; set(story, on && y <= 0 ? 'pan-up ' + a : a); set(head, y < out() - 1 ? a : ''); };
  grip(); addEventListener('scroll', grip, { passive: true }); addEventListener('resize', grip); still.addEventListener('change', grip); if (window.visualViewport) visualViewport.addEventListener('resize', grip);
  [story, head].forEach(el => {
    el.addEventListener('touchstart', e => { hand = !still.matches && !shop() && !zoomed() && e.touches.length === 1 && (el === story || root.scrollTop < out() - 1) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), on: false } : null; }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (!hand) return; if (e.touches.length > 1 || shop()) { hand = null; return; }
      const f = e.touches[0], dy = hand.y - f.clientY; if (!hand.on) { if (Math.abs(f.clientX - hand.x) > Math.abs(dy) || (dy < 0 && root.scrollTop <= 0)) { hand = null; return; } if (!dy) return; hand.on = true; }
      if (e.cancelable) e.preventDefault(); hand.y = f.clientY; if (Math.abs(dy) > .5) { hand.t = performance.now(); shove(dy * 2.1, SWIPE, e.timeStamp); }
    }, { passive: false });
    ['touchend', 'touchcancel'].forEach(k => el.addEventListener(k, () => { hand = null; }, { passive: true }));
  });
  // arrow and page keys inside the story
  addEventListener('keydown', e => {
    if (shop()) return;
    const n = innerHeight * .8, dy = { ArrowDown: 90, ArrowUp: -90, PageDown: n, PageUp: -n, ' ': e.shiftKey ? -n : n }[e.key];
    if (dy && !still.matches && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && root.scrollTop < out() - 1 && !e.target.closest('input,textarea,select,button,summary,[contenteditable]')) { e.preventDefault(); shove(dy, COAST, e.timeStamp); } else if (raf && !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) stop();
  });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]:not(.skip)'); if (!a || still.matches || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1), t = document.getElementById(id); if (!t) return;
    e.preventDefault(); stop(); if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, to = () => cl(id === 'top' ? 0 : t.getBoundingClientRect().top + root.scrollTop - pad, 0, end()), from = root.scrollTop;
    trip = { from, to, t0: performance.now(), ms: cl(500 + Math.abs(to() - from) * .22, 650, 1700) }; go();
    // keyboard users continue from where the link led
    if (id !== 'top') { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
  });
  window.packScroll = { get moving() { return !!raf; }, get trip() { return !!trip; }, get speed() { return speed; } };
}
