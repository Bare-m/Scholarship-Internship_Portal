import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { after, before, beforeEach, test } from "node:test";
import authRouter from "../src/routes/auth.routes.js";
import authenticate from "../src/middlewares/authenticate.js";
import authorizeRole from "../src/middlewares/authorizeRole.js";
import errorHandler from "../src/middlewares/errorHandler.js";
import organizationRouter from "../src/routes/organization.routes.js";

process.env.CLIENT_URL = "http://localhost:5173";
process.env.JWT_SECRET = "test-only-jwt-secret-with-at-least-32-bytes";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";

const users = new Map();
const organizations = new Map();
const User = {
  async findOne({ where }) {
    return [...users.values()].find((user) => user.email === where.email) || null;
  },
  async findByPk(id) {
    return users.get(id) || null;
  },
  async create(attributes) {
    if ([...users.values()].some((user) => user.email === attributes.email)) {
      const error = new Error("Unique constraint");
      error.name = "SequelizeUniqueConstraintError";
      throw error;
    }

    const now = new Date();
    const user = {
      id: randomUUID(),
      ...attributes,
      createdAt: now,
      updatedAt: now,
    };
    users.set(user.id, user);
    return user;
  },
};
User.sequelize = {
  async transaction() {
    return {
      async commit() {},
      async rollback() {},
    };
  },
};
const Organization = {
  async findOne() {
    return null;
  },
  async create(attributes) {
    organizations.set(attributes.userId, attributes);
    return attributes;
  },
};

let server;
let baseUrl;

before(async () => {
  const app = express();
  app.use(express.json());
  app.locals.models = {
    User,
    Organization,
    Opportunity: {},
    Category: {},
    Application: {},
  };
  app.use("/api/auth", authRouter);
  app.use("/api/organization", organizationRouter);
  app.get("/api/student/private", authenticate, authorizeRole("student"), (_request, response) => {
    response.json({ access: "student" });
  });
  app.get("/api/admin/private", authenticate, authorizeRole("admin"), (_request, response) => {
    response.json({ access: "admin" });
  });
  app.use(errorHandler);

  server = await new Promise((resolve) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

beforeEach(() => {
  users.clear();
  organizations.clear();
});

async function request(path, { method = "GET", body, cookie, origin } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["content-type"] = "application/json";
  }
  if (cookie) {
    headers.cookie = cookie;
  }
  if (origin) {
    headers.origin = origin;
  } else if (method === "POST") {
    headers.origin = process.env.CLIENT_URL;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json();
  return { response, data, setCookie: response.headers.get("set-cookie") || "" };
}

async function createStoredUser({
  fullName = "Test User",
  email = "test@example.com",
  password = "password-123",
  role = "student",
  status = "active",
} = {}) {
  return User.create({
    fullName,
    email,
    passwordHash: await bcrypt.hash(password, 4),
    role,
    status,
  });
}

async function login(email = "test@example.com", password = "password-123") {
  const result = await request("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  assert.equal(result.response.status, 200);
  return result.setCookie.split(";")[0];
}

test("registration normalizes email, hashes password, ignores role/status, and returns safe student data", async () => {
  const { response, data } = await request("/api/auth/register", {
    method: "POST",
    body: {
      fullName: "  Student Example  ",
      email: "  STUDENT@example.com ",
      password: "password-123",
      role: "admin",
      status: "suspended",
    },
  });

  assert.equal(response.status, 201);
  assert.equal(data.user.email, "student@example.com");
  assert.equal(data.user.fullName, "Student Example");
  assert.equal(data.user.role, "student");
  assert.equal(data.user.status, "active");
  assert.equal("passwordHash" in data.user, false);
  assert.equal(users.get(data.user.id).passwordHash === "password-123", false);
});

test("organization registration creates an active organization user and linked profile", async () => {
  const { response, data } = await request("/api/auth/register/organization", {
    method: "POST",
    body: {
      fullName: "Organization Contact",
      email: "  ORG@example.com ",
      password: "password-123",
      organizationName: "  Example Organization ",
      description: "Supporting student opportunities.",
      contactEmail: "contact@example.com",
      website: "https://example.com/",
      role: "admin",
      status: "suspended",
      userId: "attacker-controlled",
    },
  });

  assert.equal(response.status, 201);
  assert.equal(data.user.role, "organization");
  assert.equal(data.user.status, "active");
  assert.equal("passwordHash" in data.user, false);
  const profile = organizations.get(data.user.id);
  assert.equal(profile.name, "Example Organization");
  assert.equal(profile.contactEmail, "contact@example.com");
  assert.equal(profile.userId, data.user.id);
  assert.equal(users.get(data.user.id).role, "organization");
});

test("organization registration rejects invalid profile data", async () => {
  const { response, data } = await request("/api/auth/register/organization", {
    method: "POST",
    body: {
      fullName: "Organization Contact",
      email: "org@example.com",
      password: "password-123",
      organizationName: "Example Organization",
      website: "javascript:alert(1)",
    },
  });

  assert.equal(response.status, 400);
  assert.equal(data.code, "INVALID_ORGANIZATION_REGISTRATION");
  assert.equal(users.size, 0);
});

test("duplicate registration is rejected after email normalization", async () => {
  await request("/api/auth/register", {
    method: "POST",
    body: { fullName: "First", email: "duplicate@example.com", password: "password-123" },
  });
  const { response, data } = await request("/api/auth/register", {
    method: "POST",
    body: { fullName: "Second", email: "DUPLICATE@example.com", password: "password-123" },
  });

  assert.equal(response.status, 409);
  assert.equal(data.code, "EMAIL_ALREADY_REGISTERED");
});

test("invalid registration data is rejected", async () => {
  const { response } = await request("/api/auth/register", {
    method: "POST",
    body: { fullName: " ", email: "not-an-email", password: "short" },
  });

  assert.equal(response.status, 400);
});

test("login sets an HttpOnly cookie and returns safe user information", async () => {
  await request("/api/auth/register", {
    method: "POST",
    body: { fullName: "Test User", email: "test@example.com", password: "password-123" },
  });
  const { response, data, setCookie } = await request("/api/auth/login", {
    method: "POST",
    body: { email: "TEST@example.com", password: "password-123" },
  });

  assert.equal(response.status, 200);
  assert.equal(data.user.email, "test@example.com");
  assert.equal("passwordHash" in data.user, false);
  assert.equal("token" in data, false);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
});

test("wrong password and unknown email have the same login response", async () => {
  await createStoredUser();
  const wrongPassword = await request("/api/auth/login", {
    method: "POST",
    body: { email: "test@example.com", password: "incorrect-password" },
  });
  const unknownEmail = await request("/api/auth/login", {
    method: "POST",
    body: { email: "unknown@example.com", password: "incorrect-password" },
  });

  assert.equal(wrongPassword.response.status, 401);
  assert.equal(unknownEmail.response.status, 401);
  assert.deepEqual(wrongPassword.data, unknownEmail.data);
});

test("suspended users cannot log in", async () => {
  await createStoredUser({ status: "suspended" });
  const { response, data } = await request("/api/auth/login", {
    method: "POST",
    body: { email: "test@example.com", password: "password-123" },
  });

  assert.equal(response.status, 401);
  assert.equal(data.message, "Invalid email or password");
});

test("me rejects requests without a token", async () => {
  const { response } = await request("/api/auth/me");
  assert.equal(response.status, 401);
});

test("me returns safe information for a valid cookie token", async () => {
  await createStoredUser();
  const cookie = await login();
  const { response, data } = await request("/api/auth/me", { cookie });

  assert.equal(response.status, 200);
  assert.equal(data.user.email, "test@example.com");
  assert.equal("passwordHash" in data.user, false);
});

test("me rejects expired and invalid tokens", async () => {
  const user = await createStoredUser();
  const expiredToken = jwt.sign(
    { sub: user.id, exp: Math.floor(Date.now() / 1000) - 5 },
    process.env.JWT_SECRET,
  );
  const expired = await request("/api/auth/me", {
    cookie: `portal_auth=${expiredToken}`,
  });
  const invalid = await request("/api/auth/me", {
    cookie: "portal_auth=not-a-valid-token",
  });

  assert.equal(expired.response.status, 401);
  assert.equal(invalid.response.status, 401);
});

test("a suspended account is blocked and its cookie is cleared", async () => {
  const user = await createStoredUser();
  const cookie = await login();
  user.status = "suspended";
  const { response, data, setCookie } = await request("/api/auth/me", { cookie });

  assert.equal(response.status, 403);
  assert.equal(data.code, "ACCOUNT_SUSPENDED");
  assert.match(setCookie, /Expires=/i);
});

test("role middleware rejects students from admin routes and admins from student routes", async () => {
  await createStoredUser();
  const studentCookie = await login();
  await createStoredUser({
    fullName: "Admin User",
    email: "admin@example.com",
    role: "admin",
  });
  const adminCookie = await login("admin@example.com");

  const studentToAdmin = await request("/api/admin/private", { cookie: studentCookie });
  const adminToStudent = await request("/api/student/private", { cookie: adminCookie });
  const studentAllowed = await request("/api/student/private", { cookie: studentCookie });
  const adminAllowed = await request("/api/admin/private", { cookie: adminCookie });

  assert.equal(studentToAdmin.response.status, 403);
  assert.equal(adminToStudent.response.status, 403);
  assert.equal(studentAllowed.response.status, 200);
  assert.equal(adminAllowed.response.status, 200);
});

test("organization endpoints reject students and administrators", async () => {
  await createStoredUser();
  const studentCookie = await login();
  await createStoredUser({
    email: "admin@example.com",
    role: "admin",
  });
  const adminCookie = await login("admin@example.com");
  await createStoredUser({
    email: "organization@example.com",
    role: "organization",
  });
  const organizationCookie = await login("organization@example.com");

  const studentResponse = await request("/api/organization/profile", {
    cookie: studentCookie,
  });
  const adminResponse = await request("/api/organization/profile", {
    cookie: adminCookie,
  });
  const organizationResponse = await request("/api/organization/profile", {
    cookie: organizationCookie,
  });

  assert.equal(studentResponse.response.status, 403);
  assert.equal(adminResponse.response.status, 403);
  assert.equal(organizationResponse.response.status, 404);
  assert.equal(
    organizationResponse.data.code,
    "ORGANIZATION_PROFILE_NOT_FOUND",
  );
});

test("logout clears the browser cookie", async () => {
  await createStoredUser();
  const cookie = await login();
  const { response, data, setCookie } = await request("/api/auth/logout", {
    method: "POST",
    cookie,
  });

  assert.equal(response.status, 200);
  assert.equal(data.message, "Logged out");
  assert.match(setCookie, /Expires=/i);
  const copiedToken = await request("/api/auth/me", { cookie });
  assert.equal(copiedToken.response.status, 200);
  const me = await request("/api/auth/me");
  assert.equal(me.response.status, 401);
});

test("state-changing auth requests require the configured Origin", async () => {
  const { response } = await request("/api/auth/logout", {
    method: "POST",
    origin: "https://not-allowed.example",
  });
  assert.equal(response.status, 403);
});

test("non-production accepts the configured localhost loopback alias", async () => {
  const { response } = await request("/api/auth/logout", {
    method: "POST",
    origin: "http://127.0.0.1:5173",
  });
  assert.equal(response.status, 200);
});
