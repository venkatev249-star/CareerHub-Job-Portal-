import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import multer from 'multer';
import { AppError } from '../utils/errors';
import { env } from '../config/env';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `File size exceeds the ${env.MAX_RESUME_SIZE_MB}MB limit.`
        : err.message;
    return res.status(400).json({
      success: false,
      error: message,
      code: 'UPLOAD_ERROR',
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: 'A record with this unique value already exists.',
        code: 'CONFLICT',
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Requested record was not found.',
        code: 'NOT_FOUND',
      });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({
        success: false,
        error: 'Referenced record does not exist.',
        code: 'INVALID_REFERENCE',
      });
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return res.status(503).json({
      success: false,
      error: 'Database connection unavailable. Please verify PostgreSQL configuration.',
      code: 'DB_UNAVAILABLE',
    });
  }

  console.error('[CareerHub Error]', err);
  return res.status(500).json({
    success: false,
    error: env.IS_PROD ? 'An unexpected server error occurred.' : err.message,
    code: 'INTERNAL_ERROR',
  });
}
