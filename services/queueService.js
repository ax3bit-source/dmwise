// services/queueService.js
import { getPageAccessToken, getFlowById } from './dbService.js';
import { evaluateRules } from './ruleService.js';
import { sendQueueService } from './sendQueueService.js';
import { getConversationState, updateConversationState } from './stateService.js';
import { executeFlowStep } from './flowInterpreter.js';

class QueueService {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
  }

  /**
   * Accepts incoming webhook elements and pushes them onto the queue
   */
  enqueue(event) {
    this.queue.push(event);
    this.processQueue();
  }

  /**
   * Background process execution coordinator
   */
  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) return;
    this.isProcessing = true;
    const currentEvent = this.queue.shift();

    try {
      await this.handleEvent(currentEvent);
    } catch (error) {
      console.error('❌ Inbound Queue Loop Exception:', error);
    } finally {
      this.isProcessing = false;
      this.processQueue();
    }
  }

  /**
   * Inspects, matches state context, runs nodes, and executes triggers
   */
  async handleEvent(event) {
    const senderId = event.sender?.id;
    const messageText = event.message?.text;
    
    // Safety fallback: Skip own message echoes to avoid infinite processing loops
    if (!senderId || event.message?.is_echo) return;

    try {
      // 1. Identify the targeted Instagram channel and extract page access tokens
      const sampleIgAccountId = "your_stored_instagram_account_id"; 
      const token = await getPageAccessToken(sampleIgAccountId);
      const activeToken = token || process.env.META_PAGE_ACCESS_TOKEN;

      if (!activeToken) {
        console.log('⚠️ Processing aborted: Missing Meta application access credentials.');
        return;
      }

      // 2. Fetch or restore active multi-step session memory tracking contexts
      const userSession = await getConversationState(senderId, sampleIgAccountId);

      // ------------------------------------------------------------------
      // CASE A: User is inside an active, multi-step conversation flow tree
      // ------------------------------------------------------------------
      if (userSession.currentFlowId) {
        // Query the database dynamically for the active JSON tree schema config
        const activeFlow = await getFlowById(userSession.currentFlowId);
        
        if (activeFlow) {
          const { replyText, updatedState } = executeFlowStep(activeFlow, userSession, messageText);
          
          if (updatedState) {
            await updateConversationState(senderId, sampleIgAccountId, updatedState);
          }
          if (replyText) {
            sendQueueService.enqueueMessage(activeToken, senderId, replyText);
          }
          return; // State matching cycle finished successfully
        }
      }

      // ------------------------------------------------------------------
      // CASE B: Evaluation of keywords via global rules matrix matching
      // ------------------------------------------------------------------
      const globalReply = await evaluateRules(sampleIgAccountId, messageText);

      if (globalReply) {
        const cleanInput = messageText.toLowerCase().trim();

        // Check if the matched global keyword specifically kicks off an automation flow tree
        if (cleanInput === 'start' || cleanInput === 'lead') {
          const targetFlowId = 'onboarding_flow_2026';
          const entryFlowConfig = await getFlowById(targetFlowId);

          if (entryFlowConfig) {
            // Pass null as input to trigger execution of the entry/welcome node
            const { replyText, updatedState } = executeFlowStep(entryFlowConfig, userSession, null);
            
            await updateConversationState(senderId, sampleIgAccountId, updatedState);
            sendQueueService.enqueueMessage(activeToken, senderId, replyText);
            return;
          }
        }

        // Standard flat keyword matching execution
        sendQueueService.enqueueMessage(activeToken, senderId, globalReply);
      }

    } catch (error) {
      console.error('❌ Automation runtime processing pipe exception encountered:', error.message);
    }
  }
}

export const queueService = new QueueService();