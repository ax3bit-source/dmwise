// frontend/components/ManageBilling.jsx
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Settings, Loader2 } from 'lucide-react';

export default function ManageBilling() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);

  const handleManage = async () => {
    if (!session?.user) return;
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/billing/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Failed to load portal');
      }
    } catch (error) {
      console.error('Portal error:', error);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleManage}
      disabled={isLoading}
      className="flex items-center gap-2 bg-[#1A1A1A] border border-white/10 text-zinc-300 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#222] hover:text-white transition-colors"
    >
      {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Settings size={16} />}
      Manage Billing
    </button>
  );
}