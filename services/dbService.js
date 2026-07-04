// services/dbService.js

/**
 * Upserts an Instagram channel's credentials into the database.
 * If the channel already exists, it updates the token to ensure it stays fresh.
 */
export async function saveInstagramChannel(channel) {
  const { instagramAccountId, facebookPageId, facebookPageName, pageAccessToken } = channel;

  try {
    console.log(`💾 Persisting channel ${instagramAccountId} to database...`);
    
    // TODO: Execute your actual DB query here. Example:
    // const query = `
    //   INSERT INTO instagram_channels (instagram_account_id, facebook_page_id, facebook_page_name, page_access_token)
    //   VALUES ($1, $2, $3, $4)
    //   ON CONFLICT (instagram_account_id) 
    //   DO UPDATE SET page_access_token = EXCLUDED.page_access_token, facebook_page_name = EXCLUDED.facebook_page_name;
    // `;
    // await db.query(query, [instagramAccountId, facebookPageId, facebookPageName, pageAccessToken]);

    console.log(`✅ Channel ${facebookPageName} (${instagramAccountId}) successfully synced!`);
    return true;
  } catch (error) {
    console.error('❌ Database error saving Instagram channel:', error);
    throw error;
  }
}

/**
 * Retrieves the Page Access Token for a specific Instagram Business Account ID.
 */
export async function getPageAccessToken(instagramAccountId) {
  try {
    // TODO: Fetch the channel credentials from your DB table. Example:
    // const result = await db.query('SELECT page_access_token FROM instagram_channels WHERE instagram_account_id = $1 LIMIT 1', [instagramAccountId]);
    // return result.rows[0]?.page_access_token;
    
    return null; 
  } catch (error) {
    console.error('❌ Database error fetching page token:', error);
    throw error;
  }
}

// Add this inside services/dbService.js

/**
 * Retrieves a specific compiled flow tree configuration from the database
 */
export async function getFlowById(flowId) {
  try {
    // Example query depending on your SQL library:
    // const result = await db.query('SELECT flow_data FROM automation_flows WHERE flow_id = $1 AND is_active = true LIMIT 1', [flowId]);
    // return typeof result.rows[0]?.flow_data === 'string' ? JSON.parse(result.rows[0].flow_data) : result.rows[0]?.flow_data;
    
    return null; 
  } catch (error) {
    console.error('❌ Database error fetching flow config graph:', error);
    throw error;
  }
}