import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pino from 'pino';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import userRoutes from './modules/user/userRoutes.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { ensureTableExists } from './lib/tableInit.js';

const logger = pino({
  transport: { target: 'pino-pretty', options: { colorize: true } },
});

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger }));

app.use(healthRouter);
app.use('/api', apiLimiter, userRoutes);

ensureTableExists()
  .then(() => {
    app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });
  })
  .catch((err) => {
    logger.error('Failed to initialize table', err);
    process.exit(1);
  });

export default app;
