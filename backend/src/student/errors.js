import { UniqueConstraintError } from "sequelize";

export function studentError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function badRequest(message) {
  return studentError(400, message);
}

export function notFound(message = "Resource not found.") {
  return studentError(404, message);
}

export function conflict(message) {
  return studentError(409, message);
}

export function isUniqueConstraintError(error) {
  return (
    error instanceof UniqueConstraintError ||
    error?.name === "SequelizeUniqueConstraintError"
  );
}
