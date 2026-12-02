import assert from "node:assert/strict";
import test from "node:test";
import { Sequelize } from "sequelize";
import process from "node:process";
import initializeModels from "../src/models/index.js";
import sequelize from "../src/config/database.js";

function createModels() {
  const sequelize = new Sequelize("portal_test", "test_user", "test_password", {
    dialect: "mysql",
    logging: false,
  });

  return { sequelize, models: initializeModels(sequelize) };
}

test("initializes all models and connects account records to their owners", async () => {
  const { sequelize, models } = createModels();

  try {
    assert.deepEqual(Object.keys(models).sort(), [
      "AdminAuditLog",
      "Application",
      "Category",
      "Favorite",
      "Opportunity",
      "Organization",
      "User",
    ]);
    assert.deepEqual(Object.keys(models.User.associations).sort(), [
      "adminAuditEvents",
      "applications",
      "favorites",
      "organizationProfile",
    ]);
    assert.deepEqual(Object.keys(models.Organization.associations).sort(), [
      "opportunities",
      "user",
    ]);
    assert.deepEqual(Object.keys(models.AdminAuditLog.associations), ["actor"]);
    assert.equal(
      models.AdminAuditLog.associations.actor.foreignKey,
      "actorUserId",
    );
    assert.deepEqual(Object.keys(models.Category.associations), ["opportunities"]);
    assert.deepEqual(Object.keys(models.Opportunity.associations).sort(), [
      "applications",
      "category",
      "favorites",
      "organizationProfile",
    ]);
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
      models.User.associations.organizationProfile.target,
      models.Organization,
    );
    assert.equal(
      models.Organization.associations.user.foreignKey,
      "userId",
    );
    assert.equal(
      models.Opportunity.associations.organizationProfile.target,
      models.Organization,
    );
    assert.equal(
      models.Opportunity.associations.organizationProfile.foreignKey,
      "organizationId",
    );
    assert.equal(
      models.User.associations.favorites.target,
      models.Favorite,
    );
    assert.equal(
      models.Favorite.associations.user.target,
      models.User,
    );
    assert.equal(
      models.User.associations.applications.target,
      models.Application,
    );
    assert.equal(
      models.Application.associations.opportunity.target,
      models.Opportunity,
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
    assert.equal(models.User.rawAttributes.phone.allowNull, true);
    assert.equal(models.User.rawAttributes.bio.allowNull, true);
    assert.deepEqual(models.User.rawAttributes.role.type.values, [
      "student",
      "admin",
      "organization",
    ]);
  } finally {
    await sequelize.close();
  }
});

test("Favorite and Application enforce required fields and unique per-user records", async () => {
  const { sequelize, models } = createModels();

  try {
    assert.equal(models.Favorite.rawAttributes.userId.allowNull, false);
    assert.equal(models.Favorite.rawAttributes.opportunityId.allowNull, false);
    assert.equal(
      models.Favorite.options.indexes.some(
        ({ unique, fields }) =>
          unique && fields.join(",") === "userId,opportunityId",
      ),
      true,
    );

    const application = models.Application.build({
      userId: "2f1e9a80-2b47-4c9e-8e33-28b3010d0001",
      opportunityId: "2f1e9a80-2b47-4c9e-8e33-28b3010d0002",
      personalStatement: "I am interested in this opportunity.",
      submittedAt: new Date("2030-01-01T00:00:00.000Z"),
    });
    assert.equal(application.status, "submitted");
    await application.validate();
    assert.deepEqual(models.Application.rawAttributes.status.type.values, [
      "submitted",
      "under_review",
      "approved",
      "rejected",
      "withdrawn",
    ]);
    assert.equal(models.Application.rawAttributes.decisionReason.allowNull, true);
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
        ["organizationId"],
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
    assert.equal(models.Opportunity.rawAttributes.organizationId.allowNull, true);
  } finally {
    await sequelize.close();
  }
});

test("database config uses the existing MySQL database without a CA-file setting", async () => {
  try {
    assert.equal(sequelize.getDatabaseName(), process.env.DB_NAME);
    assert.equal(sequelize.options.dialect, "mysql");
    assert.equal(sequelize.options.dialectOptions?.ssl, undefined);
  } finally {
    await sequelize.close();
  }
});
