import { RequestHandler } from 'express';
import AdminService from './admin.service.ts';
import { successResponse } from '../../common/utils/api-response.ts';

const AdminController = {
    getStats: (async (req, res) => {
        const stats = await AdminService.getStats();
        return res.status(200).json(successResponse({ stats }));
    }) satisfies RequestHandler,
};

export default AdminController;
