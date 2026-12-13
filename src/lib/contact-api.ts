import { google } from "googleapis";
import { contactSchema } from "./contact-validation";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
} as const;

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...extraHeaders,
    },
  });
}

/**
 * Strip CR, LF, NUL, and control characters from single-line email headers
 * to prevent email header injection.
 */
function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\0\x00-\x1f\x7f]+/g, " ").trim();
}

function encodeRfc2047Utf8(value: string): string {
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function getExpectedOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return url.origin;
}

function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    return true;
  }

  try {
    return new URL(originHeader).origin === getExpectedOrigin(request);
  } catch {
    return false;
  }
}

function buildRawEmail(params: {
  to: string;
  replyToName: string;
  replyToEmail: string;
  subject: string;
  message: string;
  submittedAt: string;
}): string {
  const safeTo = sanitizeHeaderValue(params.to);
  const safeName = sanitizeHeaderValue(params.replyToName).replace(/["\\<>]/g, "");
  const safeEmail = sanitizeHeaderValue(params.replyToEmail).replace(/[<>]/g, "");
  const safeSubject = sanitizeHeaderValue(params.subject);

  const replyToHeader = safeName
    ? `${encodeRfc2047Utf8(safeName)} <${safeEmail}>`
    : safeEmail;

  const plainBody = [
    "New portfolio contact form submission",
    "======================================",
    "",
    `Name:      ${safeName || params.replyToName}`,
    `Email:     ${safeEmail}`,
    `Subject:   ${safeSubject}`,
    `Submitted: ${params.submittedAt}`,
    "",
    "Message:",
    "--------",
    params.message.replace(/\r\n/g, "\n"),
  ].join("\n");

  const mimeMessage = [
    `From: <${safeTo}>`,
    `To: <${safeTo}>`,
    `Reply-To: ${replyToHeader}`,
    `Subject: ${encodeRfc2047Utf8(`[Portfolio] ${safeSubject}`)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 8bit",
    "",
    plainBody,
  ].join("\r\n");

  return Buffer.from(mimeMessage, "utf8").toString("base64url");
}

interface GmailApiErrorResponse {
  status?: unknown;
  data?: unknown;
}

interface GmailApiErrorLike {
  message?: unknown;
  status?: unknown;
  response?: GmailApiErrorResponse | null;
}

interface SafeGmailErrorLog {
  status: number | "unknown";
  message: string;
  responseData?: unknown;
}

const SENSITIVE_ERROR_KEYS =
  /^(access_token|refresh_token|id_token|client_secret|client_id|authorization)$/i;

function sanitizeErrorData(value: unknown, depth = 0): unknown {
  if (depth > 5 || value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeErrorData(item, depth + 1));
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    sanitized[key] = SENSITIVE_ERROR_KEYS.test(key)
      ? "[REDACTED]"
      : sanitizeErrorData(entry, depth + 1);
  }
  return sanitized;
}

/**
 * Extract safe diagnostic fields from a Gmail/Gaxios error without leaking
 * request headers, OAuth credentials, or tokens.
 */
function extractGmailErrorDetails(error: unknown): SafeGmailErrorLog {
  if (typeof error !== "object" || error === null) {
    return {
      status: "unknown",
      message: typeof error === "string" ? error : "Unknown error",
    };
  }

  const err = error as GmailApiErrorLike;
  const response =
    typeof err.response === "object" && err.response !== null
      ? err.response
      : undefined;

  const status =
    typeof err.status === "number"
      ? err.status
      : typeof response?.status === "number"
        ? response.status
        : "unknown";

  const message =
    error instanceof Error
      ? error.message
      : typeof err.message === "string"
        ? err.message
        : "Unknown error";

  const logEntry: SafeGmailErrorLog = {
    status,
    message,
  };

  if (response && "data" in response && response.data !== undefined) {
    logEntry.responseData = sanitizeErrorData(response.data);
  }

  return logEntry;
}

export async function handleContactRequest(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return jsonResponse(
      { ok: false, error: "Method not allowed. Use POST." },
      405,
      { allow: "POST" },
    );
  }

  if (!isSameOriginRequest(request)) {
    return jsonResponse(
      { ok: false, error: "Cross-origin requests are not allowed." },
      403,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, error: "Invalid JSON request body." },
      400,
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return jsonResponse(
      { ok: false, error: "Invalid request payload." },
      400,
    );
  }

  const honeypot = (rawBody as Record<string, unknown>).website;
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return jsonResponse(
      { ok: false, error: "Unable to process submission." },
      400,
    );
  }

  const parsed = contactSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return jsonResponse(
      {
        ok: false,
        error: "Please fix the highlighted fields and try again.",
        fieldErrors,
      },
      400,
    );
  }

  const clientId = process.env.GMAIL_CLIENT_ID?.trim();
  const clientSecret = process.env.GMAIL_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN?.trim();
  const contactEmailTo = process.env.CONTACT_EMAIL_TO?.trim();

  if (!clientId || !clientSecret || !refreshToken || !contactEmailTo) {
    return jsonResponse(
      {
        ok: false,
        error:
          "Email delivery is not configured yet on the server. Please reach out directly using the email address listed alongside the form.",
      },
      503,
    );
  }

  const { name, email, subject, message } = parsed.data;
  const submittedAt = new Date().toISOString();

  try {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });

    const gmail = google.gmail({ version: "v1", auth: oauth2Client });
    const raw = buildRawEmail({
      to: contactEmailTo,
      replyToName: name,
      replyToEmail: email,
      subject,
      message,
      submittedAt,
    });

    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw },
    });

    return jsonResponse(
      {
        ok: true,
        message: "Thank you! Your message has been sent.",
      },
      200,
    );
  } catch (error: unknown) {
    console.error(
      "[contact-api] Gmail API send failed",
      extractGmailErrorDetails(error),
    );
    return jsonResponse(
      {
        ok: false,
        error:
          "Unable to send your message right now. Please try again later or email directly.",
      },
      502,
    );
  }
}
