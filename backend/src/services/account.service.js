import { Op } from "sequelize";
import { createHttpError } from "../utils/httpError.js";
import { startOfUtcDay } from "../utils/deadline.js";

const profileAttributes = [
  "id",
  "fullName",
  "email",
  "role",
  "status",
  "phone",
  "dateOfBirth",
  "location",
  "institution",
  "program",
  "studyLevel",
  "graduationYear",
  "gpa",
  "bio",
  "createdAt",
];
const opportunityAttributes = [
  "id",
  "title",
  "type",
  "organization",
  "description",
  "deadline",
  "status",
];

export async function getProfile(User, userId) {
  const user = await User.findByPk(userId, { attributes: profileAttributes });
  if (!user) {
    throw createHttpError(404, "PROFILE_NOT_FOUND", "Profile not found.");
  }
  return user;
}

export async function updateProfile(User, userId, updates) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError(404, "PROFILE_NOT_FOUND", "Profile not found.");
  }
  await user.update(updates);
  return getProfile(User, userId);
}

export async function getFavorites(Favorite, userId) {
  return Favorite.findAll({
    where: { userId },
    attributes: ["id", "opportunityId", "createdAt"],
    include: [
      {
        association: "opportunity",
        attributes: opportunityAttributes,
      },
    ],
    order: [["createdAt", "DESC"]],
  });
}

async function findAvailableOpportunity(Opportunity, opportunityId) {
  const opportunity = await Opportunity.findOne({
    where: {
      id: opportunityId,
      status: "published",
      deadline: { [Op.gte]: startOfUtcDay() },
    },
    attributes: opportunityAttributes,
  });
  if (!opportunity) {
    throw createHttpError(
      404,
      "OPPORTUNITY_NOT_FOUND",
      "Opportunity not found or no longer available.",
    );
  }
  return opportunity;
}

export async function addFavorite(Favorite, Opportunity, userId, opportunityId) {
  const opportunity = await findAvailableOpportunity(Opportunity, opportunityId);
  const existing = await Favorite.findOne({
    where: { userId, opportunityId },
  });
  if (existing) {
    throw createHttpError(
      409,
      "ALREADY_FAVORITED",
      "This opportunity is already in your favorites.",
    );
  }

  let favorite;
  try {
    favorite = await Favorite.create({ userId, opportunityId });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      throw createHttpError(
        409,
        "ALREADY_FAVORITED",
        "This opportunity is already in your favorites.",
      );
    }
    throw error;
  }
  return { id: favorite.id, opportunityId, createdAt: favorite.createdAt, opportunity };
}

export async function removeFavorite(Favorite, userId, opportunityId) {
  const removed = await Favorite.destroy({ where: { userId, opportunityId } });
  if (!removed) {
    throw createHttpError(
      404,
      "FAVORITE_NOT_FOUND",
      "This opportunity is not in your favorites.",
    );
  }
}

export async function getApplications(Application, userId) {
  return Application.findAll({
    where: { userId },
    attributes: [
      "id",
      "opportunityId",
      "status",
      "personalStatement",
      "decisionReason",
      "submittedAt",
      "createdAt",
      "updatedAt",
    ],
    include: [
      {
        association: "opportunity",
        attributes: opportunityAttributes,
      },
    ],
    order: [["submittedAt", "DESC"]],
  });
}

export async function getApplication(Application, userId, applicationId) {
  const application = await Application.findOne({
    where: { id: applicationId, userId },
    attributes: [
      "id",
      "opportunityId",
      "status",
      "personalStatement",
      "decisionReason",
      "submittedAt",
      "createdAt",
      "updatedAt",
    ],
    include: [
      {
        association: "opportunity",
        attributes: opportunityAttributes,
      },
    ],
  });
  if (!application) {
    throw createHttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }
  return application;
}

export async function submitApplication(
  Application,
  Opportunity,
  userId,
  { opportunityId, personalStatement },
) {
  const opportunity = await findAvailableOpportunity(Opportunity, opportunityId);
  const existing = await Application.findOne({
    where: { userId, opportunityId },
  });
  if (existing) {
    throw createHttpError(
      409,
      "APPLICATION_ALREADY_EXISTS",
      "You have already applied for this opportunity.",
    );
  }

  const submittedAt = new Date();
  let application;
  try {
    application = await Application.create({
      userId,
      opportunityId,
      personalStatement,
      status: "submitted",
      submittedAt,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      throw createHttpError(
        409,
        "APPLICATION_ALREADY_EXISTS",
        "You have already applied for this opportunity.",
      );
    }
    throw error;
  }
  return {
    ...application.get({ plain: true }),
    opportunity,
  };
}

export async function withdrawApplication(Application, userId, applicationId) {
  const application = await Application.findOne({
    where: { id: applicationId, userId },
  });
  if (!application) {
    throw createHttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }
  if (application.status !== "submitted") {
    throw createHttpError(
      409,
      "APPLICATION_NOT_WITHDRAWABLE",
      "Only submitted applications can be withdrawn.",
    );
  }
  await application.update({ status: "withdrawn" });
  return application;
}
