import process from "node:process";

export function getAuthConfig(environment = process.env) {
  const jwtSecret = environment.JWT_SECRET;
  const jwtExpiresIn = environment.JWT_EXPIRES_IN;
  const clientUrl = environment.CLIENT_URL;

  if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 UTF-8 bytes");
  }

  if (!jwtExpiresIn || !/^[1-9]\d*[smhd]$/.test(jwtExpiresIn)) {
    throw new Error("JWT_EXPIRES_IN must be a positive duration such as 1h");
  }

  if (!clientUrl) {
    throw new Error("CLIENT_URL must be configured for authentication");
  }

  let allowedOrigin;
  try {
    const parsedUrl = new URL(clientUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Unsupported protocol");
    }
    if (
      environment.NODE_ENV === "production" &&
      parsedUrl.protocol !== "https:"
    ) {
      throw new Error("HTTPS is required in production");
    }
    allowedOrigin = parsedUrl.origin;
  } catch {
    throw new Error(
      environment.NODE_ENV === "production"
        ? "CLIENT_URL must be a valid HTTPS origin in production"
        : "CLIENT_URL must be a valid HTTP or HTTPS origin",
    );
  }

  const allowedOrigins = [allowedOrigin];
  if (environment.NODE_ENV !== "production") {
    const localOrigin = new URL(allowedOrigin);
    if (localOrigin.hostname === "localhost") {
      localOrigin.hostname = "127.0.0.1";
      allowedOrigins.push(localOrigin.origin);
    } else if (localOrigin.hostname === "127.0.0.1") {
      localOrigin.hostname = "localhost";
      allowedOrigins.push(localOrigin.origin);
    }
  }

  return {
    jwtSecret,
    jwtExpiresIn,
    allowedOrigin,
    allowedOrigins,
    cookieName: "portal_auth",
    cookieOptions: {
      httpOnly: true,
      secure: environment.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api",
    },
  };
}
