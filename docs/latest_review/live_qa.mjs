export default async function run(page, ui) {
  const origin = "https://dev.effortsengineers.in";
  const routes = [
    "/",
    "/products",
    "/contact",
    "/services",
    "/productsourcing",
    "/about",
    "/warranty",
    "/global-reach",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
  ];

  const results = [];

  for (const path of routes) {
    const response = await page.goto(origin + path, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(250);
    const data = await page.evaluate(() => {
      const visible = (element) => {
        const style = getComputedStyle(element);
        return style.display !== "none" && style.visibility !== "hidden" && element.getBoundingRect?.().width > 0;
      };

      return {
        url: location.href,
        title: document.title,
        lang: document.documentElement.lang,
        description: document.querySelector("meta[name='description']")?.content || "",
        robots: document.querySelector("meta[name='robots']")?.content || "",
        canonical: document.querySelector("link[rel='canonical']")?.href || "",
        ogTitle: document.querySelector("meta[property='og:title']")?.content || "",
        ogDescription: document.querySelector("meta[property='og:description']")?.content || "",
        twitterCard: document.querySelector("meta[name='twitter:card']")?.content || "",
        h1: [...document.querySelectorAll("h1")].map((element) => element.innerText.trim()),
        headings: [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((element) => `${element.tagName}:${element.innerText.trim()}`),
        jsonLd: [...document.querySelectorAll("script[type='application/ld+json']")].map((element) => element.textContent),
        images: [...document.querySelectorAll("img")].map((element) => ({
          src: element.getAttribute("src") || "",
          alt: element.getAttribute("alt"),
          complete: element.complete,
          naturalWidth: element.naturalWidth,
        })),
        controlsWithoutNames: [...document.querySelectorAll("input,select,textarea,button,a")]
          .filter((element) => {
            if (element.matches("input[type='hidden']")) return false;
            const text = (element.innerText || "").trim();
            const aria = element.getAttribute("aria-label") || element.getAttribute("aria-labelledby") || "";
            const title = element.getAttribute("title") || "";
            const labels = element.labels ? element.labels.length : 0;
            return !text && !aria && !title && !labels;
          })
          .map((element) => element.outerHTML.slice(0, 240)),
        duplicateIds: [...document.querySelectorAll("[id]")]
          .map((element) => element.id)
          .filter((id, index, ids) => ids.indexOf(id) !== index),
        overflow: {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          bodyScrollWidth: document.body.scrollWidth,
        },
        navigation: performance.getEntriesByType("navigation")[0]
          ? {
              duration: performance.getEntriesByType("navigation")[0].duration,
              domContentLoaded: performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
              transferSize: performance.getEntriesByType("navigation")[0].transferSize,
              decodedBodySize: performance.getEntriesByType("navigation")[0].decodedBodySize,
            }
          : null,
        resourceCount: performance.getEntriesByType("resource").length,
      };
    });

    results.push({
      path,
      status: response?.status() || 0,
      headers: Object.fromEntries(Object.entries(response?.headers() || {}).filter(([key]) =>
        ["content-security-policy", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy", "strict-transport-security", "x-robots-tag"].includes(key)
      )),
      data,
    });
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(origin + "/", { waitUntil: "networkidle", timeout: 30000 });
  await page.screenshot({ path: "d:/EffortsEngineers/docs/latest_review/mobile-home.png", fullPage: true });
  const mobile = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
    viewport: { width: innerWidth, height: innerHeight },
    clippedText: [...document.querySelectorAll("h1,h2,h3,p,a,button,span")]
      .filter((element) => element.scrollWidth > element.clientWidth + 2)
      .map((element) => ({ tag: element.tagName, text: element.innerText.slice(0, 100), scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }))
      .slice(0, 30),
  }));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + "/products", { waitUntil: "networkidle", timeout: 30000 });
  await page.screenshot({ path: "d:/EffortsEngineers/docs/latest_review/desktop-products.png", fullPage: true });
  const desktop = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
    viewport: { width: innerWidth, height: innerHeight },
  }));

  return { results, mobile, desktop };
}
