import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DOMAIN = 'https://heapspark.com';

const items = [
  {
    title: 'Heapspark Plate',
    description: 'Revolutionary QR Code enabled review plates',
    link: '/product/heapspark-plate',
    pubDate: new Date().toUTCString()
  },
  {
    title: 'Heapspark Stand',
    description: 'Premium QR Code & NFC enabled review stands',
    link: '/product/heapspark-stand',
    pubDate: new Date().toUTCString()
  },

  {
    title: 'Heapspark AI',
    description: 'AI-powered software solutions for your business',
    link: '/software/heapspark-ai',
    pubDate: new Date().toUTCString()
  },
  {
    title: 'Smart Website',
    description: 'All-in-one smart website package',
    link: '/offer/smart-website',
    pubDate: new Date().toUTCString()
  },
  {
    title: 'Refund Policy',
    description: 'Refund and return policy for Heapspark products',
    link: '/refund-policy',
    pubDate: new Date().toUTCString()
  }
];

const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Heapspark</title>
  <link>${DOMAIN}</link>
  <description>Digital Growth Operator in Mauritius</description>
  <atom:link href="${DOMAIN}/rss.xml" rel="self" type="application/rss+xml" />
${items.map(item => `  <item>
    <title>${item.title}</title>
    <link>${DOMAIN}${item.link}</link>
    <description>${item.description}</description>
    <pubDate>${item.pubDate}</pubDate>
    <guid>${DOMAIN}${item.link}</guid>
  </item>`).join('\n')}
</channel>
</rss>`;

const publicDir = path.join(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(path.join(publicDir, 'rss.xml'), rss);
console.log('RSS feed generated successfully at public/rss.xml');
