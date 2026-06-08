import type { ErrorRequestHandler } from 'express';
import { HttpError } from '../errors/http-error.ts';
import { errorResponse } from '../utils/api-response.ts';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof HttpError) {
        return res
            .status(err.statusCode)
            .json(errorResponse(err.code, err.message));
    }

    console.error(err);
    return res
        .status(500)
        .json(errorResponse('INTERNAL_SERVER_ERROR', 'Internal server error'));
};
