import process from "node:process";

// PLACEHOLDER: replace with shared auth.
const demoStudentIdHeader = "x-demo-student-id";
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const studentSharedFieldConfig = Object.freeze({
  user: Object.freeze({
    id: "id",
    role: "role",
    roleStudent: "student",
    status: "status",
    statusActive: "active",
    statusSuspended: "suspended",
  }),
  opportunity: Object.freeze({
    id: "id",
    status: "status",
    statusArchived: "archived",
  }),
});

function assertPlaceholderAllowed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "PLACEHOLDER: replace with shared auth; demo authentication is disabled in production.",
    );
  }
}

function createAuthError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

assertPlaceholderAllowed();

export function authenticate(request, _response, next) {
  assertPlaceholderAllowed();

  const studentId = request.get(demoStudentIdHeader)?.trim();
  if (!studentId || !uuidPattern.test(studentId)) {
    return next(
      createAuthError(401, "A valid x-demo-student-id header is required."),
    );
  }

  request.user = {
    id: studentId,
    role: studentSharedFieldConfig.user.roleStudent,
  };
  return next();
}

export function requireStudent(request, _response, next) {
  assertPlaceholderAllowed();

  if (!request.user) {
    return next(createAuthError(401, "Authentication is required."));
  }
  if (request.user.role !== studentSharedFieldConfig.user.roleStudent) {
    return next(createAuthError(403, "Student access is required."));
  }
  return next();
}

export function getStudentId(request) {
  assertPlaceholderAllowed();

  const studentId = request.user?.id;
  if (typeof studentId !== "string" || !uuidPattern.test(studentId)) {
    throw createAuthError(401, "Authenticated student ID is unavailable.");
  }
  return studentId;
}
