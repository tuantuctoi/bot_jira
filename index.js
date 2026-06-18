const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Health check endpoint for Render
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Jira Telegram Bot is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.listen(PORT, () => {
  console.log(`🌐 Health check server running on port ${PORT}`);
});

require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const JiraClient = require('./jiraClient');

// Validate environment variables
const requiredEnvVars = ['TELEGRAM_BOT_TOKEN', 'JIRA_BASE_URL', 'JIRA_EMAIL', 'JIRA_API_TOKEN'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingVars.join(', ')}`);
  console.error('Please create a .env file based on .env.example');
  process.exit(1);
}

// Initialize Jira client
const jiraClient = new JiraClient(
  process.env.JIRA_BASE_URL,
  process.env.JIRA_EMAIL,
  process.env.JIRA_API_TOKEN
);

// Initialize Telegram bot
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Parse allowed user IDs
const allowedUserIds = process.env.ALLOWED_USER_IDS 
  ? process.env.ALLOWED_USER_IDS.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id))
  : [];

// Middleware to check if user is allowed
function isUserAllowed(userId) {
  if (allowedUserIds.length === 0) return true;
  return allowedUserIds.includes(userId);
}

// Command: /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isUserAllowed(userId)) {
    bot.sendMessage(chatId, '❌ You are not authorized to use this bot.');
    return;
  }

  const welcomeMessage = `
👋 Welcome to Jira Task Bot!

Available commands:
/task <ISSUE-KEY> - Get details of a specific task (e.g., /task PROJ-123)
/mytasks - Get your assigned tasks
/search <JQL> - Search tasks using JQL query
/help - Show this help message

Example:
/task PROJ-123
/mytasks
/search "project = PROJ AND status = 'In Progress'"
  `.trim();

  bot.sendMessage(chatId, welcomeMessage);
});

// Command: /help
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isUserAllowed(userId)) {
    bot.sendMessage(chatId, '❌ You are not authorized to use this bot.');
    return;
  }

  const helpMessage = `
📚 *Jira Task Bot Help*

*Commands:*
/task <ISSUE-KEY> - Get task details
/mytasks - Get your assigned tasks
/search <JQL> - Search with JQL query
/help - Show this help

*Examples:*
\`/task PROJ-123\`
\`/mytasks\`
\`/search project = PROJ AND status = "In Progress"\`

*JQL Tips:*
- assignee = currentUser()
- status = "In Progress"
- priority = High
- created >= -7d
  `.trim();

  bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
});

// Command: /task <issue-key>
bot.onText(/\/task (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const issueKey = match[1].trim().toUpperCase();

  if (!isUserAllowed(userId)) {
    bot.sendMessage(chatId, '❌ You are not authorized to use this bot.');
    return;
  }

  try {
    bot.sendMessage(chatId, '🔍 Fetching task details...');
    const issue = await jiraClient.getIssue(issueKey);
    const message = jiraClient.formatForTelegram(issue);
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error fetching task:', error);
    bot.sendMessage(chatId, `❌ Error: ${error.message}`);
  }
});

// Command: /mytasks
bot.onText(/\/mytasks/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!isUserAllowed(userId)) {
    bot.sendMessage(chatId, '❌ You are not authorized to use this bot.');
    return;
  }

  try {
    bot.sendMessage(chatId, '🔍 Fetching your tasks...');
    const issues = await jiraClient.getMyIssues(10);
    
    if (issues.length === 0) {
      bot.sendMessage(chatId, '✅ You have no unresolved tasks assigned!');
      return;
    }

    bot.sendMessage(chatId, `📋 *Your Tasks (${issues.length}):*`, { parse_mode: 'Markdown' });
    
    for (const issue of issues) {
      const message = jiraClient.formatForTelegram(issue);
      await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  } catch (error) {
    console.error('Error fetching my tasks:', error);
    bot.sendMessage(chatId, `❌ Error: ${error.message}`);
  }
});

// Command: /search <jql>
bot.onText(/\/search (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const jql = match[1].trim();

  if (!isUserAllowed(userId)) {
    bot.sendMessage(chatId, '❌ You are not authorized to use this bot.');
    return;
  }

  try {
    bot.sendMessage(chatId, '🔍 Searching tasks...');
    const issues = await jiraClient.searchIssues(jql, 10);
    
    if (issues.length === 0) {
      bot.sendMessage(chatId, '📭 No tasks found matching your query.');
      return;
    }

    bot.sendMessage(chatId, `📋 *Search Results (${issues.length}):*`, { parse_mode: 'Markdown' });
    
    for (const issue of issues) {
      const message = jiraClient.formatForTelegram(issue);
      await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  } catch (error) {
    console.error('Error searching tasks:', error);
    bot.sendMessage(chatId, `❌ Error: ${error.message}`);
  }
});

// Handle unknown commands
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Ignore if it's a known command
  if (text && text.startsWith('/')) {
    const knownCommands = ['/start', '/help', '/task', '/mytasks', '/search'];
    const isKnown = knownCommands.some(cmd => text.startsWith(cmd));
    
    if (!isKnown) {
      bot.sendMessage(chatId, '❓ Unknown command. Use /help to see available commands.');
    }
  }
});

// Error handling
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

console.log('✅ Jira Telegram Bot is running...');
console.log(`📡 Connected to Jira: ${process.env.JIRA_BASE_URL}`);
console.log(`🤖 Bot is ready to receive commands!`);

// Made with Bob
