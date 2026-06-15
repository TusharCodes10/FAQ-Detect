# 🤖 FAQ Assistant Bot

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v14+-green.svg)](https://nodejs.org/)
[![Deployed on Render](https://img.shields.io/badge/Deployed%20on-Render-blue.svg)](https://render.com/)
[![Powered by Gemini](https://img.shields.io/badge/AI-Google%20Gemini-red.svg)](https://ai.google.dev/)

## 🌟 Overview

**FAQ Assistant Bot** is an intelligent automation tool that monitors GitHub repositories and Rocket.Chat channels to automatically detect and respond to frequently asked questions. By combining pre-configured FAQs with Google's Gemini AI, it provides accurate, contextual responses to community questions, significantly reducing maintainer workload.

### 🎯 Key Features

- **Multi-Platform Support**: Seamlessly integrates with GitHub Issues/Comments and Rocket.Chat channels
- **Intelligent Question Matching**: Uses Gemini AI to understand question intent, not just keywords
- **Flexible Action System**: Multiple response strategies from auto-reply to approval workflows
- **Context-Aware Responses**: Personalizes answers based on the questioner and platform
- **Maintainer Control**: Approval system ensures quality before automated responses
- **Scalable Architecture**: Handle multiple repositories and channels simultaneously

## 🚀 How It Works

```mermaid
graph LR
    A[User asks question] --> B[Webhook received]
    B --> C[AI analyzes question]
    C --> D{Matches FAQ?}
    D -->|Yes| E[Generate personalized answer]
    D -->|No| F[No action taken]
    E --> G{Action Type}
    G -->|Auto Reply| H[Post answer immediately]
    G -->|Approval| I[Send to maintainer]
    G -->|Notify| J[Alert maintainers]
    I --> K[Maintainer approves]
    K --> H
```

## 📋 Features in Detail

### 1. **Smart Question Detection**
- Uses Google Gemini AI for semantic understanding
- Matches questions based on intent, not just keywords
- Configurable confidence threshold (default: 85%)
- Avoids false positives with careful validation

### 2. **Multiple Action Strategies**
- **`ANSWER_THEN_NOTIFY`**: Instantly replies and notifies maintainers
- **`DM_WITH_APPROVAL`**: Sends answer for maintainer approval first
- **`NOTIFY_USERS`**: Alerts configured users about the match
- **`NOTIFY_DM_WITH_SUGGESTION`**: Private message with suggested answer
- **`NOTIFY_LLM_AGENTS`**: Forward to downstream AI agents

### 3. **Platform Integration**
- **GitHub**: Monitor issues and comments across multiple repositories
- **Rocket.Chat**: Watch multiple channels for questions
- Webhook-based architecture for real-time response

### 4. **Personalized Responses**
- AI adapts FAQ answers to match the specific question
- Maintains technical accuracy while being conversational
- Includes context like user mention, issue number, or channel

## 🛠️ Installation

### Prerequisites
- Node.js v14 or higher
- Google Cloud account with Gemini API access
- GitHub account (for GitHub integration)
- Rocket.Chat instance (for Rocket.Chat integration)

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/faq-assistant-bot.git
cd faq-assistant-bot
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:
```env
# Server Configuration
PORT=3000
NODE_ENV=production

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# GitHub Integration (Optional)
GITHUB_TOKEN=ghp_your_github_token
GITHUB_WEBHOOK_SECRET=your_webhook_secret

# Rocket.Chat Integration (Optional)
ROCKETCHAT_URL=https://your-rocketchat-instance.com
ROCKETCHAT_USER_ID=your_user_id
ROCKETCHAT_TOKEN=your_auth_token
```

### Step 4: Configure Settings
Edit `config/settings.json`:
```json
{
  "actionType": "DM_WITH_APPROVAL",
  "notifyUsers": ["maintainer1", "maintainer2"],
  "matchThreshold": 0.85,
  "platforms": {
    "github": {
      "repositories": ["owner/repo1", "owner/repo2"]
    },
    "rocketchat": {
      "channels": ["help", "support", "dev-questions"]
    }
  }
}
```

### Step 5: Add Your FAQs
Edit `data/faqs.json` to add your frequently asked questions:
```json
[
  {
    "id": "unique-id",
    "question": "How do I contribute?",
    "answer": "To contribute, fork the repo, create a branch...",
    "keywords": ["contribute", "PR", "fork", "pull request"]
  }
]
```

### Step 6: Start the Server
```bash
# Development
npm run dev

# Production
npm start
```

## 🔧 Webhook Configuration

### GitHub Setup
1. Go to your repository → Settings → Webhooks
2. Add webhook URL: `https://your-domain.com/webhook/github`
3. Content type: `application/json`
4. Select events: Issues, Issue comments
5. Add secret (optional but recommended)

### Rocket.Chat Setup
1. Go to Administration → Integrations
2. Create new outgoing webhook
3. Event trigger: Message sent
4. URLs: `https://your-domain.com/webhook/rocketchat`
5. Configure channels to monitor

## 📊 Testing Endpoints

The bot includes test endpoints for development:

```bash
# Test GitHub webhook
curl -X POST http://localhost:3000/test/webhook/github \
  -H "Content-Type: application/json" \
  -d '{
    "issue": {
      "number": 1,
      "body": "How do I set up the development environment?"
    },
    "repository": {
      "full_name": "owner/repo"
    },
    "sender": {
      "login": "testuser"
    }
  }'

# Test Rocket.Chat webhook
curl -X POST http://localhost:3000/test/webhook/rocketchat \
  -H "Content-Type: application/json" \
  -d '{
    "text": "How do I submit a pull request?",
    "channel_name": "help",
    "user_name": "testuser"
  }'

# Test approval system
curl -X POST http://localhost:3000/test/approval \
  -H "Content-Type: application/json" \
  -d '{
    "answerId": "test-123",
    "approved": true,
    "userId": "maintainer1"
  }'
```

## 🚀 Deployment on Render

### Quick Deploy
1. Fork this repository
2. Connect your GitHub account to [Render](https://render.com)
3. Create new Web Service
4. Select your forked repository
5. Configure environment variables
6. Deploy!

### Render Configuration
```yaml
# render.yaml
services:
  - type: web
    name: faq-assistant-bot
    env: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: GEMINI_API_KEY
        sync: false
      - key: GITHUB_TOKEN
        sync: false
```

## 📈 Architecture

```
faq-assistant-bot/
├── src/
│   ├── server.js           # Express server & webhook endpoints
│   ├── index.js            # Application entry point
│   ├── processors/
│   │   ├── questionProcessor.js  # FAQ matching logic
│   │   └── responseGenerator.js  # Answer personalization
│   ├── handlers/
│   │   └── actionHandler.js      # Action execution
│   ├── clients/
│   │   ├── github.js             # GitHub API integration
│   │   └── rocketchat.js         # Rocket.Chat integration
│   ├── config/
│   │   └── configLoader.js       # Configuration management
│   └── utils/
│       ├── logger.js             # Winston logging
│       └── prompts.js            # AI prompt templates
├── config/
│   └── settings.json            # Bot configuration
├── data/
│   └── faqs.json               # FAQ database
└── package.json
```

## 🎯 Use Cases

### For Open Source Projects
- Automatically answer common contributor questions
- Reduce maintainer burden on repetitive queries
- Improve response time for new contributors
- Maintain consistent answers across the team

### For Community Support
- Handle common support tickets
- Provide instant help in chat channels
- Scale support without adding team members
- Track frequently asked questions

### For Documentation Teams
- Identify gaps in documentation
- Understand what users struggle with
- Automate linking to relevant docs
- Improve onboarding experience

## 🔮 Future Enhancements

- [ ] Dashboard for analytics and FAQ management
- [ ] Support for Discord and Slack
- [ ] Multi-language support
- [ ] FAQ auto-generation from past conversations
- [ ] Integration with documentation sites
- [ ] Custom training on project-specific knowledge
- [ ] Sentiment analysis for priority routing
- [ ] A/B testing for answer effectiveness

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Powered by [Google Gemini AI](https://ai.google.dev/)
- Deployed on [Render](https://render.com/)
- Built with [Node.js](https://nodejs.org/) and [Express](https://expressjs.com/)
- Logging by [Winston](https://github.com/winstonjs/winston)

## 📧 Contact & Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/faq-assistant-bot/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/faq-assistant-bot/discussions)
- **Email**: adarshsaxenaa@outlook.com

---

<p align="center">
  Made with ❤️ by the Open Source Community
</p>

<p align="center">
  <a href="https://github.com/yourusername/faq-assistant-bot">View on GitHub</a> •
  <a href="https://your-demo-url.render.com">Live Demo</a> •
  <a href="https://docs.yourproject.com">Documentation</a>
</p>
