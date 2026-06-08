import { Router } from 'express';
import UsersController from './users.controller.ts';
import { validateDto } from '../../common/middleware/validate-dto.ts';
import {
    authenticate,
    authorizeRoles,
    authorizeUserAction,
    checkBlacklist,
} from '../../common/middleware/auth.ts';
import { Role } from '../../common/types/index.ts';
import { validateIdParam } from '../../common/middleware/validate-param.ts';
import ChangeUserRoleDto from './dto/change-user-role.dto.ts';

const usersRouter = Router();

usersRouter.get(
    '/',
    checkBlacklist,
    authenticate,
    authorizeRoles(Role.ADMIN),
    UsersController.findAll,
);

usersRouter.get(
    '/:id',
    checkBlacklist,
    authenticate,
    authorizeRoles(Role.ADMIN, Role.MODERATOR),
    validateIdParam,
    UsersController.findById,
);

usersRouter.patch(
    '/:id/role',
    checkBlacklist,
    authenticate,
    authorizeRoles(Role.ADMIN),
    validateIdParam,
    validateDto(ChangeUserRoleDto),
    UsersController.changeRole,
);

usersRouter.delete(
    '/:id',
    checkBlacklist,
    authenticate,
    authorizeRoles(Role.ADMIN),
    authorizeUserAction('deleteUser'),
    UsersController.delete,
);

export default usersRouter;
