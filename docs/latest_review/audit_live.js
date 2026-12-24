const https = require('https');

const BASE = 'https://dev.effortsengineers.in';
const ROUTES = [
  '/', '/products', '/contact', '/services', '/about',
  '/warranty', '/terms', '/privacy', '/global-reach',
  '/productsourcing', '/robots.txt', '/sitemap.xml', '/brochure.pdf',
  '/auth/login', '/auth/register', '/admin/dashboard', '/client/dashboard'
];

const results = [];
let pending = ROUTES.length;

function checkRoute(path) {
  const url = BASE + path;
  const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 AuditBot' } }, res => {
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => {
      const h = res.headers;
      results.push({
        path,
        status: res.statusCode,
        finalUrl: res.headers['location'] || url,
        csp:   h['content-security-policy'] ? 'present' : 'MISSING',
        hsts:  h['strict-transport-security'] ? 'present' : 'MISSING',
        xcto:  h['x-content-type-options'] || 'MISSING',
        xframe: h['x-frame-options'] || 'MISSING',
        xrobot: h['x-robots-tag'] || 'none',
        powered: h['x-powered-by'] || 'hidden',
        noindex: body.includes('noindex') || (h['x-robots-tag'] || '').includes('noindex'),
        h1: (body.match(/<h1[^>]*>([^<]+)<\/h1>/) || [])[1] || 'not found',
        canonical: (body.match(/rel="canonical"[^>]*href="([^"]+)"/) || body.match(/href="([^"]+)"[^>]*rel="canonical"/) || [])[1] || 'not found',
        title: (body.match(/<title>([^<]+)<\/title>/) || [])[1] || 'not found',
        hasGstin: body.includes('GSTIN') || body.includes('gstin'),
        bodyLen: body.length
      });
      if (--pending === 0) {
        console.log(JSON.stringify(results, null, 2));
      }
    });
  });
  req.on('error', e => {
    results.push({ path, error: e.message });
    if (--pending === 0) console.log(JSON.stringify(results, null, 2));
  });
  req.setTimeout(15000, () => {
    results.push({ path, error: 'timeout' });
    req.destroy();
    if (--pending === 0) console.log(JSON.stringify(results, null, 2));
  });
}

ROUTES.forEach(checkRoute);
