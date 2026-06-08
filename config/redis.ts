import { createClient } from 'redis';

// 1. Создаем инстанс клиента, передавая URL из переменных окружения
const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

// 2. Настраиваем слушатели событий для логирования состояния
redisClient.on('connect', () =>
    console.log('🔄 Лог: Redis клиент инициализирован...'),
);
redisClient.on('ready', () =>
    console.log('✅ Лог: Соединение с Redis успешно установлено!'),
);
redisClient.on('error', (err) => console.error('❌ Ошибка Redis:', err));
redisClient.on('end', () => console.log('🔌 Лог: Соединение с Redis закрыто.'));

// 3. Функция для безопасного подключения (вызовем её при старте сервера)
export const connectRedis = async (): Promise<void> => {
    if (!redisClient.isOpen) {
        await redisClient.connect();
    }
};

export { redisClient };
