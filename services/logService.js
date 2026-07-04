// backend/services/logService.js
import { createClient } from '@clickhouse/client';
import { v4 as uuidv4 } from 'uuid';

// Initialize ClickHouse Client
const clickhouse = createClient({
  host: process.env.CLICKHOUSE_URL || 'http://localhost:8123',
  username: process.env.CLICKHOUSE_USER || 'default',
  password: process.env.CLICKHOUSE_PASSWORD || '',
  database: 'dmwise_analytics'
});

// Local memory buffer for batching
let logBuffer = [];
const BATCH_SIZE_LIMIT = 5000;
const FLUSH_INTERVAL_MS = 2000; // Flush every 2 seconds regardless of size

/**
 * Pushes an event into the local buffer (Fire and forget)
 */
export function logEvent(instagramAccountId, eventType, metadata = {}) {
  logBuffer.push({
    id: uuidv4(),
    instagram_account_id: instagramAccountId,
    event_type: eventType,
    metadata: JSON.stringify(metadata),
    created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
  });

  if (logBuffer.length >= BATCH_SIZE_LIMIT) {
    flushLogs();
  }
}

/**
 * Sends the batch to ClickHouse and clears the buffer
 */
async function flushLogs() {
  if (logBuffer.length === 0) return;

  // Copy and clear the buffer instantly so new events can keep coming
  const batchToInsert = [...logBuffer];
  logBuffer = []; 

  try {
    await clickhouse.insert({
      table: 'event_logs',
      values: batchToInsert,
      format: 'JSONEachRow',
    });
    console.log(`📊 Flushed ${batchToInsert.length} events to ClickHouse.`);
  } catch (error) {
    console.error('❌ ClickHouse insertion failed:', error);
    // In a bulletproof production system, you would dump these back into 
    // a dead-letter queue in Redis here so you don't lose the data.
  }
}

// Ensure the buffer flushes periodically even if traffic is low
setInterval(flushLogs, FLUSH_INTERVAL_MS);