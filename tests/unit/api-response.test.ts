import test from 'node:test';
import assert from 'node:assert/strict';
import { errorResponse, successResponse } from '../../common/utils/api-response.ts';

test('successResponse wraps data in the success contract', () => {
    assert.deepEqual(successResponse({ ok: true }), {
        status: 'success',
        data: { ok: true },
    });
});

test('errorResponse wraps code and message in the error contract', () => {
    assert.deepEqual(errorResponse('VALIDATION_ERROR', 'Validation failed'), {
        status: 'error',
        error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
        },
    });
});
