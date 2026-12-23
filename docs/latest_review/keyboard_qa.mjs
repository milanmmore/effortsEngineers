export default async function run(page, ui) {
  await page.goto("https://dev.effortsengineers.in/contact", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("button[type='submit']", { timeout: 15000 });
  const focusSequence = [];

  for (let index = 0; index < 24; index += 1) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return { tag: "BODY", name: "" };
      const style = getComputedStyle(element);
      return {
        tag: element.tagName,
        name: element.getAttribute("aria-label") || element.innerText?.trim() || element.name || element.id || "",
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        boxShadow: style.boxShadow,
      };
    });
    focusSequence.push(state);
  }

  return { focusSequence, bodyReached: focusSequence.some(({ tag }) => tag === "BODY") };
}
