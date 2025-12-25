// Brand Personality Framework for Video Generation
export const BRAND_ARCHETYPES = {
  innocent: {
    id: 'innocent',
    name: 'The Innocent',
    icon: '🌟',
    description: 'Optimistic, pure, simple',
    examples: 'Dove, Honest Tea, Method',
    visualStyle: {
      aesthetic: 'clean_minimal',
      colorPalette: ['#FFFFFF', '#F5F5F5', '#E8F4F8', '#FFF9E6'],
      mood: 'light, airy, pure',
      saturation: 'low',
      effects: 'minimal_subtle',
      vfxIntensity: 'low'
    },
    pacing: {
      speed: 'moderate',
      rhythm: 'gentle, flowing',
      cutFrequency: '4-6 seconds'
    },
    transitions: ['smooth_fade', 'gentle_dissolve', 'soft_wipe'],
    music: {
      genre: 'acoustic, ambient, uplifting pop',
      mood: 'hopeful, positive, gentle',
      energy: 'calm to moderate',
      examples: ['Ukulele', 'Soft piano', 'Light strings']
    },
    voiceover: {
      tone: 'warm, sincere, reassuring',
      pace: 'unhurried',
      personality: 'Like a caring friend'
    },
    typography: 'Soft rounded sans-serif',
    principles: ['Simple and uncluttered', 'Natural lighting', 'Trust and safety']
  },

  sage: {
    id: 'sage',
    name: 'The Sage',
    icon: '📚',
    description: 'Knowledgeable, trusted advisor',
    examples: 'Google, TED, The Economist',
    visualStyle: {
      aesthetic: 'clean_professional',
      colorPalette: ['#4285F4', '#1A237E', '#455A64', '#FFFFFF'],
      mood: 'intelligent, trustworthy, clear',
      saturation: 'moderate',
      effects: 'data_visualization_focused',
      vfxIntensity: 'low-medium'
    },
    pacing: {
      speed: 'moderate',
      rhythm: 'deliberate, measured',
      cutFrequency: '5-7 seconds'
    },
    transitions: ['clean_cut', 'simple_dissolve', 'data_wipe'],
    music: {
      genre: 'ambient, modern classical, minimal electronic',
      mood: 'contemplative, intelligent, focused',
      energy: 'calm to moderate',
      examples: ['Piano with synths', 'Minimal beats', 'String quartet']
    },
    voiceover: {
      tone: 'authoritative yet approachable',
      pace: 'measured, clear',
      personality: 'Expert teacher or trusted guide'
    },
    typography: 'Clean sans-serif (Roboto, Helvetica)',
    principles: ['Clarity over style', 'Educational value', 'Build credibility']
  },

  explorer: {
    id: 'explorer',
    name: 'The Explorer',
    icon: '🏔️',
    description: 'Freedom-seeking, adventurous',
    examples: 'Patagonia, Jeep, REI',
    visualStyle: {
      aesthetic: 'rugged_authentic',
      colorPalette: ['#8B7355', '#4A7C59', '#5B9BD5', '#E67E22'],
      mood: 'adventurous, natural, free',
      saturation: 'medium-high',
      effects: 'outdoor_cinematography',
      vfxIntensity: 'low'
    },
    pacing: {
      speed: 'moderate to energetic',
      rhythm: 'dynamic, varied',
      cutFrequency: '3-5 seconds'
    },
    transitions: ['dynamic_wipe', 'horizon_wipe', 'motion_matched'],
    music: {
      genre: 'indie rock, folk, epic cinematic',
      mood: 'inspiring, adventurous, free',
      energy: 'moderate to high',
      examples: ['Drums with guitars', 'Uplifting strings', 'Anthemic builds']
    },
    voiceover: {
      tone: 'inspiring, genuine, encouraging',
      pace: 'energetic but clear',
      personality: 'Adventurous friend'
    },
    typography: 'Rugged slab-serif or condensed sans',
    principles: ['Real environments', 'Freedom and possibility', 'Authentic moments']
  },

  magician: {
    id: 'magician',
    name: 'The Magician',
    icon: '✨',
    description: 'Transformative, visionary',
    examples: 'Apple, Disney, Tesla',
    visualStyle: {
      aesthetic: 'sleek_futuristic',
      colorPalette: ['#000000', '#FFFFFF', '#C0C0C0', '#007AFF'],
      mood: 'magical, innovative, transformative',
      saturation: 'high for accents',
      effects: 'high_end_transformation',
      vfxIntensity: 'high'
    },
    pacing: {
      speed: 'moderate with dramatic moments',
      rhythm: 'builds to transformation reveals',
      cutFrequency: '3-4 seconds'
    },
    transitions: ['magical_transform', 'particle_dissolve', 'light_transition'],
    music: {
      genre: 'cinematic orchestral, modern electronic',
      mood: 'epic, inspiring, wonder',
      energy: 'builds from moderate to high',
      examples: ['Orchestral swells', 'Epic hybrid', 'Synth with strings']
    },
    voiceover: {
      tone: 'visionary, confident, inspirational',
      pace: 'deliberate with dramatic pauses',
      personality: 'Visionary leader'
    },
    typography: 'Modern minimal sans (SF Pro, Futura)',
    principles: ['Show transformation', 'Create wonder', 'Premium quality']
  },

  hero: {
    id: 'hero',
    name: 'The Hero',
    icon: '🦸',
    description: 'Brave, inspiring, courageous',
    examples: 'Nike, FedEx, Under Armour',
    visualStyle: {
      aesthetic: 'bold_motivational',
      colorPalette: ['#FF0000', '#000000', '#FFFFFF', '#FFA500'],
      mood: 'powerful, determined, triumphant',
      saturation: 'high',
      effects: 'dynamic_action',
      vfxIntensity: 'medium-high'
    },
    pacing: {
      speed: 'energetic',
      rhythm: 'driving, motivational',
      cutFrequency: '2-4 seconds'
    },
    transitions: ['power_cut', 'impact_transition', 'speed_ramp'],
    music: {
      genre: 'epic orchestral, motivational rock, powerful electronic',
      mood: 'triumphant, motivating, intense',
      energy: 'high',
      examples: ['Epic drums', 'Electric guitars', 'Brass sections']
    },
    voiceover: {
      tone: 'motivational, powerful, inspiring',
      pace: 'energetic, commanding',
      personality: 'Coach pushing you to greatness'
    },
    typography: 'Bold condensed sans-serif',
    principles: ['Show determination', 'Inspire action', 'Overcome challenges']
  },

  jester: {
    id: 'jester',
    name: 'The Jester',
    icon: '🤡',
    description: 'Fun, playful, irreverent',
    examples: 'Old Spice, Dollar Shave Club',
    visualStyle: {
      aesthetic: 'bold_playful',
      colorPalette: ['#FF1744', '#FFEA00', '#00E676', '#651FFF'],
      mood: 'fun, energetic, surprising',
      saturation: 'very high',
      effects: 'unexpected_humor',
      vfxIntensity: 'high'
    },
    pacing: {
      speed: 'fast',
      rhythm: 'quick cuts, comedy timing',
      cutFrequency: '1-2 seconds'
    },
    transitions: ['jump_cut', 'smash_cut', 'cartoon_transition'],
    music: {
      genre: 'upbeat pop, funk, quirky electronic',
      mood: 'fun, irreverent, energetic',
      energy: 'high',
      examples: ['Funky bass', 'Quirky synths', 'Comedy stabs']
    },
    voiceover: {
      tone: 'humorous, self-aware, irreverent',
      pace: 'quick, comedic timing',
      personality: 'Funny friend'
    },
    typography: 'Bold, playful, varied fonts',
    principles: ['Entertainment first', 'Break expectations', 'Make memorable']
  },

  ruler: {
    id: 'ruler',
    name: 'The Ruler',
    icon: '👑',
    description: 'Authoritative, prestigious',
    examples: 'Mercedes-Benz, Rolex, Amex',
    visualStyle: {
      aesthetic: 'luxury_prestige',
      colorPalette: ['#1A1A1A', '#D4AF37', '#2C3E50', '#8B0000'],
      mood: 'powerful, exclusive, prestigious',
      saturation: 'low',
      effects: 'premium_subtle',
      vfxIntensity: 'low-medium'
    },
    pacing: {
      speed: 'slow to moderate',
      rhythm: 'deliberate, commanding',
      cutFrequency: '5-8 seconds'
    },
    transitions: ['elegant_dissolve', 'slow_wipe', 'regal_transition'],
    music: {
      genre: 'classical, epic orchestral, sophisticated jazz',
      mood: 'powerful, prestigious, timeless',
      energy: 'moderate to high',
      examples: ['Full orchestra', 'Grand piano', 'String ensemble']
    },
    voiceover: {
      tone: 'authoritative, refined, commanding',
      pace: 'measured, deliberate',
      personality: 'Distinguished leader'
    },
    typography: 'Classic serif (Trajan, Didot)',
    principles: ['Heritage and legacy', 'Exclusivity', 'Premium quality']
  },

  lover: {
    id: 'lover',
    name: 'The Lover',
    icon: '❤️',
    description: 'Passionate, intimate, indulgent',
    examples: 'Chanel, Godiva, Victoria\'s Secret',
    visualStyle: {
      aesthetic: 'sensual_elegant',
      colorPalette: ['#8B0000', '#FFD700', '#000000', '#FFC0CB'],
      mood: 'romantic, luxurious, intimate',
      saturation: 'medium-high',
      effects: 'sensual_lighting',
      vfxIntensity: 'medium'
    },
    pacing: {
      speed: 'slow to moderate',
      rhythm: 'sensual, flowing',
      cutFrequency: '4-6 seconds'
    },
    transitions: ['smooth_dissolve', 'romantic_fade', 'silk_transition'],
    music: {
      genre: 'romantic orchestral, sensual jazz, intimate acoustic',
      mood: 'passionate, romantic, indulgent',
      energy: 'moderate',
      examples: ['Strings', 'Saxophone', 'Piano ballad']
    },
    voiceover: {
      tone: 'intimate, passionate, alluring',
      pace: 'slow, sensual',
      personality: 'Romantic partner'
    },
    typography: 'Elegant script or refined serif',
    principles: ['Create desire', 'Sensual aesthetics', 'Emotional connection']
  },

  caregiver: {
    id: 'caregiver',
    name: 'The Caregiver',
    icon: '🤗',
    description: 'Nurturing, compassionate',
    examples: 'Johnson & Johnson, UNICEF',
    visualStyle: {
      aesthetic: 'warm_nurturing',
      colorPalette: ['#E8F4F8', '#A8E6CF', '#FFE5B4', '#D4E9E2'],
      mood: 'caring, supportive, safe',
      saturation: 'low-medium',
      effects: 'soft_warm',
      vfxIntensity: 'low'
    },
    pacing: {
      speed: 'calm to moderate',
      rhythm: 'gentle, reassuring',
      cutFrequency: '5-7 seconds'
    },
    transitions: ['gentle_fade', 'soft_dissolve', 'caring_wipe'],
    music: {
      genre: 'acoustic, soft piano, ambient',
      mood: 'nurturing, comforting, hopeful',
      energy: 'calm to moderate',
      examples: ['Soft piano', 'Acoustic guitar', 'Warm strings']
    },
    voiceover: {
      tone: 'caring, empathetic, supportive',
      pace: 'gentle, reassuring',
      personality: 'Caring parent or nurse'
    },
    typography: 'Soft rounded serif or sans',
    principles: ['Show empathy', 'Safety and trust', 'Supportive messaging']
  },

  everyman: {
    id: 'everyman',
    name: 'The Everyman',
    icon: '👔',
    description: 'Relatable, down-to-earth',
    examples: 'IKEA, Levi\'s, Target',
    visualStyle: {
      aesthetic: 'authentic_accessible',
      colorPalette: ['#3B82F6', '#FBBF24', '#10B981', '#6B7280'],
      mood: 'friendly, honest, approachable',
      saturation: 'medium',
      effects: 'natural_realistic',
      vfxIntensity: 'low'
    },
    pacing: {
      speed: 'moderate',
      rhythm: 'conversational, steady',
      cutFrequency: '4-5 seconds'
    },
    transitions: ['simple_cut', 'natural_dissolve', 'straight_transition'],
    music: {
      genre: 'indie pop, folk, acoustic rock',
      mood: 'friendly, optimistic, genuine',
      energy: 'moderate',
      examples: ['Acoustic band', 'Indie pop', 'Folk ensemble']
    },
    voiceover: {
      tone: 'friendly, conversational, honest',
      pace: 'natural, conversational',
      personality: 'Your everyday friend or neighbor'
    },
    typography: 'Friendly sans-serif (Open Sans, Lato)',
    principles: ['Be authentic', 'Relatable situations', 'Honest communication']
  },

  creator: {
    id: 'creator',
    name: 'The Creator',
    icon: '🎨',
    description: 'Innovative, artistic',
    examples: 'Lego, Adobe, Crayola',
    visualStyle: {
      aesthetic: 'creative_innovative',
      colorPalette: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF'],
      mood: 'imaginative, expressive, innovative',
      saturation: 'high',
      effects: 'artistic_creative',
      vfxIntensity: 'medium-high'
    },
    pacing: {
      speed: 'moderate to energetic',
      rhythm: 'creative, varied',
      cutFrequency: '3-5 seconds'
    },
    transitions: ['creative_wipe', 'artistic_dissolve', 'paint_transition'],
    music: {
      genre: 'indie electronic, creative pop, experimental',
      mood: 'imaginative, inspiring, playful',
      energy: 'moderate to high',
      examples: ['Synth pop', 'Art pop', 'Creative electronic']
    },
    voiceover: {
      tone: 'inspiring, creative, encouraging',
      pace: 'energetic, expressive',
      personality: 'Creative mentor'
    },
    typography: 'Artistic sans or creative display fonts',
    principles: ['Showcase creativity', 'Encourage imagination', 'Celebrate innovation']
  },

  outlaw: {
    id: 'outlaw',
    name: 'The Outlaw',
    icon: '⚡',
    description: 'Rebellious, disruptive',
    examples: 'Harley-Davidson, Diesel',
    visualStyle: {
      aesthetic: 'edgy_rebellious',
      colorPalette: ['#000000', '#FF0000', '#8B8B8B', '#FF4500'],
      mood: 'rebellious, bold, intense',
      saturation: 'high',
      effects: 'gritty_intense',
      vfxIntensity: 'high'
    },
    pacing: {
      speed: 'fast',
      rhythm: 'aggressive, impactful',
      cutFrequency: '2-3 seconds'
    },
    transitions: ['smash_cut', 'glitch_transition', 'impact_cut'],
    music: {
      genre: 'rock, metal, aggressive electronic',
      mood: 'rebellious, powerful, intense',
      energy: 'very high',
      examples: ['Heavy guitars', 'Industrial beats', 'Aggressive drums']
    },
    voiceover: {
      tone: 'rebellious, provocative, bold',
      pace: 'fast, intense',
      personality: 'Rebel leader'
    },
    typography: 'Bold, distressed, industrial fonts',
    principles: ['Challenge status quo', 'Be provocative', 'Unapologetic attitude']
  }
};

// Get recommendations based on archetype
export function getArchetypeRecommendations(archetypeId) {
  const archetype = BRAND_ARCHETYPES[archetypeId];
  if (!archetype) return null;

  return {
    visualStyle: archetype.visualStyle.aesthetic,
    colorScheme: archetype.visualStyle.colorPalette,
    pacing: archetype.pacing.speed,
    transitions: archetype.transitions,
    musicStyle: archetype.music.genre,
    voiceoverTone: archetype.voiceover.tone,
    typography: archetype.typography,
    principles: archetype.principles
  };
}