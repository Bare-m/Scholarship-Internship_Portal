import { DataTypes } from "sequelize";

export default function defineOrganization(sequelize) {
  return sequelize.define(
    "Organization",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { notEmpty: true },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      logoUrl: {
        type: DataTypes.STRING(2048),
        allowNull: true,
      },
      contactEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: { isEmail: true },
      },
      contactPhone: {
        type: DataTypes.STRING(40),
        allowNull: true,
      },
      website: {
        type: DataTypes.STRING(2048),
        allowNull: true,
      },
    },
    {
      tableName: "organizations",
      timestamps: true,
      indexes: [
        { name: "organizations_user_id_unique_idx", unique: true, fields: ["userId"] },
        { name: "organizations_name_idx", fields: ["name"] },
      ],
    },
  );
}
