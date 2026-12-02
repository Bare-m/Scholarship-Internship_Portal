"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const fields = {
      phone: { type: Sequelize.STRING(40), allowNull: true },
      dateOfBirth: { type: Sequelize.DATEONLY, allowNull: true },
      location: { type: Sequelize.STRING(255), allowNull: true },
      institution: { type: Sequelize.STRING(255), allowNull: true },
      program: { type: Sequelize.STRING(255), allowNull: true },
      studyLevel: { type: Sequelize.STRING(100), allowNull: true },
      graduationYear: { type: Sequelize.SMALLINT, allowNull: true },
      gpa: { type: Sequelize.STRING(20), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
    };

    for (const [name, definition] of Object.entries(fields)) {
      await queryInterface.addColumn("users", name, definition);
    }
  },

  async down(queryInterface) {
    for (const name of [
      "bio",
      "gpa",
      "graduationYear",
      "studyLevel",
      "program",
      "institution",
      "location",
      "dateOfBirth",
      "phone",
    ]) {
      await queryInterface.removeColumn("users", name);
    }
  },
};
