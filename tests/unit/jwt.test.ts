import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import {
    generateAccessToken,
    getJwtSecret,
    verifyAccessToken,
} from '../../common/utils/jwt.ts';
import { Role } from '../../common/types/index.ts';

test('generateAccessToken signs HS256 token with one hour default TTL', () => {
    process.env.JWT_SECRET = 'unit-test-secret';
    delete process.env.JWT_EXPIRES_IN;

    const token = generateAccessToken({
        id: 42,
        email: 'user@example.com',
        role: Role.USER,
    });

    const decoded = jwt.decode(token, { complete: true });

    assert.equal(decoded?.header.alg, 'HS256');
    assert.equal(typeof decoded?.payload, 'object');

    const payload = verifyAccessToken(token);
    assert.equal(payload.sub, 42);
    assert.equal(payload.email, 'user@example.com');
    assert.equal(payload.role, Role.USER);
    assert.equal(payload.exp - payload.iat, 60 * 60);
});

test('verifyAccessToken rejects payloads with unsupported roles', () => {
    process.env.JWT_SECRET = 'unit-test-secret';

    const token = jwt.sign(
        {
            sub: 1,
            email: 'user@example.com',
            role: 'OWNER',
        },
        getJwtSecret(),
        {
            algorithm: 'HS256',
            expiresIn: '1h',
        },
    );

    assert.throws(() => verifyAccessToken(token), /Invalid access token payload/);
});
