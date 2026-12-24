/* Clothes for the Packman scenes. Each is drawn around 0,0 and is about 130 units tall. */
(function (root) {
  const K = (typeof module !== 'undefined' && module.exports ? require('./packman.js') : root.Packman).C;
  const wear = {
  tee: (a = '#fff', b = 'var(--tint-d)') => `<path d="M-30 -56Q0 -38 30 -56L68 -34L52 4L34 -4V58H-34V-4L-52 4L-68 -34Z" fill="${a}"/><path d="M12 58H34V-4L52 4L68 -34L48 -46Q28 0 12 58Z" fill="${b}"/>`,
  sock: (a = K.blue, b = '#fff', d = 'var(--blue-d)') => `<path d="M-26 -60H16V12L48 34Q66 58 38 60H-4Q-26 60 -26 36Z" fill="${a}"/><path d="M-26 -46H16V-32H-26Z" fill="${b}"/><path d="M26 19L48 34Q66 58 38 60H22Q40 44 26 19Z" fill="${d}"/>`,
  hoodie: (a = K.green, b = K.deep, c = K.mint) => `<path d="M-26 -50Q0 -78 26 -50L58 -34L74 44L50 50L42 6V60H-42V6L-50 50L-74 44L-58 -34Z" fill="${a}"/><path d="M-26 -50Q0 -78 26 -50Q14 -28 0 -26Q-14 -28 -26 -50Z" fill="${b}"/><path d="M-24 22H24L32 48H-32Z" fill="${b}"/><path d="M-9 -28V-2M9 -28V-2" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  jeans: (a = 'var(--cloth)', b = 'var(--cloth-d)') => `<path d="M-36 -62H36L44 62H10L0 -8L-10 62H-44Z" fill="${a}"/><path d="M-36 -62H36L37 -46H-37Z" fill="${b}"/><path d="M36 -46L44 62H26Q32 0 16 -46Z" fill="${b}"/>`,
  cap: (a = K.blue, b = 'var(--blue-d)') => `<path d="M-50 18Q-50 -44 6 -44Q56 -44 56 18Z" fill="${a}"/><path d="M22 -42Q56 -32 56 18H30Q36 -16 22 -42Z" fill="${b}"/><path d="M-50 10H10Q0 34 -40 34H-78Q-88 16 -50 10Z" fill="${b}"/>`,
  scarf: (a = K.yellow, b = K.shade) => `<path d="M-54 -46Q0 -20 54 -46V-14Q0 14 -54 -14Z" fill="${a}"/><path d="M10 -20H44V60H10Z" fill="${b}"/><path d="M10 40H44M10 24H44" stroke="#fff" stroke-width="7"/>`,
  kurta: (a = '#fff', b = 'var(--tint-d)', c = K.green) => `<path d="M-22 -72H22L58 -52L78 30L54 38L38 -8L48 76H-48L-38 -8L-54 38L-78 30L-58 -52Z" fill="${a}"/><path d="M22 -72L58 -52L78 30L54 38L38 -8L48 76H20Q34 0 22 -72Z" fill="${b}"/><path d="M-8 -72H8V-8H-8Z" fill="${c}"/>`,
  jacket: (a = K.yellow, b = K.shade, c = K.deep) => `<path d="M-30 -62H30L62 -46L80 40L52 50L42 6V64H-42V6L-52 50L-80 40L-62 -46Z" fill="${a}"/><path d="M30 -62L62 -46L80 40L52 50L42 6V64H4V-62Z" fill="${b}"/><path d="M-40 -24H40M-42 6H42M-42 36H42" stroke="${c}" stroke-opacity=".28" stroke-width="5"/><path d="M0 -60V64" stroke="${c}" stroke-width="6"/><path d="M-26 -78H26L30 -58H-30Z" fill="${c}"/>`,
  pillow: (a = '#fff', b = 'var(--tint-d)') => `<path d="M-78 -46Q0 -62 78 -46Q66 0 78 46Q0 62 -78 46Q-66 0 -78 -46Z" fill="${a}"/><path d="M40 -52Q62 -50 78 -46Q66 0 78 46Q50 52 26 54Q60 6 40 -52Z" fill="${b}"/>`,
  razai: (a = K.blue, b = 'var(--blue-d)', c = '#fff') => `<rect x="-84" y="-50" width="168" height="100" rx="34" fill="${a}"/><path d="M50 -50A34 34 0 0 1 84 -16V16A34 34 0 0 1 50 50Q70 0 50 -50Z" fill="${b}"/><path d="M-84 -16H78M-84 16H78" stroke="${c}" stroke-width="7" stroke-dasharray="3 15" stroke-linecap="round"/>`,
  beanie: (a = 'var(--cloth)', b = 'var(--cloth-d)', c = '#fff') => `<circle cy="-52" r="17" fill="${c}"/><path d="M-48 22Q-52 -44 0 -44T48 22Z" fill="${a}"/><path d="M14 -42Q52 -34 48 22H26Q36 -14 14 -42Z" fill="${b}"/><rect x="-56" y="14" width="112" height="30" rx="13" fill="${c}"/>`
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = wear; else root.Wear = wear;
})(typeof window !== 'undefined' ? window : globalThis);
