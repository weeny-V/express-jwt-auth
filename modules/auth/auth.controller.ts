import { RequestHandler } from 'express';
import AuthService from './auth.service.ts';
import CreateUserDto from '../users/dto/create-user.dto.ts';
import { successResponse } from '../../common/utils/api-response.ts';
import { RequestWithToken, RequestWithUser } from '../../common/types/index.ts';

const AuthController = {
    register: (async (req, res) => {
        const registerData = await AuthService.register(
            req.body as CreateUserDto,
        );
        return res.status(201).json(successResponse(registerData));
    }) satisfies RequestHandler,

    login: (async (req, res) => {
        const loginData = await AuthService.login(
            req.body.email,
            req.body.password,
        );
        return res.status(200).json(successResponse(loginData));
    }) satisfies RequestHandler,

    logout: (async (req, res) => {
        const token = (req as RequestWithToken).token;

        await AuthService.logout(token);

        return res.status(200).json(
            successResponse({
                message: 'Logged out successfully',
            }),
        );
    }) satisfies RequestHandler,

    getUser: (async (req, res) => {
        const { user: payloadUser } = req as RequestWithUser;
        const user = await AuthService.getUser(payloadUser.sub);
        return res.status(200).json(successResponse(user));
    }) satisfies RequestHandler,
};

export default AuthController;
