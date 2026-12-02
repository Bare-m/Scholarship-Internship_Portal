import { DataTypes } from "sequelize";

export default function defineFavorite(sequelize) {
  return sequelize.define(
    "Favorite",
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
    },
    {
      tableName: "favorites",
      timestamps: true,
      indexes: [
        {
          name: "favorites_user_opportunity_unique_idx",
          unique: true,
          fields: ["userId", "opportunityId"],
        },
        { name: "favorites_user_id_idx", fields: ["userId"] },
      ],
    },
  );
}
