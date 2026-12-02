import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import authorizeRole from "../middlewares/authorizeRole.js";
import {
  applicationDetails,
  applications,
  createApplication,
  createFavorite,
  deleteFavorite,
  favorites,
  profile,
  updateProfileDetails,
  withdraw,
} from "../controllers/account.controller.js";

const accountRouter = Router();

accountRouter.use(authenticate, authorizeRole("student"));
accountRouter.get("/profile", profile);
accountRouter.patch("/profile", updateProfileDetails);
accountRouter.get("/favorites", favorites);
accountRouter.post("/favorites", createFavorite);
accountRouter.delete("/favorites/:opportunityId", deleteFavorite);
accountRouter.get("/applications", applications);
accountRouter.post("/applications", createApplication);
accountRouter.get("/applications/:applicationId", applicationDetails);
accountRouter.post("/applications/:applicationId/withdraw", withdraw);

export default accountRouter;
