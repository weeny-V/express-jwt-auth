import PublicRepository from './public.repository.ts';

const PublicService = {
    async getNews(): Promise<string> {
        const promise = PublicRepository.getNews();
        return await promise;
    },
};

export default PublicService;
