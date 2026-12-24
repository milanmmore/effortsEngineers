export default async function run(page) {
  await page.goto("https://dev.effortsengineers.in", { waitUntil: "domcontentloaded", timeout: 30000 });
  return page.evaluate(() => ({
    lang: document.documentElement.lang,
    jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((script) => script.textContent),
    imagesNoAlt: document.querySelectorAll("img:not([alt])").length,
    unlabelled: [...document.querySelectorAll("input,select,textarea")]
      .filter((element) => element.type !== "hidden" && !element.labels?.length
        && !element.ariaLabel && !element.getAttribute("aria-labelledby"))
      .map((element) => element.name || element.id),
  }));
}
