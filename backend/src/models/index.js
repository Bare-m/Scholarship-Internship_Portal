import defineCategory from "./Category.js";
import defineAdminAuditLog from "./AdminAuditLog.js";
import defineApplication from "./Application.js";
import defineFavorite from "./Favorite.js";
import defineOrganization from "./Organization.js";
import defineOpportunity from "./Opportunity.js";
import defineUser from "./User.js";

export default function initializeModels(sequelize) {
  const User = defineUser(sequelize);
  const AdminAuditLog = defineAdminAuditLog(sequelize);
  const Category = defineCategory(sequelize);
  const Opportunity = defineOpportunity(sequelize);
  const Organization = defineOrganization(sequelize);
  const Favorite = defineFavorite(sequelize);
  const Application = defineApplication(sequelize);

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
  Organization.hasMany(Opportunity, {
    as: "opportunities",
    foreignKey: "organizationId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Opportunity.belongsTo(Organization, {
    as: "organizationProfile",
    foreignKey: "organizationId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });

  User.hasMany(Favorite, {
    as: "favorites",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Favorite.belongsTo(User, {
    as: "user",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  User.hasOne(Organization, {
    as: "organizationProfile",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Organization.belongsTo(User, {
    as: "user",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  User.hasMany(AdminAuditLog, {
    as: "adminAuditEvents",
    foreignKey: "actorUserId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  AdminAuditLog.belongsTo(User, {
    as: "actor",
    foreignKey: "actorUserId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Opportunity.hasMany(Favorite, {
    as: "favorites",
    foreignKey: "opportunityId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Favorite.belongsTo(Opportunity, {
    as: "opportunity",
    foreignKey: "opportunityId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });

  User.hasMany(Application, {
    as: "applications",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Application.belongsTo(User, {
    as: "user",
    foreignKey: "userId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Opportunity.hasMany(Application, {
    as: "applications",
    foreignKey: "opportunityId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Application.belongsTo(Opportunity, {
    as: "opportunity",
    foreignKey: "opportunityId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });

  return {
    User,
    Category,
    Opportunity,
    Organization,
    Favorite,
    Application,
    AdminAuditLog,
  };
}
