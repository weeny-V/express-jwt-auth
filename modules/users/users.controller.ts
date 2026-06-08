import { RequestHandler } from 'express';
import UsersService from './users.service.ts';
import {
    errorResponse,
    successResponse,
} from '../../common/utils/api-response.ts';
import { Role } from '../../common/types/index.ts';

const UsersController = {
    findAll: (async (req, res) => {
        const users = await UsersService.findAll();
        return res.status(200).json(successResponse(users));
    }) satisfies RequestHandler,

    findById: (async (req, res) => {
        const { id } = req.params;
        const user = await UsersService.findById(Number(id));
        if (!user) {
            return res
                .status(404)
                .json(errorResponse('NOT_FOUND', 'User not found'));
        }
        return res.status(200).json(successResponse(user));
    }) satisfies RequestHandler,

    changeRole: (async (req, res) => {
        const { id } = req.params;
        const { role } = req.body as { role: Role };
        const user = await UsersService.changeRole(Number(id), role);
        if (!user) {
            return res
                .status(404)
                .json(errorResponse('NOT_FOUND', 'User not found'));
        }
        return res.status(200).json(successResponse(user));
    }) satisfies RequestHandler,

    delete: (async (req, res) => {
        const { id } = req.params;
        const user = await UsersService.delete(Number(id));
        if (!user) {
            return res
                .status(404)
                .json(errorResponse('NOT_FOUND', 'User not found'));
        }
        return res.status(204).send();
    }) satisfies RequestHandler,
};

export default UsersController;
