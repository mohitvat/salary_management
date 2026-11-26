// Starts the API server.
import { loadConfig, todayIn } from "./config/env.js";
import { createSql } from "./db/client.js";
import { createApp } from "./app.js";
import { devVerifier, supabaseVerifier } from "./middlewares/auth.middleware.js";

const config = loadConfig();
const sql = createSql(config.DATABASE_URL);

if (config.devBypass) {
  console.warn("AUTH_DEV_BYPASS is on: the API accepts the token 'dev'. Never use this outside your machine.");
}

const app = createApp({
  sql,
  verifyToken: config.devBypass
    ? devVerifier
    : supabaseVerifier({ supabaseUrl: config.SUPABASE_URL!, jwtSecret: config.SUPABASE_JWT_SECRET }),
  corsOrigins: config.corsOrigins,
  today: () => todayIn(config.APP_TIMEZONE),
});

const server = app.listen(config.PORT, () => {
  console.log(`API listening on :${config.PORT}`);
});

const shutdown = () => {
  server.close();
  void sql.end({ timeout: 5 });
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
