export type SuccessResponse<T> = {
    status: 'success';
    data: T;
};

export type ErrorResponse = {
    status: 'error';
    error: {
        code: string;
        message: string;
    };
};

export const successResponse = <T>(data: T): SuccessResponse<T> => ({
    status: 'success',
    data,
});

export const errorResponse = (code: string, message: string): ErrorResponse => ({
    status: 'error',
    error: {
        code,
        message,
    },
});
