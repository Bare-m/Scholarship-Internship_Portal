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
  const queryInterface = {
    async createTable(tableName, attributes) {
      calls.push(["create", tableName]);
      tables.set(tableName, attributes);
    },
    async addIndex(tableName, fields, options) {
      calls.push(["index", tableName, fields, options]);
    },
    async addConstraint(tableName) {
      calls.push(["constraint", tableName]);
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
    ["users", "categories", "opportunities"],
  );

  for (const migration of [...migrations].reverse()) {
    await migration.down(queryInterface, Sequelize);
  }

  assert.deepEqual(
    calls
      .filter(([operation]) => operation === "drop")
      .map(([, tableName]) => tableName),
    ["opportunities", "categories", "users"],
  );

  const sequelize = new Sequelize("portal_test", "test_user", "test_password", {
    dialect: "mysql",
    logging: false,
  });

  try {
    const users = tables.get("users");
    const categories = tables.get("categories");
    const opportunities = tables.get("opportunities");

    assert.equal(
      sequelize.normalizeDataType(users.id.type).toSql(),
      "CHAR(36) BINARY",
    );
    assert.equal(users.fullName.type.toSql(), "VARCHAR(150)");
    assert.equal(users.email.type.toSql(), "VARCHAR(255)");
    assert.equal(users.email.unique, true);
    assert.equal(users.role.defaultValue, "student");
    assert.equal(users.status.defaultValue, "active");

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
      ],
    );
  } finally {
    await sequelize.close();
  }
});
