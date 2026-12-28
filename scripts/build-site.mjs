// Monta a página de apresentação na raiz de dist/, ao lado do app em dist/app/.
import { copyFileSync, cpSync, mkdirSync } from 'node:fs';

cpSync('site', 'dist', { recursive: true });
mkdirSync('dist/img', { recursive: true });
mkdirSync('dist/fonts', { recursive: true });

for (const name of ['prancha', 'atividades', 'primeiro-depois', 'sentimentos'])
  copyFileSync(`docs/img/${name}.png`, `dist/img/${name}.png`);
for (const name of ['curio', 'curio-cantando'])
  copyFileSync(`public/symbols/${name}.svg`, `dist/img/${name}.svg`);
for (const name of ['icon-512', 'apple-touch-icon'])
  copyFileSync(`public/icons/${name}.png`, `dist/img/${name}.png`);
for (const weight of [400, 700]) {
  const file = `andika-latin-${weight}-normal.woff2`;
  copyFileSync(`node_modules/@fontsource/andika/files/${file}`, `dist/fonts/${file}`);
}
