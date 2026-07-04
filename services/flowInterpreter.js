// services/flowInterpreter.js

/**
 * Executes a single structural step inside an active JSON graph layout.
 * @param {Object} flow - The complete JSON flow schema object
 * @param {Object} currentState - The user's active session state snapshot
 * @param {string} incomingText - The text string from the live DM event
 * @returns {Object} { replyText, updatedState }
 */
export function executeFlowStep(flow, currentState, incomingText) {
  const normalizedInput = incomingText ? incomingText.toLowerCase().trim() : '';
  let currentStepId = currentState.currentStepId;
  let contextData = { ...currentState.contextData };

  // 1. If no active node is set, start the flow at the entry node
  if (!currentStepId) {
    const startNode = flow.nodes[flow.startNodeId];
    return {
      replyText: startNode.text,
      updatedState: {
        ...currentState,
        currentFlowId: flow.flowId,
        currentStepId: flow.startNodeId,
        contextData
      }
    };
  }

  const currentNode = flow.nodes[currentStepId];
  if (!currentNode) {
    console.error(`⚠️ Node reference error: ${currentStepId} not found in flow.`);
    return { replyText: null, updatedState: null };
  }

  // 2. Process and save data from the user's input if requested
  if (currentNode.storeVariable && normalizedInput) {
    contextData[currentNode.storeVariable] = incomingText.trim();
    console.log(`📝 Captured Variable [${currentNode.storeVariable}]: "${incomingText.trim()}"`);
  }

  // 3. Determine the next target step ID via transitions or fallbacks
  let nextNodeId = null;

  if (currentNode.transitions && currentNode.transitions.length > 0) {
    // Check keyword matching conditions
    const matchedTransition = currentNode.transitions.find(t => normalizedInput.includes(t.pattern.toLowerCase()));
    if (matchedTransition) {
      nextNodeId = matchedTransition.nextNodeId;
    } else {
      // Input didn't match choices; route to user-defined validation fallback node
      nextNodeId = currentNode.fallbackNodeId || currentStepId;
    }
  } else {
    // Sequential fallback routing
    nextNodeId = currentNode.defaultNextNodeId || null;
  }

  // 4. If the flow has reached its end node, clear session locks
  if (!nextNodeId) {
    return {
      replyText: null, 
      updatedState: {
        ...currentState,
        currentFlowId: null,
        currentStepId: null,
        contextData
      }
    };
  }

  // 5. Fetch next node properties and generate execution payload
  const nextNode = flow.nodes[nextNodeId];
  
  // If the next node is just a statement node, it won't require a follow-up answer.
  // We clear out the step parameters so subsequent messages hit the core rules engine.
  const finalStepId = nextNode.type === 'statement' ? null : nextNodeId;
  const finalFlowId = nextNode.type === 'statement' ? null : flow.flowId;

  return {
    replyText: nextNode.text,
    updatedState: {
      ...currentState,
      currentFlowId: finalFlowId,
      currentStepId: finalStepId,
      contextData
    }
  };
}

// services/flowInterpreter.js
import { upsertLeadRecord } from './crmService.js'; // 👈 Import CRM sync tool

export function executeFlowStep(flow, currentState, incomingText) {
  const normalizedInput = incomingText ? incomingText.toLowerCase().trim() : '';
  let currentStepId = currentState.currentStepId;
  let contextData = { ...currentState.contextData };

  // 1. Initial configuration routing check
  if (!currentStepId) {
    const startNode = flow.nodes[flow.startNodeId];
    return {
      replyText: startNode.text,
      updatedState: { ...currentState, currentFlowId: flow.flowId, currentStepId: flow.startNodeId, contextData }
    };
  }

  const currentNode = flow.nodes[currentStepId];
  if (!currentNode) return { replyText: null, updatedState: null };

  // 2. Extract and preserve parameters
  if (currentNode.storeVariable && normalizedInput) {
    contextData[currentNode.storeVariable] = incomingText.trim();
  }

  // 3. Evaluate transitions map
  let nextNodeId = null;
  if (currentNode.transitions && currentNode.transitions.length > 0) {
    const matchedTransition = currentNode.transitions.find(t => normalizedInput.includes(t.pattern.toLowerCase()));
    nextNodeId = matchedTransition ? matchedTransition.nextNodeId : (currentNode.fallbackNodeId || currentStepId);
  } else {
    nextNodeId = currentNode.defaultNextNodeId || null;
  }

  // ------------------------------------------------------------------
  // 4. FLOW FINALIZATION ROUTE: Session successfully completed!
  // ------------------------------------------------------------------
  if (!nextNodeId) {
    // 👈 Trigger background CRM pipeline capture safely before destroying tracking session states
    upsertLeadRecord(currentState.instagramAccountId, currentState.instagramUserId, contextData)
      .catch(err => console.error('⚠️ Async CRM insertion deferred error:', err.message));

    return {
      replyText: null, 
      updatedState: { ...currentState, currentFlowId: null, currentStepId: null, contextData }
    };
  }

  // 5. Build ongoing frame response data
  const nextNode = flow.nodes[nextNodeId];
  const finalStepId = nextNode.type === 'statement' ? null : nextNodeId;
  const finalFlowId = nextNode.type === 'statement' ? null : flow.flowId;

  // 👈 If the next step is a terminal statement node, save variables to the CRM immediately
  if (nextNode.type === 'statement') {
    upsertLeadRecord(currentState.instagramAccountId, currentState.instagramUserId, contextData)
      .catch(err => console.error('⚠️ Async CRM insertion deferred error:', err.message));
  }

  return {
    replyText: nextNode.text,
    updatedState: { ...currentState, currentFlowId: finalFlowId, currentStepId: finalStepId, contextData }
  };
}