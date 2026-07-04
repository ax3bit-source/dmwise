// frontend/lib/flowParser.js

export const parseFlowToJSON = (nodes, edges) => {
  if (!nodes.length) return null;

  // 1. Find the Root Node (A node with no incoming edges)
  const targetNodeIds = new Set(edges.map(edge => edge.target));
  const rootNode = nodes.find(node => !targetNodeIds.has(node.id));

  if (!rootNode) {
    throw new Error("No starting point found. Make sure your flow has a root node.");
  }

  // 2. Create fast lookup maps for O(1) retrieval
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  // Group edges by their source node to easily find children
  const edgeMap = new Map();
  edges.forEach(edge => {
    if (!edgeMap.has(edge.source)) edgeMap.set(edge.source, []);
    edgeMap.get(edge.source).push(edge);
  });

  // 3. The Recursive Tree Builder
  const buildSubTree = (nodeId) => {
    const node = nodeMap.get(nodeId);
    if (!node) return null;

    // Map React Flow data to your DMwise Backend Schema
    const flowNode = {
      id: node.id,
      text: node.data.text,
      type: node.data.type,
      storeVariable: node.data.storeVariable || null,
      branches: []
    };

    const outgoingEdges = edgeMap.get(nodeId) || [];

    outgoingEdges.forEach(edge => {
      // Extract the condition logic. 
      // If the label is 'If "1"', we want to extract just the '1'.
      let condition = 'any';
      if (edge.label) {
        const conditionMatch = edge.label.match(/"([^"]+)"/) || edge.label.match(/'([^']+)'/);
        condition = conditionMatch ? conditionMatch[1] : edge.label;
      }

      const childTree = buildSubTree(edge.target);
      
      if (childTree) {
        flowNode.branches.push({
          condition: condition,
          nextNode: childTree
        });
      }
    });

    // Clean up empty branches to keep the payload lightweight
    if (flowNode.branches.length === 0) {
      delete flowNode.branches;
    }

    return flowNode;
  };

  // 4. Kick off the recursion from the root
  return buildSubTree(rootNode.id);
};