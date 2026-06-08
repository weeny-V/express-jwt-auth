import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes.ts';
import usersRouter from '../modules/users/users.routes.ts';
import { publicRouter } from '../modules/public/public.routes.ts';
import moderationRouter from '../modules/moderation/moderation.routes.ts';
import adminRouter from '../modules/admin/admin.routes.ts';

const indexRouter = Router();

indexRouter.use('/auth', authRouter);

indexRouter.use('/users', usersRouter);

indexRouter.use('/public', publicRouter);

indexRouter.use('/moderation', moderationRouter);

indexRouter.use('/admin', adminRouter);

export default indexRouter;
