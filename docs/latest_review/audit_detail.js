const https = require('https');
const BASE = 'https://dev.effortsengineers.in';

function get(path, cb) {
  https.get(BASE + path, { headers: { 'User-Agent': 'Mozilla/5.0 AuditBot' } }, res => {
    let b = '';
    res.on('data', d => b += d);
    res.on('end', () => cb(null, res.statusCode, res.headers, b));
  }).on('error', e => cb(e));
}

// 1. robots.txt
get('/robots.txt', (e, s, h, b) => {
  console.log('=== ROBOTS.TXT ===');
  console.log(b.substring(0, 800));
});

// 2. sitemap URL count
get('/sitemap.xml', (e, s, h, b) => {
  const count = (b.match(/<loc>/g) || []).length;
  console.log('=== SITEMAP ===');
  console.log('URL count:', count);
  const sample = b.match(/<loc>([^<]+)<\/loc>/g)?.slice(0, 5) || [];
  console.log('Sample URLs:', sample.join(' | '));
});

// 3. Homepage meta robots check
get('/', (e, s, h, b) => {
  console.log('=== HOME META ROBOTS ===');
  const metaRobots = b.match(/<meta[^>]*name="robots"[^>]*>/gi) || [];
  console.log('meta robots tags:', metaRobots.join(' | ') || 'NONE FOUND');
  console.log('x-robots-tag header:', h['x-robots-tag'] || 'none');
  console.log('noindex in body:', b.includes('noindex'));
  const h1match = b.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  console.log('H1 raw:', h1match ? h1match[1].replace(/<[^>]+>/g,'').trim() : 'not found');
  console.log('40+ Years:', b.includes('40+'));
  console.log('40 Years (exact):', b.includes('>40 Years') || b.includes('"40 Years'));
  console.log('Since 1986 in H1:', b.includes('Since 1986'));
  console.log('Doubled asterisk:', b.includes('* *'));
  console.log('Sourced on Enquiry section:', b.includes('sourced-on-enquiry') || b.includes('Sourced on Enquiry'));
});

// 4. Terms GSTIN check
get('/terms', (e, s, h, b) => {
  console.log('=== TERMS ===');
  console.log('GSTIN present:', b.includes('GSTIN') || b.includes('gstin'));
  console.log('Cancellation/refund:', b.includes('cancellation') || b.includes('refund') || b.includes('return'));
  console.log('411016 pincode:', b.includes('411016'));
  console.log('Terms of Service (bad label):', b.includes('Terms of Service'));
  console.log('pricing indicator:', b.includes('pricing indicator'));
});

// 5. Products page - placeholder text check
get('/products', (e, s, h, b) => {
  console.log('=== PRODUCTS ===');
  console.log('Placeholder (sizes to add):', b.includes('sizes to add') || b.includes('to add'));
  console.log('Pagination present:', b.includes('page=2') || b.includes('pagination') || b.includes('Next'));
  console.log('Product count text:', (b.match(/Showing[\s\S]{0,40}products/i) || ['not found'])[0]);
  console.log('Representative image badge:', b.includes('Representative') || b.includes('representative'));
});

// 6. Contact - honeypot check
get('/contact', (e, s, h, b) => {
  console.log('=== CONTACT ===');
  console.log('Honeypot visible text:', b.includes('Leave this field empty'));
  console.log('aria-hidden honeypot:', b.includes('aria-hidden'));
  console.log('411016 pincode:', b.includes('411016'));
  console.log('sales@ email:', b.includes('sales@effortsengineers'));
  console.log('personal email:', b.includes('efforts.engineers@gmail') || b.includes('saurabh@'));
});

// 7. Admin dashboard - should be protected
get('/admin/dashboard', (e, s, h, b) => {
  console.log('=== ADMIN DASHBOARD ===');
  console.log('Status:', s);
  console.log('noindex:', b.includes('noindex'));
  console.log('Admin content exposed in SSR:', b.includes('Admin Dashboard') || b.includes('admin-panel'));
});
