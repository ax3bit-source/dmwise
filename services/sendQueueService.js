// services/sendQueueService.js
import { sendInstagramDM } from './metaService.js';

class SendQueueService {
  constructor() {
    this.outboundQueue = [];
    this.isProcessing = false;
    this.RATE_LIMIT_INTERVAL_MS = 200; // 5 messages per second max spacing
  }

  /**
   * Adds an outbound message job to the queue
   */
  enqueueMessage(pageAccessToken, recipientId, textMessage) {
    this.outboundQueue.push({ pageAccessToken, recipientId, textMessage });
    console.log(`⏳ Outbound message queued. Pending items: ${this.outboundQueue.length}`);
    this.startWorker();
  }

  /**
   * Starts the worker processing loop if it isn't running already
   */
  async startWorker() {
    if (this.isProcessing || this.outboundQueue.length === 0) return;

    this.isProcessing = true;
    
    // Dequeue the oldest outbound message request
    const { pageAccessToken, recipientId, textMessage } = this.outboundQueue.shift();

    try {
      await sendInstagramDM(pageAccessToken, recipientId, textMessage);
    } catch (error) {
      console.error(`❌ Send queue worker failed to deliver to ${recipientId}:`, error.message);
      // Optional: Add retry logic here if the failure wasn't due to a bad token
    }

    // Enforce an explicit delay before releasing the lock for the next execution pass
    setTimeout(() => {
      this.isProcessing = false;
      this.startWorker();
    }, this.RATE_LIMIT_INTERVAL_MS);
  }
}

export const sendQueueService = new SendQueueService();