import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { studentError } from "../errors.js";

export const documentStorageDirectory = fileURLToPath(
  new URL("../../../storage/student-documents", import.meta.url),
);

const allowedTypes = new Map([
  [".pdf", "application/pdf"],
  [".doc", "application/msword"],
  [
    ".docx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
]);

export function sanitizeOriginalName(originalName) {
  const name = path
    .posix.basename(String(originalName).replace(/\\/g, "/"))
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  if (!name) {
    throw studentError(400, "The uploaded file must have a valid filename.");
  }
  return name.slice(0, 255);
}

export function validateFileType(file) {
  const extension = path
    .posix.extname(String(file.originalname).replace(/\\/g, "/"))
    .toLowerCase();
  if (
    !allowedTypes.has(extension) ||
    allowedTypes.get(extension) !== file.mimetype
  ) {
    throw studentError(400, "Only PDF, DOC, and DOCX files are allowed.");
  }
}

function createMulterErrorHandler(error) {
  if (error?.code === "LIMIT_FILE_SIZE") {
    return studentError(413, "Each document must be no larger than 5 MB.");
  }
  if (error?.code === "LIMIT_UNEXPECTED_FILE") {
    return studentError(400, "Unexpected file field or too many documents.");
  }
  if (error?.code === "LIMIT_FILE_COUNT") {
    return studentError(400, "No more than 10 documents may be submitted.");
  }
  if (
    error?.code === "LIMIT_FIELD_COUNT" ||
    error?.code === "LIMIT_FIELD_KEY" ||
    error?.code === "LIMIT_FIELD_VALUE"
  ) {
    return studentError(400, "The multipart request contains too many fields.");
  }
  if (error?.statusCode) {
    return error;
  }
  return error;
}

function randomStoredFilename(originalName) {
  const extension = path
    .posix.extname(String(originalName).replace(/\\/g, "/"))
    .toLowerCase();
  return `${randomUUID()}${extension}`;
}

export function getStoredFilePath(storedFilename) {
  if (
    typeof storedFilename !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx)$/i.test(
      storedFilename,
    )
  ) {
    throw studentError(500, "Stored document filename is invalid.");
  }
  const resolvedPath = path.resolve(documentStorageDirectory, storedFilename);
  if (!resolvedPath.startsWith(`${documentStorageDirectory}${path.sep}`)) {
    throw studentError(500, "Stored document path is invalid.");
  }
  return resolvedPath;
}

export async function removeStoredFile(storedFilename) {
  const filePath = getStoredFilePath(storedFilename);
  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

export async function cleanupUploadedFiles(files = []) {
  await Promise.all(
    files.filter(Boolean).map(async (file) => {
      if (file.path) {
        try {
          await unlink(file.path);
        } catch (error) {
          if (error.code !== "ENOENT") {
            throw error;
          }
        }
      }
    }),
  );
}

export function cleanupUploadedRequestOnError(error, request, _response, next) {
  const files = request.files || [request.file].filter(Boolean);
  cleanupUploadedFiles(files).then(
    () => next(error),
    (cleanupError) =>
      next(
        new AggregateError(
          [error, cleanupError],
          "Student upload failed and stored files could not be removed.",
        ),
      ),
  );
}

const storage = {
  destination(_request, _file, callback) {
    mkdir(documentStorageDirectory, { recursive: true }).then(
      () => callback(null, documentStorageDirectory),
      callback,
    );
  },
  filename(_request, file, callback) {
    callback(null, randomStoredFilename(file.originalname));
  },
};

export function createDocumentUpload(multer, { multiple = false } = {}) {
  const maximumFiles = multiple ? 10 : 1;
  const upload = multer({
    storage: multer.diskStorage(storage),
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: maximumFiles,
      fields: multiple ? 2 : 0,
      fieldSize: 65535,
      parts: multiple ? maximumFiles + 2 : 1,
    },
    fileFilter(_request, file, callback) {
      try {
        validateFileType(file);
        callback(null, true);
      } catch (error) {
        callback(error);
      }
    },
  });
  const parse = multiple
    ? upload.array("documents", maximumFiles)
    : upload.single("file");

  return (request, response, next) => {
    parse(request, response, async (error) => {
      if (error) {
        return next(createMulterErrorHandler(error));
      }

      const files = multiple
        ? request.files || []
        : [request.file].filter(Boolean);
      try {
        if (request.body?.status !== undefined) {
          throw studentError(400, "Students cannot provide an application status.");
        }
        for (const file of files) {
          file.safeOriginalName = sanitizeOriginalName(file.originalname);
        }
        return next();
      } catch (validationError) {
        try {
          await cleanupUploadedFiles(files);
        } catch (cleanupError) {
          return next(
            new AggregateError(
              [validationError, cleanupError],
              "Upload validation failed and temporary files could not be removed.",
            ),
          );
        }
        return next(validationError);
      }
    });
  };
}

export const uploadApplicationDocuments = createDocumentUpload;
export const uploadSingleDocument = createDocumentUpload;
