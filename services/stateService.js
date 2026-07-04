// services/stateService.js

// Mock state table session mirror
let mockSessionStates = [];

/**
 * Retrieves or initializes the session context memory for an interacting customer
 */
export async function getConversationState(instagramUserId, instagramAccountId) {
  const now = new Date();
  
  // Clean up expired state frames instantly
  mockSessionStates = mockSessionStates.filter(state => state.expiresAt > now);

  const existingState = mockSessionStates.find(
    s => s.instagramUserId === instagramUserId && s.instagramAccountId === instagramAccountId
  );

  if (existingState) return existingState;

  // If no session exists, return a completely fresh, unlinked baseline frame
  return {
    instagramUserId,
    instagramAccountId,
    currentFlowId: null,
    currentStepId: null,
    contextData: {}
  };
}

/**
 * Commits a state alteration sequence to database tables
 */
export async function updateConversationState(instagramUserId, instagramAccountId, updatePayload) {
  const index = mockSessionStates.findIndex(
    s => s.instagramUserId === instagramUserId && s.instagramAccountId === instagramAccountId
  );

  const expirationWindow = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24-hour lifetime window

  const finalizedState = {
    instagramUserId,
    instagramAccountId,
    currentFlowId: updatePayload.currentFlowId || null,
    currentStepId: updatePayload.currentStepId || null,
    contextData: updatePayload.contextData || {},
    expiresAt: expirationWindow
  };

  if (index !== -1) {
    mockSessionStates[index] = finalizedState;
  } else {
    mockSessionStates.push(finalizedState);
  }

  console.log(`🧠 Session Saved for user ${instagramUserId} -> Node: [${finalizedState.currentStepId || 'None'}]`);
  return finalizedState;
}
// backend/services/stateService.js
import { redisClient } from '../lib/redisClient.js';

const SESSION_TTL_SECONDS = 24 * 60 * 60; // 24 hours

/**
 * Retrieves the session context memory for an interacting customer from Redis
 */
export async function getConversationState(instagramUserId, instagramAccountId) {
  const redisKey = `state:${instagramAccountId}:${instagramUserId}`;
  
  try {
    const rawState = await redisClient.get(redisKey);
    
    if (rawState) {
      return JSON.parse(rawState);
    }

    // If no session exists in Redis, return a fresh baseline frame
    return {
      instagramUserId,
      instagramAccountId,
      currentFlowId: null,
      currentStepId: null,
      contextData: {}
    };
  } catch (error) {
    console.error('❌ Redis read error:', error);
    throw error;
  }
}

/**
 * Commits a state alteration sequence to Redis with an auto-expiring TTL
 */
export async function updateConversationState(instagramUserId, instagramAccountId, updatePayload) {
  const redisKey = `state:${instagramAccountId}:${instagramUserId}`;
  
  const finalizedState = {
    instagramUserId,
    instagramAccountId,
    currentFlowId: updatePayload.currentFlowId || null,
    currentStepId: updatePayload.currentStepId || null,
    contextData: updatePayload.contextData || {}
  };

  try {
    // Save to Redis and set it to automatically expire in 24 hours
    await redisClient.set(redisKey, JSON.stringify(finalizedState), {
      EX: SESSION_TTL_SECONDS
    });

    console.log(`🧠 Redis Session Saved: ${instagramUserId} -> Node: [${finalizedState.currentStepId || 'None'}]`);
    return finalizedState;
  } catch (error) {
    console.error('❌ Redis write error:', error);
    throw error;
  }
}