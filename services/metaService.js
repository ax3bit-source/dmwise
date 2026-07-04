// services/metaService.js
import axios from 'axios';

const GRAPH_VERSION = 'v19.0';
const BASE_URL = `https://graph.facebook.com/${GRAPH_VERSION}`;

/**
 * 1. Exchange short-lived token for a 60-day long-lived token
 */
export async function getLongLivedUserToken(shortLivedToken) {
  try {
    const response = await axios.get(`${BASE_URL}/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        fb_exchange_token: shortLivedToken,
      },
    });
    return response.data.access_token;
  } catch (error) {
    console.error('❌ Failed exchanging for long-lived token:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * 2. Fetch Pages and discover linked Instagram Business Accounts
 */
export async function getConnectedInstagramAccounts(longLivedUserToken) {
  try {
    // Fetch all Facebook Pages managed by this user token
    const pagesResponse = await axios.get(`${BASE_URL}/me/accounts`, {
      params: { access_token: longLivedUserToken },
    });

    const pages = pagesResponse.data.data; // Array of pages
    const connectedAccounts = [];

    // For each page, look up its linked Instagram Business Account
    for (const page of pages) {
      const pageId = page.id;
      const pageToken = page.access_token; // This acts as a permanent token for automation

      const igResponse = await axios.get(`${BASE_URL}/${pageId}`, {
        params: {
          fields: 'instagram_business_account,name',
          access_token: pageToken,
        },
      });

      const instagramAccount = igResponse.data.instagram_business_account;

      if (instagramAccount) {
        connectedAccounts.push({
          facebookPageId: pageId,
          facebookPageName: page.name,
          pageAccessToken: pageToken, // 💡 Crucial: Used to reply to DMs later
          instagramAccountId: instagramAccount.id,
        });
      }
    }

    return connectedAccounts;
  } catch (error) {
    console.error('❌ Error discovering Instagram accounts:', error.response?.data || error.message);
    throw error;
  }
}
/**
 * 3. SEND INSTAGRAM DIRECT MESSAGE
 * Sends a text response back to the user via the Instagram Graph API.
 * Uses the Page Access Token associated with the Instagram account.
 */
export async function sendInstagramDM(pageAccessToken, recipientId, textMessage) {
  try {
    console.log(`📤 Sending message to recipient ${recipientId}...`);

    const response = await axios.post(
      `https://graph.facebook.com/v19.0/me/messages`,
      {
        recipient: { id: recipientId },
        message: { text: textMessage },
      },
      {
        params: { access_token: pageAccessToken },
      }
    );

    console.log(`✅ Message sent successfully! Message ID: ${response.data.message_id}`);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to send Instagram DM:', error.response?.data || error.message);
    throw error;
  }
}