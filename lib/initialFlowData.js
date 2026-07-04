// frontend/lib/initialFlowData.js

export const initialNodes = [
  {
    id: 'welcome_node',
    type: 'messageNode', // Maps to our custom component
    position: { x: 250, y: 50 },
    data: { 
      type: 'question', 
      text: 'Hey! Are you a 1) Developer or 2) Creator?', 
      storeVariable: 'user_type' 
    },
  },
  {
    id: 'dev_node',
    type: 'messageNode',
    position: { x: 50, y: 250 },
    data: { 
      type: 'question', 
      text: 'Awesome, a fellow dev! What is your email?', 
      storeVariable: 'email' 
    },
  },
  {
    id: 'creator_node',
    type: 'messageNode',
    position: { x: 450, y: 250 },
    data: { 
      type: 'question', 
      text: 'Love that! What is your email?', 
      storeVariable: 'email' 
    },
  }
];

export const initialEdges = [
  { 
    id: 'e-welcome-dev', 
    source: 'welcome_node', 
    target: 'dev_node', 
    animated: true, 
    label: 'If "1"',
    style: { stroke: '#818cf8' } // Indigo color
  },
  { 
    id: 'e-welcome-creator', 
    source: 'welcome_node', 
    target: 'creator_node', 
    animated: true, 
    label: 'If "2"',
    style: { stroke: '#818cf8' }
  }
];