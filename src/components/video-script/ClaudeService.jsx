/**
 * Claude Service - Wrapper for Anthropic Claude API
 */
export class ClaudeService {
  
  constructor(apiKey) {
    this.apiKey = apiKey;
  }
  
  /**
   * Call Claude API
   * @param {string} prompt
   * @param {Object} options
   * @returns {Promise<string>}
   */
  async generate(prompt, options = {}) {
    
    const {
      temperature = 0.7,
      maxTokens = 2000,
      systemPrompt
    } = options;
    
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: maxTokens,
          temperature,
          system: systemPrompt,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Claude API error: ${error.error?.message || 'Unknown error'}`);
      }
      
      const data = await response.json();
      const textContent = data.content.find(c => c.type === 'text');
      
      if (!textContent) {
        throw new Error('No text content in Claude response');
      }
      
      return textContent.text;
      
    } catch (error) {
      console.error('Claude API error:', error);
      throw new Error(`Claude API failed: ${error.message}`);
    }
  }
}