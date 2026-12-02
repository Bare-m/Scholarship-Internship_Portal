import defineApplication from "./Application.js";
import defineApplicationDocument from "./ApplicationDocument.js";
import defineBookmark from "./Bookmark.js";
import defineStudentProfile from "./StudentProfile.js";

export default function initializeStudentModels(
  sequelize,
  { User, Opportunity },
) {
  const StudentProfile = defineStudentProfile(sequelize);
  const Bookmark = defineBookmark(sequelize);
  const Application = defineApplication(sequelize);
  const ApplicationDocument = defineApplicationDocument(sequelize);

  StudentProfile.belongsTo(User, {
    as: "student",
    foreignKey: "studentId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Bookmark.belongsTo(User, {
    as: "student",
    foreignKey: "studentId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Bookmark.belongsTo(Opportunity, {
    as: "opportunity",
    foreignKey: "opportunityId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Application.belongsTo(User, {
    as: "student",
    foreignKey: "studentId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  Application.belongsTo(Opportunity, {
    as: "opportunity",
    foreignKey: "opportunityId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });
  ApplicationDocument.belongsTo(Application, {
    as: "application",
    foreignKey: "applicationId",
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  });

  return { StudentProfile, Bookmark, Application, ApplicationDocument };
}
