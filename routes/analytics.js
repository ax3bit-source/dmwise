// backend/routes/analytics.js
import express from 'express';
import { createClient } from '@clickhouse/client';

const router = express.Router();
const clickhouse = createClient({ /* config */ });

/**
 * GET TIME-SERIES METRICS FOR DASHBOARD
 * GET /api/analytics/timeseries/:instagramAccountId
 */
router.get('/timeseries/:instagramAccountId', async (req, res) => {
  const { instagramAccountId } = req.params;
  const { interval = '1 HOUR' } = req.query; // Default to hourly intervals

  try {
    // High-performance columnar aggregation query
    const query = `
      SELECT 
        toStartOfInterval(created_at, INTERVAL ${interval}) AS time_bucket,
        countIf(event_type = 'webhook_received') AS total_received,
        countIf(event_type = 'message_sent') AS total_sent,
        countIf(event_type = 'flow_completed') AS total_completed
      FROM event_logs
      WHERE instagram_account_id = {accountId: String}
        AND created_at >= now() - INTERVAL 7 DAY
      GROUP BY time_bucket
      ORDER BY time_bucket ASC
    `;

    const resultSet = await clickhouse.query({
      query,
      query_params: { accountId: instagramAccountId },
      format: 'JSONEachRow'
    });

    const dataset = await resultSet.json();
    return res.status(200).json({ success: true, data: dataset });

  } catch (error) {
    console.error('❌ ClickHouse query failure:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve analytics.' });
  }
});

export default router;