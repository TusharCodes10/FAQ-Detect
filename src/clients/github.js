// GitHub API integration
const { Octokit } = require("octokit");
const logger = require('../utils/logger');

class GitHubClient {
  constructor(token) {
    this.octokit = new Octokit({ auth: token });
  }

  /**
   * Post an answer to a GitHub issue or comment
   * @param {object} context - Question context
   * @param {string} answer - Generated answer
   */
  async postAnswer(context, answer) {
    try {
      const { repo, issueNumber, eventType, commentId } = context;
      const [owner, repoName] = repo.split('/');
      
      // If it's a comment, we reply to the comment
      // Otherwise, we comment on the issue
      if (eventType === 'issue_comment' && commentId) {
        await this.octokit.rest.issues.createComment({
          owner,
          repo: repoName,
          issue_number: issueNumber,
          body: `@${context.questionerId} ${answer}`
        });
        logger.info(`Posted answer to issue comment #${commentId} in ${repo}#${issueNumber}`);
      } else {
        await this.octokit.rest.issues.createComment({
          owner,
          repo: repoName,
          issue_number: issueNumber,
          body: `@${context.questionerId} ${answer}`
        });
        logger.info(`Posted answer to issue ${repo}#${issueNumber}`);
      }
    } catch (error) {
      logger.error('Error posting GitHub answer:', error);
      throw error;
    }
  }

  /**
   * Send a notification to a GitHub user
   * @param {string} username - GitHub username
   * @param {object} data - Notification data
   */
  async sendNotification(username, data) {
    try {
      // For GitHub, we can't directly notify users unless we have a discussion or issue to comment on
      // We'll log that this would happen in a real implementation
      logger.info(`Would notify GitHub user ${username} (not implemented)`);
      
      // In a real implementation, you might:
      // 1. Create a new issue assigned to the user
      // 2. @ mention them in an existing thread
      // 3. Use GitHub Discussions if available
    } catch (error) {
      logger.error(`Error sending GitHub notification to ${username}:`, error);
      throw error;
    }
  }

  /**
   * Send a direct message to a GitHub user
   * @param {string} username - GitHub username
   * @param {object} data - Message data
   */
  async sendDirectMessage(username, data) {
    // GitHub doesn't have native DM functionality
    // This is a placeholder for potential integrations
    logger.info(`Would send DM to GitHub user ${username} (not implemented)`);
  }

  /**
   * Send an approval request message
   * @param {string} username - GitHub username
   * @param {object} data - Approval request data
   */
  async sendApprovalMessage(username, data) {
    // GitHub doesn't have native DM functionality
    // This is a placeholder for potential integrations
    logger.info(`Would send approval request to GitHub user ${username} (not implemented)`);
    
    // In a real implementation, you might:
    // 1. Use a GitHub App with custom UI
    // 2. Create a special issue or discussion with approval buttons
    // 3. Use a third-party service to handle the approval flow
  }
}

module.exports = GitHubClient;