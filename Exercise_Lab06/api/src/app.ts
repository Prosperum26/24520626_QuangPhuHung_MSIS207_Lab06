import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

// Express 5 tự chuyển promise bị reject sang error middleware, route không cần try/catch (slide 11).
export function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/v2/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ZodError) {
      res.status(400).json({ error: 'Bad Request', issues: err.issues });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  };
  app.use(errorHandler);

  return app;
}
