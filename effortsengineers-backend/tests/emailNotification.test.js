import { jest } from "@jest/globals";
import {
  sendEmailNotification,
  sendPasswordResetEmail,
} from "../utils/emailNotification.js";

const EMAIL_ENV_KEYS = [
  "APP_ENV",
  "FORMSUBMIT_TOKEN",
  "STAGING_FORMSUBMIT_TOKEN",
  "STAGING_EMAIL_TO",
  "STAGING_EMAIL_ALLOWLIST",
  "EMAIL_NOTIFICATION_CC",
  "EMAIL_REPLY_TO",
];
const originalEmailEnv = Object.fromEntries(
  EMAIL_ENV_KEYS.map((key) => [key, process.env[key]])
);

describe("sendEmailNotification", () => {
  beforeEach(() => {
    for (const key of EMAIL_ENV_KEYS) delete process.env[key];
  });

  afterEach(() => {
    jest.restoreAllMocks();
    for (const key of EMAIL_ENV_KEYS) {
      const value = originalEmailEnv[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  test("sends a server-side notification and confirms provider success", async () => {
    process.env.APP_ENV = "production";
    process.env.FORMSUBMIT_TOKEN = "test-token";
    const fetch = jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: "true", message: "Sent" }),
    });

    const result = await sendEmailNotification({
      subject: "New RFQ",
      replyTo: "buyer@example.com",
      reference: "EE-RFQ-1234",
      data: { customer: "Test customer" },
    });

    expect(result).toEqual({ success: true, message: "Sent" });
    expect(fetch).toHaveBeenCalledWith(
      "https://formsubmit.co/ajax/test-token",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Accept: "application/json" }),
      })
    );
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      _subject: "New RFQ",
      _replyto: "buyer@example.com",
      customer: "Test customer",
    });
  });

  test("returns an explicit failure when the provider is unreachable", async () => {
    process.env.APP_ENV = "production";
    process.env.FORMSUBMIT_TOKEN = "test-token";
    jest.spyOn(global, "fetch").mockRejectedValue(new Error("network unavailable"));
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(sendEmailNotification({ subject: "New RFQ" })).resolves.toEqual({
      success: false,
      message: "Email provider could not be reached.",
    });
    expect(logError).toHaveBeenCalled();
  });

  test("reports missing backend configuration without making a request", async () => {
    process.env.APP_ENV = "production";
    delete process.env.FORMSUBMIT_TOKEN;
    const fetch = jest.spyOn(global, "fetch");

    await expect(sendEmailNotification({ subject: "New RFQ" })).resolves.toEqual({
      success: false,
      message: "Email delivery is not configured on the backend.",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  test("staging routes notifications only to the allow-listed QA inbox", async () => {
    process.env.APP_ENV = "staging";
    process.env.STAGING_FORMSUBMIT_TOKEN = "qa-token";
    process.env.STAGING_EMAIL_TO = "qa@example.com";
    process.env.STAGING_EMAIL_ALLOWLIST = "qa@example.com";
    process.env.EMAIL_NOTIFICATION_CC = "sales@example.com";
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const fetch = jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: "true", message: "Sent" }),
    });

    await expect(
      sendEmailNotification({
        subject: "New RFQ",
        replyTo: "customer@example.com",
        data: { email: "customer@example.com" },
      })
    ).resolves.toEqual({ success: true, message: "Sent" });

    expect(fetch).toHaveBeenCalledWith(
      "https://formsubmit.co/ajax/qa-token",
      expect.objectContaining({ method: "POST" })
    );
    const payload = JSON.parse(fetch.mock.calls[0][1].body);
    expect(payload).toMatchObject({
      _to: "qa@example.com",
      _replyto: "qa@example.com",
      email: "customer@example.com",
    });
    expect(payload).not.toHaveProperty("_cc");
    expect(payload).not.toHaveProperty("_autoresponse");
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Staging CC recipient "sales@example.com"')
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Staging reply-to "customer@example.com"')
    );
  });

  test("blocks and logs a staging recipient outside the allow-list", async () => {
    process.env.APP_ENV = "staging";
    process.env.STAGING_FORMSUBMIT_TOKEN = "qa-token";
    process.env.STAGING_EMAIL_TO = "supplier@example.com";
    process.env.STAGING_EMAIL_ALLOWLIST = "qa@example.com";
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const fetch = jest.spyOn(global, "fetch");

    await expect(sendEmailNotification({ subject: "New warranty claim" })).resolves.toEqual({
      success: false,
      message: "Email delivery is blocked by staging recipient configuration.",
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('recipient "supplier@example.com" is not on the staging email allow-list')
    );
  });

  test("blocks and logs password reset emails to non-allow-listed staging addresses", async () => {
    process.env.APP_ENV = "staging";
    process.env.STAGING_FORMSUBMIT_TOKEN = "qa-token";
    process.env.STAGING_EMAIL_ALLOWLIST = "qa@example.com";
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const fetch = jest.spyOn(global, "fetch");

    await expect(
      sendPasswordResetEmail({
        to: "customer@example.com",
        resetUrl: "https://dev.example.com/reset/token",
      })
    ).resolves.toEqual({
      success: false,
      message: "Email delivery is blocked by staging recipient configuration.",
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('recipient "customer@example.com" is not on the staging email allow-list')
    );
  });

  test("allows staging password reset emails to an allow-listed address", async () => {
    process.env.APP_ENV = "staging";
    process.env.STAGING_FORMSUBMIT_TOKEN = "qa-token";
    process.env.STAGING_EMAIL_ALLOWLIST = "qa@example.com";
    const fetch = jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: "true", message: "Sent" }),
    });

    await expect(
      sendPasswordResetEmail({
        to: "qa@example.com",
        resetUrl: "https://dev.example.com/reset/token",
      })
    ).resolves.toMatchObject({ success: true });

    expect(fetch).toHaveBeenCalledWith(
      "https://formsubmit.co/ajax/qa-token",
      expect.objectContaining({ method: "POST" })
    );
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      _to: "qa@example.com",
    });
  });

  test("blocks staging sends when the staging token is missing or matches production", async () => {
    process.env.APP_ENV = "staging";
    process.env.FORMSUBMIT_TOKEN = "production-token";
    process.env.STAGING_EMAIL_TO = "qa@example.com";
    process.env.STAGING_EMAIL_ALLOWLIST = "qa@example.com";
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const fetch = jest.spyOn(global, "fetch");

    await expect(sendEmailNotification({ subject: "New RFQ" })).resolves.toMatchObject({
      success: false,
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("STAGING_FORMSUBMIT_TOKEN is not configured")
    );

    process.env.STAGING_FORMSUBMIT_TOKEN = "production-token";
    await expect(sendEmailNotification({ subject: "New RFQ" })).resolves.toMatchObject({
      success: false,
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("staging FormSubmit token must not match the production token")
    );
  });

  test("blocks staging sends when a production FormSubmit token is configured", async () => {
    process.env.APP_ENV = "staging";
    process.env.FORMSUBMIT_TOKEN = "production-token";
    process.env.STAGING_FORMSUBMIT_TOKEN = "qa-token";
    process.env.STAGING_EMAIL_TO = "qa@example.com";
    process.env.STAGING_EMAIL_ALLOWLIST = "qa@example.com";
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const fetch = jest.spyOn(global, "fetch");

    await expect(sendEmailNotification({ subject: "New RFQ" })).resolves.toMatchObject({
      success: false,
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("remove FORMSUBMIT_TOKEN from the staging environment")
    );
  });
});
