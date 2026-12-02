import { DataTypes } from "sequelize";

export default function defineBookmark(sequelize) {
  return sequelize.define(
    "Bookmark",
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
    },
    {
      tableName: "bookmarks",
      timestamps: true,
      indexes: [
        {
          name: "bookmarks_student_opportunity_unique",
          unique: true,
          fields: ["student_id", "opportunity_id"],
        },
      ],
    },
  );
}
