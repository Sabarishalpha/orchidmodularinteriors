import "server-only";
import { createPrivateKey, createSign } from "node:crypto";

const GOOGLE_OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const GOOGLE_SHEETS_API_URL = "https://sheets.googleapis.com/v4/spreadsheets";

export type GoogleSheetsFailureCategory =
  | "configuration"
  | "invalid_credentials"
  | "api_disabled"
  | "missing_permissions"
  | "spreadsheet_not_found"
  | "worksheet_missing"
  | "upstream";

type GoogleSheetsOperation = "configuration" | "oauth_token" | "append";

export class GoogleSheetsOperationError extends Error {
  constructor(readonly category: GoogleSheetsFailureCategory) {
    super("Google Sheets lead submission failed.");
    this.name = "GoogleSheetsOperationError";
  }
}

type WebsiteLead = {
  source: string;
  name: string;
  phone: string;
  email: string;
  projectType: string;
  services: string[];
  location: string;
  area: string;
  budget: string;
  timeline: string;
  message: string;
  requirement: string;
  possession: string;
};

function readRuntimeEnvironmentVariable(name: string) {
  return process.env[name];
}

function trimEnvironmentValue(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

function normalizePrivateKey(value: string | undefined) {
  let normalized = value?.trim() ?? "";
  const quote = normalized[0];
  if (
    (quote === '"' || quote === "'") &&
    normalized.at(-1) === quote
  ) {
    normalized = normalized.slice(1, -1).trim();
  }

  normalized = normalized
    .replace(/\\r\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\r\n?/g, "\n")
    .trim();

  return normalized || undefined;
}

function leadSensitiveValues(lead: WebsiteLead) {
  return [
    lead.source,
    lead.name,
    lead.phone,
    lead.email,
    lead.projectType,
    ...lead.services,
    lead.location,
    lead.area,
    lead.budget,
    lead.timeline,
    lead.message,
    lead.requirement,
    lead.possession,
  ];
}

function sanitizeDiagnosticMessage(
  message: string,
  sensitiveValues: readonly (string | undefined)[],
) {
  let sanitized = message;
  for (const value of sensitiveValues) {
    if (value) sanitized = sanitized.split(value).join("[redacted]");
  }

  return sanitized
    .replace(
      /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/gi,
      "[redacted private key]",
    )
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(
      /\b[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g,
      "[redacted token]",
    )
    .replace(
      /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
      "[redacted email]",
    )
    .replace(/\+?\d[\d().\s-]{6,}\d/g, "[redacted number]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

function logAndThrow(
  operation: GoogleSheetsOperation,
  category: GoogleSheetsFailureCategory,
  httpStatus: number | null,
  reason: string,
  message: string,
  sensitiveValues: readonly (string | undefined)[] = [],
): never {
  const sanitizedReason = sanitizeDiagnosticMessage(
    reason,
    sensitiveValues,
  )
    .replace(/[^\w.-]/g, "_")
    .slice(0, 100);
  console.error("Google Sheets integration failure:", {
    operation,
    category,
    httpStatus,
    googleErrorReason: sanitizedReason || "unknown",
    sanitizedErrorMessage: sanitizeDiagnosticMessage(
      message,
      sensitiveValues,
    ),
  });
  throw new GoogleSheetsOperationError(category);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readProperty(value: unknown, key: string): unknown {
  return isRecord(value) ? value[key] : undefined;
}

function readStringProperty(value: unknown, key: string) {
  const property = readProperty(value, key);
  return typeof property === "string" ? property : undefined;
}

function firstNestedReason(value: unknown) {
  if (!Array.isArray(value)) return undefined;

  for (const entry of value) {
    const reason =
      readStringProperty(entry, "reason") ??
      readStringProperty(entry, "status");
    if (reason) return reason;
  }

  return undefined;
}

function readGoogleErrorDetails(payload: unknown) {
  const error = readProperty(payload, "error");
  const errorObject =
    typeof error === "object" && error !== null ? error : undefined;
  const reason =
    (typeof error === "string" ? error : undefined) ??
    (errorObject
      ? firstNestedReason(readProperty(errorObject, "errors")) ??
        firstNestedReason(readProperty(errorObject, "details")) ??
        readStringProperty(errorObject, "status")
      : undefined) ??
    readStringProperty(payload, "status");
  const message =
    readStringProperty(payload, "error_description") ??
    (errorObject ? readStringProperty(errorObject, "message") : undefined) ??
    readStringProperty(payload, "message") ??
    "Google returned an error response.";

  return { reason, message };
}

function classifyGoogleFailure(
  operation: "oauth_token" | "append",
  httpStatus: number,
  reason: string | undefined,
  message: string,
): GoogleSheetsFailureCategory {
  const normalizedReason = reason?.toLowerCase() ?? "";
  const normalizedMessage = message.toLowerCase();

  if (
    /service_disabled|accessnotconfigured/.test(normalizedReason) ||
    /api has not been used|api.*disabled|api.*not enabled/.test(
      normalizedMessage,
    )
  ) {
    return "api_disabled";
  }

  if (
    operation === "append" &&
    /unable to parse range.*leads!a:o|leads!a:o.*(?:not found|unable to parse)/i.test(
      message,
    )
  ) {
    return "worksheet_missing";
  }

  if (
    operation === "oauth_token" &&
    (/invalid_grant|invalid_client|unauthorized_client|invalid_scope/.test(
      normalizedReason,
    ) ||
      httpStatus === 400 ||
      httpStatus === 401)
  ) {
    return "invalid_credentials";
  }

  if (
    operation === "append" &&
    (httpStatus === 404 ||
      /not_found|notfound/.test(normalizedReason) ||
      /(?:invalid|not found).{0,30}spreadsheet.{0,30}(?:id|identifier)|spreadsheet.{0,30}(?:id|identifier).{0,30}(?:invalid|not found)/i.test(
        message,
      ))
  ) {
    return "spreadsheet_not_found";
  }

  if (
    httpStatus === 403 ||
    /permission|insufficient|forbidden/.test(normalizedReason)
  ) {
    return "missing_permissions";
  }

  return "upstream";
}

async function readResponseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function appendWebsiteLead(lead: WebsiteLead) {
  const spreadsheetId = trimEnvironmentValue(
    readRuntimeEnvironmentVariable("GOOGLE_SHEETS_SPREADSHEET_ID"),
  );
  const sheetsClientEmail = trimEnvironmentValue(
    readRuntimeEnvironmentVariable("GOOGLE_SHEETS_CLIENT_EMAIL"),
  );
  const sheetsPrivateKey = normalizePrivateKey(
    readRuntimeEnvironmentVariable("GOOGLE_SHEETS_PRIVATE_KEY"),
  );
  const hasDedicatedCredentials = Boolean(
    sheetsClientEmail || sheetsPrivateKey,
  );

  if (hasDedicatedCredentials && (!sheetsClientEmail || !sheetsPrivateKey)) {
    logAndThrow(
      "configuration",
      "configuration",
      null,
      "partial_dedicated_credentials",
      "Set both dedicated Google Sheets credentials, or leave both empty to use Firebase service-account credentials.",
    );
  }

  const clientEmail = hasDedicatedCredentials
    ? sheetsClientEmail
    : trimEnvironmentValue(
        readRuntimeEnvironmentVariable("FIREBASE_CLIENT_EMAIL"),
      );
  const privateKey = hasDedicatedCredentials
    ? sheetsPrivateKey
    : normalizePrivateKey(
        readRuntimeEnvironmentVariable("FIREBASE_PRIVATE_KEY"),
      );

  if (!spreadsheetId) {
    logAndThrow(
      "configuration",
      "configuration",
      null,
      "missing_spreadsheet_id",
      "GOOGLE_SHEETS_SPREADSHEET_ID is missing or empty.",
    );
  }
  if (!clientEmail || !privateKey) {
    logAndThrow(
      "configuration",
      "configuration",
      null,
      "missing_service_account_credentials",
      "A complete service-account email and private key are required.",
    );
  }

  const sensitiveValues = [
    spreadsheetId,
    clientEmail,
    privateKey,
    readRuntimeEnvironmentVariable("GOOGLE_SHEETS_PRIVATE_KEY"),
    readRuntimeEnvironmentVariable("FIREBASE_PRIVATE_KEY"),
    ...leadSensitiveValues(lead),
  ];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
    logAndThrow(
      "configuration",
      "invalid_credentials",
      null,
      "invalid_service_account_email",
      "The configured service-account email is invalid.",
      sensitiveValues,
    );
  }

  let privateKeyObject;
  try {
    privateKeyObject = createPrivateKey(privateKey);
  } catch {
    logAndThrow(
      "configuration",
      "invalid_credentials",
      null,
      "invalid_private_key",
      "The configured service-account private key could not be parsed.",
      sensitiveValues,
    );
  }
  if (privateKeyObject.asymmetricKeyType !== "rsa") {
    logAndThrow(
      "configuration",
      "invalid_credentials",
      null,
      "unsupported_private_key_type",
      "The configured service-account private key is not an RSA key.",
      sensitiveValues,
    );
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  let assertion: string;
  try {
    const unsignedAssertion = [
      Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString(
        "base64url",
      ),
      Buffer.from(
        JSON.stringify({
          iss: clientEmail,
          scope: GOOGLE_SHEETS_SCOPE,
          aud: GOOGLE_OAUTH_TOKEN_URL,
          iat: issuedAt,
          exp: issuedAt + 3600,
        }),
      ).toString("base64url"),
    ].join(".");
    const signer = createSign("RSA-SHA256");
    signer.update(unsignedAssertion);
    signer.end();
    assertion = `${unsignedAssertion}.${signer.sign(
      privateKeyObject,
      "base64url",
    )}`;
  } catch {
    logAndThrow(
      "oauth_token",
      "invalid_credentials",
      null,
      "jwt_signing_failed",
      "The service-account credentials could not sign a Google OAuth assertion.",
      sensitiveValues,
    );
  }

  let tokenResponse: Response;
  try {
    tokenResponse = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
    });
  } catch (error) {
    logAndThrow(
      "oauth_token",
      "upstream",
      null,
      "network_error",
      error instanceof Error ? error.message : "Google OAuth request failed.",
      [...sensitiveValues, assertion],
    );
  }

  const tokenResult = await readResponseJson(tokenResponse);
  if (!tokenResponse.ok) {
    const details = readGoogleErrorDetails(tokenResult);
    const category = classifyGoogleFailure(
      "oauth_token",
      tokenResponse.status,
      details.reason,
      details.message,
    );
    logAndThrow(
      "oauth_token",
      category,
      tokenResponse.status,
      details.reason ?? "unknown",
      details.message,
      [...sensitiveValues, assertion],
    );
  }

  const accessToken = readStringProperty(tokenResult, "access_token");
  if (!accessToken) {
    logAndThrow(
      "oauth_token",
      "upstream",
      tokenResponse.status,
      "missing_access_token",
      "Google OAuth returned a response without an access token.",
      [...sensitiveValues, assertion],
    );
  }

  const range = encodeURIComponent("Leads!A:O");
  const appendUrl = new URL(
    `${encodeURIComponent(spreadsheetId)}/values/${range}:append`,
    `${GOOGLE_SHEETS_API_URL}/`,
  );
  appendUrl.search = new URLSearchParams({
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
  }).toString();

  let appendResponse: Response;
  try {
    appendResponse = await fetch(appendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: [[
          new Date().toISOString(),
          lead.source,
          lead.name,
          lead.phone,
          lead.email,
          lead.projectType,
          lead.services.join(", "),
          lead.location,
          lead.area,
          lead.budget,
          lead.timeline,
          lead.message,
          lead.requirement,
          lead.possession,
          "Verified",
        ]],
      }),
    });
  } catch (error) {
    logAndThrow(
      "append",
      "upstream",
      null,
      "network_error",
      error instanceof Error ? error.message : "Google Sheets request failed.",
      [...sensitiveValues, assertion, accessToken],
    );
  }

  if (!appendResponse.ok) {
    const details = readGoogleErrorDetails(
      await readResponseJson(appendResponse),
    );
    const category = classifyGoogleFailure(
      "append",
      appendResponse.status,
      details.reason,
      details.message,
    );
    logAndThrow(
      "append",
      category,
      appendResponse.status,
      details.reason ?? "unknown",
      details.message,
      [...sensitiveValues, assertion, accessToken],
    );
  }
}
