'use client'; // Add this to the top of your dashboard

import { useState, useEffect } from 'react';
import { Settings, MessageSquare, Users, BarChart3, Zap } from 'lucide-react';
import { fetchRules } from '@/lib/api';
import RuleFormPanel from '@/components/RuleFormPanel';

export default function DashboardView() {
  const activeAccountId = "your_stored_instagram_account_id"; 
  
  const [rules, setRules] = useState([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live rules from your Express backend on mount
  useEffect(() => {
    const loadRules = async () => {
      try {
        const data = await fetchRules(activeAccountId);
        setRules(data || []);
      } catch (error) {
        console.error("Failed to fetch rules", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadRules();
  }, []);

  const handleRuleAdded = (newRule) => {
    setRules((prev) => [...prev, newRule]); // Update UI instantly without reloading
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex overflow-hidden">
      
      {/* Sidebar (Kept identical to previous step) */}
      {/* ... */}

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-medium tracking-tight mb-2">Automations</h1>
            <p className="text-zinc-400 text-sm">Manage your keyword triggers and flow logic.</p>
          </div>
          <button 
            onClick={() => setIsPanelOpen(true)}
            className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          >
            + New Flow
          </button>
        </header>

        {/* Bento Grid */}
        {isLoading ? (
          <div className="text-zinc-500 animate-pulse">Loading automations...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {rules.map((rule, idx) => (
              <RuleCard 
                key={idx} 
                keyword={rule.keyword} 
                response={rule.responseText} 
                active={rule.isActive} 
              />
            ))}
          </div>
        )}
      </main>

      {/* The Slide-Over Component */}
      <RuleFormPanel 
        isOpen={isPanelOpen} 
        onClose={() => setIsPanelOpen(false)} 
        accountId={activeAccountId}
        onRuleAdded={handleRuleAdded}
      />
    </div>
  );
}

// (Keep RuleCard and NavItem components from the previous step here)
// ...

// Inside your Next.js Dashboard component:
import { Instagram } from 'lucide-react';

export default function DashboardView() {
  
  const handleConnectInstagram = () => {
    // We pass a mock userId for now. Once we set up NextAuth, this will be the real user's ID.
    const userId = "user_789"; 
    window.location.href = `http://localhost:5000/api/auth/meta/login?userId=${userId}`;
  };

  return (
    // ... inside your header or settings panel ...
    <button 
      onClick={handleConnectInstagram}
      className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-violet-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(217,70,239,0.3)]"
    >
      <Instagram size={18} />
      Connect Instagram
    </button>
  );
}