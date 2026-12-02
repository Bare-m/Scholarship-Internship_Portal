import assert from "node:assert/strict";
import test from "node:test";
import { Op } from "sequelize";
import {
  addFavorite,
  getApplication,
  getApplications,
  getFavorites,
  getProfile,
  removeFavorite,
  submitApplication,
  updateProfile,
  withdrawApplication,
} from "../src/services/account.service.js";
import {
  validateApplicationCreate,
  validateFavoriteCreate,
  validateProfileUpdate,
} from "../src/validators/account.validators.js";

const userId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0001";
const opportunityId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0002";
const applicationId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0003";

test("profile update accepts only valid profile fields and rejects account ownership fields", () => {
  assert.deepEqual(
    validateProfileUpdate({
      fullName: "  Alex Student  ",
      graduationYear: 2028,
      dateOfBirth: "2002-02-28",
    }),
    {
      fullName: "Alex Student",
      graduationYear: 2028,
      dateOfBirth: "2002-02-28",
    },
  );
  assert.throws(
    () => validateProfileUpdate({ role: "admin" }),
    { publicCode: "INVALID_PROFILE" },
  );
  assert.throws(
    () => validateProfileUpdate({ graduationYear: 1800 }),
    { publicCode: "INVALID_PROFILE" },
  );
  assert.throws(
    () => validateProfileUpdate({ dateOfBirth: "2025-02-30" }),
    { publicCode: "INVALID_PROFILE" },
  );
});

test("favorite and application validators require valid opportunity IDs", () => {
  assert.deepEqual(validateFavoriteCreate({ opportunityId }), { opportunityId });
  assert.deepEqual(
    validateApplicationCreate({
      opportunityId,
      personalStatement: "  My statement  ",
    }),
    { opportunityId, personalStatement: "My statement" },
  );
  assert.throws(
    () => validateFavoriteCreate({ opportunityId: "not-an-id" }),
    { publicCode: "INVALID_FAVORITE" },
  );
  assert.throws(
    () =>
      validateApplicationCreate({
        opportunityId,
        personalStatement: "  ",
      }),
    { publicCode: "INVALID_APPLICATION" },
  );
});

test("profile reads and writes use the authenticated user ID and a safe field selection", async () => {
  const safeProfile = { id: userId, fullName: "Alex", email: "alex@example.com" };
  let update;
  const User = {
    async findByPk(id, options) {
      assert.equal(id, userId);
      if (options) {
        assert.equal(options.attributes.includes("passwordHash"), false);
        return safeProfile;
      }
      return {
        async update(value) {
          update = value;
        },
      };
    },
  };

  assert.equal(await getProfile(User, userId), safeProfile);
  assert.equal(await updateProfile(User, userId, { fullName: "Alex Student" }), safeProfile);
  assert.deepEqual(update, { fullName: "Alex Student" });
});

test("favorites are queried, created, and removed only for the authenticated owner", async () => {
  let favoriteQuery;
  let created;
  let destroyed;
  const Favorite = {
    async findAll(query) {
      favoriteQuery = query;
      return [];
    },
    async findOne({ where }) {
      assert.deepEqual(where, { userId, opportunityId });
      return null;
    },
    async create(record) {
      created = record;
      return { id: "favorite-id", createdAt: new Date("2030-01-01T00:00:00Z") };
    },
    async destroy(query) {
      destroyed = query;
      return 1;
    },
  };
  const opportunity = {
    id: opportunityId,
    title: "Test scholarship",
    status: "published",
  };
  const Opportunity = {
    async findOne(query) {
      assert.equal(query.where.id, opportunityId);
      assert.equal(query.where.status, "published");
      assert.equal(Reflect.ownKeys(query.where.deadline)[0], Op.gte);
      return opportunity;
    },
  };

  await getFavorites(Favorite, userId);
  assert.deepEqual(favoriteQuery.where, { userId });
  const favorite = await addFavorite(Favorite, Opportunity, userId, opportunityId);
  assert.deepEqual(created, { userId, opportunityId });
  assert.equal(favorite.opportunity, opportunity);
  await removeFavorite(Favorite, userId, opportunityId);
  assert.deepEqual(destroyed.where, { userId, opportunityId });
});

test("application history and details are scoped to the authenticated user", async () => {
  const calls = [];
  const Application = {
    async findAll(query) {
      calls.push(query);
      return [];
    },
    async findOne(query) {
      calls.push(query);
      return { id: applicationId, userId };
    },
  };

  await getApplications(Application, userId);
  await getApplication(Application, userId, applicationId);
  assert.deepEqual(calls[0].where, { userId });
  assert.deepEqual(calls[1].where, { id: applicationId, userId });
});

test("application submission binds its owner, enforces an available opportunity, and sets submitted status", async () => {
  let created;
  const Application = {
    async findOne({ where }) {
      assert.deepEqual(where, { userId, opportunityId });
      return null;
    },
    async create(record) {
      created = record;
      return { get: () => ({ id: applicationId, ...record }) };
    },
  };
  const Opportunity = {
    async findOne({ where }) {
      assert.equal(where.id, opportunityId);
      assert.equal(where.status, "published");
      return { id: opportunityId, title: "Test scholarship" };
    },
  };

  const result = await submitApplication(Application, Opportunity, userId, {
    opportunityId,
    personalStatement: "My statement",
  });
  assert.equal(created.userId, userId);
  assert.equal(created.status, "submitted");
  assert.equal(created.personalStatement, "My statement");
  assert.equal(result.opportunity.id, opportunityId);
});

test("withdrawal is owner-scoped and only applies to submitted records", async () => {
  let query;
  let update;
  const Application = {
    async findOne(value) {
      query = value;
      return {
        status: "submitted",
        async update(value) {
          update = value;
        },
      };
    },
  };

  await withdrawApplication(Application, userId, applicationId);
  assert.deepEqual(query.where, { id: applicationId, userId });
  assert.deepEqual(update, { status: "withdrawn" });
});
