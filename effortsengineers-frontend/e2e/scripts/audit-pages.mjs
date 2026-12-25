import { chromium } from '@playwright/test';
import fs from 'fs';

const base = 'https://dev.effortsengineers.in';
const paths = ['/', '/about', '/services', '/productsourcing', '/global-reach',
  '/warranty', '/contact', '/products', '/products/1', '/products/100',
  '/products/250', '/products/496', '/privacy', '/terms', '/auth/login'];

const browser = await chromium.launch();
const results = [];
for (const p of paths) {
  const page = await browser.newPage();
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const res = await page.goto(base + p, { waitUntil: 'networkidle' });
  results.push(await page.evaluate(([path, status, errors]) => {
    const m = n => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content;
    return {
      path, status, errors,
      title: document.title,
      description: m('description'),
      robots: m('robots'),
      canonical: document.querySelector('link[rel=canonical]')?.href,
      ogImage: m('og:image'),
      lang: document.documentElement.lang,
      h1: document.querySelectorAll('h1').length,
      imagesNoAlt: document.querySelectorAll('img:not([alt])').length,
      unlabelled: [...document.querySelectorAll('input,select,textarea')]
        .filter(e => e.type !== 'hidden' && !e.labels?.length && !e.ariaLabel
          && !e.getAttribute('aria-labelledby')).map(e => e.name || e.id),
      jsonLd: document.querySelectorAll('script[type="application/ld+json"]').length,
      placeholders: /sizes to add|lorem|TODO|TBD/i.test(document.body.innerText),
      hoursText: document.body.innerText.match(/Business hours:[^\n]*/)?.[0],
      shop11: document.body.innerText.match(/Shop No\. 11 ·[^\n]*/)?.[0],
    };
  }, [p, res.status(), errors]));
  await page.close();
}
await browser.close();
fs.writeFileSync('audit-results.json', JSON.stringify(results, null, 2));
console.table(results.map(r => ({ path: r.path, status: r.status, robots: r.robots,
  ogImage: !!r.ogImage, h1: r.h1, noAlt: r.imagesNoAlt, placeholders: r.placeholders })));