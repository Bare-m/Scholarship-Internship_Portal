import { createHttpError } from "../utils/httpError.js";

const profileFieldLimits = {
  fullName: 150,
  phone: 40,
  location: 255,
  institution: 255,
  program: 255,
  studyLevel: 100,
  gpa: 20,
  bio: 5000,
};
const profileFields = new Set([
  ...Object.keys(profileFieldLimits),
  "dateOfBirth",
  "graduationYear",
]);
const uuidPattern =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function requireObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "INVALID_REQUEST", "A JSON request body is required");
  }
}

export function validateProfileUpdate(body) {
  requireObject(body);
  const entries = Object.entries(body);
  if (!entries.length || entries.some(([name]) => !profileFields.has(name))) {
    throw createHttpError(
      400,
      "INVALID_PROFILE",
      "Provide one or more supported profile fields.",
    );
  }

  const update = {};
  for (const [name, value] of entries) {
    if (name === "graduationYear") {
      if (value === "" || value === null) {
        update.graduationYear = null;
      } else if (
        !Number.isInteger(value) ||
        value < 1900 ||
        value > 2150
      ) {
        throw createHttpError(
          400,
          "INVALID_PROFILE",
          "Graduation year must be between 1900 and 2150.",
        );
      } else {
        update.graduationYear = value;
      }
      continue;
    }

    if (name === "dateOfBirth") {
      if (value === "" || value === null) {
        update.dateOfBirth = null;
      } else if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(Date.parse(`${value}T00:00:00Z`)) ||
        new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value
      ) {
        throw createHttpError(
          400,
          "INVALID_PROFILE",
          "Date of birth must be a valid YYYY-MM-DD date.",
        );
      } else {
        update.dateOfBirth = value;
      }
      continue;
    }

    if (typeof value !== "string") {
      throw createHttpError(
        400,
        "INVALID_PROFILE",
        `${name} must be a string.`,
      );
    }

    const normalized = value.trim();
    if (
      normalized.length > profileFieldLimits[name] ||
      (name === "fullName" && !normalized)
    ) {
      throw createHttpError(
        400,
        "INVALID_PROFILE",
        `${name} is invalid or too long.`,
      );
    }
    update[name] = normalized || null;
  }

  return update;
}

export function validateFavoriteCreate(body) {
  requireObject(body);
  if (typeof body.opportunityId !== "string" || !uuidPattern.test(body.opportunityId)) {
    throw createHttpError(
      400,
      "INVALID_FAVORITE",
      "A valid opportunityId is required.",
    );
  }
  return { opportunityId: body.opportunityId };
}

export function validateUuidParam(value, name) {
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw createHttpError(
      400,
      "INVALID_REQUEST",
      `${name} must be a valid UUID.`,
    );
  }
  return value;
}

export function validateApplicationCreate(body) {
  requireObject(body);
  if (typeof body.opportunityId !== "string" || !uuidPattern.test(body.opportunityId)) {
    throw createHttpError(
      400,
      "INVALID_APPLICATION",
      "A valid opportunityId is required.",
    );
  }
  if (
    typeof body.personalStatement !== "string" ||
    !body.personalStatement.trim() ||
    body.personalStatement.trim().length > 10000
  ) {
    throw createHttpError(
      400,
      "INVALID_APPLICATION",
      "A personal statement is required and must be 10,000 characters or fewer.",
    );
  }
  return {
    opportunityId: body.opportunityId,
    personalStatement: body.personalStatement.trim(),
  };
}

