export default async function run(page, ui) {
  await page.goto("https://dev.effortsengineers.in/products", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector(".product-card-modern", { timeout: 15000 });
  let snapshot = await ui.snapshot();
  const addRef = snapshot.match(/@(e\d+) button "\+ Add to Quote"/)?.[1];
  if (!addRef) return { error: "Add to Quote button not found", snapshot };

  await ui.click(addRef);
  await page.waitForTimeout(250);
  snapshot = await ui.snapshot();
  const openRef = snapshot.match(/@(e\d+) button "📋 Open Quote Builder"/)?.[1];
  if (!openRef) return { error: "Open Quote Builder button not found", snapshot };

  const hitTarget = await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")]
      .find((element) => element.innerText.includes("Open Quote Builder"));
    if (!button) return { found: false };
    const rect = button.getBoundingClientRect();
    const pointElement = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return {
      found: true,
      rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      pointElement: pointElement?.tagName || "",
      pointElementText: pointElement?.innerText?.slice(0, 80) || "",
      buttonAtPoint: pointElement === button || button.contains(pointElement),
    };
  });

  await ui.ref(openRef).evaluate((element) => element.click());
  await page.waitForTimeout(250);
  const drawer = await page.evaluate(() => ({
    text: document.body.innerText.includes("Carrier 06D Series - Connecting Rod"),
    quoteBuilderVisible: document.body.innerText.includes("Quote Builder"),
    drawerPanelVisible: Boolean(document.querySelector(".drawer-panel")),
    itemCount: document.querySelectorAll(".drawer-item-card").length,
  }));

  return { hitTarget, drawer };
}
