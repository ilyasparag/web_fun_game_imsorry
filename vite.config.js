import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// Vercel এ deploy করলে VERCEL_PROJECT_PRODUCTION_URL নিজে থেকেই পাওয়া যায়।
// নিজের ডোমেইন থাকলে Vercel এ SITE_URL env দিয়ে দিলেই হবে (যেমন https://sorry.example.com)
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '');

export default defineConfig({
  plugins: [
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    },
    {
      // শুধু লোকাল dev এ: tools/assets.html থেকে OG ছবি আর আইকন public/ ফোল্ডারে সেভ করার জন্য
      name: 'dev-asset-saver',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use('/__save', (req, res) => {
          const name = new URL(req.url, 'http://x').searchParams.get('name') || '';
          if (req.method !== 'POST' || !/^[a-z0-9-]+\.png$/.test(name)) {
            res.statusCode = 400;
            return res.end('bad request');
          }
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            fs.writeFileSync(path.resolve('public', name), Buffer.concat(chunks));
            res.end('ok');
          });
        });
      },
    },
  ],
});
