import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { errorHandler } from '../../src/middleware/errorHandler';
import { BadRequestError } from '../../src/utils/errors';

function createMockRes() {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return res as unknown as Response;
}

const mockReq = {} as Request;
const mockNext = jest.fn() as NextFunction;

describe('errorHandler middleware', () => {
  it('maps AppError to its statusCode and message', () => {
    const res = createMockRes();
    errorHandler(new BadRequestError('Invalid input'), mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid input' });
  });

  it('maps ZodError to 400 with field details', () => {
    const res = createMockRes();
    let zodErr: unknown;
    try {
      z.object({ email: z.string().email() }).parse({ email: 'not-an-email' });
    } catch (err) {
      zodErr = err;
    }

    errorHandler(zodErr, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('email:') })
    );
  });

  it('maps Mongoose CastError to 400', () => {
    const res = createMockRes();
    const castErr = new mongoose.Error.CastError('ObjectId', 'bad-id', '_id');

    errorHandler(castErr, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid resource ID format' });
  });

  it('maps Mongoose ValidationError to 400', () => {
    const res = createMockRes();
    const valErr = new mongoose.Error.ValidationError();

    errorHandler(valErr, mockReq, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('maps MongoDB duplicate key error (11000) to 409', () => {
    const res = createMockRes();
    errorHandler({ code: 11000 }, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: 'Duplicate value violates unique constraint' });
  });

  it('maps unexpected errors to 500', () => {
    const res = createMockRes();
    errorHandler(new Error('Unexpected failure'), mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });
  });
});
