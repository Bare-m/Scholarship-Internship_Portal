import assert from "node:assert/strict";
import { access, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const sequelizeCliPaths = require("../.sequelizerc");

test("Sequelize CLI paths resolve to User, Category, and Opportunity sources", async () => {
  const modelFiles = await readdir(sequelizeCliPaths["models-path"]);
  const migrationFiles = (await readdir(sequelizeCliPaths["migrations-path"]))
    .filter((file) => file.endsWith(".cjs"))
    .sort();
  const seederFiles = (await readdir(sequelizeCliPaths["seeders-path"]))
    .filter((file) => file.endsWith(".cjs"))
    .sort();

  assert.deepEqual(
    modelFiles.filter((file) => file.endsWith(".js")).sort(),
    ["Category.js", "Opportunity.js", "User.js", "index.js"],
  );
  assert.deepEqual(migrationFiles, [
    "202607180001-create-users.cjs",
    "202607180002-create-categories.cjs",
    "202607180003-create-opportunities.cjs",
  ]);
  assert.deepEqual(seederFiles, ["202607180001-seed-categories.cjs"]);

  await Promise.all([
    access(sequelizeCliPaths["models-path"]),
    access(sequelizeCliPaths["migrations-path"]),
    access(sequelizeCliPaths["seeders-path"]),
  ]);
});
