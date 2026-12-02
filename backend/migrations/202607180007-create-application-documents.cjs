"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "application_documents",
      {
        id: {
          type: Sequelize.UUID,
          allowNull: false,
          primaryKey: true,
        },
        application_id: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "applications", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        original_name: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        stored_filename: {
          type: Sequelize.STRING(255),
          allowNull: false,
          unique: true,
        },
        mime_type: {
          type: Sequelize.STRING(100),
          allowNull: false,
        },
        size_bytes: {
          type: Sequelize.INTEGER.UNSIGNED,
          allowNull: false,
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
      "application_documents",
      ["application_id"],
      { name: "application_documents_application_id_idx" },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("application_documents");
  },
};
