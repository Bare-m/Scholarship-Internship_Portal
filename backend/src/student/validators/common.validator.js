import { badRequest } from "../errors.js";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function own(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function getObject(value, label) {
  if (
    value === undefined ||
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw badRequest(`${label} must be an object.`);
  }
  return value;
}

export function rejectStatusField(request, _response, next) {
  try {
    const sources = [request.body, request.query, request.params];
    if (sources.some((source) => source && own(source, "status"))) {
      throw badRequest("Students cannot provide an application status.");
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

export function assertNoUnexpectedKeys(object, allowedKeys, label) {
  const unexpected = Object.keys(object).filter(
    (key) => !allowedKeys.includes(key),
  );
  if (unexpected.length > 0) {
    throw badRequest(`${label} contains unsupported field(s): ${unexpected.join(", ")}.`);
  }
}

export function requireObjectBody(request) {
  return getObject(request.body, "Request body");
}

export function requireEmptyQuery(request) {
  const query = request.query || {};
  if (Object.keys(getObject(query, "Query parameters")).length > 0) {
    throw badRequest("This endpoint does not accept query parameters.");
  }
}

export function requireEmptyBodyAndQuery(request) {
  const body =
    request.body === undefined || request.body === null ? {} : request.body;
  if (Object.keys(getObject(body, "Request body")).length > 0) {
    throw badRequest("This endpoint does not accept a request body.");
  }
  requireEmptyQuery(request);
}

export function requireUuidParam(request, name) {
  const value = request.params?.[name];
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw badRequest(`${name} must be a valid UUID.`);
  }
  return value;
}

export function requireString(value, label, { maxLength, allowEmpty = false } = {}) {
  if (typeof value !== "string") {
    throw badRequest(`${label} must be a string.`);
  }
  const normalized = value.trim();
  if (!allowEmpty && normalized.length === 0) {
    throw badRequest(`${label} cannot be empty.`);
  }
  if (maxLength !== undefined && normalized.length > maxLength) {
    throw badRequest(`${label} must be at most ${maxLength} characters.`);
  }
  return normalized;
}

export function validateReadRequest(request) {
  requireEmptyBodyAndQuery(request);
}
