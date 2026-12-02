const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const environments = ["development", "test", "production"];

const envArgumentIndex = process.argv.indexOf("--env");
const inlineEnvArgument = process.argv.find((argument) =>
  argument.startsWith("--env="),
);
const cliEnvironment =
  (envArgumentIndex >= 0 ? process.argv[envArgumentIndex + 1] : undefined) ||
  (inlineEnvArgument ? inlineEnvArgument.slice("--env=".length) : undefined);
const selectedEnvironment =
  cliEnvironment || process.env.NODE_ENV || "development";

if (!environments.includes(selectedEnvironment)) {
  throw new Error(
    `NODE_ENV must be one of: ${environments.join(", ")}`,
  );
}

function buildProfile(environment) {
  const isSelectedEnvironment = environment === selectedEnvironment;
  const profile = {
    username: isSelectedEnvironment ? process.env.DB_USER : undefined,
    password: isSelectedEnvironment ? process.env.DB_PASSWORD || "" : undefined,
    database: isSelectedEnvironment ? process.env.DB_NAME : undefined,
    host: isSelectedEnvironment ? process.env.DB_HOST : undefined,
    port: isSelectedEnvironment
      ? Number(process.env.DB_PORT || 3306)
      : undefined,
    dialect: "mysql",
    logging: false,
    timezone: "+00:00",
  };

  if (!isSelectedEnvironment) {
    return profile;
  }

  const missingSettings = ["DB_USER", "DB_HOST"].filter(
    (setting) => !process.env[setting],
  );
  if (!process.env.DB_NAME) {
    missingSettings.push("DB_NAME");
  }
  if (missingSettings.length > 0) {
    throw new Error(
      `Missing required database environment variables: ${missingSettings.join(", ")}`,
    );
  }

  if (!Number.isInteger(profile.port) || profile.port < 1 || profile.port > 65535) {
    throw new Error("DB_PORT must be an integer between 1 and 65535");
  }

  return profile;
}

module.exports = Object.fromEntries(
  environments.map((environment) => [
    environment,
    buildProfile(environment),
  ]),
);
