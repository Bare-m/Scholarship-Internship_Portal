import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import verifyCsrfOrigin from "../middlewares/verifyCsrfOrigin.js";
import {
  login,
  logout,
  me,
  registerOrganization,
  register,
} from "../controllers/auth.controller.js";

const authRouter = Router();

authRouter.post("/register", verifyCsrfOrigin, register);
authRouter.post(
  "/register/organization",
  verifyCsrfOrigin,
  registerOrganization,
);
authRouter.post("/login", verifyCsrfOrigin, login);
authRouter.get("/me", authenticate, me);
authRouter.post("/logout", verifyCsrfOrigin, logout);

export default authRouter;
