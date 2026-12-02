import { access } from "node:fs/promises";
import { getStudentId } from "../shared-adapter.js";
import { notFound } from "../errors.js";
import { getStudentContext } from "../request-context.js";
import {
  addStudentBookmark,
  listStudentBookmarks,
  removeStudentBookmark,
} from "../services/bookmark.service.js";
import {
  getStudentApplication,
  listStudentApplications,
  submitStudentApplication,
  withdrawStudentApplication,
} from "../services/application.service.js";
import {
  addApplicationDocument,
  deleteApplicationDocument,
  getApplicationDocument,
  listApplicationDocuments,
} from "../services/document.service.js";
import {
  getStudentProfile,
  updateStudentProfile,
} from "../services/profile.service.js";

function toPlain(value) {
  return value?.toJSON?.() || value;
}

function toPlainDocument(document) {
  const result = toPlain(document);
  if (result && typeof result === "object") {
    delete result.application;
  }
  return result;
}

export async function getProfile(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const profile = await getStudentProfile(models, studentId);
  return response.json({ data: profile });
}

export async function putProfile(request, response) {
  const context = getStudentContext(request);
  const studentId = getStudentId(request);
  const profile = await updateStudentProfile(
    context,
    studentId,
    request.validatedProfile,
  );
  return response.json({ data: profile });
}

export async function getBookmarks(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const bookmarks = await listStudentBookmarks(models, studentId);
  return response.json({ data: bookmarks.map(toPlain) });
}

export async function postBookmark(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const bookmark = await addStudentBookmark(
    models,
    studentId,
    request.validatedOpportunityId,
  );
  return response.status(201).json({ data: toPlain(bookmark) });
}

export async function deleteBookmark(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  await removeStudentBookmark(models, studentId, request.params.opportunityId);
  return response.sendStatus(204);
}

export async function postApplication(request, response) {
  const context = getStudentContext(request);
  const studentId = getStudentId(request);
  const result = await submitStudentApplication(
    context,
    studentId,
    request.validatedApplication,
    request.files || [],
  );
  return response.status(201).json({
    data: {
      application: toPlain(result.application),
      documents: result.documents.map(toPlainDocument),
    },
  });
}

export async function getApplications(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const applications = await listStudentApplications(models, studentId);
  return response.json({ data: applications.map(toPlain) });
}

export async function getApplication(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const application = await getStudentApplication(
    models,
    studentId,
    request.params.applicationId,
  );
  return response.json({ data: toPlain(application) });
}

export async function patchWithdrawApplication(request, response) {
  const context = getStudentContext(request);
  const studentId = getStudentId(request);
  const application = await withdrawStudentApplication(
    context,
    studentId,
    request.params.applicationId,
  );
  return response.json({ data: toPlain(application) });
}

export async function getDocuments(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const documents = await listApplicationDocuments(
    models,
    studentId,
    request.params.applicationId,
  );
  return response.json({ data: documents.map(toPlainDocument) });
}

export async function postDocument(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const document = await addApplicationDocument(
    models,
    studentId,
    request.params.applicationId,
    request.file,
  );
  return response.status(201).json({ data: toPlainDocument(document) });
}

export async function deleteDocument(request, response) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  await deleteApplicationDocument(
    models,
    studentId,
    request.params.applicationId,
    request.params.documentId,
  );
  return response.sendStatus(204);
}

export async function downloadDocument(request, response, next) {
  const { models } = getStudentContext(request);
  const studentId = getStudentId(request);
  const { document, filePath } = await getApplicationDocument(
    models,
    studentId,
    request.params.applicationId,
    request.params.documentId,
  );

  try {
    await access(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw notFound("Stored document file not found.");
    }
    throw error;
  }

  return response.download(
    filePath,
    document.originalName,
    (error) => error && next(error),
  );
}
