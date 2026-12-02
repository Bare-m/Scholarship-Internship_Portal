import defineCategory from "./Category.js";
import defineOpportunity from "./Opportunity.js";
import defineUser from "./User.js";

export default function initializeModels(sequelize) {
  const User = defineUser(sequelize);
  const Category = defineCategory(sequelize);
  const Opportunity = defineOpportunity(sequelize);

  Category.hasMany(Opportunity, {
    as: "opportunities",
    foreignKey: "categoryId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Opportunity.belongsTo(Category, {
    as: "category",
    foreignKey: "categoryId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });

  return { User, Category, Opportunity };
}
