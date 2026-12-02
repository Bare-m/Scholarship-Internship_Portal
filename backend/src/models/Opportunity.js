import { DataTypes } from "sequelize";

function isStringArray(value) {
  if (
    !Array.isArray(value) ||
    value.some((entry) => typeof entry !== "string")
  ) {
    throw new Error("Value must be an array of strings");
  }
}

export default function defineOpportunity(sequelize) {
  return sequelize.define(
    "Opportunity",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { notEmpty: true },
      },
      type: {
        type: DataTypes.ENUM("scholarship", "internship"),
        allowNull: false,
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      organizationId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      organization: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { notEmpty: true },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      eligibility: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      requirements: {
        type: DataTypes.JSON,
        allowNull: false,
        validate: { isStringArray },
      },
      benefits: {
        type: DataTypes.JSON,
        allowNull: false,
        validate: { isStringArray },
      },
      deadline: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("draft", "published", "closed", "archived"),
        allowNull: false,
        defaultValue: "draft",
      },
      isFeatured: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: "opportunities",
      timestamps: true,
      indexes: [
        { name: "opportunities_status_idx", fields: ["status"] },
        { name: "opportunities_type_idx", fields: ["type"] },
        { name: "opportunities_category_id_idx", fields: ["categoryId"] },
        { name: "opportunities_organization_id_idx", fields: ["organizationId"] },
        { name: "opportunities_deadline_idx", fields: ["deadline"] },
        {
          name: "opportunities_featured_status_deadline_idx",
          fields: ["isFeatured", "status", "deadline"],
        },
      ],
    },
  );
}
