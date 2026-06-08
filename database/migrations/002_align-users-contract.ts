import { MigrationBuilder } from 'node-pg-migrate';

export const up = (pgm: MigrationBuilder) => {
    pgm.sql(`
        DO $$
        BEGIN
            IF EXISTS (SELECT 1 FROM users WHERE length(name) > 50) THEN
                RAISE EXCEPTION 'Cannot migrate users.name to varchar(50): existing values exceed 50 characters';
            END IF;

            IF EXISTS (
                SELECT 1
                FROM users
                WHERE role NOT IN ('USER', 'MODERATOR', 'ADMIN')
            ) THEN
                RAISE EXCEPTION 'Cannot add users_role_check: existing users contain unsupported roles';
            END IF;
        END $$;

        ALTER TABLE users
            ALTER COLUMN name TYPE varchar(50),
            ALTER COLUMN role TYPE varchar(20);

        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM pg_constraint
                WHERE conname = 'users_role_check'
            ) THEN
                ALTER TABLE users
                    ADD CONSTRAINT users_role_check
                    CHECK (role IN ('USER', 'MODERATOR', 'ADMIN'));
            END IF;
        END $$;
    `);
};

export const down = (pgm: MigrationBuilder) => {
    pgm.sql(`
        ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

        ALTER TABLE users
            ALTER COLUMN name TYPE varchar(100),
            ALTER COLUMN role TYPE varchar(100);
    `);
};
