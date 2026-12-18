import { expect, test } from "@playwright/test";

const client = {
  id: 42,
  name: "Portal QA Customer",
  email: "portal.qa@example.com",
  role: "client",
};

const dashboard = {
  quotations: [{ id: 701, created_at: "2026-01-12T00:00:00.000Z", status: "pending" }],
  orders: [{ id: 901, quotation_id: 701, created_at: "2026-01-13T00:00:00.000Z", status: "processing" }],
};

async function mockAuthApi(page, { loginStatus = 200, loginMessage = "Invalid email or password." } = {}) {
  const requests = { logins: [], logouts: 0, refreshes: 0, forgotPassword: [] };

  await page.route("**/api/auth/profile", (route) => route.fulfill({
    status: 401,
    contentType: "application/json",
    body: JSON.stringify({ message: "Not authenticated" }),
  }));
  await page.route("**/api/auth/login", async (route) => {
    requests.logins.push(route.request().postDataJSON());
    await route.fulfill({
      status: loginStatus,
      contentType: "application/json",
      body: JSON.stringify(loginStatus === 200
        ? { user: client, token: "playwright-client-session" }
        : { message: loginMessage }),
    });
  });
  await page.route("**/api/auth/logout", async (route) => {
    requests.logouts += 1;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) });
  });
  await page.route("**/api/auth/refresh", async (route) => {
    requests.refreshes += 1;
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ message: "Session expired" }),
    });
  });
  await page.route("**/api/auth/forgot-password", async (route) => {
    requests.forgotPassword.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        message: "If an account with that email exists, password reset instructions have been dispatched.",
      }),
    });
  });
  await page.route("**/api/client/dashboard", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(dashboard),
  }));

  return requests;
}

async function loginAsQaClient(page) {
  await page.goto("/auth/login");
  await page.getByLabel("User ID or Email *").fill(client.email);
  await page.locator('input[type="password"]').first().fill("Valid-Test-Password1!");
  await page.getByRole("button", { name: /Sign In to Portal/ }).click();
  await expect(page).toHaveURL(/\/client\/dashboard$/);
}

test("wrong password shows an error and does not open the client portal", async ({ page }) => {
  const requests = await mockAuthApi(page, { loginStatus: 401 });
  await page.goto("/auth/login");
  await page.getByLabel("User ID or Email *").fill(client.email);
  await page.locator('input[type="password"]').first().fill("Wrong-Password1!");
  await page.getByRole("button", { name: /Sign In to Portal/ }).click();

  await expect(page.getByText("Invalid email or password.")).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login$/);
  expect(requests.logins).toEqual([{ identifier: client.email, password: "Wrong-Password1!" }]);
});

test("direct dashboard access while logged out redirects to login", async ({ page }) => {
  await mockAuthApi(page);
  await page.goto("/client/dashboard");

  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByRole("heading", { name: "Sign In to Portal" })).toBeVisible();
  await expect(page.getByText("Welcome back, Portal QA Customer")).toHaveCount(0);
});

test("login shows only the signed-in account dashboard data", async ({ page }) => {
  const requests = await mockAuthApi(page);
  await loginAsQaClient(page);

  await expect(page.getByRole("heading", { name: "Welcome back, Portal QA Customer" })).toBeVisible();
  await expect(page.getByText("Record #901", { exact: true })).toBeVisible();
  await expect(page.getByText("Record #701", { exact: true })).toBeVisible();
  await expect(page.getByText("FOREIGN-ORDER-999")).toHaveCount(0);
  expect(requests.logins).toHaveLength(1);
});

test("password reset request shows a generic confirmation without revealing a token", async ({ page }) => {
  const requests = await mockAuthApi(page);
  await page.goto("/auth/login");
  await page.getByText("Forgot Password?", { exact: true }).click();
  await page.getByLabel("Registered Email Address *").fill(client.email);
  await page.getByRole("button", { name: /Continue to Reset/ }).click();

  await expect(page.getByText(/If an account with that email exists, password reset instructions have been dispatched\./)).toBeVisible();
  await expect(page.getByText(/resetToken|playwright-client-session/)).toHaveCount(0);
  expect(requests.forgotPassword).toEqual([{ email: client.email }]);
});

test("expired session redirects to login and asks the user to sign in again", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00.000Z") });
  const requests = await mockAuthApi(page);
  await loginAsQaClient(page);
  await page.clock.fastForward("15:00");

  await expect(page).toHaveURL(/\/auth\/login\?.*expired=1/);
  await expect(page.getByText(/Your session has expired\. Please sign in again/)).toBeVisible();
  expect(requests.refreshes).toBeGreaterThanOrEqual(1);
});

test("logout clears the session and browser back cannot restore portal data", async ({ page }) => {
  const requests = await mockAuthApi(page);
  await loginAsQaClient(page);
  await expect(page.getByText("Record #901", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Logout (client)" }).click();

  await expect(page).toHaveURL(/\/auth\/login$/);
  expect(requests.logouts).toBe(1);
  await page.goBack();
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByText("Record #901", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Sign In to Portal" })).toBeVisible();
});
