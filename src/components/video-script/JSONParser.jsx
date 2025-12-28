export class JSONParser {
  
  /**
   * Parse and validate AI response
   * @template T
   * @param {string} response
   * @param {import('zod').ZodSchema<T>} schema
   * @param {string} context
   * @returns {T}
   */
  parseAndValidate(response, schema, context = 'response') {
    
    // Clean the response
    const cleaned = this.cleanResponse(response);
    
    // Parse JSON
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (error) {
      // Try to extract JSON from markdown
      const extracted = this.extractJSON(cleaned);
      try {
        parsed = JSON.parse(extracted);
      } catch (innerError) {
        throw new Error(
          `Failed to parse JSON for ${context}.\n` +
          `Original error: ${error.message}\n` +
          `Response preview: ${response.substring(0, 200)}...`
        );
      }
    }
    
    // Validate with Zod
    const result = schema.safeParse(parsed);
    
    if (!result.success) {
      const errors = result.error.errors.map(e => 
        `${e.path.join('.')}: ${e.message}`
      ).join('\n');
      
      throw new Error(
        `Schema validation failed for ${context}:\n${errors}\n\n` +
        `Received data: ${JSON.stringify(parsed, null, 2).substring(0, 500)}`
      );
    }
    
    return result.data;
  }
  
  /**
   * Clean AI response
   * @private
   * @param {string} response
   * @returns {string}
   */
  cleanResponse(response) {
    let cleaned = response.trim();
    
    // Remove markdown code blocks
    cleaned = cleaned.replace(/```json\n?/gi, '');
    cleaned = cleaned.replace(/```\n?/g, '');
    
    // Remove any text before first {
    const firstBrace = cleaned.indexOf('{');
    if (firstBrace > 0) {
      cleaned = cleaned.substring(firstBrace);
    }
    
    // Remove any text after last }
    const lastBrace = cleaned.lastIndexOf('}');
    if (lastBrace !== -1 && lastBrace < cleaned.length - 1) {
      cleaned = cleaned.substring(0, lastBrace + 1);
    }
    
    // Fix common issues
    cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1'); // Trailing commas
    cleaned = cleaned.replace(/'/g, '"'); // Single quotes
    cleaned = cleaned.replace(/\n/g, ' '); // Newlines in strings
    
    return cleaned;
  }
  
  /**
   * Extract JSON from mixed content
   * @private
   * @param {string} text
   * @returns {string}
   */
  extractJSON(text) {
    // Try different patterns
    const patterns = [
      /\{[\s\S]*\}/,  // Any JSON object
      /\[[\s\S]*\]/   // Any JSON array
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }
    
    return text;
  }
}