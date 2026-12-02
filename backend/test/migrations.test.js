import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Sequelize } from "sequelize";

const require = createRequire(import.meta.url);
const migrationsDirectory = fileURLToPath(
  new URL("../migrations/", import.meta.url),
);

test("Opportunity migration follows User and Category and reverses cleanly", async () => {
  const files = (await readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".cjs"))
    .sort();
  const migrations = files.map((file) =>
    require(join(migrationsDirectory, file)),
  );
  const calls = [];
  const tables = new Map();
  const insertedRows = new Map();
  const legacyLabels = [
    { name: "Existing Partner A" },
    { name: "Existing Partner B" },
  ];
  const queryInterface = {
    sequelize: {
      async query(sql) {
        if (sql.includes("SELECT DISTINCT")) return legacyLabels;
        if (sql.includes("SELECT `id`, `name`")) {
          return insertedRows.get("organizations") || [];
        }
        return [{ count: 0 }];
      },
    },
    async createTable(tableName, attributes) {
      calls.push(["create", tableName]);
      tables.set(tableName, attributes);
    },
    async changeColumn(tableName, name, definition) {
      calls.push(["change-column", tableName, name]);
      tables.get(tableName)[name] = definition;
    },
    async addColumn(tableName, name, definition) {
      calls.push(["column", tableName, name]);
      tables.get(tableName)[name] = definition;
    },
    async removeColumn(tableName, name) {
      calls.push(["remove-column", tableName, name]);
      delete tables.get(tableName)[name];
    },
    async addIndex(tableName, fields, options) {
      calls.push(["index", tableName, fields, options]);
    },
    async removeIndex(tableName, name) {
      calls.push(["remove-index", tableName, name]);
    },
    async addConstraint(tableName) {
      calls.push(["constraint", tableName]);
    },
    async bulkInsert(tableName, rows) {
      calls.push(["bulk-insert", tableName, rows]);
      insertedRows.set(tableName, rows);
    },
    async bulkUpdate(tableName, values, where) {
      calls.push(["bulk-update", tableName, values, where]);
    },
    async dropTable(tableName) {
      calls.push(["drop", tableName]);
    },
  };

  for (const migration of migrations) {
    await migration.up(queryInterface, Sequelize);
  }

  assert.deepEqual(
    calls
      .filter(([operation]) => operation === "create")
      .map(([, tableName]) => tableName),
    [
      "users",
      "categories",
      "opportunities",
      "favorites",
      "applications",
      "organizations",
      "admin_audit_logs",
    ],
  );

  const sequelize = new Sequelize("portal_test", "test_user", "test_password", {
    dialect: "mysql",
    logging: false,
  });

  try {
    const users = tables.get("users");
    const categories = tables.get("categories");
    const opportunities = tables.get("opportunities");
    const organizations = tables.get("organizations");
    const auditLogs = tables.get("admin_audit_logs");

    assert.equal(
      sequelize.normalizeDataType(users.id.type).toSql(),
      "CHAR(36) BINARY",
    );
    assert.equal(users.fullName.type.toSql(), "VARCHAR(150)");
    assert.equal(users.email.type.toSql(), "VARCHAR(255)");
    assert.equal(users.email.unique, true);
    assert.equal(users.role.defaultValue, "student");
    assert.deepEqual(users.role.type.values, [
      "student",
      "admin",
      "organization",
    ]);
    assert.equal(users.status.defaultValue, "active");
    assert.equal(users.phone.type.toSql(), "VARCHAR(40)");
    assert.equal(users.dateOfBirth.allowNull, true);
    assert.equal(
      sequelize.normalizeDataType(users.graduationYear.type).toSql(),
      "SMALLINT",
    );
    assert.equal(
      sequelize.normalizeDataType(users.bio.type).toSql(),
      "TEXT",
    );

    assert.equal(
      sequelize.normalizeDataType(categories.id.type).toSql(),
      "CHAR(36) BINARY",
    );
    assert.equal(categories.name.type.toSql(), "VARCHAR(100)");
    assert.equal(categories.name.unique, true);
    assert.equal(categories.slug.type.toSql(), "VARCHAR(100)");
    assert.equal(categories.slug.unique, true);
    assert.equal(categories.description.type.toSql(), "VARCHAR(255)");
    assert.equal(categories.description.allowNull, true);
    assert.equal(categories.isActive.defaultValue, true);
    assert.ok(
      Object.values(categories).every((attribute) => !attribute.references),
    );

    assert.equal(
      sequelize.normalizeDataType(opportunities.id.type).toSql(),
      "CHAR(36) BINARY",
    );
    assert.equal(opportunities.title.type.toSql(), "VARCHAR(255)");
    assert.equal(opportunities.title.allowNull, false);
    assert.equal(opportunities.title.unique, undefined);
    assert.deepEqual(opportunities.type.type.values, [
      "scholarship",
      "internship",
    ]);
    assert.equal(opportunities.categoryId.allowNull, false);
    assert.equal(opportunities.categoryId.references.model, "categories");
    assert.equal(opportunities.categoryId.onDelete, "RESTRICT");
    assert.equal(opportunities.organization.type.toSql(), "VARCHAR(255)");
    assert.equal(opportunities.organizationId.allowNull, true);
    assert.equal(opportunities.organizationId.references.model, "organizations");
    assert.equal(opportunities.organizationId.onDelete, "RESTRICT");
    assert.equal(
      sequelize.normalizeDataType(opportunities.description.type).toSql(),
      "TEXT",
    );
    assert.equal(
      sequelize.normalizeDataType(opportunities.eligibility.type).toSql(),
      "TEXT",
    );
    assert.equal(
      sequelize.normalizeDataType(opportunities.requirements.type).toSql(),
      "JSON",
    );
    assert.equal(opportunities.requirements.allowNull, false);
    assert.equal(
      sequelize.normalizeDataType(opportunities.benefits.type).toSql(),
      "JSON",
    );
    assert.equal(opportunities.benefits.allowNull, false);
    assert.equal(
      sequelize.normalizeDataType(opportunities.deadline.type).toSql(),
      "DATETIME",
    );
    assert.deepEqual(opportunities.status.type.values, [
      "draft",
      "published",
      "closed",
      "archived",
    ]);
    assert.equal(opportunities.status.defaultValue, "draft");
    assert.equal(opportunities.isFeatured.defaultValue, false);
    assert.deepEqual(
      calls
        .filter(([operation, tableName]) => operation === "index" && tableName === "opportunities")
        .map(([, , fields]) => fields),
      [
        ["status"],
        ["type"],
        ["categoryId"],
        ["deadline"],
        ["isFeatured", "status", "deadline"],
        ["organizationId"],
      ],
    );

    const favorites = tables.get("favorites");
    const applications = tables.get("applications");
    assert.equal(favorites.userId.references.model, "users");
    assert.equal(favorites.opportunityId.references.model, "opportunities");
    assert.equal(applications.userId.references.model, "users");
    assert.equal(applications.opportunityId.references.model, "opportunities");
    assert.equal(applications.personalStatement.allowNull, false);
    assert.equal(applications.status.defaultValue, "submitted");
    assert.equal(applications.submittedAt.allowNull, false);
    assert.equal(applications.decisionReason.allowNull, true);
    assert.equal(organizations.userId.allowNull, true);
    assert.equal(organizations.userId.references.model, "users");
    assert.equal(organizations.name.allowNull, false);
    assert.equal(organizations.logoUrl.allowNull, true);
    assert.equal(auditLogs.actorUserId.references.model, "users");
    assert.equal(auditLogs.actorUserId.allowNull, false);
    assert.deepEqual(auditLogs.entityType.type.values, ["user", "opportunity"]);
    assert.equal(auditLogs.reason.allowNull, false);
    assert.equal(
      calls.find(
        ([operation, tableName]) =>
          operation === "bulk-insert" && tableName === "organizations",
      )[2].length,
      2,
    );
  } finally {
    await sequelize.close();
  }

  for (const migration of [...migrations].reverse()) {
    await migration.down(queryInterface, Sequelize);
  }

  assert.deepEqual(
    calls
      .filter(([operation]) => operation === "drop")
      .map(([, tableName]) => tableName),
    [
        "admin_audit_logs",
      "organizations",
      "applications",
      "favorites",
      "opportunities",
      "categories",
      "users",
    ],
  );
});
