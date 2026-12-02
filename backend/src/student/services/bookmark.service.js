import {
  conflict,
  isUniqueConstraintError,
  notFound,
} from "../errors.js";
import { studentSharedFieldConfig } from "../shared-adapter.js";

export async function listStudentBookmarks(models, studentId) {
  return models.Bookmark.findAll({
    where: { studentId },
    include: [{ model: models.Opportunity, as: "opportunity" }],
    order: [["createdAt", "DESC"]],
  });
}

export async function addStudentBookmark(models, studentId, opportunityId) {
  try {
    return await models.User.sequelize.transaction(async (transaction) => {
      const [student, opportunity] = await Promise.all([
        models.User.findByPk(studentId, {
          attributes: [studentSharedFieldConfig.user.id],
          transaction,
          lock: transaction.LOCK.UPDATE,
        }),
        models.Opportunity.findByPk(opportunityId, {
          attributes: [
            studentSharedFieldConfig.opportunity.id,
            studentSharedFieldConfig.opportunity.status,
          ],
          transaction,
          lock: transaction.LOCK.UPDATE,
        }),
      ]);
      if (!student) {
        throw notFound("Student not found.");
      }
      if (!opportunity) {
        throw notFound("Opportunity not found.");
      }
      if (
        opportunity[studentSharedFieldConfig.opportunity.status] ===
        studentSharedFieldConfig.opportunity.statusArchived
      ) {
        throw conflict("Archived opportunities cannot be bookmarked.");
      }

      return models.Bookmark.create(
        { studentId, opportunityId },
        { transaction },
      );
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw conflict("This opportunity is already bookmarked.");
    }
    throw error;
  }
}

export async function removeStudentBookmark(
  models,
  studentId,
  opportunityId,
) {
  const removedCount = await models.Bookmark.destroy({
    where: { studentId, opportunityId },
  });
  if (removedCount === 0) {
    throw notFound("Bookmark not found.");
  }
}
