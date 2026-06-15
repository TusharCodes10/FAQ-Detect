// Logging utility
const winston = require('winston');

// Create a custom formatter for logs
const customFormat = winston.format.printf(({ level, message, timestamp }) => {
  return `${timestamp} ${level}: ${message}`;
});

// Configure the logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    customFormat
  ),
  transports: [
    // Console transport for all logs
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp(),
        customFormat
      )
    }),
    // File transport for errors
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    // File transport for all logs
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
});

/**
 * Format an answer for display in test results
 * @param {object} answerData - The generated answer data
 * @returns {object} Formatted answer for display
 */
function formatAnswerForTest(answerData) {
  return {
    matchedFAQ: {
      id: answerData.matchedFAQ.id,
      question: answerData.matchedFAQ.question
    },
    originalQuestion: answerData.originalQuestion,
    generatedAnswer: answerData.generatedAnswer,
    actionTaken: process.env.ACTION_TYPE || 'DM_WITH_APPROVAL', // Get from config
    platform: answerData.context.source,
    confidence: "85%" // You could add this to your answer data
  };
}

// Export the logger methods and the new formatAnswerForTest function
module.exports = {
  info: logger.info.bind(logger),
  warn: logger.warn.bind(logger),
  error: logger.error.bind(logger),
  debug: logger.debug.bind(logger),
  formatAnswerForTest
};