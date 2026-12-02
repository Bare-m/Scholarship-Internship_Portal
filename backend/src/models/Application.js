import { DataTypes } from "sequelize";

const APPLICATION_STATUSES = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "withdrawn",
];

export default function defineApplication(sequelize) {
  return sequelize.define(
    "Application",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      opportunityId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      personalStatement: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: { notEmpty: true },
      },
      decisionReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(...APPLICATION_STATUSES),
        allowNull: false,
        defaultValue: "submitted",
      },
      submittedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      tableName: "applications",
      timestamps: true,
      indexes: [
        {
          name: "applications_user_opportunity_unique_idx",
          unique: true,
          fields: ["userId", "opportunityId"],
        },
        { name: "applications_user_submitted_at_idx", fields: ["userId", "submittedAt"] },
      ],
    },
  );
}
