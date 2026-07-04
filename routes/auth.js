// backend/routes/auth.js
import express from 'express';
import axios from 'axios';
import { supabase } from '../lib/supabaseClient.js';

const router = express.Router();

/**
 * 1. REDIRECT USER TO FACEBOOK
 * GET /api/auth/meta/login
 */
router.get('/meta/login', (req, res) => {
  // In a real app, pass the user's ID in the 'state' parameter 
  // so you know who to link the account to when Facebook redirects back.
  const state = req.query.userId || 'demo_user'; 
  
  const facebookAuthUrl = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${process.env.META_APP_ID}&redirect_uri=${process.env.REDIRECT_URI}&state=${state}&scope=instagram_basic,instagram_manage_messages,pages_manage_metadata,pages_read_engagement`;
  
  res.redirect(facebookAuthUrl);
});

/**
 * 2. CALLBACK HANDLER & TOKEN EXCHANGE
 * GET /api/auth/meta/callback
 */
router.get('/meta/callback', async (req, res) => {
  const { code, state: userId } = req.query;

  if (!code) {
    return res.status(400).send('Authorization failed: No code provided.');
  }

  try {
    console.log(`🔐 Initiating token exchange for user: ${userId}`);

    // STEP A: Exchange code for Short-Lived User Token
    const { data: shortLivedData } = await axios.get(`https://graph.facebook.com/v20.0/oauth/access_token`, {
      params: {
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        redirect_uri: process.env.REDIRECT_URI,
        code,
      }
    });
    const shortLivedToken = shortLivedData.access_token;

    // STEP B: Exchange for Long-Lived User Token (Valid for 60 days)
    const { data: longLivedData } = await axios.get(`https://graph.facebook.com/v20.0/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        fb_exchange_token: shortLivedToken,
      }
    });
    const longLivedUserToken = longLivedData.access_token;

    // STEP C: Fetch the user's Facebook Pages to get the Page Access Token
    // (This token never expires as long as the user doesn't revoke permission)
    const { data: pagesData } = await axios.get(`https://graph.facebook.com/v20.0/me/accounts`, {
      params: { access_token: longLivedUserToken }
    });

    const page = pagesData.data[0]; // Assuming they connected their primary page
    if (!page) throw new Error("No Facebook Page found linked to this account.");
    
    const pageAccessToken = page.access_token;
    const pageId = page.id;

    // STEP D: Fetch the linked Instagram Business Account ID
    const { data: igData } = await axios.get(`https://graph.facebook.com/v20.0/${pageId}`, {
      params: {
        fields: 'instagram_business_account',
        access_token: pageAccessToken
      }
    });

    const instagramAccountId = igData.instagram_business_account?.id;
    if (!instagramAccountId) throw new Error("No Instagram Business Account linked to this Facebook Page.");

    // STEP E: Save everything to Supabase
    await supabase.from('instagram_channels').upsert({
      user_id: userId,
      instagram_account_id: instagramAccountId,
      facebook_page_id: pageId,
      page_access_token: pageAccessToken,
      is_active: true,
      updated_at: new Date().toISOString()
    }, { onConflict: 'instagram_account_id' });

    console.log(`✅ Successfully connected Instagram Account: ${instagramAccountId}`);

    // Redirect the user back to your Next.js dashboard with a success flag
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?connection=success`);

  } catch (error) {
    console.error('❌ OAuth Exchange Error:', error.response?.data || error.message);
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?connection=error`);
  }
});

export default router;