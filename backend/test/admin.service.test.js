import assert from "node:assert/strict";
import test from "node:test";
import { Op } from "sequelize";
import {
  changeAdminAccountStatus,
  changeAdminOrganizationStatus,
  getAdminApplicationsOverview,
  getAdminDashboard,
  listAdminOpportunities,
  listAdminOrganizations,
  listAdminStudents,
  moderateAdminOpportunity,
} from "../src/services/admin.service.js";

const adminId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0001";
const studentId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0002";
const opportunityId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0003";

function createTransaction() {
  return {
    LOCK: { UPDATE: "UPDATE" },
    committed: false,
    rolledBack: false,
    async commit() {
      this.committed = true;
    },
    async rollback() {
      this.rolledBack = true;
    },
  };
}

test("Admin dashboard aggregates platform data and only selects audit activity fields", async () => {
  const auditQuery = {};
  const User = {
    async count({ where }) {
      return where.role === "student" ? 11 : 4;
    },
    async findAll() {
      return [];
    },
  };
  const Opportunity = {
    async count({ where = {} } = {}) {
      if (where[Op.or]) return 3;
      if (where.status === "draft") return 2;
      if (where.status === "published") return 7;
      return 12;
    },
    async findAll() {
      return [];
    },
  };
  const Application = {
    async count({ where = {} } = {}) {
      return where.status ? 1 : 5;
    },
    async findAll(options) {
      assert.deepEqual(options.attributes, ["id", "submittedAt"]);
      assert.equal(
        options.include.some(({ association }) => association === "user"),
        false,
      );
      return [];
    },
  };
  const AdminAuditLog = {
    async findAll(options) {
      Object.assign(auditQuery, options);
      return [];
    },
  };

  const result = await getAdminDashboard(
    User,
    Opportunity,
    Application,
    AdminAuditLog,
  );

  assert.equal(result.stats.totalStudents, 11);
  assert.equal(result.stats.totalOrganizations, 4);
  assert.equal(result.stats.totalOpportunities, 12);
  assert.equal(result.stats.publishedOpportunities, 7);
  assert.equal(result.stats.draftOpportunities, 2);
  assert.equal(result.stats.closedOrExpiredOpportunities, 3);
  assert.equal(result.stats.totalApplications, 5);
  assert.equal(result.applicationsByStatus.submitted, 1);
  assert.equal(result.recentActivities.length, 0);
  assert.ok(!auditQuery.attributes.includes("passwordHash"));
  assert.deepEqual(
    auditQuery.include.map(({ association, attributes }) => ({
      association,
      attributes,
    })),
    [{ association: "actor", attributes: ["id", "fullName"] }],
  );
});

test("Admin opportunity listings include organization ownership and apply platform filters", async () => {
  let query;
  const Opportunity = {
    async findAndCountAll(options) {
      query = options;
      return { rows: [], count: 0 };
    },
  };

  await listAdminOpportunities(Opportunity, {
    search: "award",
    organization: "Foundation",
    type: "scholarship",
    status: "published",
    page: 1,
    pageSize: 20,
  });

  assert.equal(query.where.type, "scholarship");
  assert.equal(query.where.status, "published");
  assert.ok(query.where[Op.or]);
  assert.ok(query.where.organization[Op.like]);
  assert.ok(query.include.some(
    ({ association }) => association === "organizationProfile",
  ));
});

test("Admin student listings are role-filtered and exclude credentials", async () => {
  let query;
  const User = {
    async findAndCountAll(options) {
      query = options;
      return { rows: [], count: 0 };
    },
  };

  await listAdminStudents(User, {
    search: "student",
    status: "active",
    role: "student",
    page: 1,
    pageSize: 20,
  });

  assert.equal(query.where.role, "student");
  assert.equal(query.where.status, "active");
  assert.ok(query.attributes.includes("email"));
  assert.ok(!query.attributes.includes("passwordHash"));
  assert.ok(!query.attributes.includes("dateOfBirth"));
});

test("Admin organization listings exclude unclaimed legacy profiles and apply account status filters", async () => {
  let query;
  const Organization = {
    async findAndCountAll(options) {
      query = options;
      return { rows: [], count: 0 };
    },
  };

  await listAdminOrganizations(Organization, {
    search: "",
    status: "suspended",
    page: 1,
    pageSize: 20,
  });

  assert.ok(query.where.userId);
  assert.equal(query.include[0].where.role, "organization");
  assert.equal(query.include[0].where.status, "suspended");
  assert.ok(!query.include[0].attributes.includes("passwordHash"));
});

test("Admin status changes audit actor, target, reason, and status atomically", async () => {
  const transaction = createTransaction();
  const user = {
    id: studentId,
    fullName: "Student",
    email: "student@example.test",
    role: "student",
    status: "active",
    passwordHash: "never return this",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    async update(values) {
      Object.assign(this, values);
      return this;
    },
  };
  let audit;
  const User = {
    sequelize: { async transaction() { return transaction; } },
    async findByPk(id) {
      assert.equal(id, studentId);
      return user;
    },
  };
  const AdminAuditLog = {
    async create(values, options) {
      audit = values;
      assert.equal(options.transaction, transaction);
    },
  };

  const result = await changeAdminAccountStatus(
    User,
    AdminAuditLog,
    adminId,
    studentId,
    { status: "suspended", reason: "Account review requested." },
    ["student"],
  );

  assert.equal(transaction.committed, true);
  assert.equal(user.status, "suspended");
  assert.equal(result.status, "suspended");
  assert.equal("passwordHash" in result, false);
  assert.deepEqual(audit, {
    actorUserId: adminId,
    action: "account_status_changed",
    entityType: "user",
    targetId: studentId,
    previousStatus: "active",
    newStatus: "suspended",
    reason: "Account review requested.",
  });
});

test("Admin organization account status changes use the linked account and record audit history", async () => {
  const transaction = createTransaction();
  const organizationUser = {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
    fullName: "Organization Contact",
    email: "contact@example.test",
    role: "organization",
    status: "suspended",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    async update(values) {
      Object.assign(this, values);
      return this;
    },
  };
  let audit;
  const Organization = {
    async findOne({ where }) {
      assert.equal(where.id, "2f1e9a80-2b47-4c9e-8e33-28b3010d0005");
      return { id: where.id, userId: organizationUser.id };
    },
  };
  const User = {
    sequelize: { async transaction() { return transaction; } },
    async findByPk(id) {
      assert.equal(id, organizationUser.id);
      return organizationUser;
    },
  };
  const AdminAuditLog = {
    async create(values) {
      audit = values;
    },
  };

  const result = await changeAdminOrganizationStatus(
    Organization,
    User,
    AdminAuditLog,
    adminId,
    "2f1e9a80-2b47-4c9e-8e33-28b3010d0005",
    { status: "active", reason: "Reactivation review completed." },
  );

  assert.equal(result.status, "active");
  assert.equal(audit.targetId, organizationUser.id);
  assert.equal(audit.entityType, "user");
  assert.equal(audit.previousStatus, "suspended");
  assert.equal(audit.newStatus, "active");
});

test("Admin opportunity moderation changes status without deleting opportunity history", async () => {
  const transaction = createTransaction();
  const opportunity = {
    id: opportunityId,
    status: "published",
    async update(values, options) {
      assert.equal(options.transaction, transaction);
      Object.assign(this, values);
      return this;
    },
  };
  let audit;
  let destroyCalled = false;
  const Opportunity = {
    sequelize: { async transaction() { return transaction; } },
    async findByPk(id) {
      assert.equal(id, opportunityId);
      return opportunity;
    },
    async destroy() {
      destroyCalled = true;
    },
  };
  const AdminAuditLog = {
    async create(values) {
      audit = values;
    },
  };

  const result = await moderateAdminOpportunity(
    Opportunity,
    AdminAuditLog,
    adminId,
    opportunityId,
    { status: "archived", reason: "Listing violates platform policy." },
  );

  assert.equal(transaction.committed, true);
  assert.equal(result.status, "archived");
  assert.equal(destroyCalled, false);
  assert.equal(audit.entityType, "opportunity");
  assert.equal(audit.targetId, opportunityId);
  assert.equal(audit.previousStatus, "published");
  assert.equal(audit.reason, "Listing violates platform policy.");
});

test("Admin application overview returns status counts without applicant records", async () => {
  const Application = {
    async count({ where }) {
      return where.status === "submitted" ? 3 : 0;
    },
  };

  const overview = await getAdminApplicationsOverview(Application);
  assert.equal(overview.total, 3);
  assert.equal(overview.byStatus.submitted, 3);
  assert.equal(overview.byStatus.approved, 0);
});
