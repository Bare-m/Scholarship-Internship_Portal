# Student Backend Contract Requests

## Inspection findings

The current `Student_Role` checkout does not contain a `backend/` directory. The following requested files are absent:

- `backend/src/models/User.js`
- `backend/src/models/Opportunity.js`
- `backend/src/models/Category.js`
- `backend/src/models/index.js`
- `backend/src/migrations/` and the referenced three migrations
- `backend/src/app.js`
- `backend/src/routes/index.js`
- `backend/src/middlewares/errorHandler.js`
- `backend/src/config/database.js`
- `backend/.sequelizerc`
- `backend/package.json`
- `backend/test/cli-paths.test.js`

The root `package.json` contains only the Vite frontend scripts (`dev`, `build`, `lint`, `preview`) and has no Express, Sequelize, MySQL, Multer, or test-runner dependencies. The root `README.md` documents running the frontend only. Therefore, this checkout provides no verified backend table definitions, migration style, API prefix, error envelope, authentication contract, or test-runner/CLI path behavior.

The `src/student/mocks/` data is UI-only sample data. Its fields do not establish database or API contracts.

## Information requested from backend/auth developers

Please provide the backend source location/branch or add the backend files to this branch, and confirm:

1. **Authentication**
   - Auth middleware module path and exported name/signature.
   - How routes apply authentication.
   - Exact `req.user` shape, including ID property and ID type.
   - Student role-check middleware path/export and usage convention.
   - Whether suspension is on the User model, its exact field and type, and how the middleware exposes it.

2. **Shared models and database**
   - User and Opportunity model/table names, primary-key types, and existing associations.
   - User fields for role, suspension, personal profile, and education; identify fields already present so no duplicate profile columns/table are introduced.
   - Opportunity archived field, deadline field/type, and whether archived/deadline are represented by status or separate columns.
   - Category model/table details if an application or opportunity association depends on it.
   - Database dialect/configuration, migration naming/location, and migration CLI.
   - How models are registered and where Student-owned associations may be declared without editing shared models.

3. **API conventions**
   - API prefix and route-registration pattern.
   - Validator library and file conventions.
   - Success response envelope, error response format, and available error classes.
   - Whether an application status enum already exists and its canonical name.

4. **Application documents**
   - Storage root/configuration conventions for private files.
   - Whether GET of the document collection only lists metadata, and the agreed individual download route/response (stream or redirect).
   - Existing conventions for deleting disk files and database records together.

5. **Testing**
   - Backend test script/runner and whether `test/cli-paths.test.js` runs through an existing command.
   - Existing test database and request-test conventions.

## Proposed Student-owned schema and file plan

These are proposals only. The checkout has no backend naming/module style to follow, and primary-key types, table references, model registration, and migration syntax must be aligned with the supplied backend before implementation.

### Tables and models

| Proposed model file | Proposed table | Proposed purpose and constraints |
| --- | --- | --- |
| `backend/src/models/StudentProfile.js` | `student_profiles` | Separate profile only if the confirmed User model does not already contain the required personal/education fields. One row per student; unique `student_id` FK to the existing User table. |
| `backend/src/models/Bookmark.js` | `bookmarks` | `student_id` FK to User and `opportunity_id` FK to Opportunity; unique composite index on `(student_id, opportunity_id)`. |
| `backend/src/models/Application.js` | `applications` | User and Opportunity FKs; unique composite index on `(student_id, opportunity_id)`. Status values: `submitted`, `under_review`, `approved`, `rejected`, `withdrawn`, using the project enum if one exists. |
| `backend/src/models/ApplicationDocument.js` | `application_documents` | FK to the Student-owned application; store safe file metadata and a private storage key, not a public URL or absolute path. |

Proposed associations would be declared from Student-owned models only: those models would reference the confirmed shared User/Opportunity models, and `ApplicationDocument` would reference `Application`. This depends on the existing model registration pattern. No shared User, Opportunity, or Category model would be edited.

### Proposed Student-owned files

Paths below assume the backend uses `backend/src/`; they must be adjusted to its actual layout:

- `backend/src/migrations/<timestamp>-create-student-profiles.js`
- `backend/src/migrations/<timestamp>-create-bookmarks.js`
- `backend/src/migrations/<timestamp>-create-applications.js`
- `backend/src/migrations/<timestamp>-create-application-documents.js`
- `backend/src/validators/studentProfile.validator.js`
- `backend/src/validators/bookmark.validator.js`
- `backend/src/validators/application.validator.js`
- `backend/src/validators/applicationDocument.validator.js`
- `backend/src/services/studentProfile.service.js`
- `backend/src/services/bookmark.service.js`
- `backend/src/services/application.service.js`
- `backend/src/services/applicationDocument.service.js`
- Corresponding Student controllers and a Student route module, following the backend’s existing naming and export style.
- `backend/src/middlewares/applicationDocumentUpload.js` (or the established upload middleware location), configured for PDF/DOC/DOCX and a 5 MB limit, with randomized safe filenames and storage outside the public web root.
- Existing API route registration only if needed to mount the Student router under the confirmed API prefix.

No endpoint will be mounted until the existing authentication middleware, student-role guard, and API route registration are known. Application creation must use a Sequelize transaction and the database unique constraint; duplicate-key conflicts must map to the project’s established error response. Every application/document lookup must be scoped to the current student. Deleting a document must check ownership, remove its database record, and remove its private disk file using the project’s established error handling.

## Proposed endpoints and request schemas

The paths below are relative to the **unconfirmed** API prefix and require the confirmed auth middleware plus student-role guard. They are proposals, not existing routes or response contracts.

| Method | Proposed route | Proposed request |
| --- | --- | --- |
| `GET` | `/student/profile` | No body. |
| `PUT` | `/student/profile` | JSON with the confirmed editable personal/education fields. The current UI mock names (`fullName`, `phone`, `dateOfBirth`, `location`, `institution`, `program`, `studyLevel`, `graduationYear`, `gpa`, `bio`) are candidates only; confirm which belong on User versus a StudentProfile row. Do not accept changes to user ID, role, suspension, or email unless the shared contract explicitly permits them. |
| `GET` | `/student/bookmarks` | No body. |
| `POST` | `/student/bookmarks` | JSON `{ "opportunityId": "<existing Opportunity PK>" }`. Reject archived opportunities; unique constraint prevents duplicate bookmarks. |
| `DELETE` | `/student/bookmarks/:opportunityId` | No body. Delete only the current student’s bookmark. |
| `POST` | `/student/applications` | Proposed JSON `{ "opportunityId": "<existing Opportunity PK>", "personalStatement": "<text>" }`. Confirm application fields before adoption. Reject suspended students and archived opportunities. Enforce one application per student/opportunity in a transaction plus unique constraint. |
| `GET` | `/student/applications` | No body; return only the current student’s application history. |
| `GET` | `/student/applications/:applicationId` | No body; return only an application belonging to the current student. |
| `PATCH` | `/student/applications/:applicationId/withdraw` | No body. Allow only when current status is `submitted`; transition to `withdrawn`. Students cannot set arbitrary status values. |
| `GET` | `/student/applications/:applicationId/documents` | No body; list metadata only for an owned application. |
| `POST` | `/student/applications/:applicationId/documents` | Multipart form with one `file` field; PDF/DOC/DOCX, maximum 5 MB. Store outside the public web root. |
| `DELETE` | `/student/applications/:applicationId/documents/:documentId` | No body; verify student/application/document ownership before deleting the row and file. |
| `GET` | `/student/applications/:applicationId/documents/:documentId/download` | **Proposed additional route** to satisfy the requested download ownership check; confirm whether it should stream the file or follow another backend convention. |

Request and response envelopes, validation-error format, status codes, and document metadata response fields must match the existing backend conventions once those files are available; none can be verified in this checkout.

## Current blocker

No backend source or shared model/auth/API contracts are present in this checkout. Consequently, this document does not authorize or implement guessed database fields, foreign keys, response shapes, middleware exports, or route mounts. Awaiting the backend files/contracts and the user’s `go` before implementation.
