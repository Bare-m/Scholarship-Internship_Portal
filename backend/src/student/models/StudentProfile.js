import { DataTypes } from "sequelize";

export default function defineStudentProfile(sequelize) {
  return sequelize.define(
    "StudentProfile",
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
      phone: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      institution: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      program: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      studyLevel: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      graduationYear: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      gpa: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "student_profiles",
      timestamps: true,
      indexes: [
        {
          name: "student_profiles_student_id_unique",
          unique: true,
          fields: ["student_id"],
        },
      ],
    },
  );
}
