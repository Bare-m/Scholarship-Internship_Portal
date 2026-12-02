import { createHttpError } from "../utils/httpError.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

function validateBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "INVALID_REQUEST", "A JSON request body is required");
  }
}

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function validateRegistration(body) {
  validateBody(body);
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!fullName || fullName.length > 150) {
    throw createHttpError(
      400,
      "INVALID_REGISTRATION",
      "Full name is required and must be 150 characters or fewer",
    );
  }

  if (email.length > 255 || !EMAIL_PATTERN.test(email)) {
    throw createHttpError(400, "INVALID_REGISTRATION", "A valid email is required");
  }

  if (
    [...password].length < MIN_PASSWORD_LENGTH ||
    Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
  ) {
    throw createHttpError(
      400,
      "INVALID_REGISTRATION",
      "Password must be at least 8 characters and no more than 72 UTF-8 bytes",
    );
  }

  return { fullName, email, password };
}

function validateHttpsUrl(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string" || value.length > 2048) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      `${fieldName} must be a valid HTTPS URL of 2,048 characters or fewer.`,
    );
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      `${fieldName} must be a valid HTTPS URL.`,
    );
  }
  if (url.protocol !== "https:") {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      `${fieldName} must use HTTPS.`,
    );
  }
  return url.toString();
}

export function validateOrganizationRegistration(body) {
  const credentials = validateRegistration(body);
  const name =
    typeof body.organizationName === "string"
      ? body.organizationName.trim()
      : "";
  if (
    body.description !== undefined &&
    body.description !== null &&
    typeof body.description !== "string"
  ) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "description must be a string.",
    );
  }
  if (
    body.contactPhone !== undefined &&
    body.contactPhone !== null &&
    typeof body.contactPhone !== "string"
  ) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "contactPhone must be a string.",
    );
  }
  if (
    body.contactEmail !== undefined &&
    body.contactEmail !== null &&
    typeof body.contactEmail !== "string"
  ) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "contactEmail must be a string.",
    );
  }
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const contactPhone =
    typeof body.contactPhone === "string" ? body.contactPhone.trim() : "";
  const contactEmail =
    typeof body.contactEmail === "string" && body.contactEmail.trim()
      ? normalizeEmail(body.contactEmail)
      : credentials.email;

  if (!name || name.length > 255) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "Organization name is required and must be 255 characters or fewer.",
    );
  }
  if (description.length > 10000) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "Organization description must be 10,000 characters or fewer.",
    );
  }
  if (
    contactEmail.length > 255 ||
    !EMAIL_PATTERN.test(contactEmail)
  ) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "A valid organization contact email is required.",
    );
  }
  if (contactPhone.length > 40) {
    throw createHttpError(
      400,
      "INVALID_ORGANIZATION_REGISTRATION",
      "Contact phone must be 40 characters or fewer.",
    );
  }

  return {
    ...credentials,
    organization: {
      name,
      description: description || null,
      logoUrl: validateHttpsUrl(body.logoUrl, "logoUrl"),
      contactEmail,
      contactPhone: contactPhone || null,
      website: validateHttpsUrl(body.website, "website"),
    },
  };
}

export function validateLogin(body) {
  validateBody(body);
  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (email.length > 255 || !EMAIL_PATTERN.test(email) || !password) {
    throw createHttpError(400, "INVALID_LOGIN", "Valid email and password are required");
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    throw createHttpError(400, "INVALID_LOGIN", "Password is too long");
  }

  return { email, password };
}
