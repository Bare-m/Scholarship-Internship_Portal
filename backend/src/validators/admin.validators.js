import { createHttpError } from "../utils/httpError.js";

const uuidPattern =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const PAGE_SIZE = 20;

function invalid(code, message) {
  throw createHttpError(400, code, message);
}

function queryValue(query, name, fallback) {
  const value = query[name];
  if (value === undefined) return fallback;
  if (typeof value !== "string") {
    invalid("INVALID_ADMIN_QUERY", `${name} must be a single value.`);
  }
  return value.trim();
}

function pageNumber(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    invalid("INVALID_ADMIN_QUERY", "page must be a positive integer.");
  }
  const page = Number(value);
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger((page - 1) * PAGE_SIZE)) {
    invalid("INVALID_ADMIN_QUERY", "page is outside the supported range.");
  }
  return page;
}

export function validateAdminUserQuery(query, role) {
  const search = queryValue(query, "search", "");
  const status = queryValue(query, "status", "all");
  const page = pageNumber(queryValue(query, "page", "1"));
  if (search.length > 100) {
    invalid("INVALID_ADMIN_QUERY", "search must be 100 characters or fewer.");
  }
  if (!["all", "active", "suspended"].includes(status)) {
    invalid("INVALID_ADMIN_QUERY", "status must be all, active, or suspended.");
  }
  return { search, status, role, page, pageSize: PAGE_SIZE };
}

export function validateAdminOpportunityQuery(query) {
  const search = queryValue(query, "search", "");
  const organization = queryValue(query, "organization", "");
  const type = queryValue(query, "type", "all");
  const status = queryValue(query, "status", "all");
  const page = pageNumber(queryValue(query, "page", "1"));
  if (search.length > 100 || organization.length > 100) {
    invalid(
      "INVALID_ADMIN_QUERY",
      "Search terms must be 100 characters or fewer.",
    );
  }
  if (!["all", "scholarship", "internship"].includes(type)) {
    invalid(
      "INVALID_ADMIN_QUERY",
      "type must be all, scholarship, or internship.",
    );
  }
  if (
    ![
      "all",
      "draft",
      "published",
      "closed",
      "archived",
      "expired",
    ].includes(status)
  ) {
    invalid("INVALID_ADMIN_QUERY", "status is invalid.");
  }
  return { search, organization, type, status, page, pageSize: PAGE_SIZE };
}

function validateReason(reason) {
  if (
    typeof reason !== "string" ||
    !reason.trim() ||
    reason.trim().length > 5000
  ) {
    invalid(
      "INVALID_ADMIN_ACTION",
      "A reason is required and must be 5,000 characters or fewer.",
    );
  }
  return reason.trim();
}

export function validateAccountStatusChange(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length !== 2 ||
    !Object.hasOwn(body, "status") ||
    !Object.hasOwn(body, "reason") ||
    !["active", "suspended"].includes(body.status)
  ) {
    invalid(
      "INVALID_ADMIN_ACTION",
      "Provide a valid account status and reason.",
    );
  }
  return { status: body.status, reason: validateReason(body.reason) };
}

export function validateOpportunityModeration(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length !== 2 ||
    !Object.hasOwn(body, "status") ||
    !Object.hasOwn(body, "reason") ||
    !["closed", "archived"].includes(body.status)
  ) {
    invalid(
      "INVALID_ADMIN_ACTION",
      "Only closed or archived moderation actions are supported.",
    );
  }
  return { status: body.status, reason: validateReason(body.reason) };
}

export function validateAdminUuid(value, field = "id") {
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    invalid("INVALID_ADMIN_ID", `${field} must be a valid UUID.`);
  }
  return value;
}
