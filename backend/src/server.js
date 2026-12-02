import "dotenv/config";
import process from "node:process";
import app from "./app.js";
import { getAuthConfig } from "./config/auth.js";
import sequelize from "./config/database.js";
import initializeModels from "./models/index.js";

const port = Number(process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

getAuthConfig();
app.locals.models = initializeModels(sequelize);

async function startServer() {
  await sequelize.authenticate();
  const server = app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });

  server.on("error", (error) => {
    console.error("Unable to start API:", error.name || "Error");
    process.exitCode = 1;
  });
}

startServer().catch(async (error) => {
  console.error("Unable to initialize API:", error.name || "Error");
  await sequelize.close();
  process.exitCode = 1;
});
