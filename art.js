// Hand-drawn paper emblems and miniature landscapes, all in SVG.
const art = {
  clover: `<path d="M17 26Q22 35 14 44" fill="none" stroke-width="4"/><path fill="#42945d" d="M22 20C6 18 10 3 17 4Q22 4 24 9C33-5 47 12 28 21C40 9 50 24 40 28C51 38 30 46 25 28C28 46 13 46 12 38C0 40 1 22 17 24C0 27 0 10 10 12Q16 11 22 20Z"/><path d="m24 24-10-6m10 6 6-12m-6 12 11 7m-11-7-7 10" stroke="#9fce7a"/>`,
  flower: `<path fill="#fffcdf" d="M18 13C17-1 32 0 31 14C42 4 50 20 36 23C51 29 41 42 31 34C32 49 16 48 18 34C5 43-2 28 12 23C-2 17 8 5 18 13Z"/><circle cx="24" cy="24" r="8" fill="#f6b435"/>`,
  cherry: `<path d="M11 29Q22 21 24 6Q28 16 35 29" fill="none" stroke-width="3"/><path fill="#79a556" d="M24 8Q10 2 6 15Q19 18 24 8Z"/><g fill="#e75a47"><circle cx="13" cy="32" r="10"/><circle cx="34" cy="32" r="10"/></g><path d="m8 30 3-3m18 3 3-3" stroke="#ffc19a" stroke-width="3"/>`,
  sun: `<path d="M24 2l5 8 10-2-1 10 8 6-8 5 2 10-11-1-5 8-5-8-11 2 2-11-8-5 8-6-2-10 11 2Z" fill="#ffb038"/><circle cx="24" cy="24" r="13" fill="#ffdd68"/><path d="M19 20v3m10-3v3m-9 5q4 5 8 0" fill="none"/>`,
  star: `<path d="m24 3 7 13 14 2-10 11 2 15-13-7-14 7 3-15L3 18l14-2Z" fill="#ffbb38"/><path d="M13 21l7-1 4-8" fill="none" stroke="#fff4b0" stroke-width="3"/>`,
  bell: `<circle fill="#d67b37" cx="24" cy="38" r="5"/><circle cx="24" cy="8" r="4" fill="#fbc153"/><path d="M6 36Q12 30 12 21A12 12 0 0 1 36 21Q36 30 42 36Z" fill="#ffbd43"/><path d="M17 21q0-5 5-7" fill="none" stroke="#fff1ba" stroke-width="3"/>`,
  leaf: `<path fill="#82b25e" d="M11 36Q1 9 41 6Q43 46 11 36Z"/><path d="M6 42 33 15M17 31V20m9 1h8"/>`,
  apple: `<path fill="#e7684a" d="M24 14C-8 3 6 52 24 40C41 52 56 4 24 14Z"/><path d="M24 17 21 6M24 12Q26 2 38 5Q33 14 24 12" fill="#80aa49"/><path d="M13 24q0-4 4-5" stroke="#ffdac1" stroke-width="3"/>`,
  heart: `<path fill="#f5776d" d="M24 42C-20 12 17-5 24 14C34-5 65 14 24 42Z"/><path d="M11 19q0-5 5-5" stroke="#ffc7a9" stroke-width="3"/>`,
  moon: `<path fill="#ffce68" d="M30 4A20 20 0 1 0 44 32Q18 34 30 4Z"/><path fill="#fff19b" d="M36 7l3 6 5 2-5 3-3 6-2-6-5-3 5-2Z"/>`,
  drop: `<path fill="#80cadd" d="M24 3Q-5 41 24 44Q53 41 24 3Z"/><path d="M16 26q-3 6 2 9" stroke="#e4fffa" stroke-width="3" fill="none"/>`,
  fish: `<path fill="#f58254" d="M4 24Q16 3 34 20L44 13V35L34 28Q16 45 4 24Z"/><path d="M19 14q7 9 0 20" fill="none"/><circle cx="13" cy="23" r="1.5"/>`,
  boat: `<path d="M4 32h40l-7 10H11Z" fill="#db6547"/><path fill="#fff3cd" d="M23 4v25H6Zm4 5v20h14Z"/>`,
  gem: `<path d="M3 18 13 6h22l10 12-21 25Z" fill="#af84d7"/><path d="M3 18h42M13 6l3 12 8 25 8-25 3-12M16 18l8-12 8 12" fill="#d8b7ef" stroke-width="1.6"/><path d="m10 15 5-6" stroke="white"/>`,
  coin: `<circle cx="24" cy="25" r="20" fill="#cb7937"/><circle cx="24" cy="22" r="19" fill="#ffcb58"/><circle cx="24" cy="22" r="14" stroke="#d69232" stroke-width="2" fill="none"/><path d="m24 11 3.3 7 8 1-6 6 1 7-6.3-3.4L17 32l1.5-7-5.5-6 8-1Z" fill="#ae6820" stroke="none"/>`,
  cash: `<g transform="rotate(-13 24 24)"><path d="M3 15h40v25H3Z" fill="#5c9460"/><path d="M5 9h40v26H5Z" fill="#95c882"/><circle cx="25" cy="22" r="9" fill="#d6eaaa"/><path d="M11 22h1m25 0h1M27 18q-7-2-5 3l5 2q2 4-5 3m3-10v12" fill="none"/></g>`,
  mushroom: `<path d="M18 22Q18 29 14 36Q12 45 24 44T34 36L30 22" fill="#ffe3ab"/><path d="M3 24C6-3 41-3 45 24Q45 31 24 28Q3 31 3 24Z" fill="#de6240"/><path d="M13 19h1m9-8h1m8 9h1" stroke="#ffedbe" stroke-width="6"/>`,
  pine: `<path fill="#b47a4b" d="M20 30h8v14h-8Z"/><path d="M24 2 10 20h6L5 35h38L32 20h6Z" fill="#458767"/>`,
  bee: `<path fill="#fffceb" d="M24 20C-4 7 27-7 24 20C29-6 48 12 24 20"/><ellipse cx="24" cy="28" rx="19" ry="12" fill="#ffca44"/><path d="M21 18v20m10-19v18" stroke-width="5"/><circle cx="13" cy="26" r="1.6"/>`,
  crown: `<path d="M4 13l11 10L24 6l9 17 11-10-5 27H9Z" fill="#f5b335"/><path d="M9 33h30"/><circle cx="24" cy="25" r="4" fill="#eb6453"/>`,
  crystal: `<path d="m7 32 4-19 8 6L25 3l9 16 6-4 2 20-20 9Z" fill="#83d6cd"/><path d="m19 19 3 25 12-25-9 6-6-6" fill="#d4ffff"/>`,
  flame: `<path fill="#e46140" d="M23 44Q-1 39 11 15l6 7L26 2Q52 40 23 44Z"/><path d="M24 43Q12 42 25 25Q37 41 24 43Z" fill="#ffcb4c"/>`,
  ticket: `<g transform="rotate(-18 24 24)"><path fill="#f0a450" d="M5 11h38v9q-7 4 0 8v9H5v-9q7-4 0-8Z"/><path d="M30 12v24" stroke-dasharray="3 4"/><path fill="#fff5c9" d="m19 16 3 5 5 2-5 2-3 6-2-6-5-2 5-2Z"/></g>`,
  box: `<path fill="#d89552" d="M4 18v19l20 8 20-8V18L24 10Z"/><path fill="#ffc879" d="m4 18 20 8v19L4 37Z"/><path fill="#a65e34" d="m4 18 20-7 20 7-20 8Z"/><path fill="#85bd87" d="M10 19 12 6l17 5-2 13Z"/><path d="m22 24-2-15 17-5 3 16-15 5Z" fill="#fff2c4"/><path fill="#ffd596" d="m4 18 20 8-4 7L1 25Zm40 0-20 8 4 7 19-8Z"/>`,
  bolt: `<path fill="#ffba3d" d="M24 3 7 28h14l-3 17 23-28H27l6-14Z"/>`,
  robot: `<path d="M24 9v6"/><circle cx="24" cy="6" r="3" fill="#e47c4a"/><rect x="3" y="20" width="42" height="13" rx="4" fill="#429888"/><rect x="7" y="13" width="34" height="28" rx="7" fill="#8acabb"/><path d="M16 23v3m16-3v3m-13 7h10" stroke-width="4"/>`,
  book: `<rect x="9" y="5" width="31" height="38" rx="4" fill="#e78360"/><path d="M15 6v36m8-26h10m-10 6h7M5 15h7M5 25h7M5 35h7"/>`,
  tray: `<path d="M6 13h36v11H6Z" fill="#e8984e"/><path d="M6 27h36v11H6Z" fill="#91cda9"/><path d="M31 14v10m0 3v11" stroke-dasharray="2 4"/>`,
  seal: `<path d="M17 24 8 43l10-2 4 5 6-18 6 17 3-6 8 1-11-20Z" fill="#dc6a55"/><circle cx="24" cy="18" r="15" fill="#ffce62"/><path d="m17 18 5 5 9-11" fill="none" stroke-width="4"/>`,
}
function icon(k, size = 24) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 48 48" fill="#333e31" stroke="#353b2b" stroke-width="2.55" stroke-linejoin="round" stroke-linecap="round">${art[k]}</svg>`
}
const paths = {
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  settings:
    'M10 2h4l.6 2.6 2 .9L19 4l2 3-1.3 2.5.7 1.5 2.1 1-.5 3-2.6.5-1.3 2 .4 2.4-3 1.5L14 20h-3l-2 1.7-3-2 .6-2.1-1.6-2.2-2.7-.6-.5-3.4 2.5-1 .8-2L4 6.4l2.7-2.5L9 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  up: 'M4 14l8-8 8 8m-16 6 8-8 8 8',
  forever: 'M12 12C-1-4-2 28 12 12S26 28 12 12Z',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  close: 'M6 6l12 12M18 6 6 18',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.5',
  hand: 'M7 13V5a1.7 1.7 0 0 1 3.4 0v6-3a1.7 1.7 0 0 1 3.4 0v3-2a1.7 1.7 0 0 1 3.4 0v3-1a1.7 1.7 0 0 1 3.4 0v4l-2 6H9L3 14q-1-3 2-2l2 2',
  check: 'M4 12l5 5L20 6',
}
const line = (k, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
// Title, ink, middle ground, light, sky, scene, symbols, rule
const themes = [
  [
    'Lucky Meadow',
    '#215b43',
    '#74a45d',
    '#dbecbd',
    '#ffdb84',
    'farm',
    'clover flower cherry sun star',
    'Every fifth win fills your stamp card for an extra $5.',
  ],
  [
    'Apple Hollow',
    '#8d3933',
    '#be6440',
    '#ffe3ad',
    '#fbbd77',
    'orchard',
    'leaf apple cherry heart bell',
    'Two or more wins in a row pay double.',
  ],
  [
    'Pebble Bay',
    '#225874',
    '#4e9eaf',
    '#bfe6e1',
    '#f9d489',
    'sea',
    'drop fish boat moon gem',
    'A wild wave turns 1 in 6 misses into a fish.',
  ],
  [
    'Balloon Fair',
    '#954360',
    '#c96f79',
    '#fbd4c6',
    '#f6cf8d',
    'fair',
    'ticket heart star bell crown',
    'Each win has a 25% chance to triple.',
  ],
  [
    'Mossy Hollow',
    '#425833',
    '#889545',
    '#e8e3ae',
    '#f1b262',
    'woods',
    'mushroom leaf pine bee crystal',
    'Every third missed match reveals a mystery prize from the first three symbols.',
  ],
  [
    'Maple Express',
    '#83402b',
    '#cf7344',
    '#ffdcab',
    '#f7bb65',
    'rail',
    'ticket bell leaf flame coin',
    'Every 50th tab in a box pays at least the flame prize.',
  ],
  [
    'Honey Hills',
    '#935222',
    '#d89934',
    '#ffe999',
    '#ffe3a2',
    'honey',
    'bee flower sun coin heart',
    'Every seventh strip in a box doubles its prize.',
  ],
  [
    'Mirror Lake',
    '#275765',
    '#4e9491',
    '#c2e7d3',
    '#ffd39a',
    'lake',
    'pine fish drop boat crystal',
    'Each win has a 20% chance to repeat the last winning symbol’s base prize as a bonus.',
  ],
  [
    'Starlit Camp',
    '#383962',
    '#766b9c',
    '#ded9ff',
    '#9d94d4',
    'night',
    'pine flame moon star gem',
    'Misses add one prize unit to the pot. A star or gem collects it.',
  ],
  [
    'Golden Grove',
    '#824124',
    '#c28037',
    '#fbe4af',
    '#fad67a',
    'autumn',
    'leaf mushroom apple cherry sun',
    'Leaf and mushroom wins get one more roll. Keep the better result.',
  ],
  [
    'Ember Peak',
    '#752f35',
    '#b35641',
    '#ffce9b',
    '#f79255',
    'peak',
    'flame crystal sun gem crown',
    'Consecutive wins pay ×1, ×2, then ×4 until a miss.',
  ],
  [
    'Winter Moon',
    '#344872',
    '#7899bf',
    '#d3eaf9',
    '#b4b8ef',
    'snow',
    'moon pine crystal bell star',
    'Every third strip in a box adds five prize units if it wins.',
  ],
  [
    'Dune Oasis',
    '#854639',
    '#c78c59',
    '#ffe3bb',
    '#ffba7f',
    'desert',
    'sun drop leaf gem coin',
    'After two misses, the next miss flips into a drop.',
  ],
  [
    'Royal Garden',
    '#674279',
    '#a97299',
    '#f1d8ec',
    '#fcb3a3',
    'castle',
    'flower heart star gem crown',
    'Every fourth win moves up one prize rank, up to the crown.',
  ],
  [
    'Fortune Falls',
    '#244d4b',
    '#58968c',
    '#cbefda',
    '#e2b568',
    'falls',
    'crystal gem coin crown star',
    'Every win has a 10% chance to pay ×5. Clear this box and repay the loan to win.',
  ],
].map(([name, ink, mid, light, sky, scene, syms, rule]) => ({
  name,
  ink,
  mid,
  light,
  sky,
  scene,
  symbols: syms.split(' '),
  rule,
}))
function panorama(i) {
  const { ink, mid, light, sky, scene: s } = themes[i]
  const is = (...types) => types.includes(s)
  const repeat = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join('')
  const group = (x, y, z, html) => `<g transform="translate(${x} ${y}) scale(${z})">${html}</g>`
  const cloud = (x, y, z) =>
    group(x, y, z, '<path d="M0 0Q0-19 21-15C27-48 76-48 78-18Q103-25 108-8Q127-10 132 0Z" fill="#fff8dd"/>')
  const tree = (x, y, z, c) =>
    group(
      x,
      y,
      z,
      `<path d="M0 0v-52" stroke="#643f2a" stroke-width="7"/><g fill="${c}">${is('orchard', 'autumn', 'honey', 'farm', 'fair', 'castle') ? `<path d="M0-92C-25-92-49-14 0-17C41-14 28-92 0-92Z"/>${is('orchard', 'autumn') ? '<circle cx="-9" cy="-43" r="6" fill="#ffb14d"/><circle cx="7" cy="-63" r="6" fill="#fdd991"/>' : ''}` : '<path d="M0-107-23-54H-11L-33-16H33L11-54H23Z"/>'}</g><path d="M0-7v-56m0 30-14-14m14 7 11-13" stroke="${ink}" stroke-width="3" fill="none"/>`,
    )
  const barn = group(
    512,
    112,
    0.8,
    `<path fill="#bd5536" d="M0 0v-44l27-27 47 12 15 19V0Z"/><path d="M0 0v-44l27-29 26 29V0" fill="#e47745"/><path d="M-6-40 8-63 25-78l51 9 20 31-41-2-13-21-17-12L12-59 1-39Z" fill="#653f31"/><path d="M8 0v-30h30V0M8-30 38 0M38-30 8 0" fill="none" stroke="#fff2cb" stroke-width="4"/><rect x="19" y="-51" width="11" height="11" fill="#5d392e"/><path d="M62-27h16v13H62Z" fill="#ffc466"/>`,
  )
  const special = {
    farm: barn,
    orchard: tree(525, 112, 1, ink) + tree(562, 116, 0.73, mid),
    woods: group(500, 33, 1.8, icon('mushroom', 46)) + group(554, 68, 1, icon('mushroom', 41)),
    autumn: tree(540, 121, 1.1, '#d37039') + tree(507, 122, 0.66, ink),
    honey:
      '<path d="M502 104V90Q480 78 504 72Q491 56 515 52Q504 27 536 29Q567 30 558 52Q576 54 566 70Q590 75 570 92V106Z" fill="#e59827"/><path stroke="#ad5e22" stroke-width="4" d="M513 52h44m-54 19h65m-65 20h66"/><circle cx="536" cy="84" r="12" fill="#593d35"/>' +
      group(464, 28, 0.7, icon('bee', 45)),
    lake: '<path fill="#6dbac2" d="M420 121Q480 76 610 85v48Z"/><path fill="#fff4d4" d="M527 33v47h-36ZM535 42v38h28Z"/><path fill="#a44630" d="M487 84h85l-13 15h-58Z"/>',
    night:
      '<path fill="#ffe2a1" d="M466 108l43-64 76 64Z"/><path fill="#d9854e" d="M509 44l39 7 37 57h-47Z"/><path fill="#574262" d="M509 64l-21 42h37Z"/>' +
      group(452, 0, 0.7, icon('star', 45)),
    peak: '<path fill="#663032" d="M411 108l86-75h35l82 77Z"/><path fill="#ff9938" d="M496 33h38l37 36-40-20 8 35-30-35-33 30 12-25-28 10Z"/><path fill="#e95f32" d="M509 35l-19-27 17 10 12-17 5 21 16-9-10 22Z"/>',
    snow:
      barn +
      '<path d="M508 78l24-27 39 7 18 29-27-3-31-25Z" fill="#fffbea"/><path d="M0 106Q84 80 165 109H0Z" fill="#fffbea"/>',

    sea: '<path d="M505 121l8-65h19l8 65Z" fill="#fff8d9"/><path d="M510 81h25l2 14h-30ZM505 55l17-15 18 15Z" fill="#cc573c"/><path d="M514 55v10h17V55Z" fill="#ffe470" stroke="#53372f" stroke-width="3"/>',
    fair: repeat(3, (j) =>
      group(
        455 + j * 49,
        36 + (j % 2) * 24,
        0.7 + j * 0.15,
        '<path d="M-8 23C-69-54 68-54 8 23Z" fill="#d55551"/><path d="M0 23Q-23-46 0-30Q22-47 0 23" fill="#fff6ca"/><path d="M-8 27H8V40H-8Z" fill="#985336"/>',
      ),
    ),
    rail: '<path d="M420 98h200" stroke="#502d24" stroke-width="5"/><path d="M469 88v-26h48v-18h11v18h12v26ZM432 88V64h30v24Z" fill="#40362b"/><path d="M523 36l-36-18" stroke="#fff1d0" stroke-width="15" stroke-linecap="round" stroke-dasharray="1 18"/>',
    desert:
      '<path d="M546 123V42m0 28q-25 0-25-18m25 38q28 0 28-25" fill="none" stroke="#46664b" stroke-width="13" stroke-linecap="round"/>',
    castle: repeat(3, (j) =>
      group(
        491 + 33 * j,
        106,
        j === 1 ? 1.4 : 0.9,
        '<path d="M-15 0v-49h30V0" fill="#ffdfa4"/><path d="M-20-49 0-77 20-49" fill="#af4152"/><path d="M0-37v11" stroke="#684378" stroke-width="6"/>',
      ),
    ),
    falls:
      '<path d="M458 74h80l25 65H430Z" fill="#81dace"/><path d="M475 77l-13 54m52-54 10 54" stroke="#d1f9f1" stroke-width="6"/>',
  }
  let night = is('night', 'snow')
  return `<svg viewBox="0 0 600 150" preserveAspectRatio="none" class="panorama" aria-hidden="true">
 <rect width="600" height="150" fill="${sky}"/>
 <g transform="translate(104 60)" fill="#fff5ce" opacity=".36">${repeat(30, (j) => `<path transform="rotate(${j * 12})" d="M0 0 630 -27V27Z"/>`)}</g>
 <circle cx="104" cy="60" r="33" fill="${night ? '#fff4cc' : '#ff9f33'}"/>
 ${night ? '<circle cx="117" cy="51" r="28" fill="' + sky + '"/>' : ''}
 ${cloud(-20, 64, 0.75) + cloud(122, 44, 0.56) + cloud(418, 64, 0.8) + cloud(548, 35, 0.53)}
 <path d="M0 70Q60 46 197 107Q293 76 367 106Q545 59 600 56V150H0" fill="${mid}"/>
 ${is('lake', 'peak', 'snow', 'falls', 'sea', 'night') ? `<path d="M279 120 405 35l34 31 69-53 108 95v36H279Z" fill="${ink}" opacity=".65"/><path d="m470 42 38-29 37 32-26-10-11 9-15-10Z" fill="#fff1d6"/>` : ''}
 <path d="M0 84Q89 121 223 94T600 100V150H0" fill="${light}"/>
 ${!is('desert', 'sea') ? tree(16, 110, 0.92, ink) + tree(49, 105, 0.59, ink) + tree(80, 109, 0.4, mid) + tree(586, 107, 0.96, ink) + tree(493, 115, 0.68, ink) : ''}
 ${special[s]}
 <path d="M0 97Q103 84 225 137Q347 95 600 108V150H0" fill="${mid}"/>
 <path d="M0 108Q113 95 208 137Q356 137 475 112Q558 91 600 102V150H0" fill="${ink}"/>
 <path d="M135 60q5-3 9 3 3-7 9-6M73 24q5-2 8 3 2-5 7-5M446 32q6-3 9 3 3-6 9-6" stroke="${ink}" stroke-width="2.1" fill="none" stroke-linecap="round"/>
 ${repeat(14, (j) => group(j < 7 ? j * 18 : 600 - (j - 7) * 19, 89 + ((j * 43) % 27), 0.26 + (j % 3) * 0.09, icon(is('farm') ? (j % 2 ? 'flower' : 'clover') : themes[i].symbols[j % 2], 48)))}
 </svg>`
}

// Gutter Luck is a loose, discarded ticket. It never occupies a campaign tier.
const gutter = {
  name: 'Gutter Luck',
  ink: '#594433',
  symbols: ['bones', 'can', 'peel', 'cap', 'coin'],
  rule: 'One free card at a time. Each tab pays up to $5. If the first tab misses, the second always pays. These small prizes stay the same across runs. Auto-pay and Box runner leave this card alone.',
}
Object.assign(art, {
  bones: `<g transform="rotate(-25 24 24)"><path fill="none" stroke-width="5" d="M12 24h24m-17-9v18m7-18v18"/><path fill="none" stroke="#fff3ce" stroke-width="2.6" d="M12 24h24m-17-9v18m7-18v18"/><path fill="#fff3ce" d="M13 24 3 16v16Zm19-11q18 10 9 17l-9 5Z"/><circle cx="37" cy="22" r="1.5"/></g>`,
  can: `<g transform="rotate(17 24 24)"><path fill="#b3b8a9" d="M11 9h25l1 8-5 5 5 5v12q-13 7-26 0V28l4-6-4-4Z"/><path fill="#bb5f42" d="M11 15h26v2l-5 5 5 5v7H11v-6l4-6-4-4Z"/><ellipse cx="24" cy="9" rx="13" ry="4.8" fill="#ecdfc5"/><path d="M17 9h8m-5 10 7 8-6 2" fill="none"/></g>`,
  peel: `<path fill="#eab63d" d="M20 4h7l-1 14q8 11 19 6-1 11-17 7L19 45l-3-14Q6 38 2 28q12 1 19-11Z"/><path fill="#ffdc7a" d="M22 17q1 11-6 14l3 14 9-14-3-13"/><path d="m19 6 9-1m-9 38 1-3M3 28l3 2m36-4 3-2" stroke-width="4"/>`,
  cap: `<path fill="#6e9d9a" d="m24 2 5 4 7-1 2 7 6 3-1 7 3 5-6 5-1 7-7 1-5 6-6-3-7 1-3-7-6-3 1-7-4-5 5-6 1-7 7-1Z"/><circle cx="24" cy="24" r="14" fill="#ede2bd"/><path fill="#b55242" d="m26 12 1 9 9 3-9 2-4 9-1-9-9-3 9-2Z"/>`,
})
function gutterBanner() {
  return `<svg class="panorama" aria-hidden="true" viewBox="0 0 520 120" preserveAspectRatio="none">
    <rect width="520" height="120" fill="#c4a674"/>
    <path fill="#eed3a1" d="M0 2 75 6 163 1 225 6 301 1 445 6 520 2V91L448 83 371 95 313 87 121 94 38 87 0 93Z"/>
    <g stroke="#784822" fill="none" opacity=".4">
      <circle cx="467" cy="40" r="49" stroke-width="6" stroke-dasharray="94 7 60 14 85 3"/>
      <circle cx="469" cy="39" r="45" stroke-width="2"/>
      <path d="m413 79 29-5m-33 1 38-5m-36 2 16 5m49-52 22 21-27 3 24-25" stroke-width="3"/>
    </g>
    <path fill="#794e2d" opacity=".45" d="M439 8c24 16 35-8 52 10s-33 29-42 14-18 0-10-24ZM8 23Q30-2 66 15L28 32Z"/>
    <path fill="#594433" d="M0 76 33 88 85 79 102 88 174 86 185 94 257 91 267 84 288 89 335 84 342 90 453 83 469 88 520 76V120H0Z"/>
    <g stroke="#352f24" stroke-width="3" stroke-linejoin="round">
      <path fill="#837463" d="M19 40 13 9Q23 4 40 21 53 16 68 21 83 6 95 11L87 40Q101 52 102 67L94 64Q92 83 55 87 21 86 13 65L6 69Q8 50 19 40Z"/>
      <path fill="#463e37" d="m24 29-4-13 13 8m41 1 13-8-3 13"/>
      <path fill="#eed9b2" d="M53 55Q23 22 14 60L29 76Q57 94 84 74L95 58Q82 23 53 55Z" stroke="none"/>
      <path fill="#38352f" d="M51 58 22 69 14 57Q27 32 51 58Zm5 0 28 11 10-12Q80 31 56 58Z"/>
      <path fill="#29251f" d="M46 62Q54 58 62 62L54 69Z"/>
      <path d="M54 69q-7 7-10 0m10 0q7 7 10 0" fill="none" stroke-width="2"/>
      <path fill="#82918a" d="M0 81h111l-6 36H6Z"/><rect x="1" y="78" width="110" height="10" rx="3" fill="#b3baab"/>
      <path d="M18 87q-4-18 13-16 14 0 11 16Zm50 0q-3-18 12-16 15 0 12 16Z" fill="#776d5d"/>
      <path d="M25 87v-7m8 7-1-7m44 7v-7m8 7v-7" stroke-width="2"/>
    </g>
    <g fill="#fff1d1"><circle cx="34" cy="54" r="3.4"/><circle cx="72" cy="54" r="3.4"/></g>
    <g transform="rotate(13 470 74)" fill="#a8492c" opacity=".9">
      <rect x="431" y="55" width="81" height="35" rx="3" stroke="#a8492c" stroke-width="3" fill="none"/>
      <text x="471" y="81" font-size="25" text-anchor="middle" font-family="monospace" font-weight="bold" letter-spacing="2">FREE</text>
    </g>
  </svg>`
}
