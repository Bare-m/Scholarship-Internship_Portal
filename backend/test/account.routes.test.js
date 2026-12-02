import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import { after, before, test } from "node:test";
import accountRouter from "../src/routes/account.routes.js";
import errorHandler from "../src/middlewares/errorHandler.js";

process.env.CLIENT_URL = "http://localhost:5173";
process.env.JWT_SECRET = "test-only-jwt-secret-with-at-least-32-bytes";
process.env.JWT_EXPIRES_IN = "1h";
process.env.NODE_ENV = "test";

const studentId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0001";
const adminId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0002";
const opportunityId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0003";
const users = new Map([
  [studentId, { id: studentId, role: "student", status: "active", fullName: "Student", email: "student@example.com" }],
  [adminId, { id: adminId, role: "admin", status: "active", fullName: "Admin", email: "admin@example.com" }],
]);

let favoriteQuery;
let createdFavorite;
let applicationQuery;
let createdApplication;
let server;
let baseUrl;

const User = {
  async findByPk(id) {
    return users.get(id) || null;
  },
};
const Favorite = {
  async findAll(query) {
    favoriteQuery = query;
    return [];
  },
  async findOne() {
    return null;
  },
  async create(record) {
    createdFavorite = record;
    return { id: "favorite-record", createdAt: new Date() };
  },
};
const Application = {
  async findAll(query) {
    applicationQuery = query;
    return [];
  },
  async findOne(query) {
    applicationQuery = query;
    return null;
  },
  async create(record) {
    createdApplication = record;
    return {
      get: () => ({ id: "application-record", ...record }),
    };
  },
};
const Opportunity = {
  async findOne({ where }) {
    if (where.id !== opportunityId || where.status !== "published") {
      return null;
    }
    return {
      id: opportunityId,
      title: "Test scholarship",
      type: "scholarship",
      organization: "Test organization",
      status: "published",
    };
  },
};

function tokenFor(id) {
  return jwt.sign({ sub: id }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

async function request(path, { method = "GET", id, body } = {}) {
  const headers = {};
  if (id) {
    headers.cookie = `portal_auth=${tokenFor(id)}`;
  }
  if (body !== undefined) {
    headers["content-type"] = "application/json";
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { response, data: await response.json() };
}

before(async () => {
  const app = express();
  app.use(express.json());
  app.locals.models = { User, Favorite, Application, Opportunity };
  app.use("/api/account", accountRouter);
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

test("account routes require authentication and reject administrator access", async () => {
  const anonymous = await request("/api/account/profile");
  assert.equal(anonymous.response.status, 401);

  const admin = await request("/api/account/profile", { id: adminId });
  assert.equal(admin.response.status, 403);
});

test("favorite and application endpoints derive ownership from the authenticated user", async () => {
  const favorites = await request("/api/account/favorites", { id: studentId });
  assert.equal(favorites.response.status, 200);
  assert.deepEqual(favoriteQuery.where, { userId: studentId });

  const savedFavorite = await request("/api/account/favorites", {
    method: "POST",
    id: studentId,
    body: { opportunityId, userId: adminId },
  });
  assert.equal(savedFavorite.response.status, 201);
  assert.equal(createdFavorite.userId, studentId);
  assert.equal(createdFavorite.userId === adminId, false);

  const applications = await request("/api/account/applications", {
    id: studentId,
  });
  assert.equal(applications.response.status, 200);
  assert.deepEqual(applicationQuery.where, { userId: studentId });

  const submitted = await request("/api/account/applications", {
    method: "POST",
    id: studentId,
    body: {
      opportunityId,
      personalStatement: "I am interested in this opportunity.",
      userId: adminId,
    },
  });
  assert.equal(submitted.response.status, 201);
  assert.equal(createdApplication.userId, studentId);
  assert.equal(createdApplication.status, "submitted");
});

test("application details query the authenticated owner and do not reveal another user's record", async () => {
  const result = await request(
    "/api/account/applications/2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
    { id: studentId },
  );
  assert.equal(result.response.status, 404);
  assert.deepEqual(applicationQuery.where, {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
    userId: studentId,
  });
});
