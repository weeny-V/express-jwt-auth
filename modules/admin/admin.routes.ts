import { Router } from 'express';
import {
    authenticate,
    authorizeRoles,
    checkBlacklist,
} from '../../common/middleware/auth.ts';
import { Role } from '../../common/types/index.ts';
import AdminController from './admin.controller.ts';

const adminRouter = Router();

adminRouter.get(
    '/stats',
    checkBlacklist,
    authenticate,
    authorizeRoles(Role.ADMIN),
    AdminController.getStats,
);

export default adminRouter;
