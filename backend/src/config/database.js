import process from "node:process";
import { Sequelize } from "sequelize";

const requiredDatabaseSettings = ["DB_NAME", "DB_USER", "DB_HOST"];
const databaseNames = {
  development: "scholarship_portal_dev",
  test: "scholarship_portal_test",
  production: "scholarship_portal_prod",
};

export function createSequelize(environment = process.env) {
  const nodeEnvironment = environment.NODE_ENV || "development";
  if (!Object.hasOwn(databaseNames, nodeEnvironment)) {
    throw new Error(
      `NODE_ENV must be one of: ${Object.keys(databaseNames).join(", ")}`,
    );
  }

  const missingSettings = requiredDatabaseSettings.filter(
    (setting) => !environment[setting],
  );

  if (missingSettings.length > 0) {
    throw new Error(
      `Missing required database environment variables: ${missingSettings.join(", ")}`,
    );
  }

  if (environment.DB_NAME !== databaseNames[nodeEnvironment]) {
    throw new Error(
      `DB_NAME must be "${databaseNames[nodeEnvironment]}" when NODE_ENV is "${nodeEnvironment}"`,
    );
  }

  const port = Number(environment.DB_PORT || 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT must be an integer between 1 and 65535");
  }

  return new Sequelize(
    environment.DB_NAME,
    environment.DB_USER,
    environment.DB_PASSWORD || "",
    {
      host: environment.DB_HOST,
      port,
      dialect: "mysql",
      timezone: "+00:00",
      logging: false,
    },
  );
}
