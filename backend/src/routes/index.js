import { Router } from "express";
import authRouter from "./auth.routes.js";
import accountRouter from "./account.routes.js";
import guestRouter from "./guest.routes.js";
import healthRouter from "./health.routes.js";
import organizationRouter from "./organization.routes.js";
import adminRouter from "./admin.routes.js";

const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/account", accountRouter);
apiRouter.use("/guest", guestRouter);
apiRouter.use("/organization", organizationRouter);
apiRouter.use("/admin", adminRouter);

export default apiRouter;
