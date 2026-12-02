import {
  addFavorite,
  getApplication,
  getApplications,
  getFavorites,
  getProfile,
  removeFavorite,
  submitApplication,
  updateProfile,
  withdrawApplication,
} from "../services/account.service.js";
import {
  validateApplicationCreate,
  validateFavoriteCreate,
  validateProfileUpdate,
  validateUuidParam,
} from "../validators/account.validators.js";

function getModels(request) {
  const { User, Opportunity, Favorite, Application } =
    request.app.locals.models || {};
  if (!User || !Opportunity || !Favorite || !Application) {
    throw new Error("Account models are not initialized");
  }
  return { User, Opportunity, Favorite, Application };
}

export async function profile(request, response) {
  const { User } = getModels(request);
  const user = await getProfile(User, request.user.id);
  return response.status(200).json({ profile: user });
}

export async function updateProfileDetails(request, response) {
  const { User } = getModels(request);
  const updates = validateProfileUpdate(request.body);
  const user = await updateProfile(User, request.user.id, updates);
  return response.status(200).json({ profile: user });
}

export async function favorites(request, response) {
  const { Favorite } = getModels(request);
  const result = await getFavorites(Favorite, request.user.id);
  return response.status(200).json({ favorites: result });
}

export async function createFavorite(request, response) {
  const { Favorite, Opportunity } = getModels(request);
  const { opportunityId } = validateFavoriteCreate(request.body);
  const favorite = await addFavorite(
    Favorite,
    Opportunity,
    request.user.id,
    opportunityId,
  );
  return response.status(201).json({ favorite });
}

export async function deleteFavorite(request, response) {
  const { Favorite } = getModels(request);
  const opportunityId = validateUuidParam(
    request.params.opportunityId,
    "opportunityId",
  );
  await removeFavorite(Favorite, request.user.id, opportunityId);
  return response.status(200).json({ message: "Favorite removed." });
}

export async function applications(request, response) {
  const { Application } = getModels(request);
  const result = await getApplications(Application, request.user.id);
  return response.status(200).json({ applications: result });
}

export async function createApplication(request, response) {
  const { Application, Opportunity } = getModels(request);
  const input = validateApplicationCreate(request.body);
  const application = await submitApplication(
    Application,
    Opportunity,
    request.user.id,
    input,
  );
  return response.status(201).json({ application });
}

export async function applicationDetails(request, response) {
  const { Application } = getModels(request);
  const application = await getApplication(
    Application,
    request.user.id,
    validateUuidParam(request.params.applicationId, "applicationId"),
  );
  return response.status(200).json({ application });
}

export async function withdraw(request, response) {
  const { Application } = getModels(request);
  const application = await withdrawApplication(
    Application,
    request.user.id,
    validateUuidParam(request.params.applicationId, "applicationId"),
  );
  return response.status(200).json({ application });
}
