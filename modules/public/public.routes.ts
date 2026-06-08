import { Router } from 'express';
import PublicController from './public.controller.ts';
import { redisLimiter } from '../../common/middleware/rate-limiter.ts';

const publicRouter = Router();

publicRouter.get('/news', redisLimiter, PublicController.getNews);

export { publicRouter };
