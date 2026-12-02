import assert from "node:assert/strict";
import { access, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const sequelizeCliPaths = require("../.sequelizerc");

test("Sequelize CLI paths resolve to all model and migration sources", async () => {
  const modelFiles = await readdir(sequelizeCliPaths["models-path"]);
  const migrationFiles = (await readdir(sequelizeCliPaths["migrations-path"]))
    .filter((file) => file.endsWith(".cjs"))
    .sort();
  const seederFiles = (await readdir(sequelizeCliPaths["seeders-path"]))
    .filter((file) => file.endsWith(".cjs"))
    .sort();

  assert.deepEqual(
    modelFiles.filter((file) => file.endsWith(".js")).sort(),
    [
      "AdminAuditLog.js",
      "Application.js",
      "Category.js",
      "Favorite.js",
      "Opportunity.js",
      "Organization.js",
      "User.js",
      "index.js",
    ],
  );
  assert.deepEqual(migrationFiles, [
    "202607180001-create-users.cjs",
    "202607180002-create-categories.cjs",
    "202607180003-create-opportunities.cjs",
    "202607180004-add-user-profile-fields.cjs",
    "202607180005-create-favorites-and-applications.cjs",
    "202612030001-add-organization-role-and-ownership.cjs",
    "202612030002-add-application-decision-reason.cjs",
    "202612030003-create-admin-audit-logs.cjs",
  ]);
  assert.deepEqual(seederFiles, [
    "202607180001-seed-categories.cjs",
    "202607180002-seed-development-opportunities.cjs",
  ]);

  await Promise.all([
    access(sequelizeCliPaths["models-path"]),
    access(sequelizeCliPaths["migrations-path"]),
    access(sequelizeCliPaths["seeders-path"]),
  ]);
});
