export default async function run(page, ui) {
  const origin = "https://dev.effortsengineers.in";
  const sizes = [
    { width: 320, height: 568 },
    { width: 768, height: 1024 },
  ];
  const results = [];

  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto(origin + "/products", { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForSelector(".product-card-modern", { timeout: 15000 });
    const state = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
      clipped: [...document.querySelectorAll("h1,h2,h3,p,a,button,span")]
        .filter((element) => element.scrollWidth > element.clientWidth + 2)
        .map((element) => ({ tag: element.tagName, text: element.innerText.slice(0, 80), scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }))
        .slice(0, 20),
    }));
    results.push({ size, state });
  }

  return results;
}
