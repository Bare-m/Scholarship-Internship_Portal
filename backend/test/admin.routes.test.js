import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import { after, before, test } from "node:test";
import adminRouter from "../src/routes/admin.routes.js";
import errorHandler from "../src/middlewares/errorHandler.js";

process.env.JWT_SECRET = "test-only-admin-jwt-secret-with-32-bytes";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.NODE_ENV = "test";

const accounts = new Map([
  ["student-id", { id: "student-id", role: "student", status: "active" }],
  ["organization-id", { id: "organization-id", role: "organization", status: "active" }],
  ["admin-id", { id: "admin-id", role: "admin", status: "active" }],
]);
let server;
let baseUrl;

before(async () => {
  const app = express();
  app.use(express.json());
  app.locals.models = {
    User: {
      async findByPk(id) {
        return accounts.get(id) || null;
      },
      async count({ where } = {}) {
        return where?.role === "student" ? 4 : 2;
      },
      async findAll() {
        return [];
      },
    },
    Organization: {},
    Opportunity: {
      async count() {
        return 9;
      },
      async findAll() {
        return [];
      },
    },
    Category: {},
    Application: {
      async count() {
        return 3;
      },
      async findAll() {
        return [];
      },
    },
    AdminAuditLog: {
      async findAll() {
        return [];
      },
    },
  };
  app.use("/api/admin", adminRouter);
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

function authCookie(userId) {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  return `portal_auth=${token}`;
}

async function request(path, cookie) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: cookie ? { cookie } : {},
  });
  return { response, data: await response.json() };
}

test("Admin dashboard is protected from students and organization accounts", async () => {
  const guest = await request("/api/admin/dashboard");
  const student = await request(
    "/api/admin/dashboard",
    authCookie("student-id"),
  );
  const organization = await request(
    "/api/admin/dashboard",
    authCookie("organization-id"),
  );
  const admin = await request("/api/admin/dashboard", authCookie("admin-id"));

  assert.equal(guest.response.status, 401);
  assert.equal(student.response.status, 403);
  assert.equal(organization.response.status, 403);
  assert.equal(admin.response.status, 200);
  assert.equal(admin.data.stats.totalStudents, 4);
  assert.equal(admin.data.stats.totalOrganizations, 2);
  assert.equal(admin.data.stats.totalOpportunities, 9);
  assert.equal(admin.data.stats.totalApplications, 3);
});
