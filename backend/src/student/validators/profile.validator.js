import {
  assertNoUnexpectedKeys,
  requireEmptyQuery,
  requireObjectBody,
  requireString,
  validateReadRequest,
} from "./common.validator.js";
import { badRequest } from "../errors.js";

const profileFields = [
  "phone",
  "dateOfBirth",
  "location",
  "institution",
  "program",
  "studyLevel",
  "graduationYear",
  "gpa",
  "bio",
];

export function validateGetProfile(request, _response, next) {
  try {
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validatePutProfile(request, _response, next) {
  try {
    requireEmptyQuery(request);
    const body = requireObjectBody(request);
    const allowedFields = ["fullName", "email", ...profileFields];
    assertNoUnexpectedKeys(body, allowedFields, "Request body");
    if (Object.keys(body).length === 0) {
      throw badRequest("At least one profile field is required.");
    }

    const values = {};
    for (const field of profileFields) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      const value = body[field];
      if (value === null) {
        values[field] = null;
        continue;
      }

      if (field === "graduationYear") {
        if (
          !Number.isInteger(value) ||
          value < 1900 ||
          value > 2200
        ) {
          throw badRequest(
            "graduationYear must be an integer from 1900 to 2200 or null.",
          );
        }
        values[field] = value;
        continue;
      }

      if (field === "gpa") {
        const numericValue =
          typeof value === "number" ? value : Number(value);
        const scaledValue = numericValue * 100;
        if (
          (typeof value !== "number" && typeof value !== "string") ||
          (typeof value === "string" && value.trim() === "") ||
          !Number.isFinite(numericValue) ||
          numericValue < 0 ||
          numericValue > 999.99 ||
          Math.abs(scaledValue - Math.round(scaledValue)) > 1e-8
        ) {
          throw badRequest(
            "gpa must be a number from 0 to 999.99 with at most two decimal places, or null.",
          );
        }
        values[field] = numericValue.toFixed(2);
        continue;
      }

      if (field === "dateOfBirth") {
        const validDate =
          typeof value === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(value) &&
          Number.isFinite(Date.parse(`${value}T00:00:00.000Z`)) &&
          new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) ===
            value;
        if (!validDate) {
          throw badRequest(
            "dateOfBirth must be a valid YYYY-MM-DD date or null.",
          );
        }
        values[field] = value;
        continue;
      }

      const maxLengths = {
        phone: 50,
        location: 255,
        institution: 255,
        program: 255,
        studyLevel: 100,
        bio: 5000,
      };
      values[field] = requireString(value, field, {
        maxLength: maxLengths[field],
        allowEmpty: field === "bio",
      });
    }

    if (Object.prototype.hasOwnProperty.call(body, "fullName")) {
      values.fullName = requireString(body.fullName, "fullName", {
        maxLength: 150,
      });
    }
    if (Object.prototype.hasOwnProperty.call(body, "email")) {
      values.email = requireString(body.email, "email", {
        maxLength: 255,
      }).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        throw badRequest("email must be a valid email address.");
      }
    }

    request.validatedProfile = values;
    return next();
  } catch (error) {
    return next(error);
  }
}
