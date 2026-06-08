import { pool } from '../../config/db.ts';
import type { AuthUser, CreateAuthUserData } from './auth.types.ts';
import type { PublicUser, User } from '../users/users.types.ts';

const AuthRepository = {
    async findByEmail(email: string): Promise<AuthUser | null> {
        const result = await pool.query<AuthUser>(
            `SELECT id, name, email, role
             FROM users
             WHERE email = $1`,
            [email],
        );

        return result.rows[0] ?? null;
    },

    async register(userData: CreateAuthUserData): Promise<AuthUser> {
        const result = await pool.query<AuthUser>(
            `INSERT INTO users (name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role;
            `,
            [userData.name, userData.email, userData.password, userData.role],
        );
        return result.rows[0]!;
    },

    async login(email: string): Promise<User | null> {
        const user = await pool.query<User>(
            `SELECT id, name, email, role, password, created_at AS "createdAt", updated_at AS "updatedAt"
            FROM users
            WHERE email = $1;
            `,
            [email],
        );
        return user.rows[0] ?? null;
    },

    async getUser(userId: number): Promise<PublicUser | null> {
        const result = await pool.query<PublicUser>(
            `SELECT id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt"
            FROM users
            WHERE id = $1;
            `,
            [userId],
        );
        return result.rows[0] ?? null;
    },
};

export default AuthRepository;
