import { ICONS } from './icons.mjs';
import { REDUCED_MOTION, WIDTH, round } from './theme.mjs';

const HEIGHT = 56;
const SIZE = 28;
const LEFT = 40;

export function stack(t) {
  const names = Object.keys(ICONS);
  const slot = (WIDTH - LEFT * 2) / names.length;
  const scale = round(SIZE / 24);

  const icons = names
    .map((name, i) => {
      const x = round(LEFT + i * slot + (slot - SIZE) / 2);
      const y = (HEIGHT - SIZE) / 2;
      return `<g transform="translate(${x} ${y}) scale(${scale})"><path class="i" style="animation-delay:${round(i * 0.05)}s" d="${ICONS[name]}"/></g>`;
    })
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title">` +
    `<title id="title">Stack: ${names.join(', ')}</title>` +
    `<style>.i{fill:${t.muted};animation:rise .6s ease-out both}@keyframes rise{from{opacity:.3;transform:translateY(4px)}}${REDUCED_MOTION}</style>` +
    icons +
    `</svg>\n`
  );
}
