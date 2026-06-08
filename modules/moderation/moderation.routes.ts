import { Router } from 'express';
import ModerationController from './moderation.controller.ts';
import {
    authenticate,
    authorizeRoles,
    checkBlacklist,
} from '../../common/middleware/auth.ts';
import { Role } from '../../common/types/index.ts';

const moderationRouter = Router();

moderationRouter.get(
    '/reports',
    checkBlacklist,
    authenticate,
    authorizeRoles(Role.ADMIN, Role.MODERATOR),
    ModerationController.getReports,
);

export default moderationRouter;
