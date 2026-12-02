import { Op } from "sequelize";
import { createHttpError } from "../utils/httpError.js";
import { startOfUtcDay } from "../utils/deadline.js";

const safeUserAttributes = [
  "id",
  "fullName",
  "email",
  "role",
  "status",
  "institution",
  "program",
  "studyLevel",
  "graduationYear",
  "createdAt",
];
const publicOpportunityAttributes = [
  "id",
  "title",
  "type",
  "categoryId",
  "organization",
  "organizationId",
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
const applicationStatuses = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "withdrawn",
];

function pagination(page, pageSize, totalItems) {
  return {
    page,
    pageSize,
    totalItems,
    totalPages: Math.ceil(totalItems / pageSize),
  };
}

function safeUser(user) {
  const data = typeof user.get === "function" ? user.get({ plain: true }) : user;
  return Object.fromEntries(
    safeUserAttributes
      .filter((attribute) => data[attribute] !== undefined)
      .map((attribute) => [attribute, data[attribute]]),
  );
}

async function writeAuditLog(
  AdminAuditLog,
  transaction,
  { actorUserId, action, entityType, targetId, previousStatus, newStatus, reason },
) {
  await AdminAuditLog.create(
    {
      actorUserId,
      action,
      entityType,
      targetId,
      previousStatus,
      newStatus,
      reason,
    },
    { transaction },
  );
}

export async function getAdminDashboard(
  User,
  Opportunity,
  Application,
  AdminAuditLog,
) {
  const today = startOfUtcDay();
  const [
    totalStudents,
    totalOrganizations,
    totalOpportunities,
    publishedOpportunities,
    draftOpportunities,
    closedOrExpiredOpportunities,
    totalApplications,
    applicationsByStatus,
    adminActivities,
    recentStudents,
    recentOrganizations,
    recentOpportunities,
    recentApplications,
  ] = await Promise.all([
    User.count({ where: { role: "student" } }),
    User.count({ where: { role: "organization" } }),
    Opportunity.count(),
    Opportunity.count({
      where: { status: "published", deadline: { [Op.gte]: today } },
    }),
    Opportunity.count({ where: { status: "draft" } }),
    Opportunity.count({
      where: {
        [Op.or]: [
          { status: "closed" },
          { status: "published", deadline: { [Op.lt]: today } },
        ],
      },
    }),
    Application.count(),
    Promise.all(
      applicationStatuses.map(async (status) => [
        status,
        await Application.count({ where: { status } }),
      ]),
    ),
    AdminAuditLog.findAll({
      attributes: [
        "id",
        "action",
        "entityType",
        "targetId",
        "previousStatus",
        "newStatus",
        "reason",
        "createdAt",
      ],
      include: [
        {
          association: "actor",
          attributes: ["id", "fullName"],
          required: true,
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: 8,
    }),
    User.findAll({
      where: { role: "student" },
      attributes: ["id", "fullName", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 5,
    }),
    User.findAll({
      where: { role: "organization" },
      attributes: ["id", "fullName", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 5,
    }),
    Opportunity.findAll({
      attributes: ["id", "title", "organization", "createdAt"],
      order: [["createdAt", "DESC"]],
      limit: 5,
    }),
    Application.findAll({
      attributes: ["id", "submittedAt"],
      include: [
        {
          association: "opportunity",
          attributes: ["title", "organization"],
          required: true,
        },
      ],
      order: [["submittedAt", "DESC"]],
      limit: 5,
    }),
  ]);

  const recentActivities = [
    ...adminActivities.map((activity) => {
      const event = activity.get({ plain: true });
      return {
        id: `admin-${event.id}`,
        description: `${event.actor.fullName} ${event.action.replaceAll("_", " ")} for ${event.entityType}`,
        createdAt: event.createdAt,
        reason: event.reason,
        previousStatus: event.previousStatus,
        newStatus: event.newStatus,
      };
    }),
    ...recentStudents.map((student) => ({
      id: `student-${student.id}`,
      description: `${student.fullName} registered as a student`,
      createdAt: student.createdAt,
    })),
    ...recentOrganizations.map((organization) => ({
      id: `organization-${organization.id}`,
      description: `${organization.fullName} registered as an organization`,
      createdAt: organization.createdAt,
    })),
    ...recentOpportunities.map((opportunity) => ({
      id: `opportunity-${opportunity.id}`,
      description: `${opportunity.organization} created ${opportunity.title}`,
      createdAt: opportunity.createdAt,
    })),
    ...recentApplications.map((application) => {
      const data =
        typeof application.get === "function"
          ? application.get({ plain: true })
          : application;
      return {
        id: `application-${data.id}`,
        description: `An application was submitted for ${data.opportunity.title}`,
        createdAt: data.submittedAt,
      };
    }),
  ]
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() -
        new Date(left.createdAt).getTime(),
    )
    .slice(0, 8);

  return {
    stats: {
      totalStudents,
      totalOrganizations,
      totalOpportunities,
      publishedOpportunities,
      draftOpportunities,
      closedOrExpiredOpportunities,
      totalApplications,
    },
    applicationsByStatus: Object.fromEntries(applicationsByStatus),
    recentActivities,
  };
}

export async function listAdminStudents(User, filters) {
  const where = { role: "student" };
  if (filters.status !== "all") where.status = filters.status;
  if (filters.search) {
    const search = `%${filters.search}%`;
    where[Op.or] = [
      { fullName: { [Op.like]: search } },
      { email: { [Op.like]: search } },
      { institution: { [Op.like]: search } },
      { program: { [Op.like]: search } },
    ];
  }
  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: safeUserAttributes,
    order: [["createdAt", "DESC"]],
    limit: filters.pageSize,
    offset: (filters.page - 1) * filters.pageSize,
  });
  return {
    students: rows,
    pagination: pagination(filters.page, filters.pageSize, count),
  };
}

export async function listAdminOrganizations(Organization, filters) {
  const where = { userId: { [Op.ne]: null } };
  if (filters.search) {
    const search = `%${filters.search}%`;
    where[Op.or] = [
      { name: { [Op.like]: search } },
      { contactEmail: { [Op.like]: search } },
    ];
  }
  const userWhere = { role: "organization" };
  if (filters.status !== "all") userWhere.status = filters.status;
  const { rows, count } = await Organization.findAndCountAll({
    where,
    attributes: [
      "id",
      "name",
      "description",
      "logoUrl",
      "contactEmail",
      "contactPhone",
      "website",
      "createdAt",
      "updatedAt",
    ],
    include: [
      {
        association: "user",
        attributes: ["id", "fullName", "email", "status", "createdAt"],
        where: userWhere,
        required: true,
      },
    ],
    order: [["createdAt", "DESC"]],
    limit: filters.pageSize,
    offset: (filters.page - 1) * filters.pageSize,
    distinct: true,
  });
  return {
    organizations: rows,
    pagination: pagination(filters.page, filters.pageSize, count),
  };
}

export async function getAdminOrganization(Organization, Opportunity, organizationId) {
  const organization = await Organization.findOne({
    where: { id: organizationId, userId: { [Op.ne]: null } },
    attributes: [
      "id",
      "name",
      "description",
      "logoUrl",
      "contactEmail",
      "contactPhone",
      "website",
      "createdAt",
      "updatedAt",
    ],
    include: [
      {
        association: "user",
        attributes: ["id", "fullName", "email", "status", "createdAt"],
        where: { role: "organization" },
        required: true,
      },
      {
        association: "opportunities",
        attributes: publicOpportunityAttributes,
        include: [
          { association: "category", attributes: ["id", "name", "slug"] },
        ],
        required: false,
        separate: true,
        order: [["updatedAt", "DESC"]],
      },
    ],
  });
  if (!organization) {
    throw createHttpError(
      404,
      "ORGANIZATION_NOT_FOUND",
      "Organization account not found.",
    );
  }
  return organization;
}

export async function listAdminOpportunities(Opportunity, filters) {
  const where = {};
  if (filters.type !== "all") where.type = filters.type;
  if (filters.status === "expired") {
    where.status = "published";
    where.deadline = { [Op.lt]: startOfUtcDay() };
  } else if (filters.status !== "all") {
    where.status = filters.status;
  }
  if (filters.search) {
    const search = `%${filters.search}%`;
    where[Op.or] = [
      { title: { [Op.like]: search } },
      { description: { [Op.like]: search } },
      { organization: { [Op.like]: search } },
    ];
  }
  if (filters.organization) {
    where.organization = { [Op.like]: `%${filters.organization}%` };
  }
  const { rows, count } = await Opportunity.findAndCountAll({
    where,
    attributes: publicOpportunityAttributes,
    include: [
      {
        association: "category",
        attributes: ["id", "name", "slug"],
        required: true,
      },
      {
        association: "organizationProfile",
        attributes: ["id", "name"],
        include: [
          {
            association: "user",
            attributes: ["id", "status"],
            required: false,
          },
        ],
        required: false,
      },
    ],
    order: [["updatedAt", "DESC"]],
    limit: filters.pageSize,
    offset: (filters.page - 1) * filters.pageSize,
    distinct: true,
  });
  return {
    opportunities: rows,
    pagination: pagination(filters.page, filters.pageSize, count),
  };
}

export async function getAdminOpportunity(Opportunity, opportunityId) {
  const opportunity = await Opportunity.findByPk(opportunityId, {
    attributes: publicOpportunityAttributes,
    include: [
      {
        association: "category",
        attributes: ["id", "name", "slug"],
        required: true,
      },
      {
        association: "organizationProfile",
        attributes: ["id", "name"],
        include: [
          {
            association: "user",
            attributes: ["id", "status"],
            required: false,
          },
        ],
        required: false,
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

export async function changeAdminAccountStatus(
  User,
  AdminAuditLog,
  adminUserId,
  targetUserId,
  { status, reason },
  permittedRoles,
) {
  const transaction = await User.sequelize.transaction();
  try {
    const user = await User.findByPk(targetUserId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (
      !user ||
      user.id === adminUserId ||
      !permittedRoles.includes(user.role)
    ) {
      throw createHttpError(404, "USER_NOT_FOUND", "Account not found.");
    }

    const previousStatus = user.status;
    if (previousStatus === status) {
      await transaction.commit();
      return safeUser(user);
    }
    await user.update({ status }, { transaction });
    await writeAuditLog(AdminAuditLog, transaction, {
      actorUserId: adminUserId,
      action: "account_status_changed",
      entityType: "user",
      targetId: user.id,
      previousStatus,
      newStatus: status,
      reason,
    });
    await transaction.commit();
    return safeUser(user);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

export async function changeAdminOrganizationStatus(
  Organization,
  User,
  AdminAuditLog,
  adminUserId,
  organizationId,
  decision,
) {
  const organization = await Organization.findOne({
    where: { id: organizationId, userId: { [Op.ne]: null } },
    attributes: ["id", "userId"],
  });
  if (!organization) {
    throw createHttpError(
      404,
      "ORGANIZATION_NOT_FOUND",
      "Organization account not found.",
    );
  }
  return changeAdminAccountStatus(
    User,
    AdminAuditLog,
    adminUserId,
    organization.userId,
    decision,
    ["organization"],
  );
}

export async function moderateAdminOpportunity(
  Opportunity,
  AdminAuditLog,
  adminUserId,
  opportunityId,
  { status, reason },
) {
  const transaction = await Opportunity.sequelize.transaction();
  try {
    const opportunity = await Opportunity.findByPk(opportunityId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!opportunity) {
      throw createHttpError(
        404,
        "OPPORTUNITY_NOT_FOUND",
        "Opportunity not found.",
      );
    }
    if (opportunity.status === "archived") {
      throw createHttpError(
        409,
        "OPPORTUNITY_ALREADY_ARCHIVED",
        "Archived opportunities cannot be changed by this moderation action.",
      );
    }
    const previousStatus = opportunity.status;
    if (previousStatus === status) {
      await transaction.commit();
      return opportunity;
    }
    await opportunity.update({ status }, { transaction });
    await writeAuditLog(AdminAuditLog, transaction, {
      actorUserId: adminUserId,
      action: "opportunity_moderated",
      entityType: "opportunity",
      targetId: opportunity.id,
      previousStatus,
      newStatus: status,
      reason,
    });
    await transaction.commit();
    return opportunity;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

export async function getAdminApplicationsOverview(Application) {
  const counts = await Promise.all(
    applicationStatuses.map(async (status) => [
      status,
      await Application.count({ where: { status } }),
    ]),
  );
  return {
    total: counts.reduce((total, [, count]) => total + count, 0),
    byStatus: Object.fromEntries(counts),
  };
}

export async function listAdminCategories(Category) {
  return Category.findAll({
    attributes: ["id", "name", "slug", "description", "isActive"],
    order: [["name", "ASC"]],
  });
}
