import test from 'node:test';
import assert from 'node:assert/strict';
import type { RequestHandler } from 'express';
import { validateDto } from '../../common/middleware/validate-dto.ts';
import CreateUserDto from '../../modules/users/dto/create-user.dto.ts';
import ChangeUserRoleDto from '../../modules/users/dto/change-user-role.dto.ts';
import { Role } from '../../common/types/index.ts';

type MockResponse = {
    statusCode?: number;
    body?: unknown;
    status(code: number): MockResponse;
    json(body: unknown): MockResponse;
};

const createResponse = (): MockResponse => {
    return {
        status(code: number) {
            this.statusCode = code;
            return this;
        },
        json(body: unknown) {
            this.body = body;
            return this;
        },
    };
};

const runMiddleware = async (
    middleware: RequestHandler,
    body: Record<string, unknown>,
) => {
    const req = { body };
    const res = createResponse();
    let nextCalled = false;

    await middleware(
        req as Parameters<RequestHandler>[0],
        res as Parameters<RequestHandler>[1],
        (() => {
            nextCalled = true;
        }) as Parameters<RequestHandler>[2],
    );

    return { req, res, nextCalled };
};

const createUserValidator = validateDto(CreateUserDto, (dto) => {
    dto.name = dto.name.trim();
    dto.email = dto.email.toLowerCase();
    return dto;
});

test('CreateUserDto accepts valid data and normalizes name/email', async () => {
    const { req, nextCalled } = await runMiddleware(createUserValidator, {
        name: ' John ',
        email: 'JOHN@EXAMPLE.COM',
        password: 'StrongPass123',
    });

    assert.equal(nextCalled, true);
    assert.equal(req.body.name, 'John');
    assert.equal(req.body.email, 'john@example.com');
});

test('CreateUserDto rejects passwords without both a letter and a digit', async () => {
    const { res, nextCalled } = await runMiddleware(createUserValidator, {
        name: 'John',
        email: 'john@example.com',
        password: '12345678',
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
        status: 'error',
        error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
        },
        errors: [
            {
                property: 'password',
                constraints: [
                    'password must match /^(?=.*[A-Za-z])(?=.*\\d).+$/ regular expression',
                ],
            },
        ],
    });
});

test('ChangeUserRoleDto accepts only supported roles', async () => {
    const valid = await runMiddleware(validateDto(ChangeUserRoleDto), {
        role: Role.MODERATOR,
    });
    assert.equal(valid.nextCalled, true);

    const invalid = await runMiddleware(validateDto(ChangeUserRoleDto), {
        role: 'OWNER',
    });
    assert.equal(invalid.nextCalled, false);
    assert.equal(invalid.res.statusCode, 400);
    assert.equal(
        (invalid.res.body as { error: { code: string } }).error.code,
        'VALIDATION_ERROR',
    );
});
