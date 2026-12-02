import { DataTypes } from "sequelize";

export default function defineAdminAuditLog(sequelize) {
  return sequelize.define(
    "AdminAuditLog",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      actorUserId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      action: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      entityType: {
        type: DataTypes.ENUM("user", "opportunity"),
        allowNull: false,
      },
      targetId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      previousStatus: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      newStatus: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: { notEmpty: true },
      },
    },
    {
      tableName: "admin_audit_logs",
      timestamps: true,
      updatedAt: false,
      indexes: [
        { name: "admin_audit_logs_created_at_idx", fields: ["createdAt"] },
        {
          name: "admin_audit_logs_target_idx",
          fields: ["entityType", "targetId", "createdAt"],
        },
        {
          name: "admin_audit_logs_actor_idx",
          fields: ["actorUserId", "createdAt"],
        },
      ],
    },
  );
}
