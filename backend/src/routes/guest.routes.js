import { Router } from "express";
import {
  getCategories,
  getContact,
  getFeatured,
  getOpportunityDetails,
  getOpportunities,
} from "../controllers/guest.controller.js";

const guestRouter = Router();

guestRouter.get("/featured", getFeatured);
guestRouter.get("/contact", getContact);
guestRouter.get("/categories", getCategories);
guestRouter.get("/opportunities", getOpportunities);
guestRouter.get("/opportunities/:id", getOpportunityDetails);

export default guestRouter;
