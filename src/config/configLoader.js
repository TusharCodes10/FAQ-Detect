const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');

/**
 * Load and parse FAQ data from JSON file
 * @returns {Array} Array of FAQ objects
 */
async function getFAQs() {
  try {
    const faqPath = path.join(__dirname, '../../data/faqs.json');
    const faqData = await fs.readFile(faqPath, 'utf8');
    return JSON.parse(faqData);
  } catch (error) {
    logger.error('Error reading FAQs:', error);
    return [];
  }
}

/**
 * Load and parse configuration from JSON file
 * @returns {Object} Configuration object
 */
async function getConfig() {
  try {
    const configPath = path.join(__dirname, '../../config/settings.json');
    const configData = await fs.readFile(configPath, 'utf8');
    return JSON.parse(configData);
  } catch (error) {
    logger.error('Error reading config:', error);
    // Return default configuration
    return {
      actionType: 'NOTIFY_USERS',
      notifyUsers: [],
      llmAgents: [],
      matchThreshold: 0.8,
      platforms: {
        github: {
          repositories: []
        },
        rocketchat: {
          channels: []
        }
      }
    };
  }
}

module.exports = { getFAQs, getConfig };