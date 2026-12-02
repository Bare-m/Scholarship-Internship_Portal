import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { Sequelize } from "sequelize";

const require = createRequire(import.meta.url);
const categorySeeder = require(
  "../seeders/202607180001-seed-categories.cjs",
);
const developmentOpportunitySeeder = require(
  "../seeders/202607180002-seed-development-opportunities.cjs",
);

test("category seeder is repeatable and preserves existing category changes", async () => {
  const records = [];
  const Category = {
    async findByPk(id) {
      return records.find((record) => record.id === id) || null;
    },
    async findOne({ where }) {
      return records.find((record) => record.slug === where.slug) || null;
    },
    async create(attributes) {
      const record = { ...attributes };
      records.push(record);
      return record;
    },
  };
  const queryInterface = {
    sequelize: {
      define() {
        return Category;
      },
    },
  };

  await categorySeeder.up(queryInterface, Sequelize);
  assert.equal(records.length, 10);
  assert.deepEqual(
    records.map(({ name, slug }) => [name, slug]),
    [
      ["Information Technology", "information-technology"],
      ["Engineering", "engineering"],
      ["Business", "business"],
      ["Education", "education"],
      ["Science", "science"],
      ["Arts and Design", "arts-and-design"],
      ["Social Sciences", "social-sciences"],
      ["Healthcare", "healthcare"],
      ["Agriculture", "agriculture"],
      ["Other", "other"],
    ],
  );

  const informationTechnology = records.find(
    (record) => record.slug === "information-technology",
  );
  informationTechnology.name = "Technology";
  informationTechnology.isActive = false;
  informationTechnology.slug = "technology";

  const engineering = records.find((record) => record.slug === "engineering");
  engineering.id = "existing-category-id";

  await categorySeeder.up(queryInterface, Sequelize);

  assert.equal(records.length, 10);
  assert.equal(informationTechnology.name, "Technology");
  assert.equal(informationTechnology.isActive, false);
  assert.equal(engineering.id, "existing-category-id");
});

test("development opportunity seeder adds clearly labeled public samples", async () => {
  const calls = [];
  const queryInterface = {
    async bulkInsert(tableName, records, options) {
      calls.push({ operation: "insert", tableName, records, options });
    },
    async bulkDelete(tableName, where) {
      calls.push({ operation: "delete", tableName, where });
    },
  };

  await developmentOpportunitySeeder.up(queryInterface);

  const insertCall = calls[0];
  assert.equal(insertCall.operation, "insert");
  assert.equal(insertCall.tableName, "opportunities");
  assert.equal(insertCall.records.length, 2);
  assert.ok(insertCall.records.every(({ title }) => title.startsWith("DEMO:")));
  assert.ok(insertCall.records.every(({ status, isFeatured }) => status === "published" && isFeatured));
  assert.ok(
    insertCall.records.every(
      ({ deadline }) => deadline.getTime() > Date.now(),
    ),
  );
  assert.equal(insertCall.options.ignoreDuplicates, true);

  await developmentOpportunitySeeder.down(queryInterface, Sequelize);
  assert.equal(calls[1].operation, "delete");
  assert.equal(calls[1].tableName, "opportunities");
});
