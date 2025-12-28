import { ClaudeService } from './ClaudeService.js';
import { JSONParser } from './JSONParser.js';
import { RetryHandler } from './RetryHandler.js';
import { IndustryVoiceService } from './IndustryVoiceService.js';
import { sceneSchema } from './schemas.js';

/**
 * Scene Generator - Generate one scene at a time
 */
export class SceneGenerator {
  
  constructor(claudeApiKey) {
    this.claude = new ClaudeService(claudeApiKey);
    this.parser = new JSONParser();
    this.retry = new RetryHandler();
    this.voiceService = new IndustryVoiceService();
  }
  
  /**
   * Generate a single scene
   * @param {number} sceneNumber
   * @param {string} narrativeBeat
   * @param {string} industry
   * @param {Object|null} character
   * @param {Object|null} previousScene
   * @returns {Promise<Object>}
   */
  async generateScene(sceneNumber, narrativeBeat, industry, character, previousScene) {
    
    console.log(`Generating scene ${sceneNumber}: ${narrativeBeat}...`);
    
    return this.retry.withRetry(async () => {
      const prompt = this.buildScenePrompt(
        sceneNumber,
        narrativeBeat,
        industry,
        character,
        previousScene
      );
      
      const response = await this.claude.generate(prompt, {
        temperature: 0.7,
        maxTokens: 2000
      });
      
      const sceneData = this.parser.parseAndValidate(
        response,
        sceneSchema,
        `scene ${sceneNumber}`
      );
      
      console.log(`Scene ${sceneNumber} complete: "${sceneData.narrationText.substring(0, 50)}..."`);
      
      return {
        sceneNumber,
        ...sceneData
      };
      
    }, {
      maxRetries: 2,
      initialDelay: 500,
      onRetry: (attempt, error) => {
        console.log(`Scene ${sceneNumber} retry ${attempt}: ${error.message}`);
      }
    });
  }
  
  /**
   * Build scene generation prompt
   * @private
   */
  buildScenePrompt(sceneNumber, narrativeBeat, industry, character, previousScene) {
    
    const voice = this.voiceService.getVoice(industry);
    
    let prompt = `You are creating scene ${sceneNumber} for a ${industry} video.

NARRATIVE BEAT: ${narrativeBeat}

TONE: ${voice.toneKeywords.join(', ')}
VOCABULARY TO USE: ${voice.vocabularyPreferences.join(', ')}
WORDS TO AVOID: ${voice.avoidWords.join(', ')}

VOICE SAMPLE: "${voice.voiceSample}"

`;

    // Add character consistency requirements
    if (character && previousScene) {
      prompt += `CRITICAL - CHARACTER MUST REMAIN CONSISTENT:
The character MUST match these exact details from the previous scene:
- Hair: ${character.hairStyle}, ${character.hairColor}
- Eyes: ${character.eyeColor}
- Skin: ${character.skinTone}
- Outfit: ${character.outfit}
- Distinctive Features: ${character.distinctiveFeatures.join(', ')}

DO NOT change any physical characteristics!

`;
    } else if (character) {
      prompt += `CHARACTER IN THIS SCENE:
- Name: ${character.characterName}
- Appearance: ${character.age}, ${character.ethnicity}
- Hair: ${character.hairStyle}, ${character.hairColor}
- Eyes: ${character.eyeColor}
- Outfit: ${character.outfit}
- Personality: ${character.personality}

`;
    }

    prompt += `INSTRUCTIONS:
1. Return ONLY valid JSON (no markdown, no code blocks, no explanations)
2. Match the exact structure in the example below
3. Scene duration is EXACTLY 8 seconds
4. Narration should be ${voice.toneKeywords[0]} and use industry vocabulary
5. Description should be 150-300 words

EXACT JSON STRUCTURE TO RETURN:

{
  "location": "Modern chiropractic office with examination table and spine model",
  "timeOfDay": "Mid-morning with bright natural light",
  "lighting": "Soft natural light from large windows mixed with warm overhead lights",
  "atmosphere": "Professional yet welcoming and reassuring",
  "colorPalette": ["Soft blue", "White", "Warm beige", "Natural wood"],
  "mainDescription": "The scene opens on a modern, clean chiropractic office. Dr. James Rodriguez stands beside an examination table, gesturing warmly toward a comfortable patient chair. Behind him, an anatomical spine model sits on a sleek desk, bathed in morning light. The camera slowly pushes in as he picks up the model with one hand, his other hand pointing to specific vertebrae. His expression is warm and educational - the kind of doctor who takes time to explain. He rotates the model slightly, showing the natural curve of the spine, then sets it down and turns to face the camera directly. His smile is genuine and reassuring. The office feels modern but not sterile - there are subtle touches of warmth like a small plant on the windowsill and family photos on the desk. Everything about the space and his demeanor communicates trust, expertise, and genuine care for patient wellbeing.",
  "cameraShot": "medium-close-up",
  "cameraAngle": "eye-level",
  "cameraMovement": "dolly-forward",
  "focusPoint": "Doctor's warm, professional expression and hand gestures",
  "characterAction": "Picks up spine model, points to vertebrae, explains while looking at camera",
  "facialExpression": "Warm, genuine smile with engaged eyes",
  "eyeExpression": "Bright, focused, conveying expertise and care",
  "gesture": "Points to specific vertebrae on model at 3 seconds, then gestures openly toward camera at 6 seconds",
  "narrationText": "When your spine is out of alignment, it puts pressure on nerves - making simple movements feel difficult.",
  "musicMood": "Hopeful and reassuring",
  "soundEffects": ["Gentle office ambiance at 0s", "Subtle movement of spine model at 3s"]
}

Generate scene ${sceneNumber} for narrative beat "${narrativeBeat}" (JSON only):`;

    return prompt;
  }
}