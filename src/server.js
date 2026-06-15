const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const logger = require('./utils/logger');
const { processQuestion } = require('./processors/questionProcessor');

const app = express();

// Middleware
app.use(bodyParser.json());

// Simple health check
app.get('/health', (req, res) => {
  res.status(200).send({ status: 'ok' });
});

// GitHub webhook endpoint
app.post('/webhook/github', async (req, res) => {
  try {
    // Verify webhook signature if SECRET is set
    if (process.env.GITHUB_WEBHOOK_SECRET) {
      const signature = req.headers['x-hub-signature-256'];
      const payload = JSON.stringify(req.body);
      const hmac = crypto.createHmac('sha256', process.env.GITHUB_WEBHOOK_SECRET);
      const calculatedSignature = 'sha256=' + hmac.update(payload).digest('hex');
      
      if (signature !== calculatedSignature) {
        logger.warn('Invalid webhook signature');
        return res.status(401).send('Invalid signature');
      }
    }
    
    // Process the GitHub event
    const eventType = req.headers['x-github-event'];
    const payload = req.body;
    
    // Only process issue comments and new issues
    if (eventType === 'issue_comment' || eventType === 'issues') {
      // For issues, we only want to process when they're opened
      if (eventType === 'issues' && payload.action !== 'opened') {
        return res.status(200).send('Ignored event');
      }
      
      // For comments, we only want to process when they're created
      if (eventType === 'issue_comment' && payload.action !== 'created') {
        return res.status(200).send('Ignored event');
      }
      
      const question = eventType === 'issues' ? payload.issue.body : payload.comment.body;
      const questionContext = {
        source: 'github',
        repo: payload.repository.full_name,
        issueNumber: payload.issue.number,
        questionerId: payload.sender.login,
        url: payload.issue.html_url,
        eventType: eventType,
        commentId: eventType === 'issue_comment' ? payload.comment.id : null
      };
      
      logger.info(`Processing GitHub question from ${questionContext.questionerId} in ${questionContext.repo}#${questionContext.issueNumber}`);
      await processQuestion(question, questionContext);
    }
    
    res.status(200).send('Webhook processed');
  } catch (error) {
    logger.error('Error processing GitHub webhook:', error);
    res.status(500).send('Error processing webhook');
  }
});

// NEW ENDPOINT: Test GitHub webhook endpoint (no signature verification)
app.post('/test/webhook/github', async (req, res) => {
  try {
    const payload = req.body;
    
    // Validate required fields
    if (!payload.issue || !payload.issue.body || !payload.repository || !payload.sender) {
      return res.status(400).send('Invalid payload format. Required fields: issue, repository, sender.');
    }
    
    const eventType = payload.comment ? 'issue_comment' : 'issues';
    const question = eventType === 'issues' ? payload.issue.body : payload.comment.body;
    const questionContext = {
      source: 'github',
      repo: payload.repository.full_name,
      issueNumber: payload.issue.number,
      questionerId: payload.sender.login,
      url: payload.issue.html_url || `https://github.com/${payload.repository.full_name}/issues/${payload.issue.number}`,
      eventType: eventType,
      commentId: eventType === 'issue_comment' ? payload.comment.id : null
    };
    
    logger.info(`Processing test GitHub question from ${questionContext.questionerId} in ${questionContext.repo}#${questionContext.issueNumber}`);
    await processQuestion(question, questionContext);
    
    res.status(200).send({ 
      status: 'success', 
      message: 'Test webhook processed successfully',
      details: {
        source: questionContext.source,
        question: question.substring(0, 100) + (question.length > 100 ? '...' : ''),
        context: questionContext
      }
    });
  } catch (error) {
    logger.error('Error processing test webhook:', error);
    res.status(500).send({
      status: 'error',
      message: 'Error processing test webhook',
      error: error.message
    });
  }
});

// NEW ENDPOINT: Test Rocket.Chat webhook endpoint (no validation)
app.post('/test/webhook/rocketchat', async (req, res) => {
  try {
    const payload = req.body;
    
    // Validate required fields
    if (!payload.text) {
      return res.status(400).send('Invalid payload format. Required field: text');
    }
    
    const question = payload.text;
    const questionContext = {
      source: 'rocketchat',
      channel: payload.channel_name || 'test-channel',
      questionerId: payload.user_name || 'test-user',
      messageId: payload.message_id || `test-${Date.now()}`,
      roomId: payload.channel_id || 'test-room-id'
    };
    
    logger.info(`Processing test Rocket.Chat question from ${questionContext.questionerId} in ${questionContext.channel}`);
    await processQuestion(question, questionContext);
    
    res.status(200).send({ 
      status: 'success', 
      message: 'Test webhook processed successfully',
      details: {
        source: questionContext.source,
        question: question.substring(0, 100) + (question.length > 100 ? '...' : ''),
        context: questionContext
      }
    });
  } catch (error) {
    logger.error('Error processing test Rocket.Chat webhook:', error);
    res.status(500).send({
      status: 'error',
      message: 'Error processing test webhook',
      error: error.message
    });
  }
});

// NEW ENDPOINT: Test approval endpoint
app.post('/test/approval', async (req, res) => {
  try {
    const { answerId = 'test-answer-123', approved = true, userId = 'test-maintainer' } = req.body;
    
    logger.info(`Test approval: Answer ${answerId} ${approved ? 'approved' : 'rejected'} by ${userId}`);
    
    // If approved, simulate posting the answer
    if (approved) {
      logger.info(`Simulating posting answer to the original platform`);
    }
    
    res.status(200).send({
      status: 'success',
      message: `Answer ${approved ? 'approved' : 'rejected'} successfully`,
      details: {
        answerId,
        approved,
        userId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error in test approval:', error);
    res.status(500).send({
      status: 'error',
      message: 'Error processing test approval',
      error: error.message
    });
  }
});

// Rocket.Chat webhook endpoint
app.post('/webhook/rocketchat', async (req, res) => {
  try {
    const payload = req.body;
    
    // Validate required fields
    if (!payload.text || !payload.channel_name) {
      return res.status(400).send('Invalid payload format');
    }
    
    const question = payload.text;
    const questionContext = {
      source: 'rocketchat',
      channel: payload.channel_name,
      questionerId: payload.user_name || 'unknown',
      messageId: payload.message_id || payload._id,
      roomId: payload.channel_id || payload.roomId
    };
    
    logger.info(`Processing Rocket.Chat question from ${questionContext.questionerId} in ${questionContext.channel}`);
    await processQuestion(question, questionContext);
    
    res.status(200).send('Webhook processed');
  } catch (error) {
    logger.error('Error processing Rocket.Chat webhook:', error);
    res.status(500).send('Error processing webhook');
  }
});

// Approval endpoint for the DM_WITH_APPROVAL action
app.post('/api/approve', async (req, res) => {
  try {
    const { userId, answerId, approved, modifiedAnswer } = req.body;
    
    // Here we would implement the logic to handle the approval
    // This would typically involve retrieving the original answer data
    // and then posting it to the appropriate platform
    
    // For now, we'll just log it
    logger.info(`Answer ${answerId} was ${approved ? 'approved' : 'rejected'} by ${userId}`);
    
    res.status(200).send({ status: 'success' });
  } catch (error) {
    logger.error('Error processing approval:', error);
    res.status(500).send('Error processing approval');
  }
});

module.exports = app;