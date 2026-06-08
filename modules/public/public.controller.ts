import { RequestHandler } from 'express';
import PublicService from './public.service.ts';
import { successResponse } from '../../common/utils/api-response.ts';

const PublicController = {
    getNews: (async (_req, res) => {
        const news = await PublicService.getNews();
        return res
            .set('Cache-Control', 'public, max-age=60')
            .status(200)
            .json(successResponse({ message: news }));
    }) satisfies RequestHandler,
};

export default PublicController;
