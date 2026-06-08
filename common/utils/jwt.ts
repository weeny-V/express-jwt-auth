import jwt from 'jsonwebtoken';
import type { PublicUser } from '../../modules/users/users.types.ts';
import { Role } from '../types/index.ts';

type TokenUser = Pick<PublicUser, 'id' | 'email' | 'role'>;

export type AccessTokenPayload = {
    sub: number;
    email: string;
    role: TokenUser['role'];
    iat: number;
    exp: number;
};

const durationUnitsInSeconds = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 24 * 60 * 60,
} as const;

export const getJwtSecret = (): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }

    return secret;
};

const isAccessTokenPayload = (
    payload: unknown,
): payload is AccessTokenPayload => {
    return (
        typeof payload === 'object' &&
        payload !== null &&
            typeof (payload as AccessTokenPayload).sub === 'number' &&
            typeof (payload as AccessTokenPayload).email === 'string' &&
            Object.values(Role).includes((payload as AccessTokenPayload).role) &&
            typeof (payload as AccessTokenPayload).iat === 'number' &&
            typeof (payload as AccessTokenPayload).exp === 'number'
    );
};

const getExpiresInSeconds = (): number => {
    const expiresIn = process.env.JWT_EXPIRES_IN ?? '1h';

    if (/^\d+$/.test(expiresIn)) {
        return Number(expiresIn);
    }

    const match = expiresIn.match(/^(\d+)([smhd])$/);

    if (!match) {
        throw new Error(
            'JWT_EXPIRES_IN must be a number of seconds or use s, m, h, d suffix',
        );
    }

    const [, value, unit] = match;
    return (
        Number(value) *
        durationUnitsInSeconds[unit as keyof typeof durationUnitsInSeconds]
    );
};

export const generateAccessToken = (user: TokenUser): string => {
    const issuedAt = Math.floor(Date.now() / 1000);
    const expiresAt = issuedAt + getExpiresInSeconds();

    const payload: AccessTokenPayload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        iat: issuedAt,
        exp: expiresAt,
    };

    return jwt.sign(payload, getJwtSecret(), { algorithm: 'HS256' });
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
    const payload = jwt.verify(token, getJwtSecret(), {
        algorithms: ['HS256'],
    });

    if (!isAccessTokenPayload(payload)) {
        throw new Error('Invalid access token payload');
    }

    return payload;
};
