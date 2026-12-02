import { validateUuidParam } from "../validators/account.validators.js";
import {
  validateApplicationDecision,
  validateApplicationQuery,
  validateOpportunityCreate,
  validateOpportunityQuery,
  validateOpportunityStatus,
  validateOpportunityUpdate,
  validateOrganizationProfileUpdate,
} from "../validators/organization.validators.js";
import {
  changeOrganizationOpportunityStatus,
  createOrganizationOpportunity,
  decideOrganizationApplication,
  getOrganizationApplication,
  getOrganizationDashboard,
  getOrganizationOpportunity,
  getOrganizationProfile,
  listOrganizationApplications,
  listOrganizationOpportunities,
  updateOrganizationOpportunity,
  updateOrganizationProfile,
} from "../services/organization.service.js";

function getModels(request) {
  const { Organization, Opportunity, Category, Application } =
    request.app.locals.models || {};
  if (!Organization || !Opportunity || !Category || !Application) {
    throw new Error("Organization models are not initialized");
  }
  return { Organization, Opportunity, Category, Application };
}

export async function profile(request, response) {
  const { Organization } = getModels(request);
  const organization = await getOrganizationProfile(
    Organization,
    request.user.id,
  );
  return response.status(200).json({ organization });
}

export async function updateProfile(request, response) {
  const { Organization, Opportunity } = getModels(request);
  const updates = validateOrganizationProfileUpdate(request.body);
  const organization = await updateOrganizationProfile(
    Organization,
    Opportunity,
    request.user.id,
    updates,
  );
  return response.status(200).json({ organization });
}

export async function dashboard(request, response) {
  const { Organization, Opportunity, Application } = getModels(request);
  const result = await getOrganizationDashboard(
    Organization,
    Opportunity,
    Application,
    request.user.id,
  );
  return response.status(200).json(result);
}

export async function opportunities(request, response) {
  const { Organization, Opportunity } = getModels(request);
  const filters = validateOpportunityQuery(request.query);
  const result = await listOrganizationOpportunities(
    Organization,
    Opportunity,
    request.user.id,
    filters,
  );
  return response.status(200).json(result);
}

export async function createOpportunity(request, response) {
  const { Organization, Opportunity, Category } = getModels(request);
  const input = validateOpportunityCreate(request.body);
  const opportunity = await createOrganizationOpportunity(
    Organization,
    Opportunity,
    Category,
    request.user.id,
    input,
  );
  return response.status(201).json({ opportunity });
}

export async function opportunityDetails(request, response) {
  const { Organization, Opportunity } = getModels(request);
  const opportunity = await getOrganizationOpportunity(
    Organization,
    Opportunity,
    request.user.id,
    validateUuidParam(request.params.opportunityId, "opportunityId"),
  );
  return response.status(200).json({ opportunity });
}

export async function updateOpportunity(request, response) {
  const { Organization, Opportunity, Category } = getModels(request);
  const updates = validateOpportunityUpdate(request.body);
  const opportunity = await updateOrganizationOpportunity(
    Organization,
    Opportunity,
    Category,
    request.user.id,
    validateUuidParam(request.params.opportunityId, "opportunityId"),
    updates,
  );
  return response.status(200).json({ opportunity });
}

export async function updateOpportunityStatus(request, response) {
  const { Organization, Opportunity } = getModels(request);
  const status = validateOpportunityStatus(request.body);
  const opportunity = await changeOrganizationOpportunityStatus(
    Organization,
    Opportunity,
    request.user.id,
    validateUuidParam(request.params.opportunityId, "opportunityId"),
    status,
  );
  return response.status(200).json({ opportunity });
}

export async function applications(request, response) {
  const { Organization, Application } = getModels(request);
  const filters = validateApplicationQuery(request.query);
  const result = await listOrganizationApplications(
    Organization,
    Application,
    request.user.id,
    filters,
  );
  return response.status(200).json(result);
}

export async function applicationDetails(request, response) {
  const { Organization, Application } = getModels(request);
  const application = await getOrganizationApplication(
    Organization,
    Application,
    request.user.id,
    validateUuidParam(request.params.applicationId, "applicationId"),
  );
  return response.status(200).json({ application });
}

export async function updateApplicationStatus(request, response) {
  const { Organization, Application } = getModels(request);
  const decision = validateApplicationDecision(request.body);
  const application = await decideOrganizationApplication(
    Organization,
    Application,
    request.user.id,
    validateUuidParam(request.params.applicationId, "applicationId"),
    decision,
  );
  return response.status(200).json({ application });
}
