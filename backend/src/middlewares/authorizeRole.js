import { createHttpError } from "../utils/httpError.js";

function authorizeRole(...allowedRoles) {
  return function roleAuthorization(request, _response, next) {
    if (!request.user) {
      return next(
        createHttpError(
          401,
          "AUTHENTICATION_REQUIRED",
          "Authentication is required",
        ),
      );
    }

    if (!allowedRoles.includes(request.user.role)) {
      return next(
        createHttpError(403, "FORBIDDEN", "You are not allowed to access this resource"),
      );
    }

    return next();
  };
}

export default authorizeRole;
