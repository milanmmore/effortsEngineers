const EMAIL_TIMEOUT_MS = 10_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isStaging() {
  return process.env.APP_ENV?.trim().toLowerCase() === "staging";
}

function getStagingAllowlist() {
  return new Set(
    (process.env.STAGING_EMAIL_ALLOWLIST || "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter((email) => EMAIL_PATTERN.test(email))
  );
}

function getStagingDeliveryConfig(recipient, context) {
  const normalizedRecipient =
    typeof recipient === "string" ? recipient.trim().toLowerCase() : "";
  const allowlist = getStagingAllowlist();
  const token = process.env.STAGING_FORMSUBMIT_TOKEN?.trim();
  const productionToken = process.env.FORMSUBMIT_TOKEN?.trim();

  if (
    !normalizedRecipient ||
    !EMAIL_PATTERN.test(normalizedRecipient) ||
    !allowlist.has(normalizedRecipient)
  ) {
    console.warn(
      `[EMAIL BLOCKED] ${context}: recipient "${normalizedRecipient || "(missing)"}" is not on the staging email allow-list.`
    );
    return null;
  }
  if (!token) {
    console.warn(`[EMAIL BLOCKED] ${context}: STAGING_FORMSUBMIT_TOKEN is not configured.`);
    return null;
  }
  if (token === productionToken) {
    console.warn(
      `[EMAIL BLOCKED] ${context}: staging FormSubmit token must not match the production token.`
    );
    return null;
  }
  if (productionToken) {
    console.warn(`[EMAIL BLOCKED] ${context}: remove FORMSUBMIT_TOKEN from the staging environment.`);
    return null;
  }

  return { token, recipient: normalizedRecipient, allowlist };
}

function getStagingCc(allowlist) {
  const configuredCc = process.env.EMAIL_NOTIFICATION_CC?.trim();
  if (!configuredCc) return undefined;

  const allowedCc = [];
  for (const candidate of configuredCc.split(",")) {
    const email = candidate.trim().toLowerCase();
    if (EMAIL_PATTERN.test(email) && allowlist.has(email)) {
      allowedCc.push(email);
    } else {
      console.warn(
        `[EMAIL BLOCKED] Staging CC recipient "${email || "(missing)"}" is not on the staging email allow-list and was dropped.`
      );
    }
  }
  return allowedCc.length ? allowedCc.join(",") : undefined;
}

export async function sendPasswordResetEmail({ to, resetUrl }) {
  const staging = isStaging();
  const stagingConfig = staging ? getStagingDeliveryConfig(to, "Password reset") : null;
  if (staging && !stagingConfig) {
    return {
      success: false,
      message: "Email delivery is blocked by staging recipient configuration.",
    };
  }

  const token = staging ? stagingConfig.token : process.env.FORMSUBMIT_TOKEN?.trim();
  if (!token) {
    console.warn(
      "[EMAIL WARNING] Password reset email skipped: FORMSUBMIT_TOKEN is not configured in backend environment variables."
    );
    return { success: false, message: "Email delivery is not configured on the backend." };
  }

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _to: staging ? stagingConfig.recipient : to,
        _subject: "Reset your Efforts Engineers password",
        _template: "table",
        _autoresponse: "Your password reset request has been received.",
        Message: `Use this link to reset your password. It expires in 15 minutes.\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });
    let result;
    try { result = await response.json(); } catch { result = null; }
    const success = response.ok && (result?.success === "true" || result?.success === true);
    if (!success) {
      console.error("Password reset email delivery was not confirmed:", {
        status: response.status,
        message: result?.message || "Provider returned an unsuccessful response.",
      });
    }
    return { success, message: result?.message || "Email provider did not confirm delivery." };
  } catch (error) {
    console.error("Password reset email request failed:", { name: error.name });
    return { success: false, message: "Email provider could not be reached." };
  }
}

export async function sendEmailNotification({
  subject,
  replyTo,
  reference,
  data = {},
}) {
  const staging = isStaging();
  const stagingConfig = staging
    ? getStagingDeliveryConfig(process.env.STAGING_EMAIL_TO, subject || "Enquiry notification")
    : null;
  if (staging && !stagingConfig) {
    return {
      success: false,
      message: "Email delivery is blocked by staging recipient configuration.",
    };
  }

  const token = staging ? stagingConfig.token : process.env.FORMSUBMIT_TOKEN?.trim();
  if (!token) {
    console.warn(
      `[EMAIL WARNING] Email notification "${subject || "Enquiry"}" skipped: FORMSUBMIT_TOKEN is not configured in backend environment variables.`
    );
    return {
      success: false,
      message: "Email delivery is not configured on the backend.",
    };
  }

  const cc = staging
    ? getStagingCc(stagingConfig.allowlist)
    : process.env.EMAIL_NOTIFICATION_CC?.trim();
  const autoresponse =
    `Thank you for contacting Efforts Engineers${reference ? ` (reference: ${reference})` : ""}.\n\n` +
    "We have received your enquiry. Our team will review your details and follow up using the contact information provided. " +
    "Availability, pricing, dispatch estimates, and any warranty coverage are confirmed per order.\n\n" +
    "This automated acknowledgement does not confirm availability, pricing, or warranty eligibility.";
  const safeSubject =
    (typeof subject === "string" ? subject : "")
      .replace(/[\r\n\t]+/g, " ")
      .trim()
      .slice(0, 180) || "New enquiry from Efforts Engineers";
  const fallbackReplyTo =
    process.env.EMAIL_REPLY_TO?.trim() || "sales@effortsengineers.in";
  const requestedReplyTo =
    typeof replyTo === "string" &&
    EMAIL_PATTERN.test(replyTo.trim())
      ? replyTo.trim()
      : fallbackReplyTo;
  const normalizedReplyTo = requestedReplyTo.toLowerCase();
  const safeReplyTo = staging
    ? stagingConfig.allowlist.has(normalizedReplyTo)
      ? requestedReplyTo
      : stagingConfig.recipient
    : requestedReplyTo;
  if (
    staging &&
    normalizedReplyTo !== stagingConfig.recipient &&
    !stagingConfig.allowlist.has(normalizedReplyTo)
  ) {
    console.warn(
      `[EMAIL BLOCKED] Staging reply-to "${requestedReplyTo}" is not on the staging email allow-list and was replaced.`
    );
  }
  const payload = {
    Greeting: "Hello, we received an enquiry with the following details:",
    ...data,
    Closing: "Thank you,\nEfforts Engineers",
    "Submission Time": new Date().toISOString(),
    ...(cc && { _cc: cc }),
    _subject: safeSubject,
    _replyto: safeReplyTo,
    _template: "table",
    ...(!staging && { _autoresponse: autoresponse }),
    ...(staging && { _to: stagingConfig.recipient }),
  };

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });

    let result;
    try {
      result = await response.json();
    } catch {
      result = null;
    }

    const success =
      response.ok && (result?.success === "true" || result?.success === true);
    if (!success) {
      console.error("Email provider rejected notification:", {
        status: response.status,
        message: result?.message || "Provider returned an unsuccessful response.",
      });
    }
    return {
      success,
      message: success
        ? result?.message || "Email sent successfully."
        : result?.message || "Email provider did not confirm delivery.",
    };
  } catch (error) {
    console.error("Email provider request failed:", {
      name: error.name,
    });
    return {
      success: false,
      message:
        error.name === "TimeoutError" || error.name === "AbortError"
          ? "Email provider request timed out."
          : "Email provider could not be reached.",
    };
  }
}
