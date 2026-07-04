// routes/broadcasts.js
import express from 'express';
import { sendQueueService } from '../services/sendQueueService.js';
import { logEvent } from '../services/logService.js';

const router = express.Router();

/**
 * TRIGGER A MASS BROADCAST
 * POST /api/broadcasts/send
 */
router.post('/send', async (req, res) => {
  const { instagramAccountId, messageText } = req.body;

  if (!instagramAccountId || !messageText) {
    return res.status(400).json({ success: false, error: 'Missing required broadcast parameters.' });
  }

  try {
    console.log(`📢 Initiating broadcast for channel: ${instagramAccountId}`);

    // 1. Fetch the active page access token
    // const tokenResult = await db.query('SELECT page_access_token FROM instagram_channels WHERE instagram_account_id = $1 LIMIT 1', [instagramAccountId]);
    // const activeToken = tokenResult.rows[0]?.page_access_token;
    const activeToken = process.env.META_PAGE_ACCESS_TOKEN; // Fallback for local testing

    if (!activeToken) {
      return res.status(404).json({ success: false, error: 'Channel token not found.' });
    }

    // 2. Fetch all leads for this channel
    // const leadsResult = await db.query('SELECT instagram_user_id FROM leads_directory WHERE instagram_account_id = $1', [instagramAccountId]);
    // const leads = leadsResult.rows;
    
    // Mock leads for development
    const leads = [{ instagram_user_id: 'user_101' }, { instagram_user_id: 'user_102' }];

    if (leads.length === 0) {
      return res.status(400).json({ success: false, error: 'No leads available to broadcast to.' });
    }

    // 3. Queue the messages
    // We pass them to the sendQueueService, which enforces the 200ms spacing automatically
    leads.forEach(lead => {
      sendQueueService.enqueueMessage(activeToken, lead.instagram_user_id, messageText);
    });

    // 4. Log the broadcast event
    await logEvent(instagramAccountId, 'broadcast_initiated', {
      audienceSize: leads.length,
      messagePreview: messageText.substring(0, 50)
    });

    return res.status(200).json({ 
      success: true, 
      message: `Broadcast queued for ${leads.length} users. Delivery in progress.` 
    });

  } catch (error) {
    console.error('❌ Broadcast engine failure:', error);
    return res.status(500).json({ success: false, error: 'Internal server error during broadcast execution.' });
  }
});

export default router;