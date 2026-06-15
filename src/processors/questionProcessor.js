// Handles questions
const { GoogleGenerativeAI } = require("@google/generative-ai");
const logger = require('../utils/logger');
const { getFAQs, getConfig } = require('../config/configLoader');
const { createFAQMatchingPrompt } = require('../utils/prompts');
const { generateAnswer } = require('./responseGenerator');
const { handleAction } = require('../handlers/actionHandler');

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

/**
 * Process an incoming question by comparing it to FAQs and taking appropriate action
 * @param {string} question - The question text
 * @param {object} context - The context of the question (source, user, etc.)
 */
async function processQuestion(question, context) {
  try {
    logger.info(`Processing question: "${question.substring(0, 100)}..."`);
    
    // Get FAQs and configuration
    const faqs = await getFAQs();
    const config = await getConfig();
    
    // If no FAQs, we can't process the question
    if (!faqs || faqs.length === 0) {
      logger.warn('No FAQs found. Skipping question processing.');
      return;
    }
    
    // Prepare prompt for the LLM
    const prompt = createFAQMatchingPrompt(question, faqs, config.matchThreshold);
    
    // Query the Gemini model
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.1, // Low temperature for more deterministic responses
        topK: 1,
        topP: 0.95,
        responseMimeType: "application/json",
      }
    });
    
    // Parse the response
    let response;
    try {
      const responseText = result.response.text();
      response = JSON.parse(responseText);
      logger.info(`FAQ matching result: ${JSON.stringify(response)}`);
    } catch (error) {
      logger.error('Error parsing LLM response:', error);
      logger.debug('Raw LLM response:', result.response.text());
      return;
    }
    
    // Check if we have a match
    if (response.isMatch && response.matchedFaqId) {
      const actionType = config.actionType;
      const matchedFAQ = faqs.find(faq => faq.id === response.matchedFaqId);
      
      if (matchedFAQ) {
        logger.info(`Matched FAQ: ${matchedFAQ.id} - ${matchedFAQ.question.substring(0, 50)}...`);
        
        // Generate the answer
        const answer = await generateAnswer(question, matchedFAQ, context);
        
        // Take the configured action
        await handleAction(actionType, answer, context, config);
      } else {
        logger.warn(`Matched FAQ ID ${response.matchedFaqId} not found in database`);
      }
    } else {
      logger.info('No matching FAQ found for the question');
    }
  } catch (error) {
    logger.error('Error processing question:', error);
    // Log error but don't disrupt service
  }
}

module.exports = { processQuestion };