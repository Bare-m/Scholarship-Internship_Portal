import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import authorizeRole from "../middlewares/authorizeRole.js";
import {
  applicationsOverview,
  categories,
  dashboard,
  opportunities,
  opportunityDetails,
  moderateOpportunity,
  organizationDetails,
  organizations,
  students,
  updateOrganizationStatus,
  updateStudentStatus,
} from "../controllers/admin.controller.js";

const adminRouter = Router();

adminRouter.use(authenticate, authorizeRole("admin"));
adminRouter.get("/dashboard", dashboard);
adminRouter.get("/organizations", organizations);
adminRouter.get("/organizations/:organizationId", organizationDetails);
adminRouter.patch(
  "/organizations/:organizationId/status",
  updateOrganizationStatus,
);
adminRouter.get("/students", students);
adminRouter.patch("/students/:studentId/status", updateStudentStatus);
adminRouter.get("/opportunities", opportunities);
adminRouter.get("/opportunities/:opportunityId", opportunityDetails);
adminRouter.patch(
  "/opportunities/:opportunityId/moderation",
  moderateOpportunity,
);
adminRouter.get("/applications/overview", applicationsOverview);
adminRouter.get("/categories", categories);

export default adminRouter;
