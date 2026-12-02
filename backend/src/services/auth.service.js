import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { getAuthConfig } from "../config/auth.js";
import { createHttpError } from "../utils/httpError.js";
import {
  validateOrganizationRegistration,
  validateLogin,
  validateRegistration,
} from "../validators/auth.validators.js";

const BCRYPT_ROUNDS = 12;
const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";
const dummyPasswordHash = bcrypt.hash(
  randomBytes(32).toString("hex"),
  BCRYPT_ROUNDS,
);

function toSafeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function isUniqueConstraintError(error) {
  return error.name === "SequelizeUniqueConstraintError";
}

export async function registerUser(User, body) {
  const { fullName, email, password } = validateRegistration(body);

  if (await User.findOne({ where: { email } })) {
    throw createHttpError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "An account with this email already exists",
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    const user = await User.create({
      fullName,
      email,
      passwordHash,
      role: "student",
      status: "active",
    });
    return toSafeUser(user);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw createHttpError(
        409,
        "EMAIL_ALREADY_REGISTERED",
        "An account with this email already exists",
      );
    }
    throw error;
  }
}

export async function registerOrganizationUser(User, Organization, body) {
  const { fullName, email, password, organization } =
    validateOrganizationRegistration(body);

  if (await User.findOne({ where: { email } })) {
    throw createHttpError(
      409,
      "EMAIL_ALREADY_REGISTERED",
      "An account with this email already exists",
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const transaction = await User.sequelize.transaction();
  try {
    const user = await User.create(
      {
        fullName,
        email,
        passwordHash,
        role: "organization",
        status: "active",
      },
      { transaction },
    );
    await Organization.create(
      { ...organization, userId: user.id },
      { transaction },
    );
    await transaction.commit();
    return toSafeUser(user);
  } catch (error) {
    await transaction.rollback();
    if (isUniqueConstraintError(error)) {
      throw createHttpError(
        409,
        "EMAIL_ALREADY_REGISTERED",
        "An account with this email already exists",
      );
    }
    throw error;
  }
}

export async function loginUser(User, body, environment) {
  const { email, password } = validateLogin(body);
  const user = await User.findOne({ where: { email } });
  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.passwordHash : await dummyPasswordHash,
  );

  if (
    !user ||
    !passwordMatches ||
    user.status !== "active"
  ) {
    throw createHttpError(401, "INVALID_CREDENTIALS", INVALID_CREDENTIALS_MESSAGE);
  }

  const { jwtSecret, jwtExpiresIn } = getAuthConfig(environment);
  const token = jwt.sign({ sub: user.id }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });

  return { user: toSafeUser(user), token };
}

export function getSafeUser(user) {
  return toSafeUser(user);
}
