"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "favorites",
      {
        id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
        userId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        opportunityId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "opportunities", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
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
    await queryInterface.addIndex("favorites", ["userId", "opportunityId"], {
      name: "favorites_user_opportunity_unique_idx",
      unique: true,
    });
    await queryInterface.addIndex("favorites", ["userId"], {
      name: "favorites_user_id_idx",
    });

    await queryInterface.createTable(
      "applications",
      {
        id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
        userId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        opportunityId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "opportunities", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        personalStatement: { type: Sequelize.TEXT, allowNull: false },
        status: {
          type: Sequelize.ENUM(
            "submitted",
            "under_review",
            "approved",
            "rejected",
            "withdrawn",
          ),
          allowNull: false,
          defaultValue: "submitted",
        },
        submittedAt: { type: Sequelize.DATE(3), allowNull: false },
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
    await queryInterface.addIndex("applications", ["userId", "opportunityId"], {
      name: "applications_user_opportunity_unique_idx",
      unique: true,
    });
    await queryInterface.addIndex("applications", ["userId", "submittedAt"], {
      name: "applications_user_submitted_at_idx",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("applications");
    await queryInterface.dropTable("favorites");
  },
};
