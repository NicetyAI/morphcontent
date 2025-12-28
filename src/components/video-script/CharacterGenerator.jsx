import { ClaudeService } from './ClaudeService.js';
import { JSONParser } from './JSONParser.js';
import { RetryHandler } from './RetryHandler.js';
import { characterSchema } from './schemas.js';

/**
 * Character Generator - Generate one character at a time
 */
export class CharacterGenerator {
  
  constructor(claudeApiKey) {
    this.claude = new ClaudeService(claudeApiKey);
    this.parser = new JSONParser();
    this.retry = new RetryHandler();
  }
  
  /**
   * Generate a character profile
   * @param {string} industry
   * @param {string} role
   * @returns {Promise<Object>}
   */
  async generateCharacter(industry, role = 'primary presenter') {
    
    console.log(`Generating character for ${industry}...`);
    
    return this.retry.withRetry(async () => {
      const prompt = this.buildCharacterPrompt(industry, role);
      const response = await this.claude.generate(prompt, {
        temperature: 0.8,
        maxTokens: 1500
      });
      
      const character = this.parser.parseAndValidate(
        response,
        characterSchema,
        `character for ${industry}`
      );
      
      console.log(`Character generated: ${character.characterName}`);
      return character;
    }, {
      maxRetries: 2,
      initialDelay: 500,
      onRetry: (attempt, error) => {
        console.log(`Character retry ${attempt}: ${error.message}`);
      }
    });
  }
  
  /**
   * Build character generation prompt
   * @private
   */
  buildCharacterPrompt(industry, role) {
    return `You are creating a character for a ${industry} video. The character is a ${role}.

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON (no markdown, no explanations, no code blocks)
2. Match the exact structure shown in the example
3. Be specific and detailed in descriptions
4. Ensure consistency in character details

Return JSON matching this EXACT structure:

{
  "characterName": "Dr. Sarah Mitchell",
  "age": "Early 40s professional woman",
  "ethnicity": "Caucasian",
  "hairStyle": "Shoulder-length wavy hair in professional style",
  "hairColor": "Dark brown with subtle highlights",
  "eyeColor": "Hazel",
  "skinTone": "Fair with warm undertones",
  "bodyType": "Average build, approximately 5'6\\"",
  "distinctiveFeatures": ["Warm, genuine smile", "Professional demeanor"],
  "outfit": "Navy blue blazer over white blouse, dark grey slacks",
  "accessories": ["Silver watch", "Small pearl earrings", "Wedding ring"],
  "personality": "Confident, approachable, knowledgeable professional who puts clients at ease"
}

Industry-specific guidance for ${industry}:
${this.getIndustryGuidance(industry)}

Generate the character profile now (JSON only):`;
  }
  
  /**
   * Get industry-specific guidance
   * @private
   */
  getIndustryGuidance(industry) {
    const guidance = {
      'automation-ai': 'Modern tech professional, smart casual attire, confident and results-oriented',
      'chiropractic': 'Healthcare professional in medical scrubs or business casual, warm and trustworthy',
      'regenerative-medicine': 'Medical professional in white coat, compassionate and knowledgeable',
      'business-law': 'Professional attorney in business formal attire, authoritative but approachable',
      'health-wellness': 'Wellness coach in comfortable, active wear, energetic and motivating',
      'long-term-care': 'Caring professional in soft-colored scrubs, gentle and compassionate',
      'financial-services': 'Financial advisor in business professional attire, trustworthy and sophisticated',
      'medical-dental': 'Dental professional in medical attire, warm and reassuring',
      'retail': 'Stylish retail associate or brand representative, trendy and approachable',
      'restaurants': 'Chef or restaurant professional in chef whites or upscale casual, passionate and inviting',
      'real-estate': 'Real estate professional in business casual, confident and supportive',
      'home-services': 'Service technician in branded uniform, professional and reliable'
    };
    
    return guidance[industry] || 'Professional appropriate for the industry';
  }
}