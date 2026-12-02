import { createHttpError } from "../utils/httpError.js";

const uuidPattern =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function getQueryString(query, name, defaultValue) {
  const value = query[name];
  if (value === undefined) {
    return defaultValue;
  }
  if (typeof value !== "string") {
    throw createHttpError(400, "INVALID_QUERY", `${name} must be a single value.`);
  }
  return value;
}

function invalidQuery(message) {
  throw createHttpError(400, "INVALID_QUERY", message);
}

export function validateOpportunityQuery(query) {
  const search = getQueryString(query, "search", "").trim();
  const type = getQueryString(query, "type", "all");
  const categoryId = getQueryString(query, "categoryId", "all");
  const status = getQueryString(query, "status", "all");
  const pageValue = getQueryString(query, "page", "1");

  if (search.length > 100) {
    invalidQuery("search must be 100 characters or fewer.");
  }
  if (!["all", "scholarship", "internship"].includes(type)) {
    invalidQuery("type must be all, scholarship, or internship.");
  }
  if (categoryId !== "all" && !uuidPattern.test(categoryId)) {
    invalidQuery("categoryId must be all or a valid UUID.");
  }
  if (!["all", "published"].includes(status)) {
    invalidQuery("status must be all or published.");
  }
  if (pageValue !== "1") {
    invalidQuery("All matching opportunities are returned on one page.");
  }

  return { search, type, categoryId, status, page: 1 };
}
