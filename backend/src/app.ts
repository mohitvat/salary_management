// Sets up the Express app: middleware and routes.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import type { Sql } from "./db/client.js";
import { requireAuth, type TokenVerifier } from "./middlewares/auth.middleware.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { createApiRouter } from "./routes/index.js";

export function createApp(deps: { sql: Sql; verifyToken: TokenVerifier; corsOrigins: string[]; today: () => string }) {
  const app = express();
  app.disable("x-powered-by");
  app.set("query parser", "simple");

  app.use(helmet());
  app.use(cors({ origin: deps.corsOrigins, allowedHeaders: ["Authorization", "Content-Type"], maxAge: 86_400 }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use(requireAuth(deps.verifyToken));
  app.use(createApiRouter({ sql: deps.sql, today: deps.today }));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
