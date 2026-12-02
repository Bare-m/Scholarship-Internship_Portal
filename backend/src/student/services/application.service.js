import {
  conflict,
  isUniqueConstraintError,
  notFound,
  studentError,
} from "../errors.js";
import { studentSharedFieldConfig } from "../shared-adapter.js";

function toDocumentValues(applicationId, files) {
  return files.map((file) => ({
    applicationId,
    originalName: file.safeOriginalName,
    storedFilename: file.filename,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  }));
}

export async function submitStudentApplication(
  { models, sequelize },
  studentId,
  values,
  files = [],
) {
  return sequelize.transaction(async (transaction) => {
      const [student, opportunity] = await Promise.all([
        models.User.findByPk(studentId, {
          attributes: [
            studentSharedFieldConfig.user.id,
            studentSharedFieldConfig.user.status,
          ],
          transaction,
          lock: transaction.LOCK.UPDATE,
        }),
        models.Opportunity.findByPk(values.opportunityId, {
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
      if (
        student[studentSharedFieldConfig.user.status] ===
        studentSharedFieldConfig.user.statusSuspended
      ) {
        throw studentError(403, "Suspended accounts cannot submit applications.");
      }
      if (!opportunity) {
        throw notFound("Opportunity not found.");
      }
      if (
        opportunity[studentSharedFieldConfig.opportunity.status] ===
        studentSharedFieldConfig.opportunity.statusArchived
      ) {
        throw conflict("Archived opportunities cannot receive applications.");
      }

      const existing = await models.Application.findOne({
        where: { studentId, opportunityId: values.opportunityId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (existing) {
        throw conflict("An application already exists for this opportunity.");
      }

      let application;
      try {
        application = await models.Application.create(
          {
            studentId,
            opportunityId: values.opportunityId,
            personalStatement: values.personalStatement,
            status: "submitted",
          },
          { transaction },
        );
      } catch (error) {
        if (isUniqueConstraintError(error)) {
          throw conflict("An application already exists for this opportunity.");
        }
        throw error;
      }

      let documents = [];
      if (files.length > 0) {
        documents = await models.ApplicationDocument.bulkCreate(
          toDocumentValues(application.id, files),
          { transaction },
        );
      }

      return { application, documents };
  });
}

export async function listStudentApplications(models, studentId) {
  return models.Application.findAll({
    where: { studentId },
    include: [{ model: models.Opportunity, as: "opportunity" }],
    order: [["submittedAt", "DESC"]],
  });
}

export async function getStudentApplication(
  models,
  studentId,
  applicationId,
) {
  const application = await models.Application.findOne({
    where: { id: applicationId, studentId },
    include: [{ model: models.Opportunity, as: "opportunity" }],
  });
  if (!application) {
    throw notFound("Application not found.");
  }
  return application;
}

export async function withdrawStudentApplication(
  { models, sequelize },
  studentId,
  applicationId,
) {
  return sequelize.transaction(async (transaction) => {
    const application = await models.Application.findOne({
      where: { id: applicationId, studentId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!application) {
      throw notFound("Application not found.");
    }
    if (application.status !== "submitted") {
      throw conflict("Only submitted applications can be withdrawn.");
    }
    await application.update({ status: "withdrawn" }, { transaction });
    return application;
  });
}
