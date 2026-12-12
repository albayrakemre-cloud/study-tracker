import mongoose from 'mongoose';
import { HttpError } from './HttpError.js';

function describe(err) {
  if (err instanceof HttpError) {
    return { status: err.status, message: err.message, details: err.details };
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return { status: 400, message: 'Validation failed', details };
  }
  if (err instanceof mongoose.Error.CastError) {
    return { status: 400, message: 'Invalid id', details: [] };
  }
  if (err.code === 11000) {
    const details = Object.keys(err.keyValue ?? {}).map((field) => ({
      field,
      message: `${field} already exists`,
    }));
    return { status: 409, message: 'Duplicate value', details };
  }
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'Invalid JSON', details: [] };
  }
  
  if (err.status >= 400 && err.status < 500) {
    return { status: err.status, message: err.expose ? err.message : 'Bad request', details: [] };
  }
  return { status: 500, message: 'Internal server error', details: [] };
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const error = describe(err);

  if (error.status >= 500) {
    console.error(err); // full error stays on the server
  }

  res.status(error.status).json({ error });
}