import assert from "node:assert/strict";
import test from "node:test";
import {
  validateAccountStatusChange,
  validateAdminOpportunityQuery,
  validateAdminUserQuery,
  validateOpportunityModeration,
} from "../src/validators/admin.validators.js";

test("Admin user filters accept supported roles and account statuses only", () => {
  assert.deepEqual(
    validateAdminUserQuery(
      { search: "  foundation  ", status: "suspended", page: "2" },
      "organization",
    ),
    {
      search: "foundation",
      status: "suspended",
      role: "organization",
      page: 2,
      pageSize: 20,
    },
  );
  assert.throws(
    () => validateAdminUserQuery({ status: "pending" }, "student"),
    { publicCode: "INVALID_ADMIN_QUERY" },
  );
});

test("Admin opportunity filters validate type, status, and bounded search input", () => {
  assert.deepEqual(
    validateAdminOpportunityQuery({
      search: "scholarship",
      organization: "Education",
      type: "scholarship",
      status: "expired",
    }),
    {
      search: "scholarship",
      organization: "Education",
      type: "scholarship",
      status: "expired",
      page: 1,
      pageSize: 20,
    },
  );
  assert.throws(
    () => validateAdminOpportunityQuery({ type: "all; DROP TABLE users" }),
    { publicCode: "INVALID_ADMIN_QUERY" },
  );
});

test("Admin account changes require only an allowed status and a reason", () => {
  assert.deepEqual(
    validateAccountStatusChange({
      status: "suspended",
      reason: "Confirmed policy violation.",
    }),
    { status: "suspended", reason: "Confirmed policy violation." },
  );
  assert.throws(
    () => validateAccountStatusChange({ status: "pending", reason: "Review." }),
    { publicCode: "INVALID_ADMIN_ACTION" },
  );
  assert.throws(
    () =>
      validateAccountStatusChange({
        status: "active",
        reason: "Review.",
        role: "admin",
      }),
    { publicCode: "INVALID_ADMIN_ACTION" },
  );
});

test("Admin moderation only closes or archives and requires a reason", () => {
  assert.deepEqual(
    validateOpportunityModeration({
      status: "archived",
      reason: "The listing contains prohibited material.",
    }),
    {
      status: "archived",
      reason: "The listing contains prohibited material.",
    },
  );
  assert.throws(
    () =>
      validateOpportunityModeration({
        status: "deleted",
        reason: "Remove content.",
      }),
    { publicCode: "INVALID_ADMIN_ACTION" },
  );
  assert.throws(
    () => validateOpportunityModeration({ status: "closed", reason: " " }),
    { publicCode: "INVALID_ADMIN_ACTION" },
  );
});
