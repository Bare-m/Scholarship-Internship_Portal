# Student Backend — Gate 0 Contract Reconciliation

## Repository layout and scope

- **Branch:** `Student_Role`.
- **Backend:** verified at `backend/`.
- **Frontend:** the repository does not have a `frontend/` directory. The current Student UI is at root `src/student/` (for example `src/student/pages/Profile.jsx`). It is not being moved in this phase.
- **Module styles:** backend `package.json` sets `"type": "module"`. Models and application source use ESM. Sequelize migrations and `.sequelizerc` use CommonJS; migration files use `.cjs`.

## Verification matrix

| Item | Status | Verified evidence |
| --- | --- | --- |
| User table and primary key | **VERIFIED** | `backend/src/models/User.js`: model `User`, `tableName: "users"`, `id` is UUID primary key, UUIDV4 model default. `backend/migrations/202607180001-create-users.cjs` creates `users.id` as UUID primary key. |
| User role | **VERIFIED** | `backend/src/models/User.js:role`: ENUM `student`, `admin`, default `student`, not nullable. |
| User suspended state | **VERIFIED** | `backend/src/models/User.js:status` and `backend/migrations/202607180001-create-users.cjs:status`: ENUM `active`, `suspended`, default `active`. There is no separate `isSuspended` model field. |
| User profile fields already present | **VERIFIED** | `backend/src/models/User.js:fullName` (STRING(150), required) and `email` (STRING(255), required, unique). `passwordHash` is STRING(255), required. |
| Additional personal/education fields on User | **STILL NEEDED** | `User.js` defines no phone, date of birth, location, institution, program, study level, graduation year, GPA, or bio fields. Confirm which should be stored in a Student-owned profile; frontend mock fields are not authoritative. |
| Opportunity table and primary key | **VERIFIED** | `backend/src/models/Opportunity.js`: `tableName: "opportunities"`, `id` UUID primary key with UUIDV4 model default. |
| Opportunity archived state | **VERIFIED** | `backend/src/models/Opportunity.js:status` and `backend/migrations/202607180003-create-opportunities.cjs:status`: ENUM `draft`, `published`, `closed`, `archived`, default `draft`. There is no separate archived boolean. |
| Opportunity deadline | **VERIFIED** | `backend/src/models/Opportunity.js:deadline` is DATE, required; migration creates `deadline` as DATE, required, with an index. |
| Category table and primary key | **VERIFIED** | `backend/src/models/Category.js`: `tableName: "categories"`, UUID primary key. Fields are `name` STRING(100), unique; `slug` STRING(100), unique; nullable `description` STRING(255); and `isActive` BOOLEAN default true. |
| Model association/registration pattern | **VERIFIED / INTEGRATION STILL NEEDED** | `backend/src/models/index.js` defines User, Category, Opportunity, registers Category–Opportunity associations, and returns those three models. User has no associations. Student-only initialization now exists at `backend/src/student/models/index.js`, but the shared registry does not call it. |
| Auth middleware / role guard / `req.user` | **STILL NEEDED (placeholder created in Phase 1)** | No shared authentication or role middleware or `req.user` assignment exists; `jsonwebtoken` is a dependency only. `backend/src/student/shared-adapter.js` provides the approved development-only header placeholder, not production authentication. |
| API prefix and route mounting | **VERIFIED** | `backend/src/app.js` mounts the API router at `/api`. `backend/src/routes/index.js` currently mounts only `healthRouter`; health is `/api/health`. No Student router is mounted. |
| Error response convention | **VERIFIED** | `backend/src/middlewares/errorHandler.js` uses `error.statusCode` when it is an integer 400–599, otherwise 500, and returns JSON `{ "message": ... }`; 500 uses `"Internal server error"`. `backend/src/middlewares/notFound.js` sets `statusCode = 404`. No custom error class was found. |
| Database dialect/config | **VERIFIED** | `backend/src/config/database.js:createSequelize` uses MySQL, UTC timezone, logging disabled, DB port default 3306, requires `DB_NAME`, `DB_USER`, `DB_HOST`, and restricts database names by `NODE_ENV`. `DB_PASSWORD` is optional in code. |
| Sequelize CLI paths and migration directory | **VERIFIED** | `backend/.sequelizerc` uses `backend/src/models`, `backend/migrations`, and `backend/seeders`; the migrations are **not** under `backend/src/migrations`. |
| Application status enum | **VERIFIED (Student-owned)** | `backend/src/student/models/Application.js:applicationStatuses` and `backend/migrations/202607180006-create-applications.cjs` define `submitted`, `under_review`, `approved`, `rejected`, and `withdrawn`. This is not a pre-existing shared enum. |
| Backend test runner | **VERIFIED** | `backend/package.json:test` runs `node --test` (Node’s built-in test runner). |
| CLI path test behavior | **VERIFIED** | `backend/test/cli-paths.test.js` uses `node:test`, requires `.sequelizerc`, and asserts the exact model filenames and exact three migration/seeder filenames. Adding Student models/migrations will make its exact-list assertions fail unless the test is updated. |
| Model/migration tests and registration constraints | **VERIFIED** | `backend/test/models.test.js` asserts `initializeModels()` returns exactly User, Category, Opportunity and that User has no associations. `backend/test/migrations.test.js` expects exactly the three existing tables in creation order. Student additions require corresponding test updates. |
| DB/model startup wiring | **STILL NEEDED** | `backend/src/server.js` starts `app.listen`; it does not initialize Sequelize or models. `initializeModels()` is called by tests, but no production DB/model bootstrap was found. |
| Upload/download storage convention | **STILL NEEDED** | No Multer, upload middleware, private storage, document download, or disk cleanup convention exists. |
| Response success envelope for new endpoints | **STILL NEEDED** | The health route returns `{ status: "ok" }`, but no general resource response convention exists. Only the error envelope above is established. |
| Current UI mock values | **VERIFIED AS MOCKS ONLY** | `src/student/mocks/profile.js`, `account.js`, `opportunities.js`, and `applications.js` contain sample values; they do not establish additional DB fields or endpoint contracts. |

## Exact existing migrations

All three files are in `backend/migrations/`, are `.cjs` CommonJS migrations, and create InnoDB/utf8mb4 tables with `createdAt` and `updatedAt` as non-null `DATE(3)` columns defaulting to `CURRENT_TIMESTAMP(3)`.

1. **`202607180001-create-users.cjs` → `users`**
   - `id`: UUID, non-null primary key.
   - `fullName`: STRING(150), non-null.
   - `email`: STRING(255), non-null, unique.
   - `passwordHash`: STRING(255), non-null.
   - `role`: ENUM(`student`, `admin`), non-null, default `student`.
   - `status`: ENUM(`active`, `suspended`), non-null, default `active`.

2. **`202607180002-create-categories.cjs` → `categories`**
   - `id`: UUID, non-null primary key.
   - `name`: STRING(100), non-null, unique.
   - `slug`: STRING(100), non-null, unique.
   - `description`: STRING(255), nullable.
   - `isActive`: BOOLEAN, non-null, default `true`.

3. **`202607180003-create-opportunities.cjs` → `opportunities`**
   - `id`: UUID, non-null primary key.
   - `title`: STRING(255), non-null.
   - `type`: ENUM(`scholarship`, `internship`), non-null.
   - `categoryId`: UUID, non-null FK to `categories.id`, `ON UPDATE CASCADE`, `ON DELETE RESTRICT`.
   - `organization`: STRING(255), non-null.
   - `description`, `eligibility`: TEXT, non-null.
   - `requirements`, `benefits`: JSON, non-null.
   - `deadline`: DATE, non-null.
   - `status`: ENUM(`draft`, `published`, `closed`, `archived`), non-null, default `draft`.
   - `isFeatured`: BOOLEAN, non-null, default `false`.
   - Indexes: `status`, `type`, `categoryId`, `deadline`, and (`isFeatured`, `status`, `deadline`).

## Phase 1 Student-owned schema and files

Student-owned model and migration files have been created in Phase 1. The existing User and Opportunity UUID primary keys and table names are verified. Profile field choices, application `personalStatement`, document metadata columns, and `RESTRICT` deletion behavior are **PROPOSED** because those details were not part of the shared model contract.

| Proposed model/table | Proposed Student-owned fields and rules |
| --- | --- |
| `StudentProfile` / `student_profiles` | Created in `backend/src/student/models/StudentProfile.js` and migration `202607180004-create-student-profiles.cjs`. Unique `student_id` UUID FK to `users.id`; does not duplicate User `fullName` or `email`. Nullable **PROPOSED** fields: `phone` STRING(50), `dateOfBirth` DATEONLY, `location` STRING(255), `institution` STRING(255), `program` STRING(255), `studyLevel` STRING(100), `graduationYear` INTEGER, `gpa` DECIMAL(5,2), `bio` TEXT. Confirm names, types, and validation rules before services are implemented. |
| `Bookmark` / `bookmarks` | Created in `backend/src/student/models/Bookmark.js` and migration `202607180005-create-bookmarks.cjs`. UUID id, UUID `student_id` and `opportunity_id` FKs, and unique (`student_id`, `opportunity_id`). |
| `Application` / `applications` | Created in `backend/src/student/models/Application.js` and migration `202607180006-create-applications.cjs`. UUID id, UUID User/Opportunity FKs, unique (`student_id`, `opportunity_id`), status ENUM, and non-null `submitted_at`. `personal_statement` TEXT is **PROPOSED** from the existing UI demo. |
| `ApplicationDocument` / `application_documents` | Created in `backend/src/student/models/ApplicationDocument.js` and migration `202607180007-create-application-documents.cjs`. UUID id, UUID `application_id` FK, `original_name`, unique `stored_filename`, `mime_type`, and unsigned `size_bytes`. Storage implementation is not part of Phase 1. |

Created migrations follow the verified sequence and naming style under `backend/migrations/`:

- `202607180004-create-student-profiles.cjs`
- `202607180005-create-bookmarks.cjs`
- `202607180006-create-applications.cjs`
- `202607180007-create-application-documents.cjs`

Per the approved isolation decision, Student models are under `backend/src/student/models/` and use an initializer that accepts the existing Sequelize instance and shared `User`/`Opportunity` models. Models are ESM; migrations are `.cjs`.

### Integration requests / blockers

- **Auth placeholder:** the approved development-only adapter was created at `backend/src/student/shared-adapter.js`. It reads `x-demo-student-id`, exposes `authenticate`, `requireStudent`, and `getStudentId(req)`, and refuses to operate in production. Real shared authentication and a production `req.user` contract are still needed; all Student code must import auth only from this adapter until an approved replacement is provided.
- **Model registration:** `backend/src/models/index.js` explicitly returns only three models. The initializer exists, but shared code must call it. **Approval request only; not applied:** import `initializeStudentModels` from `../student/models/index.js`, then replace the existing return with this one line:
  ```js
  return { User, Category, Opportunity, ...initializeStudentModels(sequelize, { User, Opportunity }) };
  ```
  This edit is not authorized by the current shared-file allowlist; decide whether to approve this precise integration or provide another Student-owned bootstrap hook.
- **Production bootstrap:** `backend/src/server.js` does not initialize/connect Sequelize or call `initializeModels()`. A shared bootstrapping contract or approved integration point is needed before services can use the database.
- **Existing exact-list tests:** adding Student models/migrations conflicts with assertions in `backend/test/cli-paths.test.js`, `models.test.js`, and `migrations.test.js`. Updating these shared tests requires approval or direction from their owner.
- **Route registration:** API prefix `/api` is verified, but adding `student.routes.js` to `backend/src/routes/index.js` remains a shared edit and requires the explicit approval specified in the workflow.
- **Frontend route integration:** the actual current path is root `src/student/`; a later move to `frontend/src/student/` is pending the frontend layout merge. No frontend changes are made in Gate 0.

## PROPOSED endpoint and request contracts

Prefix `/api` is verified. Resource paths and body schemas below are **PROPOSED** pending approval. Responses should use the existing error format; no generic success envelope is verified.

| Method and proposed route | Proposed request / behavior |
| --- | --- |
| `GET /api/student/profile` | No body. Return the current student’s persisted profile values. |
| `PUT /api/student/profile` | JSON of confirmed editable profile/education fields only; do not allow role, status, User ID, or password changes. |
| `GET /api/student/bookmarks` | No body; current student’s bookmarks only. |
| `POST /api/student/bookmarks` | JSON `{ "opportunityId": "<UUID>" }`; reject archived opportunities and duplicates. |
| `DELETE /api/student/bookmarks/:opportunityId` | Delete only the current student’s bookmark; 404 if not theirs. |
| `POST /api/student/applications` | **PROPOSED** JSON `{ "opportunityId": "<UUID>", "personalStatement": "<text>" }`; status is server-controlled. Enforce suspended/archive rules, transaction, unique constraint, and duplicate-race handling. |
| `GET /api/student/applications` | Current student’s history only. |
| `GET /api/student/applications/:applicationId` | Owned application only; 404 otherwise. |
| `PATCH /api/student/applications/:applicationId/withdraw` | No status/body override; transition only `submitted` to `withdrawn`, 404 for another student’s application. |
| `GET /api/student/applications/:applicationId/documents` | Owned application’s document metadata only. |
| `POST /api/student/applications/:applicationId/documents` | Multipart field `file`; proposed allowlist PDF/DOC/DOCX, maximum 5 MB, private storage. |
| `DELETE /api/student/applications/:applicationId/documents/:documentId` | Verify student ownership, delete DB record and stored file. |
| `GET /api/student/applications/:applicationId/documents/:documentId/download` | **PROPOSED** ownership-checked download route; confirm stream/response convention. |

## Gate 0 result

Gate 0 is approved. Phase 1 created only Student-owned models/migrations and the development-only auth placeholder; no shared models, model registry, API routes, bootstrap, tests, or frontend files were edited.

The local migration was **not run**: `DB_NAME`, `DB_USER`, and `DB_HOST` are unset, `backend/.env` is absent, and no backend `node_modules` directory is installed. No DB target is configured, so applying migrations would be unsafe.

The development adapter uses `x-demo-student-id`, sets the placeholder `req.user` to `{ id, role: "student" }`, and refuses to load/use this placeholder when `NODE_ENV=production`. It is not real authentication. Verified `User.status` and `Opportunity.status` field names/value mappings are centralized in `studentSharedFieldConfig` in `backend/src/student/shared-adapter.js`.

**Still unresolved for later gates:** approval or alternative for model registration; production DB/model initialization; updates to exact-list shared tests; profile field/type confirmation; application `personalStatement` contract confirmation; real auth replacement; document storage/download details. The current backend route index remains unchanged; registration requires the approval specified for Phase 2.
