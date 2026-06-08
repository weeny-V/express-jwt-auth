import type { Request } from 'express';
import type { AccessTokenPayload } from '../utils/jwt.ts';

export enum Role {
    ADMIN = 'ADMIN',
    USER = 'USER',
    MODERATOR = 'MODERATOR',
}

export type RequestWithUser = Request & { user: AccessTokenPayload };
export type RequestWithToken = RequestWithUser & { token: string };
