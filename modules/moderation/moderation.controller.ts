import { RequestHandler } from 'express';
import ModerationService from './moderation.service.ts';
import { successResponse } from '../../common/utils/api-response.ts';

const ModerationController = {
    getReports: (async (_req, res) => {
        const reports = await ModerationService.getReports();
        return res.status(200).json(successResponse({ reports }));
    }) satisfies RequestHandler,
};

export default ModerationController;
