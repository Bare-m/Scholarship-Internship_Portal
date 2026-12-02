import { DataTypes } from "sequelize";

export default function defineUser(sequelize) {
  return sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      fullName: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: { notEmpty: true },
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM("student", "admin", "organization"),
        allowNull: false,
        defaultValue: "student",
      },
      status: {
        type: DataTypes.ENUM("active", "suspended"),
        allowNull: false,
        defaultValue: "active",
      },
      phone: {
        type: DataTypes.STRING(40),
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
        type: DataTypes.SMALLINT,
        allowNull: true,
        validate: { min: 1900, max: 2150 },
      },
      gpa: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "users",
      timestamps: true,
    },
  );
}
