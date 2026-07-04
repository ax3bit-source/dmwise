// services/ruleService.js

/**
 * Mock rule repository.
 * In production, you would query your DB:
 * "SELECT response_text FROM automation_rules WHERE instagram_account_id = $1 AND is_active = true"
 */
const mockRulesTable = [
  { instagramAccountId: 'your_stored_instagram_account_id', keyword: 'price', responseText: 'Our starter plan is just $49/month! 🚀' },
  { instagramAccountId: 'your_stored_instagram_account_id', keyword: 'demo', responseText: 'You can book a live 1-on-1 demo here: dmwise.com/demo 📅' },
  { instagramAccountId: 'your_stored_instagram_account_id', keyword: 'support', responseText: 'Drop your email, and an agent will jump in!' }
];

/**
 * Matches incoming message text against user rules.
 * Returns the corresponding response text, or a default fallback if no match.
 */
export async function evaluateRules(instagramAccountId, incomingText) {
  if (!incomingText) return null;

  const normalizedText = incomingText.toLowerCase().trim();
  console.log(`🔍 Evaluating rules for text: "${normalizedText}"`);

  // 1. Check for exact keyword or partial matches
  // Production query equivalent: SELECT response_text FROM automation_rules WHERE ... AND LOWER(keyword) = ...
  const matchedRule = mockRulesTable.find(rule => 
    rule.instagramAccountId === instagramAccountId && 
    normalizedText.includes(rule.keyword)
  );

  if (matchedRule) {
    console.log(`🎯 Match found! Trigger keyword: [${matchedRule.keyword}]`);
    return matchedRule.responseText;
  }

  // 2. Default fallback if no keywords hit
  return "Thanks for your message! Our team will get back to you shortly.";
}