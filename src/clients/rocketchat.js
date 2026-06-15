// Rocket.Chat API integration
const fetch = require('node-fetch');
const logger = require('../utils/logger');

class RocketChatClient {
  constructor(config) {
    this.url = config.url;
    this.userId = config.userId;
    this.token = config.token;
    this.headers = {
      'Content-Type': 'application/json',
      'X-User-Id': this.userId,
      'X-Auth-Token': this.token
    };
  }

  /**
   * Post an answer to a Rocket.Chat channel
   * @param {object} context - Question context
   * @param {string} answer - Generated answer
   */
  async postAnswer(context, answer) {
    try {
      const { roomId, channel, questionerId } = context;
      
      // Format the message with a mention if we have a questioner ID
      const message = questionerId && questionerId !== 'unknown' 
        ? `@${questionerId} ${answer}`
        : answer;
      
      const endpoint = `${this.url}/api/v1/chat.postMessage`;
      const payload = {
        channel: roomId || channel,
        text: message
      };
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Rocket.Chat API error: ${JSON.stringify(errorData)}`);
      }
      
      logger.info(`Posted answer to Rocket.Chat channel ${channel}`);
    } catch (error) {
      logger.error('Error posting Rocket.Chat answer:', error);
      throw error;
    }
  }

  /**
   * Send a notification to a Rocket.Chat user
   * @param {string} username - Rocket.Chat username
   * @param {object} data - Notification data
   */
  async sendNotification(username, data) {
    try {
      const endpoint = `${this.url}/api/v1/chat.postMessage`;
      const payload = {
        channel: `@${username}`,
        text: `**${data.title}**\n\n${data.message}`
      };
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Rocket.Chat API error: ${JSON.stringify(errorData)}`);
      }
      
      logger.info(`Sent notification to Rocket.Chat user ${username}`);
    } catch (error) {
      logger.error(`Error sending notification to ${username}:`, error);
      throw error;
    }
  }

  /**
   * Send a direct message to a Rocket.Chat user
   * @param {string} username - Rocket.Chat username
   * @param {object} data - Message data
   */
  async sendDirectMessage(username, data) {
    // Reuse the notification method since it already sends DMs
    await this.sendNotification(username, data);
  }

  /**
   * Send an approval request message with buttons
   * @param {string} username - Rocket.Chat username
   * @param {object} data - Approval request data
   */
  async sendApprovalMessage(username, data) {
    try {
      // First, we need to create a direct message room or get its ID
      const createDMEndpoint = `${this.url}/api/v1/im.create`;
      const createDMPayload = { username };
      
      const dmResponse = await fetch(createDMEndpoint, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(createDMPayload)
      });
      
      if (!dmResponse.ok) {
        const errorData = await dmResponse.json();
        throw new Error(`Failed to create DM room: ${JSON.stringify(errorData)}`);
      }
      
      const dmData = await dmResponse.json();
      const roomId = dmData.room._id;
      
      // Now send a message with attachment buttons
      const endpoint = `${this.url}/api/v1/chat.postMessage`;
      const payload = {
        roomId,
        text: `**${data.title}**\n\n${data.message}`,
        attachments: [{
          actions: [
            {
              type: 'button',
              text: 'Approve',
              msg: `/approve-faq ${data.answerId} true`,
              msg_in_chat_window: true,
              msg_processing_type: 'sendMessage'
            },
            {
              type: 'button',
              text: 'Reject',
              msg: `/approve-faq ${data.answerId} false`,
              msg_in_chat_window: true,
              msg_processing_type: 'sendMessage'
            },
            {
              type: 'button',
              text: 'Edit & Approve',
              msg: `/edit-faq ${data.answerId}`,
              msg_in_chat_window: true,
              msg_processing_type: 'sendMessage'
            }
          ]
        }]
      };
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Rocket.Chat API error: ${JSON.stringify(errorData)}`);
      }
      
      logger.info(`Sent approval request to Rocket.Chat user ${username}`);
    } catch (error) {
      logger.error(`Error sending approval request to ${username}:`, error);
      throw error;
    }
  }
}

module.exports = RocketChatClient;