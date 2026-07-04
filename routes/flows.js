// backend/routes/flows.js
import express from 'express';
import { supabase } from '../lib/supabaseClient.js';

const router = express.Router();

/**
 * INGEST & SAVE VISUAL FLOW
 * POST /api/flows
 */
router.post('/', async (req, res) => {
  const { flowId, instagramAccountId, flowName, schema } = req.body;

  // Basic validation
  if (!flowId || !instagramAccountId || !schema) {
    return res.status(400).json({ 
      success: false, 
      error: 'Missing required payload parameters: flowId, instagramAccountId, or schema.' 
    });
  }

  try {
    console.log(`💾 Saving visual flow tree for [${flowId}]...`);

    // Perform an Upsert into the Supabase database
    const { data, error } = await supabase
      .from('automation_flows')
      .upsert({
        flow_id: flowId,
        instagram_account_id: instagramAccountId,
        flow_name: flowName || 'Untitled Flow',
        flow_data: schema,
        is_active: true,
        updated_at: new Date().toISOString()
      }, { 
        onConflict: 'flow_id' // If this flow ID already exists, overwrite it
      })
      .select();

    if (error) {
      throw error;
    }

    console.log(`✅ Flow [${flowId}] safely committed to Supabase.`);
    
    return res.status(200).json({ 
      success: true, 
      message: 'Flow successfully compiled and saved.',
      data: data[0]
    });

  } catch (error) {
    console.error('❌ Supabase storage pipeline failed:', error.message);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error while writing to the database.' 
    });
  }
});

export default router;