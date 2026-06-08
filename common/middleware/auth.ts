import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { redisClient } from '../../config/redis.ts';
import { errorResponse } from '../utils/api-response.ts';
import { verifyAccessToken } from '../utils/jwt.ts';
import { RequestWithToken, RequestWithUser, Role } from '../types/index.ts';
import UsersRepository from '../../modules/users/users.repository.ts';

type UserAction = 'updateUser' | 'deleteUser' | 'changeRole';
type UserUpdateField = 'name' | 'email' | 'password' | 'role';

const allowedUpdateFieldsByRole: Record<Role, UserUpdateField[]> = {
    [Role.ADMIN]: ['name', 'email', 'password', 'role'],
    [Role.MODERATOR]: ['name', 'email'],
    [Role.USER]: ['name', 'email'],
};

const getBearerToken = (authorization?: string): string | null => {
    const [scheme, token] = authorization?.split(' ') ?? [];

    if (scheme !== 'Bearer' || !token) {
        return null;
    }

    return token;
};

export const checkBlacklist: RequestHandler = async (req, res, next) => {
    const token = getBearerToken(req.headers.authorization);

    if (!token) {
        return next();
    }

    let isBlacklisted: string | null;

    try {
        isBlacklisted = await redisClient.get(`blacklist:${token}`);
    } catch {
        return res
            .status(503)
            .json(
                errorResponse(
                    'AUTH_SERVICE_UNAVAILABLE',
                    'Authentication service is unavailable',
                ),
            );
    }

    if (isBlacklisted) {
        return res
            .status(401)
            .json(
                errorResponse(
                    'AUTH_TOKEN_REVOKED',
                    'Access token has been revoked',
                ),
            );
    }

    return next();
};

export const authenticate: RequestHandler = async (req, res, next) => {
    const token = getBearerToken(req.headers.authorization);

    if (!token) {
        return res
            .status(401)
            .json(
                errorResponse(
                    'AUTH_TOKEN_MISSING',
                    'Access token is required',
                ),
            );
    }

    try {
        const payload = verifyAccessToken(token);
        (req as RequestWithUser).user = payload;
        (req as RequestWithToken).token = token;

        return next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res
                .status(401)
                .json(
                    errorResponse(
                        'AUTH_TOKEN_EXPIRED',
                        'Access token has expired',
                    ),
                );
        }

        return res
            .status(401)
            .json(errorResponse('AUTH_TOKEN_INVALID', 'Invalid access token'));
    }
};

export const authorizeRoles = (...allowedRoles: Role[]): RequestHandler => {
    return (req, res, next) => {
        const { user } = req as RequestWithUser;

        if (!allowedRoles.includes(user.role)) {
            return res
                .status(403)
                .json(errorResponse('FORBIDDEN', 'Forbidden'));
        }

        return next();
    };
};

export const authorizeUserAction = (action: UserAction): RequestHandler => {
    return async (req, res, next) => {
        const { user } = req as RequestWithUser;
        const targetUserId = Number(req.params.id);

        if (!Number.isInteger(targetUserId)) {
            return res
                .status(400)
                .json(errorResponse('VALIDATION_ERROR', 'Invalid user id'));
        }

        if (user.role === Role.ADMIN) {
            if (action === 'deleteUser' && targetUserId === user.sub) {
                return res
                    .status(400)
                    .json(
                        errorResponse(
                            'VALIDATION_ERROR',
                            'Cannot perform action on self',
                        ),
                    );
            }
            return next();
        }

        const targetUser = await UsersRepository.findById(targetUserId);

        if (!targetUser) {
            return res
                .status(404)
                .json(errorResponse('NOT_FOUND', 'User not found'));
        }

        if (
            action === 'updateUser' &&
            user.role === Role.MODERATOR &&
            targetUser.role === Role.USER
        ) {
            return next();
        }

        return res.status(403).json(errorResponse('FORBIDDEN', 'Forbidden'));
    };
};

export const authorizeUpdateFields = (): RequestHandler => {
    return (req, res, next) => {
        const { user } = req as RequestWithUser;

        const allowedFields = allowedUpdateFieldsByRole[user.role];
        const requestedFields = Object.keys(req.body) as UserUpdateField[];

        const forbiddenFields = requestedFields.filter(
            (field) => !allowedFields.includes(field),
        );

        if (forbiddenFields.length > 0) {
            return res
                .status(403)
                .json(
                    errorResponse(
                        'FORBIDDEN',
                        `Forbidden fields: ${forbiddenFields.join(', ')}`,
                    ),
                );
        }

        return next();
    };
};
