import "dotenv/config";
import process from "node:process";
import app from "./app.js";

const port = Number(process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const server = app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});

server.on("error", (error) => {
  console.error("Unable to start API:", error);
  process.exitCode = 1;
});
