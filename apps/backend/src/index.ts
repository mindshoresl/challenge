import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import authRoutes from './modules/auth/authRoutes.js';
import searchRoutes from './modules/search/searchRoutes.js';
import enrichmentRoutes from './modules/enrichment/enrichmentRoutes.js';
import collectionRoutes from './modules/collection/collectionRoutes.js';
import tagRoutes from './modules/tags/tagRoutes.js';
import { apiLimiter, searchLimiter, enrichLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './lib/errorHandler.js';
import { ensureTableExists } from './lib/tableInit.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use(healthRouter);
app.use('/api', apiLimiter, authRoutes);
app.use('/api', searchLimiter, searchRoutes);
app.use('/api', enrichLimiter, enrichmentRoutes);
app.use('/api', apiLimiter, collectionRoutes);
app.use('/api', apiLimiter, tagRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

ensureTableExists()
  .then(() => {
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize table', err);
    process.exit(1);
  });

export default app;
