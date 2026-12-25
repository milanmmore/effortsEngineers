import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage();
const bad = [];
for (let id = 1; id <= 496; id++) {
  await page.goto(`https://dev.effortsengineers.in/products/${id}`, { waitUntil: 'domcontentloaded' });
  const title = await page.title();
  if (!/Carrier|Grasso|Kirloskar|Mycom|Sabroe|Vilter/i.test(title)) bad.push({ id, title });
}
await browser.close();
console.log(bad.length ? bad : 'All 496 titles look like compressor parts');