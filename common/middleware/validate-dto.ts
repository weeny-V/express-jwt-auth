import type { RequestHandler } from 'express';
import { validate } from 'class-validator';
import { errorResponse } from '../utils/api-response.ts';

type DtoConstructor<T extends object> = new () => T;
type DtoNormalizer<T extends object> = (dto: T) => T;

export const validateDto = <T extends object>(
    DtoClass: DtoConstructor<T>,
    normalizeDto?: DtoNormalizer<T>,
): RequestHandler => {
    return async (req, res, next) => {
        const dto = normalizeDto
            ? normalizeDto(Object.assign(new DtoClass(), req.body))
            : Object.assign(new DtoClass(), req.body);

        const errors = await validate(dto, {
            whitelist: true,
            forbidNonWhitelisted: true,
            validationError: {
                target: false,
                value: false,
            },
        });

        if (errors.length > 0) {
            return res.status(400).json({
                ...errorResponse('VALIDATION_ERROR', 'Validation failed'),
                errors: errors.map((error) => ({
                    property: error.property,
                    constraints: Object.values(error.constraints ?? {}),
                })),
            });
        }

        req.body = dto;
        return next();
    };
};
