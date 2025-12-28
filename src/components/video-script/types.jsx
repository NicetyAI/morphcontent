/**
 * Video Script Generation Type Definitions
 * All 12 industries supported by Morph Content Studio
 */

/**
 * @typedef {'business-law' | 'automation-ai' | 'chiropractic' | 'regenerative-medicine' | 'health-wellness' | 'long-term-care' | 'financial-services' | 'medical-dental' | 'retail' | 'restaurants' | 'real-estate' | 'home-services'} IndustryType
 */

/**
 * @typedef {'instagram-reel' | 'tiktok' | 'youtube-short' | 'linkedin' | 'facebook'} VideoFormat
 */

/**
 * @typedef {'9:16' | '16:9' | '1:1' | '4:5'} AspectRatio
 */

/**
 * @typedef {Object} VideoScriptInput
 * @property {string} topic
 * @property {string[]} keywords
 * @property {string} briefDescription
 * @property {number} targetDuration
 * @property {IndustryType} industry
 * @property {string} targetAudience
 * @property {VideoFormat} videoFormat
 * @property {AspectRatio} aspectRatio
 * @property {boolean} useCharacters
 */

/**
 * @typedef {Object} SimpleCharacter
 * @property {string} characterName
 * @property {string} age
 * @property {string} ethnicity
 * @property {string} hairStyle
 * @property {string} hairColor
 * @property {string} eyeColor
 * @property {string} skinTone
 * @property {string} bodyType
 * @property {string[]} distinctiveFeatures
 * @property {string} outfit
 * @property {string[]} accessories
 * @property {string} personality
 */

/**
 * @typedef {Object} SimpleScene
 * @property {number} sceneNumber
 * @property {string} location
 * @property {string} timeOfDay
 * @property {string} lighting
 * @property {string} atmosphere
 * @property {string[]} colorPalette
 * @property {string} mainDescription
 * @property {string} cameraShot
 * @property {string} cameraAngle
 * @property {string} cameraMovement
 * @property {string} focusPoint
 * @property {string} characterAction
 * @property {string} facialExpression
 * @property {string} eyeExpression
 * @property {string} gesture
 * @property {string} narrationText
 * @property {string} musicMood
 * @property {string[]} soundEffects
 */

/**
 * @typedef {Object} ScriptMetadata
 * @property {string} projectTitle
 * @property {IndustryType} industry
 * @property {number} totalDuration
 * @property {number} totalScenes
 * @property {string} createdAt
 */

/**
 * @typedef {Object} ScenePrompt
 * @property {number} sceneNumber
 * @property {string} prompt
 */

/**
 * @typedef {Object} CompleteVideoScript
 * @property {string} scriptId
 * @property {ScriptMetadata} metadata
 * @property {SimpleCharacter[]} characters
 * @property {SimpleScene[]} scenes
 * @property {ScenePrompt[]} prompts
 */

export {};