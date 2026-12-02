import { conflict, notFound, isUniqueConstraintError } from "../errors.js";

const profileFields = [
  "phone",
  "dateOfBirth",
  "location",
  "institution",
  "program",
  "studyLevel",
  "graduationYear",
  "gpa",
  "bio",
];

function profileResponse(user, profile) {
  const profileJson = profile?.toJSON?.() || {};
  const response = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
  };
  for (const field of profileFields) {
    response[field] = profileJson[field] ?? null;
  }
  return response;
}

export async function getStudentProfile(models, studentId) {
  const [user, profile] = await Promise.all([
    models.User.findByPk(studentId, {
      attributes: ["id", "fullName", "email"],
    }),
    models.StudentProfile.findOne({ where: { studentId } }),
  ]);
  if (!user) {
    throw notFound("Student profile not found.");
  }
  return profileResponse(user, profile);
}

export async function updateStudentProfile(
  { models, sequelize },
  studentId,
  values,
) {
  try {
    await sequelize.transaction(async (transaction) => {
      const user = await models.User.findByPk(studentId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!user) {
        throw notFound("Student profile not found.");
      }

      const userValues = {};
      if (Object.prototype.hasOwnProperty.call(values, "fullName")) {
        userValues.fullName = values.fullName;
      }
      if (Object.prototype.hasOwnProperty.call(values, "email")) {
        userValues.email = values.email;
      }
      if (Object.keys(userValues).length > 0) {
        await user.update(userValues, { transaction });
      }

      const profileValues = Object.fromEntries(
        profileFields
          .filter((field) => Object.prototype.hasOwnProperty.call(values, field))
          .map((field) => [field, values[field]]),
      );
      if (Object.keys(profileValues).length > 0) {
        const profile = await models.StudentProfile.findOne({
          where: { studentId },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (profile) {
          await profile.update(profileValues, { transaction });
        } else {
          await models.StudentProfile.create(
            { studentId, ...profileValues },
            { transaction },
          );
        }
      }
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const emailCollision =
        Object.prototype.hasOwnProperty.call(error.fields || {}, "email") ||
        error.errors?.some((validationError) => validationError.path === "email");
      throw conflict(
        emailCollision
          ? "That email address is already in use."
          : "The profile changed concurrently. Please retry the update.",
      );
    }
    throw error;
  }

  return getStudentProfile(models, studentId);
}
