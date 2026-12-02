"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("applications", "decisionReason", {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    const [decisions] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS `count` FROM `applications` WHERE `decisionReason` IS NOT NULL",
      { type: Sequelize.QueryTypes.SELECT },
    );
    if (Number(decisions.count) > 0) {
      throw new Error(
        "Cannot remove application decision reasons while decision data exists.",
      );
    }
    await queryInterface.removeColumn("applications", "decisionReason");
  },
};
