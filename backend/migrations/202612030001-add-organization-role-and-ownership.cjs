"use strict";

const { randomUUID } = require("node:crypto");

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn("users", "role", {
      type: Sequelize.ENUM("student", "admin", "organization"),
      allowNull: false,
      defaultValue: "student",
    });

    await queryInterface.createTable(
      "organizations",
      {
        id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
        userId: {
          type: Sequelize.UUID,
          allowNull: true,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        name: { type: Sequelize.STRING(255), allowNull: false },
        description: { type: Sequelize.TEXT, allowNull: true },
        logoUrl: { type: Sequelize.STRING(2048), allowNull: true },
        contactEmail: { type: Sequelize.STRING(255), allowNull: true },
        contactPhone: { type: Sequelize.STRING(40), allowNull: true },
        website: { type: Sequelize.STRING(2048), allowNull: true },
        createdAt: {
          type: Sequelize.DATE(3),
          allowNull: false,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP(3)"),
        },
        updatedAt: {
          type: Sequelize.DATE(3),
          allowNull: false,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP(3)"),
        },
      },
      {
        engine: "InnoDB",
        charset: "utf8mb4",
        collate: "utf8mb4_0900_ai_ci",
      },
    );
    await queryInterface.addIndex("organizations", ["userId"], {
      name: "organizations_user_id_unique_idx",
      unique: true,
    });
    await queryInterface.addIndex("organizations", ["name"], {
      name: "organizations_name_idx",
    });
    await queryInterface.addColumn("opportunities", "organizationId", {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: "organizations", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    });
    await queryInterface.addIndex("opportunities", ["organizationId"], {
      name: "opportunities_organization_id_idx",
    });

    const labels = await queryInterface.sequelize.query(
      "SELECT DISTINCT `organization` AS `name` FROM `opportunities` WHERE `organization` IS NOT NULL",
      { type: Sequelize.QueryTypes.SELECT },
    );
    const timestamp = new Date();
    const organizations = labels.map(({ name }) => ({
      id: randomUUID(),
      userId: null,
      name,
      description: null,
      logoUrl: null,
      contactEmail: null,
      contactPhone: null,
      website: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    }));

    if (organizations.length) {
      await queryInterface.bulkInsert("organizations", organizations);
      for (const organization of organizations) {
        await queryInterface.bulkUpdate(
          "opportunities",
          { organizationId: organization.id },
          { organization: organization.name },
        );
      }
    }
  },

  async down(queryInterface, Sequelize) {
    const [organizationAccounts] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS `count` FROM `users` WHERE `role` = 'organization'",
      { type: Sequelize.QueryTypes.SELECT },
    );
    if (Number(organizationAccounts.count) > 0) {
      throw new Error(
        "Cannot remove the organization role while organization accounts exist.",
      );
    }

    const [protectedProfiles] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS `count` FROM `organizations` WHERE `userId` IS NOT NULL OR `description` IS NOT NULL OR `logoUrl` IS NOT NULL OR `contactEmail` IS NOT NULL OR `contactPhone` IS NOT NULL OR `website` IS NOT NULL",
      { type: Sequelize.QueryTypes.SELECT },
    );
    if (Number(protectedProfiles.count) > 0) {
      throw new Error(
        "Cannot remove organization data while accounts or profile details are linked.",
      );
    }

    const organizations = await queryInterface.sequelize.query(
      "SELECT `id`, `name` FROM `organizations`",
      { type: Sequelize.QueryTypes.SELECT },
    );
    for (const organization of organizations) {
      await queryInterface.bulkUpdate(
        "opportunities",
        { organization: organization.name },
        { organizationId: organization.id },
      );
    }

    await queryInterface.removeIndex(
      "opportunities",
      "opportunities_organization_id_idx",
    );
    await queryInterface.removeColumn("opportunities", "organizationId");
    await queryInterface.dropTable("organizations");
    await queryInterface.changeColumn("users", "role", {
      type: Sequelize.ENUM("student", "admin"),
      allowNull: false,
      defaultValue: "student",
    });
  },
};
