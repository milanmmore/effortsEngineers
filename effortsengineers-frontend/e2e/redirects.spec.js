import { expect, test } from "@playwright/test";
import legacyRedirects from "../config/legacyRedirects.js";

for (const { source, destination } of legacyRedirects) {
  test(`legacy static URL ${source} returns a 301 to ${destination}`, async ({ request }) => {
    const response = await request.get(source, { maxRedirects: 0 });

    expect(response.status()).toBe(301);
    expect(new URL(response.headers().location, response.url()).pathname).toBe(destination);
  });
}
