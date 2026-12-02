import { Router } from "express";
import multer from "multer";
import {
  authenticate,
  requireStudent,
} from "../shared-adapter.js";
import {
  uploadApplicationDocuments,
  uploadSingleDocument,
  cleanupUploadedRequestOnError,
} from "../middlewares/file-storage.js";
import { rejectStatusField } from "../validators/common.validator.js";
import {
  deleteBookmark,
  deleteDocument,
  downloadDocument,
  getApplication,
  getApplications,
  getBookmarks,
  getDocuments,
  getProfile,
  patchWithdrawApplication,
  postApplication,
  postBookmark,
  postDocument,
  putProfile,
} from "../controllers/student.controller.js";
import {
  validateAddBookmark,
  validateListBookmarks,
  validateRemoveBookmark,
} from "../validators/bookmark.validator.js";
import {
  validateGetApplication,
  validateListApplications,
  validateSubmitApplication,
  validateWithdrawApplication,
} from "../validators/application.validator.js";
import {
  validateDocumentDelete,
  validateDocumentDownload,
  validateDocumentUpload,
  validateDocumentUploadTarget,
  validateListDocuments,
} from "../validators/document.validator.js";
import {
  validateGetProfile,
  validatePutProfile,
} from "../validators/profile.validator.js";

const router = Router();
const receiveApplicationDocuments = uploadApplicationDocuments(multer, {
  multiple: true,
});
const receiveSingleDocument = uploadSingleDocument(multer);

router.use(authenticate, requireStudent, rejectStatusField);

router.get("/student/profile", validateGetProfile, getProfile);
router.put("/student/profile", validatePutProfile, putProfile);

router.get("/student/bookmarks", validateListBookmarks, getBookmarks);
router.post("/student/bookmarks", validateAddBookmark, postBookmark);
router.delete(
  "/student/bookmarks/:opportunityId",
  validateRemoveBookmark,
  deleteBookmark,
);

router.post(
  "/student/applications",
  receiveApplicationDocuments,
  rejectStatusField,
  validateSubmitApplication,
  postApplication,
  cleanupUploadedRequestOnError,
);
router.get("/student/applications", validateListApplications, getApplications);
router.get(
  "/student/applications/:applicationId",
  validateGetApplication,
  getApplication,
);
router.patch(
  "/student/applications/:applicationId/withdraw",
  validateWithdrawApplication,
  patchWithdrawApplication,
);

router.get(
  "/student/applications/:applicationId/documents",
  validateListDocuments,
  getDocuments,
);
router.post(
  "/student/applications/:applicationId/documents",
  validateDocumentUploadTarget,
  receiveSingleDocument,
  rejectStatusField,
  validateDocumentUpload,
  postDocument,
  cleanupUploadedRequestOnError,
);
router.delete(
  "/student/applications/:applicationId/documents/:documentId",
  validateDocumentDelete,
  deleteDocument,
);
router.get(
  "/student/applications/:applicationId/documents/:documentId/download",
  validateDocumentDownload,
  downloadDocument,
);

export default router;
