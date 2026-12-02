import jwt from "jsonwebtoken";
import { getAuthConfig } from "../config/auth.js";
import { createHttpError } from "../utils/httpError.js";

function readCookie(request, cookieName) {
  const cookieHeader = request.headers.cookie || "";
  const prefix = `${cookieName}=`;
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  return cookie ? cookie.slice(prefix.length) : null;
}

function clearAuthCookie(response, config) {
  response.clearCookie(config.cookieName, config.cookieOptions);
}

async function authenticate(request, response, next) {
  const config = getAuthConfig();
  const token = readCookie(request, config.cookieName);

  if (!token) {
    clearAuthCookie(response, config);
    return next(createHttpError(401, "AUTHENTICATION_REQUIRED", "Authentication is required"));
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    clearAuthCookie(response, config);
    return next(createHttpError(401, "INVALID_TOKEN", "Authentication is required"));
  }

  if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
    clearAuthCookie(response, config);
    return next(createHttpError(401, "INVALID_TOKEN", "Authentication is required"));
  }

  const User = request.app.locals.models?.User;
  if (!User) {
    return next(new Error("User model is not initialized"));
  }

  try {
    const user = await User.findByPk(payload.sub, {
      attributes: [
        "id",
        "fullName",
        "email",
        "role",
        "status",
        "createdAt",
        "updatedAt",
      ],
    });
    if (!user) {
      clearAuthCookie(response, config);
      return next(createHttpError(401, "INVALID_TOKEN", "Authentication is required"));
    }

    if (user.status !== "active") {
      clearAuthCookie(response, config);
      return next(
        createHttpError(
          403,
          "ACCOUNT_SUSPENDED",
          "This account is suspended",
        ),
      );
    }

    request.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export default authenticate;
