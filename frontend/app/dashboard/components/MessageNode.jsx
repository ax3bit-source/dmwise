// frontend/components/MessageNode.jsx
'use client';

import { Handle, Position } from 'reactflow';
import { MessageCircle, Database } from 'lucide-react';

export default function MessageNode({ data }) {
  return (
    <div className="w-[280px] bg-[#121212] border border-white/10 rounded-xl shadow-2xl overflow-hidden text-white relative group transition-all hover:border-indigo-500/50">
      
      {/* Top Handle (Incoming connection) */}
      <Handle 
        type="target" 
        position={Position.Top} 
        className="w-3 h-3 bg-zinc-600 border-2 border-[#121212] rounded-full" 
      />

      {/* Header */}
      <div className="bg-white/5 px-4 py-2 flex items-center gap-2 border-b border-white/10">
        <MessageCircle size={14} className="text-indigo-400" />
        <span className="text-xs font-medium text-zinc-300">
          {data.type === 'question' ? 'Question Node' : 'Statement Node'}
        </span>
      </div>

      {/* Body: Message Text */}
      <div className="p-4">
        <p className="text-sm text-zinc-400 line-clamp-3">
          {data.text || "Enter a message..."}
        </p>
      </div>

      {/* Footer: Variable Capture Badge */}
      {data.storeVariable && (
        <div className="px-4 pb-3 flex items-center gap-1.5">
          <Database size={12} className="text-emerald-400" />
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">
            saves: {data.storeVariable}
          </span>
        </div>
      )}

      {/* Bottom Handle (Outgoing connection) */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 bg-indigo-500 border-2 border-[#121212] rounded-full" 
      />
    </div>
  );
}