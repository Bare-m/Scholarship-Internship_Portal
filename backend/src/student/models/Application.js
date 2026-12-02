import { DataTypes } from "sequelize";

export const applicationStatuses = [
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
      studentId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "student_id",
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      opportunityId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "opportunity_id",
        references: { model: "opportunities", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      personalStatement: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "personal_statement",
      },
      status: {
        type: DataTypes.ENUM(...applicationStatuses),
        allowNull: false,
        defaultValue: "submitted",
      },
      submittedAt: {
        type: DataTypes.DATE(3),
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: "submitted_at",
      },
    },
    {
      tableName: "applications",
      timestamps: true,
      indexes: [
        {
          name: "applications_student_opportunity_unique",
          unique: true,
          fields: ["student_id", "opportunity_id"],
        },
      ],
    },
  );
}
