import { createHttpError } from "../utils/httpError.js";
import { isDeadlinePast } from "../utils/deadline.js";

const uuidPattern =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const opportunityStatuses = ["draft", "published", "closed", "archived"];
const applicationStatuses = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "withdrawn",
];
const opportunityFields = new Set([
  "title",
  "type",
  "categoryId",
  "description",
  "eligibility",
  "requirements",
  "benefits",
  "deadline",
]);
const organizationProfileFields = new Set([
  "name",
  "description",
  "logoUrl",
  "contactEmail",
  "contactPhone",
  "website",
]);
const PAGE_SIZE = 10;

function invalid(code, message) {
  throw createHttpError(400, code, message);
}

function requireObject(body, code = "INVALID_ORGANIZATION_REQUEST") {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    invalid(code, "A JSON request body is required.");
  }
}

function checkAllowedFields(body, allowedFields, code) {
  const entries = Object.entries(body);
  if (!entries.length || entries.some(([name]) => !allowedFields.has(name))) {
    invalid(code, "Provide one or more supported fields.");
  }
  return entries;
}

function text(value, field, maxLength, { required = false } = {}) {
  if (typeof value !== "string") {
    invalid("INVALID_OPPORTUNITY", `${field} must be a string.`);
  }
  const normalized = value.trim();
  if (
    (required && !normalized) ||
    normalized.length > maxLength
  ) {
    invalid(
      "INVALID_OPPORTUNITY",
      `${field} is required and must be ${maxLength} characters or fewer.`,
    );
  }
  return normalized;
}

function normalizeStringArray(value, field) {
  if (
    !Array.isArray(value) ||
    value.length > 30 ||
    value.some(
      (entry) =>
        typeof entry !== "string" ||
        !entry.trim() ||
        entry.trim().length > 500,
    )
  ) {
    invalid(
      "INVALID_OPPORTUNITY",
      `${field} must be an array of up to 30 non-empty strings (500 characters each).`,
    );
  }
  return value.map((entry) => entry.trim());
}

function parseDeadline(value) {
  if (typeof value !== "string" || !value.trim()) {
    invalid("INVALID_OPPORTUNITY", "A valid deadline is required.");
  }
  const deadline = new Date(value);
  if (Number.isNaN(deadline.getTime())) {
    invalid("INVALID_OPPORTUNITY", "A valid deadline is required.");
  }
  return deadline;
}

function validateOpportunityFields(body, { partial = false, allowStatus = false } = {}) {
  requireObject(body, "INVALID_OPPORTUNITY");
  const allowedFields = new Set(opportunityFields);
  if (allowStatus) allowedFields.add("status");
  const entries = checkAllowedFields(body, allowedFields, "INVALID_OPPORTUNITY");
  const values = {};

  if (partial) {
    for (const [field, value] of entries) {
      if (field === "status") {
        if (!["draft", "published"].includes(value)) {
          invalid(
            "INVALID_OPPORTUNITY",
            "A new opportunity can only be saved as a draft or published.",
          );
        }
        values.status = value;
      } else {
        values[field] = value;
      }
    }
  } else {
    for (const field of opportunityFields) {
      if (body[field] === undefined) {
        invalid("INVALID_OPPORTUNITY", `${field} is required.`);
      }
      values[field] = body[field];
    }
    if (allowStatus && body.status !== undefined) {
      if (!["draft", "published"].includes(body.status)) {
        invalid(
          "INVALID_OPPORTUNITY",
          "A new opportunity can only be saved as a draft or published.",
        );
      }
      values.status = body.status;
    }
  }

  if (values.title !== undefined) {
    values.title = text(values.title, "title", 255, { required: true });
  }
  if (values.type !== undefined && !["scholarship", "internship"].includes(values.type)) {
    invalid("INVALID_OPPORTUNITY", "type must be scholarship or internship.");
  }
  if (values.categoryId !== undefined && (
    typeof values.categoryId !== "string" || !uuidPattern.test(values.categoryId)
  )) {
    invalid("INVALID_OPPORTUNITY", "A valid categoryId is required.");
  }
  if (values.description !== undefined) {
    values.description = text(values.description, "description", 10000, { required: true });
  }
  if (values.eligibility !== undefined) {
    values.eligibility = text(values.eligibility, "eligibility", 10000, { required: true });
  }
  if (values.requirements !== undefined) {
    values.requirements = normalizeStringArray(values.requirements, "requirements");
  }
  if (values.benefits !== undefined) {
    values.benefits = normalizeStringArray(values.benefits, "benefits");
  }
  if (values.deadline !== undefined) {
    values.deadline = parseDeadline(values.deadline);
  }
  if (
    values.status === "published" &&
    values.deadline !== undefined &&
    isDeadlinePast(values.deadline)
  ) {
    invalid("INVALID_OPPORTUNITY", "Published opportunities need a deadline today or later.");
  }

  return values;
}

export function validateOrganizationProfileUpdate(body) {
  requireObject(body, "INVALID_ORGANIZATION_PROFILE");
  const entries = checkAllowedFields(
    body,
    organizationProfileFields,
    "INVALID_ORGANIZATION_PROFILE",
  );
  const updates = {};

  for (const [field, value] of entries) {
    if (field === "name") {
      if (typeof value !== "string" || !value.trim() || value.trim().length > 255) {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          "name is required and must be 255 characters or fewer.",
        );
      }
      updates.name = value.trim();
    } else if (field === "description") {
      if (typeof value !== "string" || value.trim().length > 10000) {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          "description must be 10,000 characters or fewer.",
        );
      }
      updates.description = value.trim() || null;
    } else if (field === "contactPhone") {
      if (typeof value !== "string" || value.trim().length > 40) {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          "contactPhone must be 40 characters or fewer.",
        );
      }
      updates.contactPhone = value.trim() || null;
    } else if (field === "contactEmail") {
      if (
        typeof value !== "string" ||
        (value.trim() &&
          (value.trim().length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())))
      ) {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          "contactEmail must be a valid email address.",
        );
      }
      updates.contactEmail = value.trim().toLowerCase() || null;
    } else {
      if (value === "" || value === null) {
        updates[field] = null;
        continue;
      }
      if (typeof value !== "string" || value.length > 2048) {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          `${field} must be an HTTPS URL of 2,048 characters or fewer.`,
        );
      }
      let url;
      try {
        url = new URL(value);
      } catch {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          `${field} must be a valid HTTPS URL.`,
        );
      }
      if (url.protocol !== "https:") {
        invalid(
          "INVALID_ORGANIZATION_PROFILE",
          `${field} must use HTTPS.`,
        );
      }
      updates[field] = url.toString();
    }
  }
  return updates;
}

export function validateOpportunityCreate(body) {
  const input = validateOpportunityFields(body, { allowStatus: true });
  if (input.status === "published" && isDeadlinePast(input.deadline)) {
    invalid("INVALID_OPPORTUNITY", "Published opportunities need a deadline today or later.");
  }
  return input;
}

export function validateOpportunityUpdate(body) {
  return validateOpportunityFields(body, { partial: true });
}

export function validateOpportunityStatus(body) {
  requireObject(body, "INVALID_OPPORTUNITY_STATUS");
  if (
    Object.keys(body).length !== 1 ||
    !opportunityStatuses.includes(body.status)
  ) {
    invalid(
      "INVALID_OPPORTUNITY_STATUS",
      "status must be draft, published, closed, or archived.",
    );
  }
  return body.status;
}

function queryString(query, name, defaultValue) {
  const value = query[name];
  if (value === undefined) return defaultValue;
  if (typeof value !== "string") {
    invalid("INVALID_ORGANIZATION_QUERY", `${name} must be a single value.`);
  }
  return value;
}

function queryPage(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    invalid("INVALID_ORGANIZATION_QUERY", "page must be a positive integer.");
  }
  const page = Number(value);
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger((page - 1) * PAGE_SIZE)) {
    invalid("INVALID_ORGANIZATION_QUERY", "page is outside the supported range.");
  }
  return page;
}

export function validateOpportunityQuery(query) {
  const search = queryString(query, "search", "").trim();
  const type = queryString(query, "type", "all");
  const status = queryString(query, "status", "all");
  const page = queryPage(queryString(query, "page", "1"));
  if (search.length > 100) {
    invalid("INVALID_ORGANIZATION_QUERY", "search must be 100 characters or fewer.");
  }
  if (!["all", "scholarship", "internship"].includes(type)) {
    invalid("INVALID_ORGANIZATION_QUERY", "type must be all, scholarship, or internship.");
  }
  if (!["all", ...opportunityStatuses, "expired"].includes(status)) {
    invalid("INVALID_ORGANIZATION_QUERY", "status is invalid.");
  }
  return { search, type, status, page, pageSize: PAGE_SIZE };
}

export function validateApplicationQuery(query) {
  const status = queryString(query, "status", "all");
  const page = queryPage(queryString(query, "page", "1"));
  const opportunityId = queryString(query, "opportunityId", "");
  if (!["all", ...applicationStatuses].includes(status)) {
    invalid("INVALID_ORGANIZATION_QUERY", "Application status is invalid.");
  }
  if (opportunityId && !uuidPattern.test(opportunityId)) {
    invalid("INVALID_ORGANIZATION_QUERY", "opportunityId must be a valid UUID.");
  }
  return { status, page, pageSize: PAGE_SIZE, opportunityId };
}

export function validateApplicationDecision(body) {
  requireObject(body, "INVALID_APPLICATION_DECISION");
  const allowed = new Set(["status", "decisionReason"]);
  const entries = checkAllowedFields(body, allowed, "INVALID_APPLICATION_DECISION");
  if (!["under_review", "approved", "rejected"].includes(body.status)) {
    invalid(
      "INVALID_APPLICATION_DECISION",
      "status must be under_review, approved, or rejected.",
    );
  }
  if (entries.some(([field]) => field !== "status" && field !== "decisionReason")) {
    invalid("INVALID_APPLICATION_DECISION", "Unsupported application decision field.");
  }
  let decisionReason = null;
  if (body.status === "rejected") {
    if (
      typeof body.decisionReason !== "string" ||
      !body.decisionReason.trim() ||
      body.decisionReason.trim().length > 5000
    ) {
      invalid(
        "INVALID_APPLICATION_DECISION",
        "A rejection reason is required and must be 5,000 characters or fewer.",
      );
    }
    decisionReason = body.decisionReason.trim();
  } else if (body.decisionReason !== undefined) {
    invalid(
      "INVALID_APPLICATION_DECISION",
      "A decision reason can only be provided when rejecting an application.",
    );
  }
  return { status: body.status, decisionReason };
}
