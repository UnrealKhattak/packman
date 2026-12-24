/* The pump, the squeezed-flat clothes and the packed bags. Used by the packing scene. */
(function (root) {
  const C = (typeof module !== 'undefined' && module.exports ? require('./packman.js') : root.Packman).C, f = n => Math.round(n * 10) / 10;
  const BL = 'var(--cloth)', BD = 'var(--cloth-d)', CD = 'var(--blue-d)', MD = 'var(--tint-d)', GD = 'var(--main-d)';
  // Clear-barrel hand pump. 0,0 is the valve; the cup rim sits at y 24. Move #piston by -up*96 and #dots inside the barrel.
  const TRAVEL = 96;
  function pump(o = {}) {
    const id = o.id ? k => ` id="${o.id}${k}"` : () => '', up = (o.up || 0) * TRAVEL, cup = o.cup || C.green, cupD = o.cupD || C.deep;
    return `<rect x="-42" y="-206" width="84" height="172" rx="12" fill="#fff" fill-opacity="${o.solid ? 1 : .62}"/>
     <path${id('dots')} fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
     <g${id('piston')} transform="translate(0,${-up})"><rect x="-7" y="-262" width="14" height="206" rx="5" fill="${cupD}"/><rect x="-37" y="-78" width="74" height="26" rx="9" fill="${C.blue}"/><path d="M16 -78H28A9 9 0 0 1 37 -69V-61A9 9 0 0 1 28 -52H16Z" fill="${CD}"/><rect x="-37" y="-69" width="74" height="7" fill="${cupD}"/>
       <path d="M-15 -240L-22 -262H22L15 -240Z" fill="${cupD}"/><rect x="-78" y="-296" width="156" height="40" rx="20" fill="${C.blue}"/><path d="M30 -296H58A20 20 0 0 1 58 -256H30Q44 -276 30 -296Z" fill="${CD}"/><path d="M-56 -284H8" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/></g>
     <path d="M-30 -186V-62" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-opacity=".95"/><path d="M42 -170H26M42 -140H31M42 -110H26M42 -80H31" stroke="${cupD}" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
     <rect x="-52" y="-224" width="104" height="34" rx="14" fill="${cup}"/><path d="M22 -224H38A14 14 0 0 1 52 -210V-204A14 14 0 0 1 38 -190H22Z" fill="${cupD}"/>
     <path d="M-44 -46H44C46 -22 66 -14 68 10H-68C-66 -14 -46 -22 -44 -46Z" fill="${cup}"/><path d="M18 -46H44C46 -22 66 -14 68 10H30C32 -14 20 -22 18 -46Z" fill="${cupD}"/><rect x="-74" y="4" width="148" height="20" rx="10" fill="${C.blue}"/><path d="M30 4H64A10 10 0 0 1 64 24H30Z" fill="${CD}"/>`;
  }
  // One piece of clothing pressed into a soft layer, centred on 0,0. kind only changes the stitching.
  function slab(w, t, a, b, kind, k = 0) {
    const h = w / 2, y = t / 2, r = Math.min(15, w * .2), s = k % 2 ? 1 : -1, d = `M${f(-h)} 0Q${f(-h)} ${f(-y)} ${f(-h + r)} ${f(-y + s)}Q0 ${f(-y - 5 * s)} ${f(h - r)} ${f(-y + s)}Q${f(h)} ${f(-y)} ${f(h)} 0T${f(h - r)} ${f(y)}Q0 ${f(y - 4 * s)} ${f(-h + r)} ${f(y)}Q${f(-h)} ${f(y)} ${f(-h)} 0Z`;
    let g = `<path d="${d}" fill="${a}"/><path d="M${f(-h + 1)} ${f(t * .12)}Q0 ${f(t * .12 + 6 * s)} ${f(h - 1)} ${f(t * .12)}Q${f(h)} ${f(y)} ${f(h - r)} ${f(y)}Q0 ${f(y - 4 * s)} ${f(-h + r)} ${f(y)}Q${f(-h)} ${f(y)} ${f(-h + 1)} ${f(t * .12)}Z" fill="${b}"/>`;
    const line = (c, o) => `<path d="M${f(-h + r)} ${f(-t * .16)}Q0 ${f(-t * .16 + 5 * s)} ${f(h - r)} ${f(-t * .16)}" fill="none" stroke="${c}" stroke-linecap="round" ${o}/>`;
    if (kind === 'razai' || kind === 'jeans') g += line(kind === 'jeans' ? C.yellow : '#fff', 'stroke-width="4" stroke-dasharray="2 10"');
    if (kind === 'jacket') g += Array.from({ length: 3 }, (_, i) => `<path d="M${f(-h + w * (i + 1) / 4)} ${f(-y + 5)}q5 ${f(t * .4)} 0 ${f(t - 10)}" fill="none" stroke="${C.deep}" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>`).join('');
    if (kind === 'sock' || kind === 'scarf') g += [-.16, .12].map(q => `<path d="M${f(w * q)} ${f(-y + 5)}L${f(w * q + 3)} ${f(y - 5)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join('');
    return g;
  }
  // a tapered crease from x,y in direction a (degrees)
  const crease = (x, y, a, r0, r1, t = 5, sy = 1, bend = .1) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), m = (r0 + r1) / 2, p = (r, o) => `${f(x + c * r - s * o)} ${f(y + (s * r + c * o) * sy)}`; return `M${p(r0, -t)}Q${p(m, -t * .4 + (r1 - r0) * bend)} ${p(r1, 0)}Q${p(m, t * .6 + (r1 - r0) * bend)} ${p(r0, t)}Z`; };
  const valve = (r = 37) => `<circle r="${r}" fill="#fff" stroke="${C.deep}" stroke-width="${r * .19}"/><circle r="${r * .5}" fill="${C.blue}"/><path d="M${-r * .24} ${-r * .2}A${r * .32} ${r * .32} 0 0 1 ${r * .1} ${-r * .3}" fill="none" stroke="#fff" stroke-width="${r * .1}" stroke-linecap="round"/>`;
  const slider = (x, y, s = 1, r = 0) => `<g transform="translate(${f(x)},${f(y)}) rotate(${r}) scale(${s})"><rect x="-19" y="-30" width="38" height="60" rx="13" fill="${C.blue}" stroke="${C.deep}" stroke-width="8"/><path d="M-6 -11V7" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/></g>`;
  const TONES = { r: [C.blue, CD], b: [BL, BD], y: [C.yellow, C.shade], g: ['var(--main-l)', C.green], w: ['var(--tint)', MD], m: ['var(--mid-l)', 'var(--mid)'] };
  // A packed bag, standing on y 0, w wide and h tall. rows: strings such as 'rb wy', one letter per piece
  function packed(w, h, rows, size) {
    const L = -w / 2, zy = -h + 9, n = rows.length, inner = h - 34, t = inner / n, z = `M${f(L + 6)} ${zy}C${f(L + w * .25)} ${zy + 8} ${f(L + w * .36)} ${zy - 5} ${f(L + w * .52)} ${zy + 2}S${f(L + w * .8)} ${zy + 8} ${f(L + w - 8)} ${zy - 1}`;
    const body = `M${f(L + 8)} ${zy}Q${f(L + 20)} ${zy + 14} ${f(L + 5)} ${f(-h * .58)}Q${f(L - 3)} ${f(-h * .32)} ${f(L + 6)} ${f(-h * .16)}Q${f(L + 6)} 0 ${f(L + 30)} -1Q0 -5 ${f(L + w - 30)} -1Q${f(L + w - 6)} 0 ${f(L + w - 6)} ${f(-h * .16)}Q${f(L + w + 3)} ${f(-h * .32)} ${f(L + w - 5)} ${f(-h * .58)}Q${f(L + w - 20)} ${zy + 14} ${f(L + w - 8)} ${zy}Z`;
    let s = `<path d="${body}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`;
    rows.forEach((row, j) => { const y = -9 - t * (j + .5), W = w - 30 - (j === n - 1 ? 14 : 0), big = [...row].map(c => c === c.toUpperCase() ? 1.5 : 1), sum = big.reduce((a, b) => a + b, 0); let x = -W / 2; [...row].forEach((c, i) => { const g = W * big[i] / sum, [a, b] = TONES[c.toLowerCase()]; s += `<g transform="translate(${f(x + g / 2)},${f(y)}) rotate(${(i + j) % 2 ? 1.2 : -1.2})">${slab(g + 3, t + 3, a, b, c === 'B' ? 'jeans' : c === 'R' ? 'razai' : c === 'Y' ? 'jacket' : '', i + j)}</g>`; x += g; }); });
    const vx = w * .27, vy = -h * .44, vr = Math.min(26, h * .22);
    s += `<path d="${[[-160, 88], [-20, 60], [30, 56], [160, 70]].map(([a, r]) => crease(vx, vy, a, vr + 2, Math.min(vr + r * h / 90, Math.abs(a) > 90 ? w * .5 : w * .185), 4, .55)).join('')}" fill="#fff" opacity=".85"/><path d="M${f(L + 18)} ${f(-h * .62)}Q${f(L + 12)} ${f(-h * .4)} ${f(L + 18)} ${f(-h * .24)}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>`;
    s += `<path d="${z}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="${z}" fill="none" stroke="${CD}" stroke-width="13" stroke-linecap="round"/><path d="${z}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 8"/><g transform="translate(${f(vx)},${f(vy)})">${valve(vr)}</g>` + slider(L + w - 26, zy + 1.4, .45, f(Math.atan2(-9, w * .2 - 8) * 180 / Math.PI));
    if (size) { const [k, d] = size.split('  '), kw = k === 'XL' ? 36 : k === 'M' ? 26 : 18, tw = kw + 28 + (d ? d.length * 10.2 + 8 : 0); s += `<g transform="translate(${f(L + 22)},${f(-h * .42)})" font-family="Gabarito,Arial Black,sans-serif" font-weight="900" fill="#fff"><rect y="-18" width="${f(tw)}" height="36" rx="12" fill="${C.deep}"/><text x="13" y="8.5" font-size="25">${k}</text>${d ? `<text x="${kw + 21}" y="7" font-size="20" font-weight="700" fill="${C.mint}">${d}</text>` : ''}</g>`; }
    return s;
  }
  const api = { pump, slab, packed, valve, slider, crease, TRAVEL, TONES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Parts = api;
})(typeof window !== 'undefined' ? window : globalThis);
