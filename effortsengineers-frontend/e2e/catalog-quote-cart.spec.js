import { expect, test } from "@playwright/test";

test("combined catalog filters, clear filters, and zero results behave correctly", async ({ page }) => {
  await page.goto("/products");
  await expect(page.locator(".product-card-modern")).toHaveCount(24);

  await page.locator(".filter-selects select").nth(0).selectOption("Grasso");
  await page.locator(".filter-selects select").nth(1).selectOption("Cylinder Liner");
  await expect(page.locator(".product-card-modern")).toHaveCount(4);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".product-card-modern")).toHaveCount(24);

  await page.locator(".filter-selects select").nth(0).selectOption("Vilter");
  await page.locator(".filter-selects select").nth(1).selectOption("Cylinder Liner");
  await expect(page.getByRole("heading", { name: "No listed products found for Vilter." })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".product-card-modern")).toHaveCount(24);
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
