import { getAuthConfig } from "../config/auth.js";
import { createHttpError } from "../utils/httpError.js";

function verifyCsrfOrigin(request, _response, next) {
  const { allowedOrigins } = getAuthConfig();
  const origin = request.get("origin");

  if (!origin || !allowedOrigins.includes(origin)) {
    return next(
      createHttpError(
        403,
        "INVALID_ORIGIN",
        "This request origin is not allowed",
      ),
    );
  }

  return next();
}

export default verifyCsrfOrigin;
