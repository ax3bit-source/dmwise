// frontend/lib/api.js
import axios from 'axios';

// Point this to your Express backend port
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- RULES API ---
export const fetchRules = async (accountId) => {
  const { data } = await apiClient.get(`/rules/${accountId}`);
  return data.data;
};

export const createRule = async (rulePayload) => {
  const { data } = await apiClient.post('/rules', rulePayload);
  return data.data;
};

// --- LEADS & CRM API ---
export const exportLeadsCsv = (accountId) => {
  // We open this in a new tab to trigger the browser's native file download
  window.open(`${API_URL}/leads/export/${accountId}`, '_blank');
};

// --- BROADCASTS API ---
export const sendBroadcast = async (accountId, messageText) => {
  const { data } = await apiClient.post('/broadcasts/send', { 
    instagramAccountId: accountId, 
    messageText 
  });
  return data;
};