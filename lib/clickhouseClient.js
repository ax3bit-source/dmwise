// backend/lib/clickhouseClient.js
import { createClient } from '@clickhouse/client';

const clickhouse = createClient({
  // Use cloud host in prod, localhost locally
  host: process.env.CLICKHOUSE_HOST || 'http://localhost:8123',
  username: process.env.CLICKHOUSE_USER || 'default',
  password: process.env.CLICKHOUSE_PASSWORD || '',
  database: 'default',
});

export default clickhouse;