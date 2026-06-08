import { PublicUser } from './users.types.ts';
import { pool } from '../../config/db.ts';
import { Role } from '../../common/types/index.ts';

const UsersRepository = {
    async findAll(): Promise<PublicUser[]> {
        const result = await pool.query(
            `SELECT id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt" 
            FROM users`,
        );
        return result.rows;
    },

    async findById(id: number): Promise<PublicUser | null> {
        const result = await pool.query(
            `SELECT id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt" 
            FROM users WHERE id = $1`,
            [id],
        );
        return result.rows[0] ?? null;
    },

    async changeRole(id: number, role: Role): Promise<PublicUser | null> {
        const result = await pool.query(
            `UPDATE users SET role = $1, updated_at = current_timestamp 
             WHERE id = $2
             RETURNING id, name, email, role, created_at AS "createdAt", updated_at AS "updatedAt";`,
            [role, id],
        );
        return result.rows[0] ?? null;
    },

    async delete(id: number): Promise<boolean> {
        const result = await pool.query(`DELETE FROM users WHERE id = $1`, [
            id,
        ]);
        return (result.rowCount ?? 0) > 0;
    },
};

export default UsersRepository;
