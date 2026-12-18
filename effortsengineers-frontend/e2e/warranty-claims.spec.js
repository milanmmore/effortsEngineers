import { expect, test } from "@playwright/test";

const validFiles = Array.from({ length: 5 }, (_, index) => ({
  name: `evidence-${index + 1}.jpg`,
  mimeType: "image/jpeg",
  buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
}));

async function mockWarrantyEndpoints(page) {
  const uploads = [];
  const claims = [];

  await page.route("**/uploads/images", async (route) => {
    const index = uploads.length;
    uploads.push(route.request());
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        file: {
          url: `/uploads/images/123e4567-e89b-42d3-a456-42661417400${index}.jpg`,
        },
      }),
    });
  });

  await page.route("**/warranty/claims", async (route) => {
    claims.push(route.request().postDataJSON());
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        claim: { claim_number: "EE-WC-PLAYWRIGHT" },
        notification: { success: true },
      }),
    });
  });

  return { uploads, claims };
}

async function openWarrantyForm(page) {
  await page.goto("/warranty");
  const form = page.locator('section[aria-labelledby="warranty-claim-title"]');
  await expect(form.getByText(/Submission does not confirm warranty eligibility or a remedy/)).toBeVisible();
  return form;
}

async function fillRequiredFields(form, omit = "") {
  const fields = [
    { name: "name", label: "Name", value: "Warranty QA Customer" },
    { name: "email", label: "Email", value: "warranty.qa@example.com" },
    { name: "invoice_reference", label: "Invoice / Quotation Number", value: "INV-QA-1001" },
    { name: "issue", label: "Describe the issue & operating conditions", value: "The supplied component shows abnormal wear during inspection." },
  ];
  for (const field of fields) {
    const input = form.locator(`[name="${field.name}"]`);
    if (field.label === omit) {
      await input.fill("");
    } else {
      await input.fill(field.value);
    }
  }
}

test("warranty claim enforces each required field without submitting", async ({ page }) => {
  const calls = await mockWarrantyEndpoints(page);
  const form = await openWarrantyForm(page);
  const requiredFields = [
    { name: "name", label: "Name" },
    { name: "email", label: "Email" },
    { name: "invoice_reference", label: "Invoice / Quotation Number" },
    { name: "issue", label: "Describe the issue & operating conditions" },
  ];

  for (const requiredField of requiredFields) {
    await fillRequiredFields(form, requiredField.label);
    const missingField = form.locator(`[name="${requiredField.name}"]`);
    expect(await missingField.evaluate((field) => field.required)).toBe(true);
    expect(await missingField.evaluate((field) => field.validity.valid)).toBe(false);
    await form.getByRole("button", { name: "Submit Warranty Claim" }).click();
    expect(await missingField.evaluate((field) => field.validationMessage.length > 0)).toBe(true);
    expect(calls.uploads).toHaveLength(0);
    expect(calls.claims).toHaveLength(0);
  }
});

test("warranty claim submits without optional fields or attachments", async ({ page }) => {
  const calls = await mockWarrantyEndpoints(page);
  const form = await openWarrantyForm(page);
  await fillRequiredFields(form);
  await form.getByRole("button", { name: "Submit Warranty Claim" }).click();

  await expect(page.getByRole("heading", { name: "Warranty claim received" })).toBeVisible();
  await expect(page.getByText("EE-WC-PLAYWRIGHT")).toBeVisible();
  expect(calls.uploads).toHaveLength(0);
  expect(calls.claims).toHaveLength(1);
  expect(calls.claims[0]).toMatchObject({
    name: "Warranty QA Customer",
    email: "warranty.qa@example.com",
    invoice_reference: "INV-QA-1001",
    issue: "The supplied component shows abnormal wear during inspection.",
    company: "",
    phone: "",
    part: "",
    serial: "",
    running_hours: "",
    attachment_url: "",
    attachment_urls: [],
  });
});

test("warranty claim submits with one file and optional customer details", async ({ page }) => {
  const calls = await mockWarrantyEndpoints(page);
  const form = await openWarrantyForm(page);
  await fillRequiredFields(form);
  await form.getByLabel("Company / Plant").fill("QA Refrigeration Plant");
  await form.getByLabel("Phone").fill("+1 212 555 0188");
  await form.getByLabel("Part").fill("Piston ring");
  await form.getByLabel("Serial Number").fill("SN-QA-778");
  await form.getByLabel(/Compressor Running Hours/).fill("4200 hrs");
  await form.getByLabel(/Photos, Nameplate & Operating Logs/).setInputFiles(validFiles[0]);
  await expect(form.getByText("evidence-1.jpg")).toBeVisible();
  await form.getByRole("button", { name: "Submit Warranty Claim" }).click();

  await expect(page.getByRole("heading", { name: "Warranty claim received" })).toBeVisible();
  expect(calls.uploads).toHaveLength(1);
  expect(calls.claims).toHaveLength(1);
  expect(calls.claims[0].attachment_urls).toHaveLength(1);
  expect(calls.claims[0].attachment_urls[0]).toMatch(/e89b-42d3-a456-426614174000\.jpg$/);
  expect(calls.claims[0]).toMatchObject({
    company: "QA Refrigeration Plant",
    phone: "+1 212 555 0188",
    part: "Piston ring",
    serial: "SN-QA-778",
    running_hours: "4200 hrs",
  });
});

test("warranty claim accepts five files, rejects a sixth, and submits all five upload links", async ({ page }) => {
  const calls = await mockWarrantyEndpoints(page);
  const form = await openWarrantyForm(page);
  await fillRequiredFields(form);
  const attachmentInput = form.getByLabel(/Photos, Nameplate & Operating Logs/);
  await attachmentInput.setInputFiles(validFiles);
  await expect(form.locator("ul li")).toHaveCount(5);

  await attachmentInput.setInputFiles({
    name: "sixth.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
  });
  await expect(form.getByRole("alert")).toContainText("up to 5 files per warranty claim");
  await expect(form.locator("ul li")).toHaveCount(5);
  expect(calls.uploads).toHaveLength(0);

  await form.getByRole("button", { name: "Submit Warranty Claim" }).click();
  await expect(page.getByRole("heading", { name: "Warranty claim received" })).toBeVisible();
  expect(calls.uploads).toHaveLength(5);
  expect(calls.claims).toHaveLength(1);
  expect(calls.claims[0].attachment_urls).toHaveLength(5);
  expect(calls.claims[0].attachment_urls).toEqual([
    "/uploads/images/123e4567-e89b-42d3-a456-426614174000.jpg",
    "/uploads/images/123e4567-e89b-42d3-a456-426614174001.jpg",
    "/uploads/images/123e4567-e89b-42d3-a456-426614174002.jpg",
    "/uploads/images/123e4567-e89b-42d3-a456-426614174003.jpg",
    "/uploads/images/123e4567-e89b-42d3-a456-426614174004.jpg",
  ]);
});
