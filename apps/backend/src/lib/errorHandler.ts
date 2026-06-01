import type { Request, Response, NextFunction } from 'express';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ error: 'Route not found' });
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  console.error('[Error]', req.method, req.originalUrl, err.message);

  if (res.headersSent) return;

  res.status(500).json({ error: 'Internal server error' });
}
