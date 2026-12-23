export default async function run(page, ui) {
  const origin = "https://dev.effortsengineers.in";

  await page.goto(origin + "/products", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("input[aria-label*='Search replacement parts']", { timeout: 15000 });
  let snapshot = await ui.snapshot();
  const searchRef = snapshot.match(/@(e\d+) textbox "Search replacement parts/)?.[1];
  if (!searchRef) return { error: "Catalog search input not found", snapshot };

  await ui.fill(searchRef, "Carrier");
  await page.waitForTimeout(1200);
  const searchResult = await page.evaluate(() => ({
    url: location.href,
    cards: [...document.querySelectorAll(".product-card-modern")].map((element) => element.innerText).slice(0, 10),
    cardCount: document.querySelectorAll(".product-card-modern").length,
    allCardsContainCarrier: [...document.querySelectorAll(".product-card-modern")]
      .every((element) => element.innerText.toLowerCase().includes("carrier")),
    noResults: document.body.innerText.includes("No matching parts"),
  }));

  await page.goto(origin + "/contact", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForSelector("button[type='submit']", { timeout: 15000 });
  snapshot = await ui.snapshot();
  const submitRef = snapshot.match(/@(e\d+) button "Submit Enquiry \/ RFQ/)?.[1];
  if (!submitRef) return { error: "Contact submit button not found", snapshot, searchResult };

  await ui.click(submitRef);
  await page.waitForTimeout(250);
  const emptySubmit = await page.evaluate(() => ({
    activeName: document.activeElement?.getAttribute("name") || document.activeElement?.id || "",
    activeValidation: document.activeElement?.validationMessage || "",
    invalid: [...document.querySelectorAll("input,select,textarea")]
      .filter((element) => element.matches(":invalid") && element.type !== "hidden")
      .map((element) => ({
        name: element.name || element.id,
        type: element.type,
        required: element.required,
        validationMessage: element.validationMessage,
      })),
  }));

  await page.evaluate(() => {
    const set = (name, value) => {
      const element = document.querySelector(`[name='${name}']`);
      if (!element) return;
      element.value = value;
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
    };
    set("name", "QA Tester");
    set("company", "QA Company");
    set("email", "not-an-email");
    set("phone", "123");
  });
  await ui.click(submitRef);
  await page.waitForTimeout(250);
  const invalidValues = await page.evaluate(() => ({
    activeName: document.activeElement?.getAttribute("name") || document.activeElement?.id || "",
    activeValidation: document.activeElement?.validationMessage || "",
    email: document.querySelector("[name='email']")?.validationMessage || "",
    phone: document.querySelector("[name='phone']")?.validationMessage || "",
    phoneValid: document.querySelector("[name='phone']")?.checkValidity() || false,
  }));

  return { searchResult, emptySubmit, invalidValues };
}
