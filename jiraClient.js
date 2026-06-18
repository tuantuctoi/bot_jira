const axios = require('axios');

class JiraClient {
  constructor(baseUrl, email, apiToken) {
    this.baseUrl = baseUrl;
    this.email = email;
    this.apiToken = apiToken;
    
    // Create axios instance with authentication
    this.client = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
  }

  /**
   * Get issue details by key (e.g., PROJ-123)
   */
  async getIssue(issueKey) {
    try {
      const response = await this.client.get(`/rest/api/2/issue/${issueKey}`);
      return this.formatIssue(response.data);
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${error.response.data.errorMessages?.join(', ') || error.response.statusText}`);
      }
      throw error;
    }
  }

  /**
   * Search issues using JQL
   */
  async searchIssues(jql, maxResults = 10) {
    try {
      const response = await this.client.get('/rest/api/2/search', {
        params: {
          jql: jql,
          maxResults: maxResults,
          fields: 'summary,status,assignee,priority,created,updated,description'
        }
      });
      return response.data.issues.map(issue => this.formatIssue(issue));
    } catch (error) {
      if (error.response) {
        throw new Error(`Jira API Error: ${error.response.status} - ${error.response.data.errorMessages?.join(', ') || error.response.statusText}`);
      }
      throw error;
    }
  }

  /**
   * Get issues assigned to current user
   */
  async getMyIssues(maxResults = 10) {
    const jql = `assignee = currentUser() AND resolution = Unresolved ORDER BY updated DESC`;
    return this.searchIssues(jql, maxResults);
  }

  /**
   * Format issue data for display
   */
  formatIssue(issue) {
    const fields = issue.fields;
    return {
      key: issue.key,
      summary: fields.summary,
      status: fields.status?.name || 'Unknown',
      assignee: fields.assignee?.displayName || 'Unassigned',
      priority: fields.priority?.name || 'None',
      created: fields.created,
      updated: fields.updated,
      description: fields.description || 'No description',
      url: `${this.baseUrl}/browse/${issue.key}`
    };
  }

  /**
   * Format issue for Telegram message
   */
  formatForTelegram(issue) {
    const created = new Date(issue.created).toLocaleString('vi-VN');
    const updated = new Date(issue.updated).toLocaleString('vi-VN');
    
    return `
🎫 *${issue.key}*
📝 ${issue.summary}

📊 Status: ${issue.status}
👤 Assignee: ${issue.assignee}
⚡ Priority: ${issue.priority}

📅 Created: ${created}
🔄 Updated: ${updated}

🔗 [View in Jira](${issue.url})
    `.trim();
  }
}

module.exports = JiraClient;

// Made with Bob
