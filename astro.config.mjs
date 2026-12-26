import { defineConfig, fontProviders } from 'astro/config';

const huruf = (paket, tebal) => ({ src: [`./node_modules/@fontsource/${paket}-latin-${tebal}-normal.woff2`], weight: tebal, style: 'normal' });

// Di komputer sendiri, /admin/ langsung terbuka seperti di situs daring.
const admin = {
  name: 'admin',
  configureServer: server => {
    server.middlewares.use((minta, jawab, lanjut) => {
      if (!/^\/admin\/?$/.test(minta.url)) return lanjut();
      jawab.writeHead(302, { Location: '/admin/index.html' }).end();
    });
  }
};

export default defineConfig({
  // Ganti bila memakai domain sendiri. Bila dipasang di subfolder, tambahkan base: '/nama-repo'.
  site: 'https://ahnafaliyyu.github.io',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: { plugins: [admin] },
  // Font dilayani dari situs sendiri, tanpa permintaan ke Google.
  fonts: [
    { provider: fontProviders.local(), name: 'Caveat Brush', cssVariable: '--hand', fallbacks: ['Segoe Print', 'cursive'], options: { variants: [huruf('caveat-brush/files/caveat-brush', '400')] } },
    { provider: fontProviders.local(), name: 'DM Mono', cssVariable: '--mono', fallbacks: ['Consolas', 'monospace'], options: { variants: [huruf('dm-mono/files/dm-mono', '400'), huruf('dm-mono/files/dm-mono', '500')] } }
  ]
});
