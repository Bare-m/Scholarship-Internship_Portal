import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import authorizeRole from "../middlewares/authorizeRole.js";
import {
  applications,
  applicationDetails,
  createOpportunity,
  dashboard,
  opportunityDetails,
  opportunities,
  profile,
  updateApplicationStatus,
  updateOpportunity,
  updateOpportunityStatus,
  updateProfile,
} from "../controllers/organization.controller.js";

const organizationRouter = Router();

organizationRouter.use(authenticate, authorizeRole("organization"));
organizationRouter.get("/profile", profile);
organizationRouter.patch("/profile", updateProfile);
organizationRouter.get("/dashboard", dashboard);
organizationRouter.get("/opportunities", opportunities);
organizationRouter.post("/opportunities", createOpportunity);
organizationRouter.get("/opportunities/:opportunityId", opportunityDetails);
organizationRouter.patch("/opportunities/:opportunityId", updateOpportunity);
organizationRouter.patch(
  "/opportunities/:opportunityId/status",
  updateOpportunityStatus,
);
organizationRouter.get("/applications", applications);
organizationRouter.get(
  "/applications/:applicationId",
  applicationDetails,
);
organizationRouter.patch(
  "/applications/:applicationId/status",
  updateApplicationStatus,
);

export default organizationRouter;
