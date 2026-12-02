import { Op } from "sequelize";
import { createHttpError } from "../utils/httpError.js";
import { isDeadlinePast, startOfUtcDay } from "../utils/deadline.js";

const opportunityAttributes = [
  "id",
  "title",
  "type",
  "categoryId",
  "organization",
  "description",
  "eligibility",
  "requirements",
  "benefits",
  "deadline",
  "status",
  "isFeatured",
  "createdAt",
  "updatedAt",
];
const applicantAttributes = [
  "id",
  "fullName",
  "email",
  "phone",
  "institution",
  "program",
  "studyLevel",
  "graduationYear",
  "gpa",
];
const applicationTransitions = {
  submitted: ["under_review"],
  under_review: ["approved", "rejected"],
  approved: [],
  rejected: [],
  withdrawn: [],
};
const opportunityTransitions = {
  draft: ["published", "closed", "archived"],
  published: ["draft", "closed", "archived"],
  closed: ["draft", "published", "archived"],
  archived: [],
};

async function findOrganization(Organization, userId) {
  const organization = await Organization.findOne({ where: { userId } });
  if (!organization) {
    throw createHttpError(
      404,
      "ORGANIZATION_PROFILE_NOT_FOUND",
      "Organization profile not found.",
    );
  }
  return organization;
}

function organizationProfileAttributes() {
  return [
    "id",
    "name",
    "description",
    "logoUrl",
    "contactEmail",
    "contactPhone",
    "website",
    "createdAt",
    "updatedAt",
  ];
}

function opportunityInclude({ organizationId, opportunityId } = {}) {
  const where = {};
  if (organizationId) where.organizationId = organizationId;
  if (opportunityId) where.id = opportunityId;
  return {
    association: "opportunity",
    attributes: ["id", "title", "type", "organization", "deadline", "status"],
    where,
    required: true,
  };
}

function applicantInclude() {
  return {
    association: "user",
    attributes: applicantAttributes,
    required: true,
  };
}

export async function getOrganizationProfile(Organization, userId) {
  const organization = await Organization.findOne({
    where: { userId },
    attributes: organizationProfileAttributes(),
    include: [
      {
        association: "user",
        attributes: ["email", "fullName", "status"],
        required: true,
      },
    ],
  });
  if (!organization) {
    throw createHttpError(
      404,
      "ORGANIZATION_PROFILE_NOT_FOUND",
      "Organization profile not found.",
    );
  }
  const profile = organization.get({ plain: true });
  const { user, ...details } = profile;
  return {
    ...details,
    accountEmail: user.email,
    accountContactName: user.fullName,
    accountStatus: user.status,
  };
}

export async function updateOrganizationProfile(
  Organization,
  Opportunity,
  userId,
  updates,
) {
  const transaction = await Organization.sequelize.transaction();
  try {
    const organization = await Organization.findOne({
      where: { userId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!organization) {
      throw createHttpError(
        404,
        "ORGANIZATION_PROFILE_NOT_FOUND",
        "Organization profile not found.",
      );
    }

    await organization.update(updates, { transaction });
    if (updates.name !== undefined) {
      await Opportunity.update(
        { organization: updates.name },
        { where: { organizationId: organization.id }, transaction },
      );
    }
    await transaction.commit();
    return getOrganizationProfile(Organization, userId);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function findOwnedOpportunity(Opportunity, organizationId, opportunityId) {
  const opportunity = await Opportunity.findOne({
    where: { id: opportunityId, organizationId },
    attributes: opportunityAttributes,
    include: [
      {
        association: "category",
        attributes: ["id", "name", "slug"],
        required: true,
      },
    ],
  });
  if (!opportunity) {
    throw createHttpError(
      404,
      "OPPORTUNITY_NOT_FOUND",
      "Opportunity not found.",
    );
  }
  return opportunity;
}

async function validateActiveCategory(Category, categoryId) {
  const category = await Category.findOne({
    where: { id: categoryId, isActive: true },
    attributes: ["id"],
  });
  if (!category) {
    throw createHttpError(
      400,
      "INVALID_OPPORTUNITY_CATEGORY",
      "Choose an active opportunity category.",
    );
  }
}

export async function listOrganizationOpportunities(
  Organization,
  Opportunity,
  userId,
  filters,
) {
  const organization = await findOrganization(Organization, userId);
  const today = startOfUtcDay();
  const where = { organizationId: organization.id };
  if (filters.type !== "all") where.type = filters.type;
  if (filters.status === "expired") {
    where.status = "published";
    where.deadline = { [Op.lt]: today };
  } else if (filters.status !== "all") {
    where.status = filters.status;
  }
  if (filters.search) {
    const keyword = `%${filters.search}%`;
    where[Op.or] = [
      { title: { [Op.like]: keyword } },
      { description: { [Op.like]: keyword } },
    ];
  }

  const { rows, count } = await Opportunity.findAndCountAll({
    where,
    attributes: opportunityAttributes,
    include: [
      {
        association: "category",
        attributes: ["id", "name", "slug"],
        required: true,
      },
    ],
    order: [["updatedAt", "DESC"]],
    limit: filters.pageSize,
    offset: (filters.page - 1) * filters.pageSize,
    distinct: true,
  });
  return {
    opportunities: rows,
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      totalItems: count,
      totalPages: Math.ceil(count / filters.pageSize),
    },
  };
}

export async function getOrganizationOpportunity(
  Organization,
  Opportunity,
  userId,
  opportunityId,
) {
  const organization = await findOrganization(Organization, userId);
  return findOwnedOpportunity(Opportunity, organization.id, opportunityId);
}

export async function createOrganizationOpportunity(
  Organization,
  Opportunity,
  Category,
  userId,
  input,
) {
  const organization = await findOrganization(Organization, userId);
  await validateActiveCategory(Category, input.categoryId);
  if (input.status === "published" && isDeadlinePast(input.deadline)) {
    throw createHttpError(
      400,
      "INVALID_OPPORTUNITY",
      "Published opportunities need a deadline today or later.",
    );
  }
  const opportunity = await Opportunity.create({
    ...input,
    status: input.status || "draft",
    organization: organization.name,
    organizationId: organization.id,
    isFeatured: false,
  });
  return opportunity;
}

export async function updateOrganizationOpportunity(
  Organization,
  Opportunity,
  Category,
  userId,
  opportunityId,
  updates,
) {
  const organization = await findOrganization(Organization, userId);
  const opportunity = await findOwnedOpportunity(
    Opportunity,
    organization.id,
    opportunityId,
  );
  if (updates.categoryId !== undefined) {
    await validateActiveCategory(Category, updates.categoryId);
  }
  await opportunity.update(updates);
  return opportunity;
}

export async function changeOrganizationOpportunityStatus(
  Organization,
  Opportunity,
  userId,
  opportunityId,
  status,
) {
  const organization = await findOrganization(Organization, userId);
  const opportunity = await findOwnedOpportunity(
    Opportunity,
    organization.id,
    opportunityId,
  );
  if (status === opportunity.status) return opportunity;
  if (!opportunityTransitions[opportunity.status]?.includes(status)) {
    throw createHttpError(
      409,
      "INVALID_OPPORTUNITY_TRANSITION",
      `An opportunity cannot move from ${opportunity.status} to ${status}.`,
    );
  }
  if (status === "published" && isDeadlinePast(opportunity.deadline)) {
    throw createHttpError(
      409,
      "OPPORTUNITY_DEADLINE_PASSED",
      "An opportunity with a past deadline cannot be published.",
    );
  }
  await opportunity.update({ status });
  return opportunity;
}

export async function getOrganizationDashboard(
  Organization,
  Opportunity,
  Application,
  userId,
) {
  const organization = await findOrganization(Organization, userId);
  const today = startOfUtcDay();
  const owned = { organizationId: organization.id };
  const ownedOpportunityJoin = opportunityInclude({
    organizationId: organization.id,
  });
  const [
    totalOpportunities,
    publishedOpportunities,
    draftOpportunities,
    closedOrExpiredOpportunities,
    totalApplications,
    recentApplications,
  ] = await Promise.all([
    Opportunity.count({ where: owned }),
    Opportunity.count({
      where: { ...owned, status: "published", deadline: { [Op.gte]: today } },
    }),
    Opportunity.count({ where: { ...owned, status: "draft" } }),
    Opportunity.count({
      where: {
        ...owned,
        [Op.or]: [
          { status: "closed" },
          { status: "published", deadline: { [Op.lt]: today } },
        ],
      },
    }),
    Application.count({ include: [ownedOpportunityJoin], distinct: true }),
    Application.findAll({
      include: [ownedOpportunityJoin, applicantInclude()],
      order: [["submittedAt", "DESC"]],
      limit: 5,
    }),
  ]);
  return {
    stats: {
      totalOpportunities,
      publishedOpportunities,
      draftOpportunities,
      closedOrExpiredOpportunities,
      totalApplications,
    },
    recentApplications,
  };
}

export async function listOrganizationApplications(
  Organization,
  Application,
  userId,
  filters,
) {
  const organization = await findOrganization(Organization, userId);
  const where = {};
  if (filters.status !== "all") where.status = filters.status;
  const opportunityWhere = { organizationId: organization.id };
  if (filters.opportunityId) opportunityWhere.id = filters.opportunityId;

  const { rows, count } = await Application.findAndCountAll({
    where,
    include: [
      opportunityInclude({
        organizationId: opportunityWhere.organizationId,
        opportunityId: opportunityWhere.id,
      }),
      applicantInclude(),
    ],
    order: [["submittedAt", "DESC"]],
    limit: filters.pageSize,
    offset: (filters.page - 1) * filters.pageSize,
    distinct: true,
  });
  return {
    applications: rows,
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      totalItems: count,
      totalPages: Math.ceil(count / filters.pageSize),
    },
  };
}

async function findOwnedApplication(Application, organizationId, applicationId) {
  const application = await Application.findOne({
    where: { id: applicationId },
    include: [
      opportunityInclude({ organizationId }),
      applicantInclude(),
    ],
  });
  if (!application) {
    throw createHttpError(
      404,
      "APPLICATION_NOT_FOUND",
      "Application not found.",
    );
  }
  return application;
}

export async function getOrganizationApplication(
  Organization,
  Application,
  userId,
  applicationId,
) {
  const organization = await findOrganization(Organization, userId);
  return findOwnedApplication(Application, organization.id, applicationId);
}

export async function decideOrganizationApplication(
  Organization,
  Application,
  userId,
  applicationId,
  decision,
) {
  const organization = await findOrganization(Organization, userId);
  const application = await findOwnedApplication(
    Application,
    organization.id,
    applicationId,
  );
  if (!applicationTransitions[application.status]?.includes(decision.status)) {
    throw createHttpError(
      409,
      "INVALID_APPLICATION_TRANSITION",
      `An application cannot move from ${application.status} to ${decision.status}.`,
    );
  }
  await application.update({
    status: decision.status,
    decisionReason: decision.status === "rejected" ? decision.decisionReason : null,
  });
  return application;
}
