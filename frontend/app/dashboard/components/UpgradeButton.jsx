// frontend/components/UpgradeButton.jsx
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Sparkles, Loader2 } from 'lucide-react';

export default function UpgradeButton() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!session?.user) return;
    setIsLoading(true);

    try {
      // Call your Express backend
      const response = await fetch('http://localhost:5000/api/billing/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: session.user.id,
          email: session.user.email
        }),
      });

      const data = await response.json();

      if (data.url) {
        // Redirect the user to the secure Stripe Checkout page
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Checkout failed:', error);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleUpgrade}
      disabled={isLoading}
      className="relative group inline-flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium text-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]"
    >
      {isLoading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        <Sparkles size={18} className="text-indigo-200 group-hover:text-white transition-colors" />
      )}
      Upgrade to Pro
    </button>
  );
}