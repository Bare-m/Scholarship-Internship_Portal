"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "admin_audit_logs",
      {
        id: {
          type: Sequelize.UUID,
          allowNull: false,
          primaryKey: true,
        },
        actorUserId: {
          type: Sequelize.UUID,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        action: {
          type: Sequelize.STRING(80),
          allowNull: false,
        },
        entityType: {
          type: Sequelize.ENUM("user", "opportunity"),
          allowNull: false,
        },
        targetId: {
          type: Sequelize.UUID,
          allowNull: false,
        },
        previousStatus: {
          type: Sequelize.STRING(30),
          allowNull: true,
        },
        newStatus: {
          type: Sequelize.STRING(30),
          allowNull: false,
        },
        reason: {
          type: Sequelize.TEXT,
          allowNull: false,
        },
        createdAt: {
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
    await queryInterface.addIndex("admin_audit_logs", ["createdAt"], {
      name: "admin_audit_logs_created_at_idx",
    });
    await queryInterface.addIndex(
      "admin_audit_logs",
      ["entityType", "targetId", "createdAt"],
      { name: "admin_audit_logs_target_idx" },
    );
    await queryInterface.addIndex(
      "admin_audit_logs",
      ["actorUserId", "createdAt"],
      { name: "admin_audit_logs_actor_idx" },
    );
  },

  async down(queryInterface, Sequelize) {
    const [logs] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS `count` FROM `admin_audit_logs`",
      { type: Sequelize.QueryTypes.SELECT },
    );
    if (Number(logs.count) > 0) {
      throw new Error(
        "Cannot remove the Admin audit log table while audit records exist.",
      );
    }
    await queryInterface.dropTable("admin_audit_logs");
  },
};
