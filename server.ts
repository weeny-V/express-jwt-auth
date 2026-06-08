import { app } from './app.ts';
import { connectRedis } from './config/redis.ts';
import { connectPostgres } from './config/db.ts';

const startServer = async () => {
    const PORT = process.env.PORT || 8080;
    try {
        await connectRedis();
        await connectPostgres();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
        process.exit(1);
    }
};

startServer();
