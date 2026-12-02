import "dotenv/config";
import bcrypt from "bcrypt";
import sequelize from "../config/database.js";
import initializeModels from "../models/index.js";
import {
  normalizeEmail,
  validateRegistration,
} from "../validators/auth.validators.js";
import { createHttpError } from "../utils/httpError.js";

const BCRYPT_ROUNDS = 12;

async function createAdmin() {
  const input = validateRegistration({
    fullName: process.env.ADMIN_FULL_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  const { User } = initializeModels(sequelize);

  try {
    await sequelize.authenticate();
    const email = normalizeEmail(input.email);
    if (await User.findOne({ where: { email } })) {
      throw createHttpError(
        409,
        "ADMIN_ALREADY_EXISTS",
        "An account already uses ADMIN_EMAIL; no changes were made",
      );
    }

    await User.create({
      fullName: input.fullName,
      email,
      passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
      role: "admin",
      status: "active",
    });
    console.log("Administrator account created");
  } finally {
    await sequelize.close();
  }
}

createAdmin().catch((error) => {
  console.error(
    "Administrator provisioning failed:",
    error.publicMessage || "Review the configured environment and database",
  );
  process.exitCode = 1;
});
