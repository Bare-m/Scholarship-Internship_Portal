import assert from "node:assert/strict";
import test from "node:test";
import {
  createOrganizationOpportunity,
  changeOrganizationOpportunityStatus,
  decideOrganizationApplication,
  getOrganizationApplication,
  getOrganizationOpportunity,
  listOrganizationApplications,
  updateOrganizationOpportunity,
} from "../src/services/organization.service.js";

const userId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0001";
const organizationId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0002";
const opportunityId = "2f1e9a80-2b47-4c9e-8e33-28b3010d0003";

function organizationModel() {
  return {
    async findOne({ where }) {
      assert.deepEqual(where, { userId });
      return { id: organizationId, name: "Example Organization" };
    },
  };
}

test("organization opportunity creation binds the authenticated owner's profile", async () => {
  let created;
  const Organization = organizationModel();
  const Category = {
    async findOne({ where }) {
      assert.deepEqual(where, {
        id: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
        isActive: true,
      });
      return { id: where.id };
    },
  };
  const Opportunity = {
    async create(values) {
      created = values;
      return values;
    },
  };
  const input = {
    title: "Future Scholars Award",
    type: "scholarship",
    categoryId: "2f1e9a80-2b47-4c9e-8e33-28b3010d0004",
    description: "An award for students.",
    eligibility: "Enrolled students.",
    requirements: ["Transcript"],
    benefits: ["Tuition support"],
    deadline: new Date(Date.now() + 86400000),
    status: "draft",
  };

  await createOrganizationOpportunity(
    Organization,
    Opportunity,
    Category,
    userId,
    input,
  );

  assert.equal(created.organizationId, organizationId);
  assert.equal(created.organization, "Example Organization");
  assert.equal(created.isFeatured, false);
  assert.equal(created.status, "draft");
  assert.equal("userId" in created, false);
});

test("organizations can publish through the deadline date, but not after it", async () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  async function publish(deadline) {
    const opportunity = {
      status: "draft",
      deadline,
      async update(values) {
        Object.assign(this, values);
        return this;
      },
    };
    const Opportunity = {
      async findOne() {
        return opportunity;
      },
    };

    await changeOrganizationOpportunityStatus(
      organizationModel(),
      Opportunity,
      userId,
      opportunityId,
      "published",
    );
    return opportunity;
  }

  const todayOpportunity = await publish(today);
  assert.equal(todayOpportunity.status, "published");

  const yesterday = new Date(today.getTime() - 86_400_000);
  await assert.rejects(
    publish(yesterday),
    (error) => error.publicCode === "OPPORTUNITY_DEADLINE_PASSED",
  );
});

test("organization opportunity lookup scopes the database query to its owner", async () => {
  let query;
  const Opportunity = {
    async findOne(options) {
      query = options;
      return null;
    },
  };

  await assert.rejects(
    getOrganizationOpportunity(
      organizationModel(),
      Opportunity,
      userId,
      opportunityId,
    ),
    (error) => error.statusCode === 404,
  );
  assert.deepEqual(query.where, { id: opportunityId, organizationId });
});

test("organization can edit an opportunity through an owner-scoped lookup", async () => {
  let query;
  let update;
  const opportunity = {
    async update(values) {
      update = values;
      return this;
    },
  };
  const Opportunity = {
    async findOne(options) {
      query = options;
      return opportunity;
    },
  };
  const Category = {
    async findOne({ where }) {
      assert.equal(where.isActive, true);
      return { id: where.id };
    },
  };

  await updateOrganizationOpportunity(
    organizationModel(),
    Opportunity,
    Category,
    userId,
    opportunityId,
    { title: "Updated opportunity", categoryId: "active-category-id" },
  );

  assert.deepEqual(query.where, { id: opportunityId, organizationId });
  assert.deepEqual(update, {
    title: "Updated opportunity",
    categoryId: "active-category-id",
  });
});

test("organization application queries scope opportunity ownership and hide sensitive applicant fields", async () => {
  let query;
  const Application = {
    async findAndCountAll(options) {
      query = options;
      return { rows: [], count: 0 };
    },
  };

  await listOrganizationApplications(
    organizationModel(),
    Application,
    userId,
    { status: "all", page: 1, pageSize: 10, opportunityId: "" },
  );

  const opportunityJoin = query.include.find(
    ({ association }) => association === "opportunity",
  );
  const applicantJoin = query.include.find(
    ({ association }) => association === "user",
  );
  assert.equal(opportunityJoin.where.organizationId, organizationId);
  assert.equal(opportunityJoin.required, true);
  assert.equal(applicantJoin.required, true);
  assert.ok(applicantJoin.attributes.includes("email"));
  assert.ok(!applicantJoin.attributes.includes("passwordHash"));
  assert.ok(!applicantJoin.attributes.includes("dateOfBirth"));
});

test("organization cannot retrieve an application for another organization's opportunity", async () => {
  let query;
  const Application = {
    async findOne(options) {
      query = options;
      return null;
    },
  };

  await assert.rejects(
    getOrganizationApplication(
      organizationModel(),
      Application,
      userId,
      "2f1e9a80-2b47-4c9e-8e33-28b3010d0006",
    ),
    (error) => error.statusCode === 404,
  );
  const opportunityJoin = query.include.find(
    ({ association }) => association === "opportunity",
  );
  assert.equal(opportunityJoin.where.organizationId, organizationId);
  assert.equal(opportunityJoin.required, true);
});

test("organization decision rejects applications with required reason and valid transition", async () => {
  let query;
  let updated;
  const application = {
    status: "under_review",
    async update(values) {
      updated = values;
      Object.assign(this, values);
      return this;
    },
  };
  const Application = {
    async findOne(options) {
      query = options;
      return application;
    },
  };

  await decideOrganizationApplication(
    organizationModel(),
    Application,
    userId,
    "2f1e9a80-2b47-4c9e-8e33-28b3010d0005",
    { status: "rejected", decisionReason: "Eligibility requirements not met." },
  );

  const opportunityJoin = query.include.find(
    ({ association }) => association === "opportunity",
  );
  assert.equal(opportunityJoin.where.organizationId, organizationId);
  assert.equal(updated.status, "rejected");
  assert.equal(updated.decisionReason, "Eligibility requirements not met.");
});
