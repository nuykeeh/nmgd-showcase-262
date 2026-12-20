import { defineConfig } from 'astro/config';

// 기본값은 GitHub Pages 시안 주소다.
// 카페24에 올릴 때: SITE_URL=https://showcase262.nmgd.kr BASE_PATH=/ npm run build
const site = process.env.SITE_URL ?? 'https://nuykeeh.github.io';
const base = process.env.BASE_PATH ?? '/nmgd-showcase-262';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
