export const WIDTH = 840;

export const FONT =
  "ui-monospace,'SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono','DejaVu Sans Mono',monospace";

export const themes = [
  {
    name: 'dark',
    card: '#0e1011',
    line: '#2d3337',
    text: '#e8eae9',
    muted: '#8f979b',
    cell: '#1a1e21',
    scale: ['#4d340a', '#8f5c0c', '#d48a10', '#fca311'],
    peak: '#ffd27a',
    glow: true,
  },
  {
    name: 'light',
    card: '#ffffff',
    line: '#d9dbdf',
    text: '#313638',
    muted: '#5c6366',
    cell: '#eef0eb',
    scale: ['#fde4b0', '#fdc75f', '#fca311', '#c77700'],
    peak: '#8f5500',
    glow: false,
  },
];

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const round = (v) => +v.toFixed(2);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const REDUCED_MOTION = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
