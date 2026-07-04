// frontend/app/builder/page.jsx
'use client';

import { useState, useCallback, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  applyNodeChanges, 
  applyEdgeChanges,
  addEdge
} from 'reactflow';
import 'reactflow/dist/style.css'; // Core styles
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

import MessageNode from '@/components/MessageNode';
import { initialNodes, initialEdges } from '@/lib/initialFlowData';

export default function FlowBuilder() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  // Register our custom aesthetic node
  const nodeTypes = useMemo(() => ({ messageNode: MessageNode }), []);

  // Handle dragging nodes
  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  // Handle deleting or changing edges
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  // Handle drawing a new line between nodes
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#818cf8' } }, eds)),
    []
  );

  return (
    <div className="h-screen w-screen bg-[#0A0A0A] flex flex-col font-sans">
      
      {/* Top Navigation Bar */}
      <header className="h-16 border-b border-white/10 bg-[#0A0A0A]/80 backdrop-blur-md flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <h1 className="text-white font-medium">Onboarding Flow</h1>
        </div>
        
        <button className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          <Save size={16} />
          Save Flow
        </button>
      </header>

      {/* The Interactive Canvas */}
      <div className="flex-1 w-full h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-[#0A0A0A]"
        >
          {/* Subtle dot matrix background */}
          <Background color="#333" gap={24} size={1} />
          <Controls 
            className="bg-[#121212] border border-white/10 fill-white !text-white rounded-lg overflow-hidden shadow-xl" 
            showInteractive={false}
          />
        </ReactFlow>
      </div>
    </div>
  );
}

// Update inside: frontend/app/builder/page.jsx
import { parseFlowToJSON } from '@/lib/flowParser';
import { useState } from 'react';

// ... inside your FlowBuilder component:

const [isSaving, setIsSaving] = useState(false);

const handleSaveFlow = async () => {
  setIsSaving(true);
  try {
    // 1. Parse the visual canvas into the nested JSON tree
    const flowJSON = parseFlowToJSON(nodes, edges);
    
    console.log("Parsed Flow Payload:", JSON.stringify(flowJSON, null, 2));

    // 2. Send to your Express Backend
    // const response = await apiClient.post('/flows', {
    //   name: 'Onboarding Flow 2026',
    //   schema: flowJSON
    // });
    
    // Show a success toast here
    alert("Flow saved successfully!");

  } catch (error) {
    console.error("Failed to parse or save flow:", error.message);
    alert(error.message); // Will show "No starting point found" if missing root
  } finally {
    setIsSaving(false);
  }
};

// ... inside your header JSX:
<button 
  onClick={handleSaveFlow}
  disabled={isSaving}
  className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)] disabled:opacity-50"
>
  <Save size={16} />
  {isSaving ? 'Saving...' : 'Save Flow'}
</button>

const handleSaveFlow = async () => {
  setIsSaving(true);
  try {
    const flowJSON = parseFlowToJSON(nodes, edges);
    
    // Using the apiClient we built earlier
    await apiClient.post('/flows', {
      flowId: 'onboarding_flow_2026', // In a real app, generate this dynamically (e.g., UUID)
      instagramAccountId: 'your_stored_instagram_account_id', 
      flowName: 'Main Onboarding Sequence',
      schema: flowJSON
    });
    
    alert("Flow saved successfully to database!");

  } catch (error) {
    console.error("Failed to parse or save flow:", error.message);
    alert(error.message);
  } finally {
    setIsSaving(false);
  }
};