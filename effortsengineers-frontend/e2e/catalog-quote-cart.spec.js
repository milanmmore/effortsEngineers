import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

test("combined catalog filters, clear filters, and zero results behave correctly", async ({ page }) => {
  await page.goto("/products");
  await expect(page.locator(".product-card-modern")).toHaveCount(24);

  await page.locator(".filter-selects select").nth(0).selectOption("Grasso");
  await page.locator(".filter-selects select").nth(1).selectOption("Cylinder Liner");
  await expect(page.locator(".product-card-modern")).toHaveCount(24);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".product-card-modern")).toHaveCount(24);

  await page.locator(".filter-selects select").nth(0).selectOption("Vilter");
  await page.locator(".filter-selects select").nth(1).selectOption("Cylinder Liner");
  await expect(page.getByRole("heading", { name: "No listed products found for Vilter." })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".product-card-modern")).toHaveCount(24);
});

test("catalog pagination stays bounded and mobile-friendly at 496 products", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products");

  await expect(page.locator(".product-card-modern")).toHaveCount(24);
  await expect(page.getByText("Showing 24 on this page of 496 matching products")).toBeVisible();
  await expect(page.getByRole("link", { name: "Catalog page 2", exact: true })).toBeVisible();
  await expect(page.locator(".product-thumb img").first()).toHaveAttribute("loading", "lazy");
  await expect(page.locator(".representative-photo-label").first()).toHaveText("Representative image");

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(hasHorizontalOverflow).toBe(false);

  await page.getByRole("link", { name: "Catalog page 2", exact: true }).click();
  await expect(page).toHaveURL(/\/products\?page=2/);
  await expect(page.locator(".product-card-modern")).toHaveCount(24);
});

test("catalog cards expose part numbers, detail pages, and part-number search", async ({ page }) => {
  await page.goto("/products");

  const firstCard = page.locator(".product-card-modern").first();
  await expect(firstCard.locator(".product-oem-no")).toHaveText("PART NO: QA-0001");
  await expect(firstCard.getByRole("link", { name: /View details for/ })).toBeVisible();
  await firstCard.getByRole("link", { name: /View details for/ }).click();

  await expect(page).toHaveURL(/\/products\/1/);
  await expect(page.getByRole("heading", { name: "QA Compressor Part 01" })).toBeVisible();
  await expect(page.getByText("QA-0001", { exact: true })).toBeVisible();

  await page.goto("/products?q=QA-0042");
  await expect(page.locator(".product-card-modern")).toHaveCount(1);
  await expect(page.locator(".product-oem-no")).toHaveText("PART NO: QA-0042");
});

test("quote cart handles 20 products, quantity edits, removal, reload, mobile opening, and submission", async ({ page }) => {
  const quotationRequests = [];
  await page.route("**/api/client/quotation", async (route) => {
    quotationRequests.push(route.request().postDataJSON());
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        id: 81,
        quoteId: "EE-QT-PLAYWRIGHT-81",
        notification: { success: true },
      }),
    });
  });

  await page.goto("/products");
  for (let index = 0; index < 20; index += 1) {
    await page.locator(".product-card-modern").nth(index).getByRole("button", { name: "+ Add to Quote" }).click();
    await expect(page.getByRole("heading", { name: "Quote Builder" })).toBeVisible();
    if ([0, 4, 19].includes(index)) {
      await expect(page.getByText(`${index + 1} item${index === 0 ? "" : "s"} selected`)).toBeVisible();
    }
    if (index < 19) await page.getByRole("button", { name: "✕" }).click();
  }

  await expect(page.getByText("20 items selected")).toBeVisible();
  const firstItem = page.locator(".drawer-item-card").first();
  await firstItem.getByRole("button", { name: "+" }).click();
  await expect(firstItem.getByText("2", { exact: true })).toBeVisible();
  await page.locator(".drawer-item-card").nth(1).getByTitle("Remove").click();
  await expect(page.getByText("19 items selected")).toBeVisible();

  await page.getByRole("button", { name: "✕" }).click();
  await page.reload();
  await page.locator(".quote-counter-btn").click();
  await expect(page.getByText("19 items selected")).toBeVisible();
  await expect(page.locator(".drawer-item-card").first().getByText("2", { exact: true })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "✕" }).click();
  await page.getByRole("button", { name: "Toggle Navigation" }).click();
  await page.locator(".mobile-nav-quote").click();
  await expect(page.getByRole("heading", { name: "Quote Builder" })).toBeVisible();
  await expect(page.locator(".drawer-panel")).toBeInViewport();

  await page.getByPlaceholder("Your Name *").fill("Cart QA Customer");
  await page.getByPlaceholder("Official Email *").fill("cart.qa@example.com");
  await page.getByPlaceholder("WhatsApp / Phone *").fill("+1 555 010 2040");
  await page.getByRole("button", { name: /Request Automated Quotation/ }).click();

  await expect(page.getByRole("heading", { name: "Quotation Generated!" })).toBeVisible();
  expect(quotationRequests).toHaveLength(1);
  expect(quotationRequests[0].items).toHaveLength(19);
  expect(quotationRequests[0].items[0]).toMatchObject({ id: 1, quantity: 2 });
  expect(quotationRequests[0].items.reduce((sum, item) => sum + item.quantity, 0)).toBe(20);
});

test("header Quote Builder opens from desktop and mobile navigation layouts", async ({ page }) => {
  await page.goto("/contact");
  await page.locator(".quote-counter-btn").click();
  await expect(page.getByText("Your quotation list is currently empty.")).toBeVisible();
  await page.getByRole("button", { name: "✕" }).click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle Navigation" }).click();
  await page.locator(".mobile-nav-quote").click();
  await expect(page.getByText("Your quotation list is currently empty.")).toBeVisible();
});

test("homepage primary CTA opens the quote builder", async ({ page }) => {
  await page.goto("/");

  const requestQuoteButton = page.getByRole("button", { name: "Request a Quote" });
  await expect(requestQuoteButton).toBeVisible();
  await expect(requestQuoteButton).toHaveClass(/btn-primary/);
  await requestQuoteButton.click();

  await expect(page.getByRole("heading", { name: "Quote Builder" })).toBeVisible();
});

test("homepage brand options use the canonical alphabetical order", async ({ page }) => {
  await page.goto("/");

  const brandOptions = await page.locator('select[name="brand"] option').evaluateAll(
    (options) => options.map(({ value }) => value)
  );
  expect(brandOptions).toEqual([
    "",
    "Accel Sabroe",
    "Atlas Copco",
    "Bitzer",
    "Bock",
    "Carrier",
    "Copeland",
    "CPT",
    "Daikin",
    "Grasso",
    "Ingersoll Rand",
    "Kirloskar",
    "Mycom",
    "Sabroe",
    "Trane",
    "Vilter",
    "Voltas",
    "York",
    "Other",
  ]);
});

test("footer exposes configured business profile and marketplace links", async ({ page }) => {
  await page.goto("/");

  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/company/efforts-engineers"
  );
  await expect(footer.getByRole("link", { name: "Google Business Profile" })).toHaveAttribute(
    "href",
    "https://www.google.com/maps/search/?api=1&query=Efforts+Engineers"
  );
  await expect(footer.getByRole("link", { name: "Marketplace listing" })).toHaveAttribute(
    "href",
    "https://www.indiamart.com/efforts-engineers/"
  );
});

test("Shop No. 11 is labeled as sourcing coordination, not an in-house workshop", async ({ page }) => {
  await page.goto("/services");

  await expect(page.getByRole("heading", {
    name: "Shop No. 11 · Sourcing Coordination",
  })).toBeVisible();
  await expect(page.getByRole("heading", {
    name: /Shop No\. 11 · Workshop/,
  })).toHaveCount(0);
});

test("Custom Sourcing paragraph starts with the shared years-in-business copy", async ({ page }) => {
  await page.goto("/productsourcing");

  await expect(page.getByText(
    "Compressor spares and service coordination since 1986. We source replacement and compatible parts through a supplier network",
    { exact: false }
  )).toBeVisible();
  await expect(page.getByText(/^\. We source/)).toHaveCount(0);
});

test("public page session bootstrap uses a silent anonymous response", async ({ page }) => {
  let profileRequests = 0;
  let refreshRequests = 0;
  await page.route("**/api/auth/profile", async (route) => {
    profileRequests += 1;
    await route.fulfill({ status: 204 });
  });
  await page.route("**/api/auth/refresh", async (route) => {
    refreshRequests += 1;
    await route.fulfill({ status: 401, body: JSON.stringify({ message: "Session expired" }) });
  });

  await page.goto("/");

  await expect.poll(() => profileRequests).toBeGreaterThan(0);
  expect(refreshRequests).toBe(0);
});
