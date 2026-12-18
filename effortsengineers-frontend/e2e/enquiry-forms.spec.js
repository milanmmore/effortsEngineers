import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", label: "home" },
  { path: "/contact", label: "contact" },
  { path: "/services", label: "services" },
  { path: "/global-reach", label: "global reach" },
];

const attachments = [
  { name: "nameplate.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]) },
  { name: "drawing.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7\n") },
  { name: "layout.dwg", mimeType: "application/acad", buffer: Buffer.from("AC1027") },
];

async function mockSubmissionEndpoints(page) {
  const uploadedFiles = [];
  const inquiries = [];

  await page.route("**/uploads/images", async (route) => {
    const disposition = route.request().headers()["content-type"] || "";
    uploadedFiles.push(disposition);
    const extension = attachments.find(({ name }) => disposition.includes(name))?.name.split(".").pop();
    // Multipart request bodies vary by browser; the test supplies the expected extension below.
    const expectedExtension = page.__expectedAttachmentExtension || extension || "jpg";
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        file: {
          url: `/uploads/images/123e4567-e89b-42d3-a456-426614174000.${expectedExtension}`,
        },
      }),
    });
  });

  await page.route("**/inquiries", async (route) => {
    inquiries.push(route.request().postDataJSON());
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        rfqId: "EE-RFQ-PLAYWRIGHT-001",
        notification: { success: true },
      }),
    });
  });

  return { uploadedFiles, inquiries };
}

async function completeRequiredFields(page) {
  await page.getByLabel(/Contact Name/).fill("Playwright QA Customer");
  await page.getByLabel(/Email Address/).fill("playwright.qa@example.com");
  await page.getByLabel(/Phone \/ WhatsApp/).fill("+1 212 555 0147");
  await page.getByLabel(/Compressor Make/).selectOption("Grasso");
  await page.getByLabel(/Part Name \/ Number/).fill("Valve plate QA-01");
  await page.getByLabel(/Quantity/).fill("2");
}

for (const { path, label } of pages) {
  for (const attachment of attachments) {
    test(`${label} enquiry accepts ${attachment.name} and submits once`, async ({ page }) => {
      page.__expectedAttachmentExtension = attachment.name.split(".").pop();
      const calls = await mockSubmissionEndpoints(page);
      await page.goto(path);
      const form = page.locator('section[aria-labelledby="enquiry-form-title"]');

      await completeRequiredFields(form);
      await form.getByLabel(/Company \/ Plant/).fill("QA Plant");
      await form.getByLabel(/Model \/ Serial/).fill("RC11");
      await form.getByLabel(/Destination Country/).fill("Canada");
      await form.getByLabel(/Technical Requirements \/ Notes/).fill("Confirm fitment against the supplied model and part reference.");
      await form.getByLabel(/Attach Nameplate Photo or Drawing/).setInputFiles(attachment);

      const submit = form.getByRole("button", { name: /Submit .*Enquiry|Submit .*RFQ/ });
      await submit.dblclick();

      await expect(form.getByRole("heading", { name: "Enquiry received" })).toBeVisible();
      await expect(form.getByText(/EE-RFQ-PLAYWRIGHT-001/)).toBeVisible();
      expect(calls.uploadedFiles).toHaveLength(1);
      expect(calls.inquiries).toHaveLength(1);
      expect(calls.inquiries[0]).toMatchObject({
        name: "Playwright QA Customer",
        email: "playwright.qa@example.com",
        phone: "+1 212 555 0147",
        company: "QA Plant",
        brand: "Grasso",
        model: "RC11",
        part_name: "Valve plate QA-01",
        quantity: "2",
      });
      expect(calls.inquiries[0].attachment_url).toMatch(new RegExp(`\\.${page.__expectedAttachmentExtension}$`));
      expect(calls.inquiries[0].message).toContain("Enquiry source:");
      expect(calls.inquiries[0].message).toContain("Confirm fitment against the supplied model and part reference.");
    });
  }
}

test("contact enquiry rejects invalid data, oversized and unsupported files, and long notes politely", async ({ page }) => {
  const calls = await mockSubmissionEndpoints(page);
  await page.goto("/contact");
  const form = page.locator('section[aria-labelledby="enquiry-form-title"]');
  const email = form.getByLabel(/Email Address/);

  await email.fill("not-an-email");
  expect(await email.evaluate((field) => field.validity.valid)).toBe(false);
  await form.getByRole("button", { name: /Submit .*Enquiry|Submit .*RFQ/ }).click();
  expect(await email.evaluate((field) => field.validationMessage.length > 0)).toBe(true);

  await email.fill("qa@example.com");
  const phone = form.getByLabel(/Phone \/ WhatsApp/);
  await phone.fill("123");
  expect(await phone.evaluate((field) => field.validity.valid)).toBe(false);
  await form.getByRole("button", { name: /Submit .*Enquiry|Submit .*RFQ/ }).click();
  expect(await phone.evaluate((field) => field.validationMessage.length > 0)).toBe(true);
  await phone.fill("+1 212 555 0147");

  const attachmentInput = form.getByLabel(/Attach Nameplate Photo or Drawing/);
  await attachmentInput.setInputFiles({ name: "large.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(6 * 1024 * 1024) });
  await expect(form.getByRole("alert")).toContainText("5 MB or smaller");
  await attachmentInput.setInputFiles({ name: "script.exe", mimeType: "application/octet-stream", buffer: Buffer.from("no") });
  await expect(form.getByRole("alert")).toContainText("Choose a JPEG, PNG, WebP, PDF, or DWG file");

  const notes = form.getByLabel(/Technical Requirements \/ Notes/);
  await notes.focus();
  await page.evaluate(() => {
    const field = document.querySelector('textarea[name="message"]');
    const clipboard = new DataTransfer();
    clipboard.setData("text", "x".repeat(3001));
    field.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, clipboardData: clipboard }));
  });
  await expect(form.getByRole("alert")).toContainText("3,000 characters or fewer");

  const name = form.getByLabel(/Contact Name/);
  await expect(name).toHaveAttribute("required", "");
  expect(await name.evaluate((field) => field.validity.valid)).toBe(false);
  await form.getByRole("button", { name: /Submit .*Enquiry|Submit .*RFQ/ }).click();
  expect(await name.evaluate((field) => field.validationMessage.length > 0)).toBe(true);
  await expect(form.getByLabel(/Compressor Make/)).toHaveAttribute("required", "");
  expect(calls.uploadedFiles).toHaveLength(0);
  expect(calls.inquiries).toHaveLength(0);
});
