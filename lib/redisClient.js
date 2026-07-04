// backend/lib/redisClient.js
import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisClient = createClient({
  url: redisUrl
});

redisClient.on('error', (err) => console.error('❌ Redis Client Error:', err));
redisClient.on('connect', () => console.log('⚡ Redis Connected'));

// Initialize the connection
await redisClient.connect();

// backend/lib/redisClient.js
import { createClient } from 'redis';

// Use the URL from the environment, fallback to localhost for local testing
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    // Upstash requires TLS if using the rediss:// protocol
    tls: process.env.NODE_ENV === 'production'
  }
});

redisClient.on('error', (err) => console.error('❌ Redis Error', err));

await redisClient.connect();
export default redisClient;