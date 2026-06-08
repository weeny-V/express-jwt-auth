import { rateLimit } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../../config/redis.ts';
import { errorResponse } from '../utils/api-response.ts';

export const redisLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    limit: 60,

    // Указываем Redis в качестве хранилища счетчиков
    store: new RedisStore({
        sendCommand: async (...args: string[]) => {
            if (!redisClient.isOpen) {
                await redisClient.connect();
            }
            return redisClient.sendCommand(args);
        },
    }),

    message: errorResponse(
        'RATE_LIMIT_EXCEEDED',
        'You exceeded the 60 requests in 1 minute limit!',
    ),
});
