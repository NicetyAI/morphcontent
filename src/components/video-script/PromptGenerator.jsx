/**
 * Prompt Generator - Convert scene + character into Gemini Veo 3.1 optimized prompt
 */
export class PromptGenerator {
  
  /**
   * Generate Gemini Veo 3.1 optimized prompt
   * @param {Object} scene
   * @param {Object|null} character
   * @returns {string}
   */
  generatePrompt(scene, character) {
    
    let prompt = `Create an 8-second cinematic video:\n\n`;
    
    // SETTING
    prompt += `SETTING:\n`;
    prompt += `${scene.location} during ${scene.timeOfDay}.\n`;
    prompt += `${scene.lighting}\n`;
    prompt += `Atmosphere: ${scene.atmosphere}\n`;
    prompt += `Colors: ${scene.colorPalette.join(', ')}\n\n`;
    
    // CHARACTER (if present)
    if (character) {
      prompt += `CHARACTER:\n`;
      prompt += `${character.characterName}: ${character.age}, ${character.ethnicity}.\n`;
      prompt += `Hair: ${character.hairStyle}, ${character.hairColor}\n`;
      prompt += `Eyes: ${character.eyeColor}\n`;
      prompt += `Skin: ${character.skinTone}\n`;
      prompt += `Build: ${character.bodyType}\n`;
      
      if (character.distinctiveFeatures.length > 0) {
        prompt += `Features: ${character.distinctiveFeatures.join(', ')}\n`;
      }
      
      prompt += `Wearing: ${character.outfit}\n`;
      if (character.accessories.length > 0) {
        prompt += `Accessories: ${character.accessories.join(', ')}\n`;
      }
      prompt += `\n`;
    }
    
    // CAMERA
    prompt += `CAMERA:\n`;
    prompt += `${scene.cameraShot} shot from ${scene.cameraAngle}\n`;
    prompt += `Movement: ${scene.cameraMovement}\n`;
    prompt += `Focus: ${scene.focusPoint}\n\n`;
    
    // ACTION
    prompt += `ACTION:\n`;
    if (character) {
      prompt += `Character action: ${scene.characterAction}\n`;
      prompt += `Facial expression: ${scene.facialExpression}\n`;
      prompt += `Eyes: ${scene.eyeExpression}\n`;
      prompt += `Gesture: ${scene.gesture}\n\n`;
    }
    
    // SCENE DESCRIPTION
    prompt += `SCENE DESCRIPTION:\n`;
    prompt += `${scene.mainDescription}\n\n`;
    
    // TECHNICAL
    prompt += `DURATION: Exactly 8 seconds\n`;
    prompt += `QUALITY: Cinematic, professional, 4K\n`;
    
    // CRITICAL ELEMENTS
    prompt += `\nCRITICAL REQUIREMENTS:\n`;
    if (character) {
      prompt += `- Character MUST match exact physical description above\n`;
      prompt += `- Facial expression MUST be natural and genuine\n`;
      prompt += `- Movements MUST be smooth and realistic\n`;
    }
    prompt += `- Lighting MUST match specified atmosphere\n`;
    prompt += `- Colors MUST match palette: ${scene.colorPalette.join(', ')}\n`;
    
    return prompt;
  }
}