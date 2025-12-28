import { z } from 'zod';

// Script plan schema
export const scriptPlanSchema = z.object({
  sceneCount: z.number().min(1).max(20),
  characterCount: z.number().min(0).max(3),
  narrativeBeats: z.array(z.string()).min(1),
  estimatedComplexity: z.number().min(1).max(10)
});

// Character schema
export const characterSchema = z.object({
  characterName: z.string().min(1),
  age: z.string().min(1),
  ethnicity: z.string().min(1),
  hairStyle: z.string().min(1),
  hairColor: z.string().min(1),
  eyeColor: z.string().min(1),
  skinTone: z.string().min(1),
  bodyType: z.string().min(1),
  distinctiveFeatures: z.array(z.string()).default([]),
  outfit: z.string().min(1),
  accessories: z.array(z.string()).default([]),
  personality: z.string().min(1)
});

// Scene schema
export const sceneSchema = z.object({
  location: z.string().min(1),
  timeOfDay: z.string().min(1),
  lighting: z.string().min(1),
  atmosphere: z.string().min(1),
  colorPalette: z.array(z.string()).min(1),
  mainDescription: z.string().min(100).max(600),
  cameraShot: z.enum(['wide', 'medium', 'medium-close-up', 'close-up', 'extreme-close-up']),
  cameraAngle: z.enum(['eye-level', 'low-angle', 'high-angle', 'overhead']),
  cameraMovement: z.enum(['static', 'pan-left', 'pan-right', 'dolly-forward', 'dolly-back', 'zoom-in', 'zoom-out']),
  focusPoint: z.string().min(1),
  characterAction: z.string().min(1),
  facialExpression: z.string().min(1),
  eyeExpression: z.string().min(1),
  gesture: z.string().min(1),
  narrationText: z.string().min(5).max(200),
  musicMood: z.string().min(1),
  soundEffects: z.array(z.string()).default([])
});