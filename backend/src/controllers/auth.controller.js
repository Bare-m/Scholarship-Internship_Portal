import process from "node:process";
import { getAuthConfig } from "../config/auth.js";
import {
  getSafeUser,
  loginUser,
  registerOrganizationUser,
  registerUser,
} from "../services/auth.service.js";
import { createHttpError } from "../utils/httpError.js";

function getUserModel(request) {
  const User = request.app.locals.models?.User;
  if (!User) {
    throw createHttpError(500, "AUTH_UNAVAILABLE", "Authentication is unavailable");
  }
  return User;
}

export async function register(request, response) {
  const user = await registerUser(getUserModel(request), request.body);
  return response.status(201).json({ user });
}

export async function registerOrganization(request, response) {
  const { User, Organization } = request.app.locals.models || {};
  if (!User || !Organization) {
    throw createHttpError(
      500,
      "AUTH_UNAVAILABLE",
      "Authentication is unavailable",
    );
  }
  const user = await registerOrganizationUser(
    User,
    Organization,
    request.body,
  );
  return response.status(201).json({ user });
}

export async function login(request, response) {
  const { user, token } = await loginUser(
    getUserModel(request),
    request.body,
    process.env,
  );
  const { cookieName, cookieOptions } = getAuthConfig();
  response.cookie(cookieName, token, cookieOptions);
  return response.status(200).json({ user });
}

export function me(request, response) {
  return response.status(200).json({ user: getSafeUser(request.user) });
}

export function logout(_request, response) {
  const { cookieName, cookieOptions } = getAuthConfig();
  response.clearCookie(cookieName, cookieOptions);
  return response.status(200).json({ message: "Logged out" });
}
