/* The two looks. Press ` (left of 1) or "Change colours" in the footer; the choice is remembered on this device.
   To settle on one look later: remove this file, its script tag and the footer button, and keep that look's colours in style.css. */
{
  const root = document.documentElement, P = window.Packman, css = k => getComputedStyle(root).getPropertyValue('--' + k).trim();
  // the drawings use the names, so changing the look recolours them in place
  Object.assign(P.C, { green: 'var(--main)', deep: 'var(--deep)', yellow: 'var(--body)', shade: 'var(--shade)', blue: 'var(--blue)', mint: 'var(--light)' });
  const LOOKS = [['blue', 'Blue and yellow'], ['orange', 'Navy and orange']];
  const tab = () => { document.querySelector('meta[name=theme-color]').content = css('light'); document.querySelector('link[rel=icon]').href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-172 -348 344 352">${P.draw({ smile: .9 }).replace(/var\(--([a-z-]+)\)/g, (_, k) => css(k))}</svg>`); };
  const set = k => { root.dataset.look = k; try { localStorage.setItem('look', k); } catch {} tab(); };
  const box = document.createElement('section'); box.className = 'look'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Colours');
  box.innerHTML = `<fieldset style="border:0;margin:0;padding:0;min-width:0"><legend>Pick the colours</legend><button class="shut" type="button" aria-label="Close">×</button><div class="looks">${LOOKS.map(([k, n]) => `<label data-look="${k}"><input type="radio" name="look" value="${k}"><svg viewBox="-175 -350 350 366" aria-hidden="true">${P.pose('hungry')}</svg>${n}</label>`).join('')}</div></fieldset><p>Press <kbd>\`</kbd> to open or close this.</p>`;
  document.body.append(box);
  let from = null; const opened = () => !box.hidden, pick = () => box.querySelector(`input[value=${root.dataset.look}]`);
  const open = () => { from = document.activeElement; pick().checked = true; box.hidden = false; pick().focus({ preventScroll: true }); }, close = () => { const inside = box.contains(document.activeElement); box.hidden = true; if (inside && from && from.focus) from.focus({ preventScroll: true }); };
  box.addEventListener('change', e => { const k = e.target.value; if (document.startViewTransition) document.startViewTransition(() => set(k)); else set(k); });
  box.querySelector('.shut').onclick = close; document.querySelector('.recolour').onclick = () => opened() ? close() : open();
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && opened()) return close();
    if ((e.code !== 'Backquote' && e.key !== '`') || e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.target.closest('input:not([type=radio]),textarea,select')) return;
    e.preventDefault(); opened() ? close() : open();
  });
  tab();
}
