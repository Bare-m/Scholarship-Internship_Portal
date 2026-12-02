import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { Sequelize } from "sequelize";

const require = createRequire(import.meta.url);
const categorySeeder = require(
  "../seeders/202607180001-seed-categories.cjs",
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
