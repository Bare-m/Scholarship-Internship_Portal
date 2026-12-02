import { Op } from "sequelize";
import portalContact from "../config/portal.js";
import { createHttpError } from "../utils/httpError.js";
import { startOfUtcDay } from "../utils/deadline.js";

const publicOpportunityAttributes = [
  "id",
  "title",
  "type",
  "organization",
  "description",
  "deadline",
  "status",
];

function publicOpportunityWhere(extraConditions = {}) {
  return {
    status: "published",
    deadline: { [Op.gte]: startOfUtcDay() },
    ...extraConditions,
  };
}

function publicOpportunityQuery(where) {
  return {
    where,
    attributes: publicOpportunityAttributes,
    order: [
      ["deadline", "ASC"],
      ["id", "ASC"],
    ],
  };
}

export async function getPublicOpportunities(
  Opportunity,
  Category,
  filters,
) {
  const where = publicOpportunityWhere();

  if (filters.search) {
    const keyword = `%${filters.search}%`;
    where[Op.or] = [
      { title: { [Op.like]: keyword } },
      { organization: { [Op.like]: keyword } },
      { description: { [Op.like]: keyword } },
    ];
  }
  if (filters.type !== "all") {
    where.type = filters.type;
  }
  if (filters.categoryId !== "all") {
    where.categoryId = filters.categoryId;
  }
  if (filters.status !== "all") {
    where.status = filters.status;
  }

  const { rows, count } = await Opportunity.findAndCountAll({
    ...publicOpportunityQuery(where),
    attributes: [...publicOpportunityAttributes, "categoryId"],
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "name", "slug"],
        where: { isActive: true },
        required: true,
      },
    ],
    distinct: true,
  });

  return {
    opportunities: rows,
    pagination: {
      page: 1,
      pageSize: count,
      totalItems: count,
      totalPages: count > 0 ? 1 : 0,
    },
  };
}

export async function getPublicCategories(Category) {
  return Category.findAll({
    where: { isActive: true },
    attributes: ["id", "name", "slug"],
    order: [["name", "ASC"]],
  });
}

export async function getPublicOpportunityById(Opportunity, id) {
  const opportunity = await Opportunity.findOne({
    where: publicOpportunityWhere({ id }),
    attributes: [
      ...publicOpportunityAttributes,
      "eligibility",
      "requirements",
      "benefits",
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

export async function getFeaturedOpportunities(Opportunity) {
  return Opportunity.findAll(
    publicOpportunityQuery(publicOpportunityWhere({ isFeatured: true })),
  );
}

export function getPortalContact() {
  return { ...portalContact };
}
