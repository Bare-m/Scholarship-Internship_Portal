import { createHttpError } from "../utils/httpError.js";
import {
  changeAdminAccountStatus,
  changeAdminOrganizationStatus,
  getAdminApplicationsOverview,
  getAdminDashboard,
  getAdminOpportunity,
  getAdminOrganization,
  listAdminCategories,
  listAdminOpportunities,
  listAdminOrganizations,
  listAdminStudents,
  moderateAdminOpportunity,
} from "../services/admin.service.js";
import {
  validateAccountStatusChange,
  validateAdminOpportunityQuery,
  validateAdminUserQuery,
  validateAdminUuid,
  validateOpportunityModeration,
} from "../validators/admin.validators.js";

function getModels(request) {
  const {
    User,
    Organization,
    Opportunity,
    Category,
    Application,
    AdminAuditLog,
  } = request.app.locals.models || {};
  if (
    !User ||
    !Organization ||
    !Opportunity ||
    !Category ||
    !Application ||
    !AdminAuditLog
  ) {
    throw createHttpError(
      500,
      "ADMIN_UNAVAILABLE",
      "Admin services are unavailable.",
    );
  }
  return {
    User,
    Organization,
    Opportunity,
    Category,
    Application,
    AdminAuditLog,
  };
}

export async function dashboard(request, response) {
  const { User, Opportunity, Application, AdminAuditLog } = getModels(request);
  const result = await getAdminDashboard(
    User,
    Opportunity,
    Application,
    AdminAuditLog,
  );
  return response.status(200).json(result);
}

export async function students(request, response) {
  const { User } = getModels(request);
  const filters = validateAdminUserQuery(request.query, "student");
  const result = await listAdminStudents(User, filters);
  return response.status(200).json(result);
}

export async function updateStudentStatus(request, response) {
  const { User, AdminAuditLog } = getModels(request);
  const result = await changeAdminAccountStatus(
    User,
    AdminAuditLog,
    request.user.id,
    validateAdminUuid(request.params.studentId, "studentId"),
    validateAccountStatusChange(request.body),
    ["student"],
  );
  return response.status(200).json({ user: result });
}

export async function organizations(request, response) {
  const { Organization } = getModels(request);
  const filters = validateAdminUserQuery(request.query, "organization");
  const result = await listAdminOrganizations(Organization, filters);
  return response.status(200).json(result);
}

export async function organizationDetails(request, response) {
  const { Organization, Opportunity } = getModels(request);
  const organization = await getAdminOrganization(
    Organization,
    Opportunity,
    validateAdminUuid(request.params.organizationId, "organizationId"),
  );
  return response.status(200).json({ organization });
}

export async function updateOrganizationStatus(request, response) {
  const { Organization, User, AdminAuditLog } = getModels(request);
  const result = await changeAdminOrganizationStatus(
    Organization,
    User,
    AdminAuditLog,
    request.user.id,
    validateAdminUuid(request.params.organizationId, "organizationId"),
    validateAccountStatusChange(request.body),
  );
  return response.status(200).json({ user: result });
}

export async function opportunities(request, response) {
  const { Opportunity } = getModels(request);
  const filters = validateAdminOpportunityQuery(request.query);
  const result = await listAdminOpportunities(Opportunity, filters);
  return response.status(200).json(result);
}

export async function opportunityDetails(request, response) {
  const { Opportunity } = getModels(request);
  const opportunity = await getAdminOpportunity(
    Opportunity,
    validateAdminUuid(request.params.opportunityId, "opportunityId"),
  );
  return response.status(200).json({ opportunity });
}

export async function moderateOpportunity(request, response) {
  const { Opportunity, AdminAuditLog } = getModels(request);
  const opportunity = await moderateAdminOpportunity(
    Opportunity,
    AdminAuditLog,
    request.user.id,
    validateAdminUuid(request.params.opportunityId, "opportunityId"),
    validateOpportunityModeration(request.body),
  );
  return response.status(200).json({ opportunity });
}

export async function applicationsOverview(request, response) {
  const { Application } = getModels(request);
  const overview = await getAdminApplicationsOverview(Application);
  return response.status(200).json({ applications: overview });
}

export async function categories(request, response) {
  const { Category } = getModels(request);
  const result = await listAdminCategories(Category);
  return response.status(200).json({ categories: result });
}
