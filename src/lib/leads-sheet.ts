import "server-only";
import { createPrivateKey, type KeyObject } from "node:crypto";
import { JWT } from "google-auth-library";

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
type CredentialSource = "dedicated" | "firebase_admin_fallback";
type PrivateKeyValidationStatus = "not_checked" | "valid" | "invalid";

type GoogleSheetsDiagnosticContext = {
  credentialSource?: CredentialSource;
  missingVariableNames?: readonly string[];
  privateKeyValidationStatus?: PrivateKeyValidationStatus;
  oauthErrorCode?: string;
};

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
  diagnosticContext: GoogleSheetsDiagnosticContext = {},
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
    credentialSource: diagnosticContext.credentialSource ?? "unknown",
    missingVariableNames: diagnosticContext.missingVariableNames ?? [],
    privateKeyValidationStatus:
      diagnosticContext.privateKeyValidationStatus ?? "not_checked",
    oauthErrorCode: diagnosticContext.oauthErrorCode
      ? sanitizeDiagnosticMessage(
          diagnosticContext.oauthErrorCode,
          sensitiveValues,
        )
          .replace(/[^\w.-]/g, "_")
          .slice(0, 100) || "unknown"
      : null,
    googleErrorReason: sanitizedReason || "unknown",
    sanitizedErrorDescription: sanitizeDiagnosticMessage(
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

function readNumberProperty(value: unknown, key: string) {
  const property = readProperty(value, key);
  return typeof property === "number" ? property : undefined;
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

function readOAuthErrorDetails(error: unknown) {
  const response = readProperty(error, "response");
  const payload = readProperty(response, "data");
  const payloadError = readProperty(payload, "error");
  const payloadErrorCode =
    typeof payloadError === "string"
      ? payloadError
      : readStringProperty(payloadError, "code") ??
        readStringProperty(payloadError, "status");
  const details = readGoogleErrorDetails(payload);

  return {
    code:
      payloadErrorCode ??
      readStringProperty(error, "code") ??
      details.reason,
    httpStatus: readNumberProperty(response, "status") ?? null,
    message:
      readStringProperty(payload, "error_description") ??
      readStringProperty(error, "message") ??
      details.message,
  };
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
    (httpStatus === 401 ||
      /invalid_credentials|unauthenticated|invalid_token/.test(
        normalizedReason,
      ))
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
  const rawSheetsClientEmail = readRuntimeEnvironmentVariable(
    "GOOGLE_SHEETS_CLIENT_EMAIL",
  );
  const rawSheetsPrivateKey = readRuntimeEnvironmentVariable(
    "GOOGLE_SHEETS_PRIVATE_KEY",
  );
  const sheetsClientEmail = trimEnvironmentValue(rawSheetsClientEmail);
  const sheetsPrivateKey = normalizePrivateKey(rawSheetsPrivateKey);
  const hasDedicatedCredentials = Boolean(
    sheetsClientEmail || sheetsPrivateKey,
  );
  const credentialSource: CredentialSource = hasDedicatedCredentials
    ? "dedicated"
    : "firebase_admin_fallback";
  const emailVariableName = hasDedicatedCredentials
    ? "GOOGLE_SHEETS_CLIENT_EMAIL"
    : "FIREBASE_CLIENT_EMAIL";
  const privateKeyVariableName = hasDedicatedCredentials
    ? "GOOGLE_SHEETS_PRIVATE_KEY"
    : "FIREBASE_PRIVATE_KEY";
  const rawFirebaseClientEmail = readRuntimeEnvironmentVariable(
    "FIREBASE_CLIENT_EMAIL",
  );
  const rawFirebasePrivateKey = readRuntimeEnvironmentVariable(
    "FIREBASE_PRIVATE_KEY",
  );
  const clientEmail = hasDedicatedCredentials
    ? sheetsClientEmail
    : trimEnvironmentValue(rawFirebaseClientEmail);
  const privateKey = hasDedicatedCredentials
    ? sheetsPrivateKey
    : normalizePrivateKey(rawFirebasePrivateKey);

  const sensitiveValues = [
    spreadsheetId,
    clientEmail,
    privateKey,
    rawSheetsClientEmail,
    rawSheetsPrivateKey,
    rawFirebaseClientEmail,
    rawFirebasePrivateKey,
    ...leadSensitiveValues(lead),
  ];
  const missingVariableNames: string[] = [];
  if (!spreadsheetId) {
    missingVariableNames.push("GOOGLE_SHEETS_SPREADSHEET_ID");
  }
  if (!clientEmail) missingVariableNames.push(emailVariableName);
  if (!privateKey) missingVariableNames.push(privateKeyVariableName);

  const diagnosticContext: GoogleSheetsDiagnosticContext = {
    credentialSource,
    missingVariableNames,
  };

  if (missingVariableNames.length > 0) {
    logAndThrow(
      "configuration",
      "configuration",
      null,
      "missing_or_incomplete_configuration",
      `Missing required environment variables: ${missingVariableNames.join(", ")}.`,
      sensitiveValues,
      diagnosticContext,
    );
  }

  if (!spreadsheetId || !clientEmail || !privateKey) {
    logAndThrow(
      "configuration",
      "configuration",
      null,
      "incomplete_configuration",
      "The Google Sheets configuration is incomplete.",
      sensitiveValues,
      diagnosticContext,
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
    logAndThrow(
      "configuration",
      "invalid_credentials",
      null,
      "invalid_service_account_email",
      "The configured service-account email is invalid.",
      sensitiveValues,
      diagnosticContext,
    );
  }

  let privateKeyValidationStatus: PrivateKeyValidationStatus = "not_checked";
  let privateKeyObject: KeyObject;
  try {
    privateKeyObject = createPrivateKey(privateKey);
  } catch {
    privateKeyValidationStatus = "invalid";
    logAndThrow(
      "configuration",
      "invalid_credentials",
      null,
      "invalid_private_key",
      "The configured service-account private key could not be parsed.",
      sensitiveValues,
      { ...diagnosticContext, privateKeyValidationStatus },
    );
  }
  if (privateKeyObject.asymmetricKeyType !== "rsa") {
    privateKeyValidationStatus = "invalid";
    logAndThrow(
      "configuration",
      "invalid_credentials",
      null,
      "unsupported_private_key_type",
      "The configured service-account private key is not an RSA key.",
      sensitiveValues,
      { ...diagnosticContext, privateKeyValidationStatus },
    );
  }
  privateKeyValidationStatus = "valid";

  const authClient = new JWT({
    email: clientEmail,
    key: privateKey,
    scopes: [GOOGLE_SHEETS_SCOPE],
  });

  let accessToken: string | null = null;
  try {
    const tokenResult = await authClient.getAccessToken();
    accessToken = tokenResult.token ?? null;
  } catch (error) {
    const details = readOAuthErrorDetails(error);
    const category = classifyGoogleFailure(
      "oauth_token",
      details.httpStatus ?? 0,
      details.code,
      details.message,
    );
    logAndThrow(
      "oauth_token",
      category,
      details.httpStatus,
      details.code ?? "unknown",
      details.message,
      sensitiveValues,
      {
        ...diagnosticContext,
        privateKeyValidationStatus,
        oauthErrorCode: details.code,
      },
    );
  }

  if (!accessToken) {
    logAndThrow(
      "oauth_token",
      "upstream",
      null,
      "missing_access_token",
      "Google OAuth returned a response without an access token.",
      sensitiveValues,
      { ...diagnosticContext, privateKeyValidationStatus },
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
      [...sensitiveValues, accessToken],
      { ...diagnosticContext, privateKeyValidationStatus },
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
      [...sensitiveValues, accessToken],
      { ...diagnosticContext, privateKeyValidationStatus },
    );
  }
}
