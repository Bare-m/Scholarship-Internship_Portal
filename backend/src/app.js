import process from "node:process";
import cors from "cors";
import express from "express";
import errorHandler from "./middlewares/errorHandler.js";
import notFound from "./middlewares/notFound.js";
import apiRouter from "./routes/index.js";

const app = express();
const configuredClientUrl = process.env.CLIENT_URL || "http://127.0.0.1:5173";
const allowedClientOrigin = new URL(configuredClientUrl).origin;

app.use(
  cors({
    origin: allowedClientOrigin,
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api", apiRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
