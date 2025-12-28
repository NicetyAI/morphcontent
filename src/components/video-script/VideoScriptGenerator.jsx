import { CharacterGenerator } from './CharacterGenerator.js';
import { SceneGenerator } from './SceneGenerator.js';
import { PromptGenerator } from './PromptGenerator.js';
import { IndustryVoiceService } from './IndustryVoiceService.js';

/**
 * Main Video Script Generator - Orchestrates the entire generation process
 */
export class VideoScriptGenerator {
  
  constructor(claudeApiKey) {
    this.characterGen = new CharacterGenerator(claudeApiKey);
    this.sceneGen = new SceneGenerator(claudeApiKey);
    this.promptGen = new PromptGenerator();
    this.voiceService = new IndustryVoiceService();
  }
  
  /**
   * Main generation method
   * @param {Object} input - VideoScriptInput
   * @returns {Promise<Object>} CompleteVideoScript
   */
  async generate(input) {
    
    console.log('🎬 Starting video script generation...');
    const startTime = Date.now();
    
    // Step 1: Calculate scenes
    const sceneCount = Math.ceil(input.targetDuration / 8);
    console.log(`📊 Generating ${sceneCount} scenes (${input.targetDuration}s total)`);
    
    // Step 2: Get industry voice
    const voice = this.voiceService.getVoice(input.industry);
    const narrativeBeats = this.distributeBeats(voice.narrativeBeats, sceneCount);
    
    // Step 3: Generate character (if needed)
    let character = null;
    if (input.useCharacters) {
      console.log('👤 Generating character...');
      character = await this.characterGen.generateCharacter(input.industry);
      console.log(`✅ Character created: ${character.characterName}`);
    }
    
    // Step 4: Generate scenes one by one
    console.log('🎥 Generating scenes...');
    const scenes = [];
    
    for (let i = 0; i < sceneCount; i++) {
      const sceneNumber = i + 1;
      const beat = narrativeBeats[i];
      const previousScene = scenes.length > 0 ? scenes[scenes.length - 1] : null;
      
      console.log(`  Scene ${sceneNumber}/${sceneCount}: ${beat}...`);
      
      const scene = await this.sceneGen.generateScene(
        sceneNumber,
        beat,
        input.industry,
        character,
        previousScene
      );
      
      scenes.push(scene);
      console.log(`  ✅ Scene ${sceneNumber} complete`);
    }
    
    // Step 5: Generate prompts
    console.log('📝 Generating AI prompts...');
    const prompts = scenes.map(scene => ({
      sceneNumber: scene.sceneNumber,
      prompt: this.promptGen.generatePrompt(scene, character)
    }));
    
    // Step 6: Assemble final script
    const script = {
      scriptId: this.generateId(),
      metadata: {
        projectTitle: input.topic,
        industry: input.industry,
        totalDuration: sceneCount * 8,
        totalScenes: sceneCount,
        createdAt: new Date().toISOString()
      },
      characters: character ? [character] : [],
      scenes,
      prompts
    };
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✨ Script generation complete in ${duration}s`);
    
    return script;
  }
  
  /**
   * Distribute narrative beats across scenes
   * @private
   */
  distributeBeats(beats, sceneCount) {
    const distributed = [];
    const scenesPerBeat = sceneCount / beats.length;
    
    for (let i = 0; i < sceneCount; i++) {
      const beatIndex = Math.min(
        Math.floor(i / scenesPerBeat),
        beats.length - 1
      );
      distributed.push(beats[beatIndex]);
    }
    
    return distributed;
  }
  
  /**
   * Generate unique ID
   * @private
   */
  generateId() {
    return `script_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}