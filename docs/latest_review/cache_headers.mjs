export default async function run(page) {
  const responses = [];
  page.on("response", async (response) => {
    const request = response.request();
    if (request.resourceType() === "document" || request.resourceType() === "xhr" || request.resourceType() === "fetch" || request.resourceType() === "script") {
      responses.push({
        url: response.url(),
        type: request.resourceType(),
        status: response.status(),
        cacheControl: response.headers()["cache-control"] || "",
      });
    }
  });

  await page.goto("https://dev.effortsengineers.in", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(1500);
  return responses;
}
