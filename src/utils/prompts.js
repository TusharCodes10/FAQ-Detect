// Predefined prompts
/**
 * Create a prompt for matching questions to FAQs
 * @param {string} question - The question to match
 * @param {Array} faqs - Array of FAQ objects
 * @param {number} threshold - Confidence threshold for matches
 * @returns {string} Formatted prompt for the LLM
 */
function createFAQMatchingPrompt(question, faqs, threshold = 0.8) {
    return `
  You are an AI assistant that determines if a question matches any of the frequently asked questions (FAQs) below.
  
  FAQs:
  ${faqs.map(faq => `ID: ${faq.id}
  Question: ${faq.question}
  Keywords: ${faq.keywords ? faq.keywords.join(', ') : 'N/A'}
  ---`).join('\n')}
  
  New Question: "${question}"
  
  Your task:
  1. Determine if the new question is semantically similar to any of the FAQs.
  2. Respond with a JSON object in the following format:
  {
    "isMatch": true/false,
    "matchedFaqId": "ID of the matched FAQ or null if no match",
    "confidence": A score between 0 and 1 indicating your confidence in the match,
    "reasoning": "A brief explanation of why you think this is a match or not"
  }
  
  Important guidelines:
  - Only match if you're at least ${threshold * 100}% confident
  - Do not hallucinate or make up matches
  - Consider the intent of the question, not just keywords
  - If multiple FAQs could match, select the one with highest confidence
  - If no FAQs match well, respond with isMatch: false
  - Be extremely careful to avoid false positives
  `;
  }
  
  module.exports = { createFAQMatchingPrompt };