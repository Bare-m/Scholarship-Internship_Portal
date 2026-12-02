import { conflict, notFound } from "../errors.js";
import { getStoredFilePath, removeStoredFile } from "../middlewares/file-storage.js";

async function findOwnedApplication(models, studentId, applicationId) {
  const application = await models.Application.findOne({
    where: { id: applicationId, studentId },
    attributes: ["id", "studentId", "submittedAt"],
  });
  if (!application) {
    throw notFound("Application not found.");
  }
  return application;
}

function ownedDocumentInclude(models, studentId, applicationId) {
  return [
    {
      model: models.Application,
      as: "application",
      required: true,
      where: { id: applicationId, studentId },
      attributes: ["id", "studentId", "submittedAt"],
    },
  ];
}

export async function listApplicationDocuments(
  models,
  studentId,
  applicationId,
) {
  await findOwnedApplication(models, studentId, applicationId);
  return models.ApplicationDocument.findAll({
    where: { applicationId },
    include: ownedDocumentInclude(models, studentId, applicationId),
    order: [["createdAt", "ASC"]],
  });
}

export async function addApplicationDocument(
  models,
  studentId,
  applicationId,
  file,
) {
  const application = await findOwnedApplication(
    models,
    studentId,
    applicationId,
  );
  if (application.submittedAt) {
    throw conflict("Documents must be attached during application submission.");
  }
  return models.ApplicationDocument.create({
    applicationId,
    originalName: file.safeOriginalName,
    storedFilename: file.filename,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  });
}

export async function getApplicationDocument(
  models,
  studentId,
  applicationId,
  documentId,
) {
  const document = await models.ApplicationDocument.findOne({
    where: { id: documentId, applicationId },
    include: ownedDocumentInclude(models, studentId, applicationId),
  });
  if (!document) {
    throw notFound("Document not found.");
  }
  return {
    document,
    filePath: getStoredFilePath(document.storedFilename),
  };
}

export async function deleteApplicationDocument(
  models,
  studentId,
  applicationId,
  documentId,
) {
  const document = await models.ApplicationDocument.findOne({
    where: { id: documentId, applicationId },
    include: ownedDocumentInclude(models, studentId, applicationId),
  });
  if (!document) {
    throw notFound("Document not found.");
  }
  if (document.application?.submittedAt) {
    throw conflict("Documents cannot be deleted after application submission.");
  }

  await removeStoredFile(document.storedFilename);
  await document.destroy();
}
