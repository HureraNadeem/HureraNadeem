import { mkdir, writeFile } from 'node:fs/promises';
import { fetchStats } from './github.mjs';
import { hero } from './hero.mjs';
import { pulse } from './pulse.mjs';
import { stack } from './stack.mjs';
import { themes } from './theme.mjs';

const login = process.env.PROFILE_LOGIN || 'HureraNadeem';
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.error('GITHUB_TOKEN is required');
  process.exit(1);
}

const stats = await fetchStats(login, token);
const out = new URL('../assets/', import.meta.url);
await mkdir(out, { recursive: true });

for (const theme of themes) {
  await writeFile(new URL(`hero-${theme.name}.svg`, out), hero(theme));
  await writeFile(new URL(`pulse-${theme.name}.svg`, out), pulse(theme, stats));
  await writeFile(new URL(`stack-${theme.name}.svg`, out), stack(theme));
}

const { weeks, ...totals } = stats;
console.log(login, totals, `${weeks.length} weeks`);
