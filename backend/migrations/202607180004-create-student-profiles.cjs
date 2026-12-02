"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "student_profiles",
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
        phone: {
          type: Sequelize.STRING(50),
          allowNull: true,
        },
        dateOfBirth: {
          type: Sequelize.DATEONLY,
          allowNull: true,
        },
        location: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        institution: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        program: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        studyLevel: {
          type: Sequelize.STRING(100),
          allowNull: true,
        },
        graduationYear: {
          type: Sequelize.INTEGER,
          allowNull: true,
        },
        gpa: {
          type: Sequelize.DECIMAL(5, 2),
          allowNull: true,
        },
        bio: {
          type: Sequelize.TEXT,
          allowNull: true,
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

    await queryInterface.addIndex("student_profiles", ["student_id"], {
      name: "student_profiles_student_id_unique",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("student_profiles");
  },
};
