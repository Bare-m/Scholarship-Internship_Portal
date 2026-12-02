"use strict";

const categories = [
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0001",
    name: "Information Technology",
    slug: "information-technology",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0002",
    name: "Engineering",
    slug: "engineering",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0003",
    name: "Business",
    slug: "business",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
    name: "Education",
    slug: "education",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0005",
    name: "Science",
    slug: "science",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0006",
    name: "Arts and Design",
    slug: "arts-and-design",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0007",
    name: "Social Sciences",
    slug: "social-sciences",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0008",
    name: "Healthcare",
    slug: "healthcare",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0009",
    name: "Agriculture",
    slug: "agriculture",
    description: null,
    isActive: true,
  },
  {
    id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0010",
    name: "Other",
    slug: "other",
    description: null,
    isActive: true,
  },
];

module.exports = {
  categories,

  async up(queryInterface, Sequelize) {
    const Category = queryInterface.sequelize.define(
      "CategorySeed",
      {
        id: { type: Sequelize.UUID, primaryKey: true },
        name: Sequelize.STRING(100),
        slug: Sequelize.STRING(100),
        description: Sequelize.STRING(255),
        isActive: Sequelize.BOOLEAN,
      },
      { tableName: "categories", timestamps: false },
    );

    for (const category of categories) {
      const existingById = await Category.findByPk(category.id);
      const existingBySlug = await Category.findOne({
        where: { slug: category.slug },
      });

      if (!existingById && !existingBySlug) {
        await Category.create(category);
      }
    }
  },

  async down() {},
};
