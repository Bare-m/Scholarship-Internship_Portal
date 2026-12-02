"use strict";

const applicationStatuses = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "withdrawn",
];

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "applications",
      {
        id: {
          type: Sequelize.UUID,
          allowNull: false,
          primaryKey: true,
        },
        student_id: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        opportunity_id: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "opportunities", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        personal_statement: {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        status: {
          type: Sequelize.ENUM(...applicationStatuses),
          allowNull: false,
          defaultValue: "submitted",
        },
        submitted_at: {
          type: Sequelize.DATE(3),
          allowNull: false,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP(3)"),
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

    await queryInterface.addIndex(
      "applications",
      ["student_id", "opportunity_id"],
      {
        name: "applications_student_opportunity_unique",
        unique: true,
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("applications");
  },
};
