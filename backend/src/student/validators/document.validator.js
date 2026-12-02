import {
  assertNoUnexpectedKeys,
  requireEmptyQuery,
  requireUuidParam,
  validateReadRequest,
} from "./common.validator.js";
import { badRequest } from "../errors.js";

export function validateListDocuments(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateDocumentUpload(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    if (!request.file) {
      throw badRequest("A file is required.");
    }
    assertNoUnexpectedKeys(request.body || {}, [], "Request body");
    if (request.body?.status !== undefined) {
      throw badRequest("Students cannot provide an application status.");
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateDocumentUploadTarget(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    requireEmptyQuery(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateDocumentDelete(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    requireUuidParam(request, "documentId");
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateDocumentDownload(request, _response, next) {
  try {
    requireUuidParam(request, "applicationId");
    requireUuidParam(request, "documentId");
    validateReadRequest(request);
    return next();
  } catch (error) {
    return next(error);
  }
}
