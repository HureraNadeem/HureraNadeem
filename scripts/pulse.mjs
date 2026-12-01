import { FONT, REDUCED_MOTION, WIDTH, round } from './theme.mjs';

const HEIGHT = 250;
const LEFT = 40;
const INNER = WIDTH - LEFT * 2;

const NUM_Y = 104;
const NUM_SIZE = 40;
const DIGIT = NUM_SIZE * 0.6;
const REEL = 48;

const BAR_BASE = 206;
const BAR_MAX = 52;

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const compact = (v) => (v >= 100000 ? `${Math.round(v / 1000)}k` : v.toLocaleString('en-US'));

function figure(value, x, column) {
  return [...compact(value)]
    .map((char, i) => {
      const cx = round(x + i * DIGIT + DIGIT / 2);
      if (!/\d/.test(char)) return `<text class="t f" x="${cx}" y="${NUM_Y}">${char}</text>`;
      const reel = Array.from({ length: Number(char) + 1 }, (_, d) => `<tspan x="${cx}" dy="${d ? REEL : 0}">${d}</tspan>`);
      const duration = round(1.1 + column * 0.15 + i * 0.12);
      return `<text class="t f roll" y="${NUM_Y}" style="--d:${char};animation-duration:${duration}s">${reel.join('')}</text>`;
    })
    .join('');
}

function bars(t, weeks) {
  const peak = Math.max(1, ...weeks.map((w) => w.total));
  const pitch = INNER / weeks.length;
  const width = round(pitch * 0.68);
  return weeks
    .map((week, i) => {
      const ratio = week.total / peak;
      const height = week.total ? round(Math.max(5, ratio * BAR_MAX)) : 3;
      const fill = week.total ? t.scale[Math.min(3, Math.floor(ratio * 4))] : t.cell;
      const x = round(LEFT + i * pitch + (pitch - width) / 2);
      return `<rect class="b" x="${x}" y="${round(BAR_BASE - height)}" width="${width}" height="${height}" rx="2.5" fill="${fill}" style="animation-delay:${round(0.25 + i * 0.016)}s"/>`;
    })
    .join('');
}

export function pulse(t, stats) {
  const figures = [
    [stats.lastYear, 'last 12 months'],
    [stats.activeDays, 'of 365 days'],
    [stats.longestStreak, 'longest streak'],
    [stats.allTime, `since ${stats.since}`],
  ];
  const column = INNER / figures.length;
  const [year, month] = stats.weeks[0].start.split('-');

  const css = [
    `text{font-family:${FONT}}`,
    `.t{fill:${t.text}}.m{fill:${t.muted}}`,
    `.f{font-size:${NUM_SIZE}px;font-weight:700;text-anchor:middle}`,
    `.roll{transform:translateY(calc(var(--d)*-${REEL}px));animation:roll 1.4s cubic-bezier(.16,1,.3,1) both}`,
    '@keyframes roll{from{transform:translateY(0)}}',
    '.b{transform-box:fill-box;transform-origin:50% 100%;animation:grow .8s cubic-bezier(.2,.9,.3,1) both}',
    '@keyframes grow{from{transform:scaleY(0)}}',
    '.dot{animation:ping 2.4s ease-in-out infinite}@keyframes ping{50%{opacity:.25}}',
    REDUCED_MOTION,
  ].join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title">` +
    `<title id="title">${compact(stats.lastYear)} GitHub contributions in the last 12 months</title>` +
    `<style>${css}</style>` +
    `<defs><clipPath id="reel"><rect x="0" y="${NUM_Y - 36}" width="${WIDTH}" height="46"/></clipPath></defs>` +
    `<rect x=".5" y=".5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="13.5" fill="${t.card}" stroke="${t.line}"/>` +
    `<text class="t" x="${LEFT}" y="46" font-size="17" font-weight="600">contributions</text>` +
    `<circle class="dot" cx="${WIDTH - LEFT - 140}" cy="40" r="4" fill="${t.scale[3]}"/>` +
    `<text class="m" x="${WIDTH - LEFT}" y="46" font-size="16" text-anchor="end">updated daily</text>` +
    `<g clip-path="url(#reel)">${figures.map(([value], i) => figure(value, LEFT + i * column, i)).join('')}</g>` +
    figures.map(([, label], i) => `<text class="m" x="${round(LEFT + i * column)}" y="132" font-size="17">${label}</text>`).join('') +
    bars(t, stats.weeks) +
    `<text class="m" x="${LEFT}" y="230" font-size="14">${MONTHS[Number(month) - 1]} ${year}</text>` +
    `<text class="m" x="${WIDTH - LEFT}" y="230" font-size="14" text-anchor="end">today</text>` +
    `</svg>\n`
  );
}
