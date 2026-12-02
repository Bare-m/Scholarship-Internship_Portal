"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "opportunities",
      {
        id: {
          type: Sequelize.UUID,
          allowNull: false,
          primaryKey: true,
        },
        title: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        type: {
          type: Sequelize.ENUM("scholarship", "internship"),
          allowNull: false,
        },
        categoryId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "categories", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        organization: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        description: {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        eligibility: {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        requirements: {
          type: Sequelize.JSON,
          allowNull: false,
        },
        benefits: {
          type: Sequelize.JSON,
          allowNull: false,
        },
        deadline: {
          type: Sequelize.DATE,
          allowNull: false,
        },
        status: {
          type: Sequelize.ENUM("draft", "published", "closed", "archived"),
          allowNull: false,
          defaultValue: "draft",
        },
        isFeatured: {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: false,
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

    await queryInterface.addIndex("opportunities", ["status"], {
      name: "opportunities_status_idx",
    });
    await queryInterface.addIndex("opportunities", ["type"], {
      name: "opportunities_type_idx",
    });
    await queryInterface.addIndex("opportunities", ["categoryId"], {
      name: "opportunities_category_id_idx",
    });
    await queryInterface.addIndex("opportunities", ["deadline"], {
      name: "opportunities_deadline_idx",
    });
    await queryInterface.addIndex(
      "opportunities",
      ["isFeatured", "status", "deadline"],
      { name: "opportunities_featured_status_deadline_idx" },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("opportunities");
  },
};
