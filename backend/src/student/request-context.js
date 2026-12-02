import { studentError } from "./errors.js";

const requiredModels = [
  "User",
  "Opportunity",
  "StudentProfile",
  "Bookmark",
  "Application",
  "ApplicationDocument",
];

export function getStudentContext(request) {
  const models = request.app.locals.models;
  if (
    !models ||
    requiredModels.some((modelName) => !models[modelName]) ||
    !models.User.sequelize
  ) {
    throw studentError(
      503,
      "Student database models are not configured for this application.",
    );
  }

  return {
    models,
    sequelize: models.User.sequelize,
  };
}
