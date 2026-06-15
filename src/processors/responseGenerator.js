// Generates responses
const { GoogleGenerativeAI } = require("@google/generative-ai");
const logger = require('../utils/logger');

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

/**
 * Generate a personalized answer based on the matched FAQ
 * @param {string} question - The original question
 * @param {object} matchedFAQ - The matched FAQ entry
 * @param {object} context - The context of the question
 * @returns {object} Answer data including the generated response
 */
async function generateAnswer(question, matchedFAQ, context) {
  try {
    logger.info('Generating answer for matched FAQ');
    
    const prompt = `
You are an AI assistant helping open source maintainers answer common questions.

Original FAQ:
Question: ${matchedFAQ.question}
Answer: ${matchedFAQ.answer}

New Question: "${question}"

Context:
- Platform: ${context.source}
- User: ${context.questionerId}
${context.source === 'github' ? `- Repository: ${context.repo}
- Issue/Comment: #${context.issueNumber}` : `- Channel: ${context.channel}`}

Your task:
1. Create a personalized, helpful response based on the FAQ answer
2. Adjust the language to match the specific question being asked
3. Include all relevant details from the original FAQ answer
4. Be warm and welcoming to encourage the open source contributor
5. Be concise and direct
6. Keep the technical accuracy of the original answer

Response:`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7, // Slightly higher for more natural language
        topK: 40,
        topP: 0.95,
      }
    });
    
    const generatedAnswer = result.response.text();
    logger.info(`Generated answer: "${generatedAnswer.substring(0, 100)}..."`);
    
    // Create a unique ID for this answer
    const answerId = `answer-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    return {
      id: answerId,
      originalQuestion: question,
      matchedFAQ: matchedFAQ,
      generatedAnswer: generatedAnswer,
      context: context,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Error generating answer:', error);
    throw error;
  }
}

module.exports = { generateAnswer };