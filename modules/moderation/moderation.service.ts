import ModerationRepository from './moderation.repository.ts';

const ModerationService = {
    async getReports(): Promise<string> {
        const promise = ModerationRepository.getReports();
        return await promise;
    },
};

export default ModerationService;
