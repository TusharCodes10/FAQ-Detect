// Handles actions
const logger = require('../utils/logger');
const GitHubClient = require('../clients/github');
const RocketChatClient = require('../clients/rocketchat');

/**
 * Handle the appropriate action based on configuration
 * @param {string} actionType - Type of action to take
 * @param {object} answerData - Generated answer data
 * @param {object} context - Original question context
 * @param {object} config - System configuration
 */
async function handleAction(actionType, answerData, context, config) {
  logger.info(`Handling action: ${actionType}`);
  
  try {
    // Initialize the appropriate client based on the source
    const client = context.source === 'github' 
      ? new GitHubClient(process.env.GITHUB_TOKEN)
      : new RocketChatClient({
          url: process.env.ROCKETCHAT_URL,
          userId: process.env.ROCKETCHAT_USER_ID,
          token: process.env.ROCKETCHAT_TOKEN
        });
    
    switch (actionType) {
      case 'NOTIFY_USERS':
        await notifyUsers(client, config.notifyUsers, answerData);
        break;
        
      case 'NOTIFY_DM_WITH_SUGGESTION':
        await notifyUsersDM(client, config.notifyUsers, answerData);
        break;
        
      case 'NOTIFY_LLM_AGENTS':
        await notifyLLMAgents(client, config.llmAgents, answerData);
        break;
        
      case 'DM_WITH_APPROVAL':
        await dmWithApprovalFlow(client, config.notifyUsers, answerData);
        break;
        
      case 'ANSWER_THEN_NOTIFY':
        await answerThenNotify(client, config.notifyUsers, answerData);
        break;
        
      default:
        logger.warn(`Unknown action type: ${actionType}`);
    }
  } catch (error) {
    logger.error(`Error handling action ${actionType}:`, error);
  }
}

/**
 * Notify configured users about the question and answer
 */
async function notifyUsers(client, users, answerData) {
  const { context, generatedAnswer, originalQuestion } = answerData;
  
  for (const user of users) {
    try {
      await client.sendNotification(user, {
        title: `New question matched an FAQ`,
        message: `
Question from: ${context.questionerId}
Platform: ${context.source}
${context.source === 'github' ? `Repository: ${context.repo}
Issue: #${context.issueNumber}` : `Channel: ${context.channel}`}

Original question:
${originalQuestion}

Suggested answer:
${generatedAnswer}
`,
        questionContext: context
      });
      logger.info(`Notified user ${user} about question`);
    } catch (error) {
      logger.error(`Error notifying user ${user}:`, error);
    }
  }
}

/**
 * Send direct messages to configured users with the suggested answer
 */
async function notifyUsersDM(client, users, answerData) {
  const { context, generatedAnswer, originalQuestion } = answerData;
  
  for (const user of users) {
    try {
      await client.sendDirectMessage(user, {
        title: `FAQ Assistant - Suggested Answer`,
        message: `
I found a question that matches one of our FAQs:

Question from: ${context.questionerId}
Platform: ${context.source}
${context.source === 'github' ? `Repository: ${context.repo}
Issue: #${context.issueNumber}` : `Channel: ${context.channel}`}

Original question:
${originalQuestion}

Suggested answer:
${generatedAnswer}

No action is required - this is just an FYI.
`,
        questionContext: context
      });
      logger.info(`Sent DM to user ${user} with suggested answer`);
    } catch (error) {
      logger.error(`Error sending DM to user ${user}:`, error);
    }
  }
}

/**
 * Notify configured LLM agents
 */
async function notifyLLMAgents(client, agents, answerData) {
  // Implementation for downstream LLM agents would go here
  // This is a placeholder for future implementation
  logger.info(`Would notify ${agents.length} LLM agents (not implemented yet)`);
}

/**
 * Send DMs to users with approval buttons for the suggested answer
 */
async function dmWithApprovalFlow(client, users, answerData) {
  const { id, context, generatedAnswer, originalQuestion } = answerData;
  
  for (const user of users) {
    try {
      await client.sendApprovalMessage(user, {
        title: `FAQ Assistant - Approve Answer`,
        message: `
I found a question that matches one of our FAQs and prepared an answer:

Question from: ${context.questionerId}
Platform: ${context.source}
${context.source === 'github' ? `Repository: ${context.repo}
Issue/Comment: #${context.issueNumber}` : `Channel: ${context.channel}`}

Original question:
${originalQuestion}

Suggested answer:
${generatedAnswer}

Would you like me to post this answer?
`,
        answerId: id,
        questionContext: context
      });
      logger.info(`Sent approval request to user ${user}`);
    } catch (error) {
      logger.error(`Error sending approval request to user ${user}:`, error);
    }
  }
}

/**
 * Post the answer immediately and then notify configured users
 */
async function answerThenNotify(client, users, answerData) {
  const { context, generatedAnswer } = answerData;
  
  try {
    // Post the answer
    await client.postAnswer(context, generatedAnswer);
    logger.info(`Posted answer to ${context.source}`);
    
    // Notify the configured users
    for (const user of users) {
      try {
        await client.sendNotification(user, {
          title: `FAQ Assistant - Answer Posted`,
          message: `
I've answered a question on ${context.source}:

${context.source === 'github' ? `Repository: ${context.repo}
Issue/Comment: #${context.issueNumber}` : `Channel: ${context.channel}`}

Here's what I posted:
${generatedAnswer}
`,
          questionContext: context
        });
        logger.info(`Notified user ${user} about posted answer`);
      } catch (error) {
        logger.error(`Error notifying user ${user} after posting:`, error);
      }
    }
  } catch (error) {
    logger.error(`Error posting answer:`, error);
  }
}

module.exports = { handleAction };