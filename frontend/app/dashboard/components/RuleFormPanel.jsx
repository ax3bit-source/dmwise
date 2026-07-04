'use client'; // This is a client-side component

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { createRule } from '@/lib/api';

export default function RuleFormPanel({ isOpen, onClose, accountId, onRuleAdded }) {
  const [keyword, setKeyword] = useState('');
  const [responseText, setResponseText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const newRule = await createRule({
        instagramAccountId: accountId,
        keyword,
        responseText
      });
      
      onRuleAdded(newRule); // Update the UI instantly
      setKeyword('');
      setResponseText('');
      onClose(); // Slide out
    } catch (error) {
      console.error("Failed to create rule:", error);
      // In a real app, trigger a toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0A0A0A] border-l border-white/10 shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-indigo-400" />
                <h2 className="text-lg font-medium text-white">New Automation</h2>
              </div>
              <button 
                onClick={onClose}
                className="text-zinc-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex-1 flex flex-col space-y-6">
              
              {/* Keyword Input Group */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">
                  Trigger Keyword
                </label>
                <p className="text-xs text-zinc-500 mb-2">
                  The word that will trigger this specific response.
                </p>
                <input
                  type="text"
                  required
                  placeholder="e.g., price, demo, link"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full bg-[#121212] border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                />
              </div>

              {/* Response Text Input Group */}
              <div className="space-y-2 flex-1">
                <label className="text-sm font-medium text-zinc-300">
                  Automated Reply
                </label>
                <p className="text-xs text-zinc-500 mb-2">
                  What should DMwise send back to the user?
                </p>
                <textarea
                  required
                  placeholder="Hey! Here is the link to our pricing..."
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  className="w-full h-40 bg-[#121212] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-white/10">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-white text-black font-medium py-3 rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50 flex justify-center items-center"
                >
                  {isSubmitting ? 'Saving...' : 'Save Automation'}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}