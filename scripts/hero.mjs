import { FONT, REDUCED_MOTION, WIDTH, esc, round, rng } from './theme.mjs';

const GLYPHS = {
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
};

const WORD = 'HURERA';

const TITLE = 'senior software engineer';

const PHRASES = [
  'building agent-first infra at pockla',
  '2,000 pages built in 40 seconds',
  'solving customer problems with agentic ai at ripeseed',
  'full-stack · cloud · agentic ai',
];

const HEIGHT = 286;
const COLS = 53;
const ROWS = 7;
const PITCH = 16;
const CELL = 12;
const GRID_X = (WIDTH - (COLS * PITCH - (PITCH - CELL))) / 2;
const GRID_Y = 74;
const FADE = 124;

const LEGEND_Y = 198;

const TYPE_SIZE = 22;
const CHAR = TYPE_SIZE * 0.6;
const TYPE_X = 66;
const TYPE_Y = 250;
const TYPE_DELAY = 1.3;
const TYPE_SPEED = 0.04;
const ERASE_SPEED = 0.015;
const HOLD = 2.4;
const GAP = 0.35;

function wordCells() {
  const cells = new Set();
  const first = Math.floor((COLS - (WORD.length * 6 - 1)) / 2);
  [...WORD].forEach((letter, i) => {
    GLYPHS[letter].forEach((row, r) => {
      [...row].forEach((bit, c) => bit === '1' && cells.add(`${first + i * 6 + c},${r}`));
    });
  });
  return { cells, first };
}

function grid(t) {
  const rand = rng(11);
  const { cells, first } = wordCells();
  const empty = [];
  const lit = [];
  const bloom = [];

  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const x = GRID_X + c * PITCH;
      const y = GRID_Y + r * PITCH;
      const box = `x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="3"`;
      if (!cells.has(`${c},${r}`)) {
        const ghost = rand() < 0.06;
        empty.push(
          ghost
            ? `<rect class="e gh" ${box} style="animation-delay:${round(2 + rand() * 12)}s"/>`
            : `<rect class="e" ${box}/>`,
        );
        continue;
      }
      const level = rand() < 0.28 ? 2 : 3;
      const pop = round(0.15 + (c - first) * 0.028 + r * 0.016);
      const wave = round(2.6 + (c - first) * 0.05);
      lit.push(`<rect class="g${level}" ${box} style="animation-delay:${pop}s,${wave}s"/>`);
      bloom.push(`<circle cx="${x + CELL / 2}" cy="${y + CELL / 2}" r="19"/>`);
    }
  }

  const bandY = GRID_Y - 24;
  const bandHeight = ROWS * PITCH + 44;
  const glow = t.glow ? `<g class="halo" fill="url(#bloom)">${bloom.join('')}</g>` : '';
  return (
    glow +
    empty.join('') +
    lit.join('') +
    `<rect y="${bandY}" width="${FADE}" height="${bandHeight}" fill="url(#left)"/>` +
    `<rect x="${WIDTH - FADE}" y="${bandY}" width="${FADE}" height="${bandHeight}" fill="url(#right)"/>`
  );
}

function typed(t) {
  let clock = 0;
  const slots = PHRASES.map((phrase) => {
    const start = clock;
    const typedAt = start + phrase.length * TYPE_SPEED;
    const eraseAt = typedAt + HOLD;
    const erasedAt = eraseAt + phrase.length * ERASE_SPEED;
    clock = erasedAt + GAP;
    return { phrase, start, typedAt, eraseAt, erasedAt, end: clock };
  });
  const total = round(clock);
  const pct = (seconds) => round((seconds / total) * 100);
  const longest = Math.max(...PHRASES.map((p) => p.length));
  const css = [];

  const lines = slots.map(({ phrase, start, typedAt, eraseAt, erasedAt, end }, i) => {
    const width = round(phrase.length * CHAR);

    css.push(
      `@keyframes c${i}{0%,${pct(start)}%{transform:translateX(0);animation-timing-function:steps(${phrase.length},end)}` +
        `${pct(typedAt)}%{transform:translateX(${width}px);animation-timing-function:step-end}` +
        `${pct(eraseAt)}%{transform:translateX(${width}px);animation-timing-function:steps(${phrase.length},end)}` +
        `${pct(erasedAt)}%,100%{transform:translateX(0)}}`,
      i === 0
        ? `@keyframes v0{0%{opacity:1}${pct(end)}%,100%{opacity:0}}`
        : `@keyframes v${i}{0%{opacity:0}${pct(start)}%{opacity:1}${end < total ? `${pct(end)}%,` : ''}100%{opacity:0}}`,
      `.v${i}{opacity:${i === 0 ? 1 : 0};animation:v${i} ${total}s step-end ${TYPE_DELAY}s infinite both}`,
      `.c${i}{transform:translateX(${width}px);animation:c${i} ${total}s ${TYPE_DELAY}s infinite both}`,
    );

    return (
      `<g class="v${i}">` +
      `<text class="t" x="${TYPE_X}" y="${TYPE_Y}" font-size="${TYPE_SIZE}" textLength="${width}" lengthAdjust="spacing">${esc(phrase)}</text>` +
      `<g class="c${i}">` +
      `<rect x="${TYPE_X}" y="${TYPE_Y - 22}" width="${round(longest * CHAR + 40)}" height="32" fill="${t.card}"/>` +
      `<rect class="cur" x="${TYPE_X + 3}" y="${TYPE_Y - 18}" width="10" height="23" rx="2" fill="${t.scale[3]}"/>` +
      `</g></g>`
    );
  });

  return {
    css: css.join(''),
    clip: `<clipPath id="line"><rect x="${TYPE_X - 1}" y="${TYPE_Y - 24}" width="${round(longest * CHAR + 20)}" height="36"/></clipPath>`,
    body:
      `<path d="M40 ${TYPE_Y - 15}l8.5 7.5-8.5 7.5" fill="none" stroke="${t.scale[3]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g clip-path="url(#line)">${lines.join('')}</g>`,
  };
}

function legend(t) {
  const cells = [t.cell, ...t.scale]
    .map((fill, i) => `<rect x="${678 + i * 16}" y="${LEGEND_Y}" width="12" height="12" rx="3" fill="${fill}"/>`)
    .join('');
  return (
    `<text class="m" x="668" y="${LEGEND_Y + 11}" font-size="15" text-anchor="end">less</text>${cells}` +
    `<text class="m" x="764" y="${LEGEND_Y + 11}" font-size="15">more</text>`
  );
}

export function hero(t) {
  const line = typed(t);
  const css = [
    `text{font-family:${FONT}}`,
    `.t{fill:${t.text}}.m{fill:${t.muted}}.e{fill:${t.cell}}`,
    ...[2, 3].map(
      (level) =>
        `.g${level}{fill:${t.scale[level]};transform-box:fill-box;transform-origin:center;` +
        `animation:pop .5s ease-out both,w${level} 9s linear infinite}` +
        `@keyframes w${level}{0%,8%,100%{fill:${t.scale[level]}}3%{fill:${t.peak}}}`,
    ),
    `@keyframes pop{0%{fill:${t.scale[0]}}55%{transform:scale(1.22)}}`,
    `.gh{animation:gh 14s ease-in-out infinite}@keyframes gh{0%,12%,100%{fill:${t.cell}}5%{fill:${t.scale[1]}}}`,
    '.halo{animation:halo 2.4s ease-out both}@keyframes halo{0%,35%{opacity:0}}',
    '.cur{animation:blink 1.1s step-end infinite}@keyframes blink{50%{opacity:0}}',
    line.css,
    REDUCED_MOTION,
  ].join('');

  const fade = (id, from, to) =>
    `<linearGradient id="${id}"><stop offset="0" stop-color="${t.card}" stop-opacity="${from}"/><stop offset="1" stop-color="${t.card}" stop-opacity="${to}"/></linearGradient>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title">` +
    `<title id="title">Hurera Nadeem, ${TITLE}</title>` +
    `<style>${css}</style>` +
    `<defs>` +
    fade('left', 1, 0) +
    fade('right', 0, 1) +
    `<radialGradient id="bloom"><stop offset="0" stop-color="${t.scale[3]}" stop-opacity=".2"/><stop offset="1" stop-color="${t.scale[3]}" stop-opacity="0"/></radialGradient>` +
    line.clip +
    `</defs>` +
    `<rect width="${WIDTH}" height="${HEIGHT}" rx="14" fill="${t.card}"/>` +
    grid(t) +
    `<rect x=".5" y=".5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="13.5" fill="none" stroke="${t.line}"/>` +
    `<text x="40" y="46" font-size="17"><tspan class="m">&lt; </tspan><tspan class="t" font-weight="600">hurera nadeem</tspan><tspan class="m"> /&gt;</tspan></text>` +
    `<text class="m" x="${WIDTH - 40}" y="46" font-size="16" text-anchor="end">${TITLE}</text>` +
    line.body +
    legend(t) +
    `</svg>\n`
  );
}
