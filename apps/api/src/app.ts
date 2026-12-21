
import express, { Application, NextFunction, Request, Response } from "express";
import { pool } from "./db.js";
import cors, { type CorsOptions } from "cors";

interface ApiError extends Error {
  status?: number;
  statusCode?: number;
}

class CreateApp {
  app: Application;
  readonly allowedOrigins: string[] = ['https://steven-anongo-portfolio-api.stevenanongo2.workers.dev']

  constructor() {
    this.app = express();
    this.app.use(express.json());

    const corsOptions: CorsOptions = { origin: this.allowedOrigins };
    this.app.use(cors(corsOptions));

    this.app.get("/", (_req: Request, res: Response): void => {
      res.json({ message: "Hello from the Steven Anongo portfolio API" });
    });

    this.app.get(
      "/health",
      async (_req: Request, res: Response): Promise<void> => {
        try {
          await pool.query("SELECT 1");
          res.json({ status: "ok", db: "ok" });
        } catch (error: unknown) {
          res.status(503).json({ status: "error", db: "down" });
        }
      },
    );

    this.app.use(
      (
        err: ApiError,
        _req: Request,
        res: Response,
        _next: NextFunction,
      ): void => {
        const status = err.status ?? err.statusCode ?? 500;

        res.status(status).json({
          status: "error",
          message: err.message || "Internal server error",
        });
      },
    );
  }

  get() {
    return this.app;
  }
}

export const app = new CreateApp().get();


