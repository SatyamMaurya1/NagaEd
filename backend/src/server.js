import { createApp } from "./app.js";
import { pool } from "./config/database.js";
import { env } from "./config/env.js";
import { runMigrations } from "./db/migrate.js";

const waitForDatabase = async (attempts = 20) => {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (error) {
      if (attempt === attempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
};

const start = async () => {
  await waitForDatabase();
  await runMigrations();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Auth API listening on port ${env.port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start API", error);
  process.exit(1);
});
