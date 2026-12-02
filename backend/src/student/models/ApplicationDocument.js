import { DataTypes } from "sequelize";

export default function defineApplicationDocument(sequelize) {
  return sequelize.define(
    "ApplicationDocument",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      applicationId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "application_id",
        references: { model: "applications", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      originalName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "original_name",
      },
      storedFilename: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        field: "stored_filename",
      },
      mimeType: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: "mime_type",
      },
      sizeBytes: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "size_bytes",
      },
    },
    {
      tableName: "application_documents",
      timestamps: true,
      indexes: [
        {
          name: "application_documents_application_id_idx",
          fields: ["application_id"],
        },
      ],
    },
  );
}
