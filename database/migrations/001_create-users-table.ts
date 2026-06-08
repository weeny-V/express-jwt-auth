import { MigrationBuilder } from 'node-pg-migrate';

export const up = (pgm: MigrationBuilder) => {
    pgm.createTable('users', {
        id: 'id',
        name: {
            type: 'varchar(50)',
            notNull: true,
        },
        email: {
            type: 'varchar(100)',
            notNull: true,
            unique: true,
        },
        password: {
            type: 'varchar(72)',
            notNull: true,
        },
        role: {
            type: 'varchar(20)',
            notNull: true,
            default: 'USER',
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp'),
        },
        updated_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp'),
        },
    });

    pgm.addConstraint('users', 'users_role_check', {
        check: "role IN ('USER', 'MODERATOR', 'ADMIN')",
    });
};

export const down = (pgm: MigrationBuilder) => pgm.dropTable('users');
