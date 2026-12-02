import assert from "node:assert/strict";
import test from "node:test";
import { Sequelize } from "sequelize";
import initializeModels from "../src/models/index.js";
import { createSequelize } from "../src/config/database.js";

function createModels() {
  const sequelize = new Sequelize("portal_test", "test_user", "test_password", {
    dialect: "mysql",
    logging: false,
  });

  return { sequelize, models: initializeModels(sequelize) };
}

test("initializes User, Category, and Opportunity with one Category association", async () => {
  const { sequelize, models } = createModels();

  try {
    assert.deepEqual(Object.keys(models).sort(), [
      "Category",
      "Opportunity",
      "User",
    ]);
    assert.deepEqual(Object.keys(models.User.associations), []);
    assert.deepEqual(Object.keys(models.Category.associations), ["opportunities"]);
    assert.deepEqual(Object.keys(models.Opportunity.associations), ["category"]);
    assert.equal(
      models.Category.associations.opportunities.target,
      models.Opportunity,
    );
    assert.equal(
      models.Opportunity.associations.category.target,
      models.Category,
    );
    assert.equal(
      models.Opportunity.associations.category.foreignKey,
      "categoryId",
    );
    assert.equal(
      models.Opportunity.associations.category.options.onDelete,
      "RESTRICT",
    );
    assert.equal(
      models.Opportunity.rawAttributes.categoryId.allowNull,
      false,
    );
  } finally {
    await sequelize.close();
  }
});

test("User has the approved fields, UUID v4 default, and role/status defaults", async () => {
  const { sequelize, models } = createModels();

  try {
    const user = models.User.build({
      fullName: "Portal User",
      email: "student@example.com",
      passwordHash: "not-hashed-in-this-phase",
    });

    assert.match(
      user.id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    assert.equal(user.role, "student");
    assert.equal(user.status, "active");
    assert.equal(models.User.rawAttributes.fullName.type.options.length, 150);
    assert.equal(models.User.rawAttributes.email.type.options.length, 255);
    assert.equal(models.User.rawAttributes.email.unique, true);
    assert.equal(models.User.rawAttributes.passwordHash.allowNull, false);
  } finally {
    await sequelize.close();
  }
});

test("Category has the approved lengths, unique fields, and active default", async () => {
  const { sequelize, models } = createModels();

  try {
    const category = models.Category.build({
      name: "Information Technology",
      slug: "information-technology",
    });

    assert.match(
      category.id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    assert.equal(category.isActive, true);
    assert.equal(models.Category.rawAttributes.name.unique, true);
    assert.equal(models.Category.rawAttributes.slug.unique, true);
    assert.equal(models.Category.rawAttributes.name.type.options.length, 100);
    assert.equal(models.Category.rawAttributes.slug.type.options.length, 100);
    assert.equal(models.Category.rawAttributes.description.type.options.length, 255);
    assert.equal(models.Category.rawAttributes.description.allowNull, true);
  } finally {
    await sequelize.close();
  }
});

test("Opportunity uses UUID v4, approved status defaults, and string-array JSON fields", async () => {
  const { sequelize, models } = createModels();

  try {
    const opportunity = models.Opportunity.build({
      title: "Test scholarship",
      type: "scholarship",
      categoryId: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
      organization: "Test organization",
      description: "Description",
      eligibility: "Eligibility",
      requirements: ["Academic transcript"],
      benefits: ["Tuition support"],
      deadline: new Date("2030-01-01T00:00:00.000Z"),
    });

    assert.match(
      opportunity.id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    assert.equal(opportunity.status, "draft");
    assert.equal(opportunity.isFeatured, false);
    assert.equal(models.Opportunity.rawAttributes.title.type.options.length, 255);
    assert.equal(models.Opportunity.rawAttributes.organization.type.options.length, 255);
    assert.equal(models.Opportunity.rawAttributes.title.unique, undefined);
    assert.deepEqual(
      models.Opportunity.options.indexes.map(({ fields }) => fields),
      [
        ["status"],
        ["type"],
        ["categoryId"],
        ["deadline"],
        ["isFeatured", "status", "deadline"],
      ],
    );
    await opportunity.validate();

    const invalidOpportunity = models.Opportunity.build({
      ...opportunity.get(),
      id: undefined,
      requirements: ["Academic transcript", 4],
    });
    await assert.rejects(invalidOpportunity.validate(), /array of strings/);
  } finally {
    await sequelize.close();
  }
});

test("database factory rejects cross-environment database names without connecting", async () => {
  assert.throws(
    () =>
      createSequelize({
        NODE_ENV: "development",
        DB_NAME: "scholarship_portal_prod",
        DB_USER: "local_user",
        DB_HOST: "localhost",
      }),
    /DB_NAME must be "scholarship_portal_dev"/,
  );

  const sequelize = createSequelize({
    NODE_ENV: "development",
    DB_NAME: "scholarship_portal_dev",
    DB_USER: "local_user",
    DB_PASSWORD: "not-a-real-password",
    DB_HOST: "localhost",
    DB_PORT: "3306",
  });

  await sequelize.close();
});
