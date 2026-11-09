import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DOMAIN = 'https://heapspark.com';

// Static routes
const staticRoutes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/directory', priority: '0.9', changefreq: 'daily' },
  { path: '/for-businesses', priority: '0.9', changefreq: 'weekly' },
  { path: '/advertise', priority: '0.9', changefreq: 'weekly' },
  { path: '/categories', priority: '0.8', changefreq: 'weekly' },
  { path: '/locations', priority: '0.8', changefreq: 'weekly' },
  { path: '/offer/smart-website', priority: '0.8', changefreq: 'weekly' },
  { path: '/product/heapspark-plate', priority: '0.7', changefreq: 'monthly' },
  { path: '/product/heapspark-stand', priority: '0.7', changefreq: 'monthly' },
  { path: '/software/heapspark-ai', priority: '0.7', changefreq: 'monthly' },
  { path: '/partner', priority: '0.7', changefreq: 'weekly' },
  { path: '/audit', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', priority: '0.6', changefreq: 'yearly' },
  { path: '/offer', priority: '0.6', changefreq: 'weekly' },
  { path: '/referral-program', priority: '0.5', changefreq: 'monthly' },
  { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/refund-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms-conditions', priority: '0.3', changefreq: 'yearly' }
];

// Category slugs (kept in sync with src/data/directory.ts)
const CATEGORIES = [
  'restaurants', 'beauty', 'automotive', 'home-services', 'construction',
  'health', 'professional-services', 'shopping', 'fitness', 'hotels',
  'tourism', 'education', 'technology', 'real-estate', 'financial',
  'events', 'other'
];

// District + locality taxonomy (kept in sync with src/data/directory.ts)
const DISTRICTS = [
  { slug: 'port-louis', localities: ['port-louis','pailles','roche-terre','belle-rose','cassis','plaine-verte','tranquebar','vallee-pitot'] },
  { slug: 'pamplemousses', localities: ['pamplemousses','goodlands','grand-baie','cap-malheureux','trou-aux-biches','mont-choisy','grand-gaube','pointe-aux-piments','albion','triolet','baie-du-tombeau','fond-du-sac','notre-dame','calebasses','creve-coeur','le-hochet','plaine-des-papayes','ville-bague','petit-raffray','abercrombie','congomah'] },
  { slug: 'riviere-du-rempart', localities: ['riviere-du-rempart','mapou','roches-noires','lavenir','esperance-trebuchet','depinay','belle-vue-maurel','piton','camp-diable','queen-victoria','camp-ithier','olivia','bois-des-amourettes'] },
  { slug: 'flacq', localities: ['centre-de-flacq','poste-de-flacq','belle-mare','quatre-cocos','camp-de-masque','camp-de-masque-pave','camp-thorel','seizieme-mille','laventure','bon-accueil','bel-air-riviere-seche','ecroignard','grande-retraite','quatre-soeurs','deux-fers','brisee-verdiere','mdine-camp-de-masque','plaine-des-roches','saint-julien-dhotman','petit-bel-air','grand-sable'] },
  { slug: 'moka', localities: ['moka','saint-pierre','camp-thorel','providence','highlands','helvetia','montagne-blanche','dagotiere','eau-coulee','quartier-militaire','melrose','palma','cottage'] },
  { slug: 'plaines-wilhems', localities: ['curepipe','vacoas','quatre-bornes','beau-bassin','rose-hill','phoenix','floreal','saint-jean','trianon','camp-fouquereaux','la-marie','surinam','solferino','montagne-longue','la-laura-malenga','coromandel','soreze'] },
  { slug: 'grand-port', localities: ['mahebourg','rose-belle','plaine-magnien','surinam','nouvelle-france','grand-sable','quatre-soeurs','mare-dalbert','mare-la-chaux','mare-tabac','bois-des-amourettes','union-park','cluny','lescalier','bambous-virieux','esperance-trebuchet','vieux-grand-port','dubreuil','ferney','camp-diable','grand-river-south-east','providence','riviere-des-creoles','bel-air-riviere-seche'] },
  { slug: 'savanne', localities: ['souillac','surinam','saint-aubin','cluny','riviere-des-anguilles','grand-bois','camp-diable','chemin-grenier','britannia','bel-ombre','riviere-des-creoles','benares','bois-cheri','saint-hubert','baie-du-cap','tyack','combo','riviere-du-poste'] },
  { slug: 'black-river', localities: ['flic-en-flac','tamarin','cascavelle','case-noyale','bel-ombre','le-morne','bambous','gros-cailloux','petite-riviere','albion','la-gaulette','richelieu','chamarel','grande-riviere-noire','les-salines'] }
];

// Build combo landing page routes:
// 1. /category/:categorySlug/:districtSlug  (category + district)
// 2. /:categorySlug/:localitySlug           (category + locality)
const comboRoutes = [];

// Category + district combos
CATEGORIES.forEach((cat) => {
  DISTRICTS.forEach((d) => {
    comboRoutes.push({
      path: `/category/${cat}/${d.slug}`,
      priority: '0.6',
      changefreq: 'weekly'
    });
  });
});

// Category + locality combos (only for a curated set of well-known localities
// to avoid generating thousands of thin pages). We expose the major towns.
const MAJOR_LOCALITIES = [
  'port-louis', 'curepipe', 'vacoas', 'quatre-bornes', 'beau-bassin',
  'rose-hill', 'grand-baie', 'goodlands', 'mahébourg', 'mahebourg',
  'flic-en-flac', 'tamarin', 'souillac', 'trou-aux-biches', 'moka',
  'saint-pierre', 'centre-de-flacq', 'rose-belle', 'plaine-magnien',
  'bambous', 'albion', 'phoenix', 'floreal', 'pailles', 'cassis',
  'mapou', 'goodlands', 'cap-malheureux', 'mont-choisy', 'grand-gaube',
  'pointe-aux-piments', 'triolet', 'chemin-grenier', 'baie-du-cap',
  'la-gaulette', 'chamarel', 'le-morne', 'richelieu'
];

// De-duplicate locality slugs
const uniqueLocalities = [...new Set(MAJOR_LOCALITIES)];

CATEGORIES.forEach((cat) => {
  uniqueLocalities.forEach((loc) => {
    comboRoutes.push({
      path: `/${cat}/${loc}`,
      priority: '0.6',
      changefreq: 'weekly'
    });
  });
});

const allRoutes = [...staticRoutes, ...comboRoutes];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes.map(route => `  <url>
    <loc>${DOMAIN}${route.path}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

const publicDir = path.join(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
console.log(`Sitemap generated with ${allRoutes.length} URLs at public/sitemap.xml`);
