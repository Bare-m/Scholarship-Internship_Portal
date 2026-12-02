import {
  getFeaturedOpportunities,
  getPublicCategories,
  getPublicOpportunityById,
  getPublicOpportunities,
  getPortalContact,
} from "../services/guest.service.js";
import { validateOpportunityQuery } from "../validators/guest.validators.js";

function toPublicOpportunity(opportunity) {
  return {
    id: opportunity.id,
    title: opportunity.title,
    type: opportunity.type,
    organization: opportunity.organization,
    description: opportunity.description,
    deadline: opportunity.deadline,
    status: opportunity.status,
    ...(opportunity.category
      ? {
          category: {
            id: opportunity.category.id,
            name: opportunity.category.name,
            slug: opportunity.category.slug,
          },
        }
      : {}),
  };
}

export async function getFeatured(request, response) {
  const Opportunity = request.app.locals.models?.Opportunity;
  if (!Opportunity) {
    throw new Error("Opportunity model is not initialized");
  }

  const featured = await getFeaturedOpportunities(Opportunity);
  return response.status(200).json({
    scholarships: featured
      .filter((opportunity) => opportunity.type === "scholarship")
      .map(toPublicOpportunity),
    internships: featured
      .filter((opportunity) => opportunity.type === "internship")
      .map(toPublicOpportunity),
  });
}

export async function getOpportunities(request, response) {
  const { Opportunity, Category } = request.app.locals.models || {};
  if (!Opportunity || !Category) {
    throw new Error("Opportunity models are not initialized");
  }

  const filters = validateOpportunityQuery(request.query);
  const result = await getPublicOpportunities(Opportunity, Category, filters);
  return response.status(200).json({
    opportunities: result.opportunities.map(toPublicOpportunity),
    pagination: result.pagination,
  });
}

export async function getCategories(request, response) {
  const Category = request.app.locals.models?.Category;
  if (!Category) {
    throw new Error("Category model is not initialized");
  }

  const categories = await getPublicCategories(Category);
  return response.status(200).json({
    categories: categories.map(({ id, name, slug }) => ({ id, name, slug })),
  });
}

export async function getOpportunityDetails(request, response) {
  const Opportunity = request.app.locals.models?.Opportunity;
  if (!Opportunity) {
    throw new Error("Opportunity model is not initialized");
  }

  const opportunity = await getPublicOpportunityById(
    Opportunity,
    request.params.id,
  );
  return response.status(200).json({
    opportunity: {
      ...toPublicOpportunity(opportunity),
      eligibility: opportunity.eligibility,
      requirements: opportunity.requirements,
      benefits: opportunity.benefits,
    },
  });
}

export function getContact(_request, response) {
  const contact = getPortalContact();
  return response.status(200).json({ contact });
}
