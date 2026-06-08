import type { PublicUser, UserData } from '../users/users.types.ts';
import AuthRepository from './auth.repository.ts';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '../../common/types/index.ts';
import { HttpError } from '../../common/errors/http-error.ts';
import {
    generateAccessToken,
    verifyAccessToken,
} from '../../common/utils/jwt.ts';
import type { RegisterResponse } from './auth.types.ts';
import { redisClient } from '../../config/redis.ts';

const isUniqueViolationError = (error: unknown): boolean => {
    return (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
    );
};

const isRedisError = (error: unknown): boolean => {
    return (
        error instanceof Error &&
        (error.name.includes('Redis') ||
            error.message.toLowerCase().includes('redis'))
    );
};

const AuthService = {
    async register(userData: UserData): Promise<RegisterResponse> {
        const email = userData.email.toLowerCase();
        const existingUser = await AuthRepository.findByEmail(email);

        if (existingUser) {
            throw new HttpError(409, 'DUPLICATE_EMAIL', 'Email already exists');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(userData.password, salt);
        const user = {
            ...userData,
            name: userData.name.trim(),
            email,
            password: hashedPassword,
            role: Role.USER,
        };

        try {
            const createdUser = await AuthRepository.register(user);
            const accessToken = generateAccessToken(createdUser);

            return {
                accessToken,
                user: {
                    id: createdUser.id,
                    name: createdUser.name,
                    email: createdUser.email,
                    role: createdUser.role,
                },
            };
        } catch (error) {
            if (isUniqueViolationError(error)) {
                throw new HttpError(
                    409,
                    'DUPLICATE_EMAIL',
                    'Email already exists',
                );
            }

            throw error;
        }
    },

    async login(email: string, password: string): Promise<RegisterResponse> {
        const user = await AuthRepository.login(email.toLowerCase());
        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw new HttpError(
                401,
                'INVALID_CREDENTIALS',
                'Invalid credentials',
            );
        }

        const publicUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        };
        const accessToken = generateAccessToken(publicUser);
        return { accessToken, user: publicUser };
    },

    async logout(token: string): Promise<void> {
        try {
            const payload = verifyAccessToken(token);
            const now = Math.floor(Date.now() / 1000);
            const ttl = payload.exp - now;

            if (ttl <= 0) {
                throw new HttpError(
                    401,
                    'AUTH_TOKEN_EXPIRED',
                    'Access token has expired',
                );
            }

            await redisClient.set(`blacklist:${token}`, 'true', {
                EX: ttl,
            });
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }

            if (error instanceof jwt.TokenExpiredError) {
                throw new HttpError(
                    401,
                    'AUTH_TOKEN_EXPIRED',
                    'Access token has expired',
                );
            }

            if (isRedisError(error)) {
                throw new HttpError(
                    503,
                    'AUTH_SERVICE_UNAVAILABLE',
                    'Authentication service is unavailable',
                );
            }

            throw new HttpError(
                401,
                'AUTH_TOKEN_INVALID',
                'Invalid access token',
            );
        }
    },

    async getUser(userId: number): Promise<PublicUser> {
        const user = await AuthRepository.getUser(userId);

        if (!user) {
            throw new HttpError(404, 'NOT_FOUND', 'User not found');
        }

        return user;
    },
};

export default AuthService;
