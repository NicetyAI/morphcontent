// Voice Matrix Configuration for Social Media Content Generation
// Provides structured voice parameters for each industry

export const VOICE_MATRIX = {
  business_law: {
    formalityLevel: 8,
    hookIntensity: 6,
    ctaDirectness: 5,
    emojiFrequency: 'minimal',
    hashtagCount: { min: 2, max: 3 },
    platformModifiers: {
      linkedin: { formalityLevel: 9 },
      facebook: { formalityLevel: 7, hookIntensity: 5 },
      instagram: { formalityLevel: 7, emojiFrequency: 'selective', hashtagCount: { min: 5, max: 8 } },
      twitter: { formalityLevel: 8, hashtagCount: { min: 0, max: 1 } }
    }
  },
  
  automation_ai: {
    formalityLevel: 5,
    hookIntensity: 9,
    ctaDirectness: 9,
    emojiFrequency: 'selective',
    hashtagCount: { min: 2, max: 3 },
    platformModifiers: {
      linkedin: { formalityLevel: 5 },
      facebook: { formalityLevel: 4 },
      instagram: { formalityLevel: 4, emojiFrequency: 'moderate', hashtagCount: { min: 5, max: 8 } },
      twitter: { hashtagCount: { min: 1, max: 2 } }
    }
  },

  regenerative_medicine: {
    formalityLevel: 7,
    hookIntensity: 5,
    ctaDirectness: 4,
    emojiFrequency: 'minimal',
    hashtagCount: { min: 2, max: 4 },
    platformModifiers: {
      linkedin: { formalityLevel: 8 },
      facebook: { formalityLevel: 6, emojiFrequency: 'selective' },
      instagram: { emojiFrequency: 'selective', hashtagCount: { min: 5, max: 8 } },
      twitter: { hashtagCount: { min: 1, max: 2 } }
    }
  },

  long_term_care: {
    formalityLevel: 6,
    hookIntensity: 3,
    ctaDirectness: 4,
    emojiFrequency: 'minimal',
    hashtagCount: { min: 2, max: 3 },
    platformModifiers: {
      linkedin: { formalityLevel: 7 },
      facebook: { formalityLevel: 5, hookIntensity: 4 },
      instagram: { emojiFrequency: 'selective', hashtagCount: { min: 4, max: 6 } },
      twitter: { hashtagCount: { min: 0, max: 1 } }
    }
  },

  chiropractor: {
    formalityLevel: 5,
    hookIntensity: 7,
    ctaDirectness: 8,
    emojiFrequency: 'selective',
    hashtagCount: { min: 3, max: 5 },
    platformModifiers: {
      linkedin: { formalityLevel: 6, hookIntensity: 6 },
      facebook: { formalityLevel: 4, emojiFrequency: 'moderate' },
      instagram: { emojiFrequency: 'moderate', hashtagCount: { min: 6, max: 10 } },
      twitter: { hashtagCount: { min: 1, max: 2 } }
    }
  },

  health_wellness: {
    formalityLevel: 4,
    hookIntensity: 6,
    ctaDirectness: 6,
    emojiFrequency: 'moderate',
    hashtagCount: { min: 4, max: 6 },
    platformModifiers: {
      linkedin: { formalityLevel: 6 },
      facebook: { formalityLevel: 3, emojiFrequency: 'moderate' },
      instagram: { emojiFrequency: 'liberal', hashtagCount: { min: 8, max: 12 } },
      twitter: { hashtagCount: { min: 2, max: 3 } }
    }
  },

  medical_dental: {
    formalityLevel: 8,
    hookIntensity: 5,
    ctaDirectness: 6,
    emojiFrequency: 'minimal',
    hashtagCount: { min: 2, max: 4 },
    platformModifiers: {
      linkedin: { formalityLevel: 9 },
      facebook: { formalityLevel: 7, emojiFrequency: 'selective' },
      instagram: { formalityLevel: 6, emojiFrequency: 'selective', hashtagCount: { min: 5, max: 8 } },
      twitter: { hashtagCount: { min: 1, max: 2 } }
    }
  },

  home_services: {
    formalityLevel: 4,
    hookIntensity: 7,
    ctaDirectness: 8,
    emojiFrequency: 'selective',
    hashtagCount: { min: 3, max: 5 },
    platformModifiers: {
      linkedin: { formalityLevel: 6 },
      facebook: { formalityLevel: 3, emojiFrequency: 'moderate' },
      instagram: { emojiFrequency: 'moderate', hashtagCount: { min: 6, max: 10 } },
      twitter: { hashtagCount: { min: 1, max: 3 } }
    }
  },

  real_estate: {
    formalityLevel: 6,
    hookIntensity: 7,
    ctaDirectness: 7,
    emojiFrequency: 'selective',
    hashtagCount: { min: 4, max: 6 },
    platformModifiers: {
      linkedin: { formalityLevel: 7, hookIntensity: 6 },
      facebook: { formalityLevel: 5, emojiFrequency: 'moderate' },
      instagram: { emojiFrequency: 'moderate', hashtagCount: { min: 8, max: 12 } },
      twitter: { hashtagCount: { min: 2, max: 3 } }
    }
  },

  restaurants: {
    formalityLevel: 3,
    hookIntensity: 6,
    ctaDirectness: 7,
    emojiFrequency: 'moderate',
    hashtagCount: { min: 6, max: 10 },
    platformModifiers: {
      linkedin: { formalityLevel: 5, hashtagCount: { min: 2, max: 3 } },
      facebook: { formalityLevel: 2, emojiFrequency: 'moderate' },
      instagram: { emojiFrequency: 'liberal', hashtagCount: { min: 10, max: 15 } },
      twitter: { hashtagCount: { min: 2, max: 4 } }
    }
  },

  retail: {
    formalityLevel: 4,
    hookIntensity: 8,
    ctaDirectness: 9,
    emojiFrequency: 'moderate',
    hashtagCount: { min: 5, max: 8 },
    platformModifiers: {
      linkedin: { formalityLevel: 6, hookIntensity: 6, hashtagCount: { min: 2, max: 3 } },
      facebook: { formalityLevel: 3, emojiFrequency: 'moderate' },
      instagram: { emojiFrequency: 'liberal', hashtagCount: { min: 10, max: 15 } },
      twitter: { hashtagCount: { min: 2, max: 4 } }
    }
  },

  financial_services: {
    formalityLevel: 9,
    hookIntensity: 4,
    ctaDirectness: 5,
    emojiFrequency: 'none',
    hashtagCount: { min: 1, max: 2 },
    platformModifiers: {
      linkedin: { formalityLevel: 10 },
      facebook: { formalityLevel: 8, emojiFrequency: 'minimal' },
      instagram: { formalityLevel: 7, emojiFrequency: 'minimal', hashtagCount: { min: 3, max: 5 } },
      twitter: { hashtagCount: { min: 0, max: 1 } }
    }
  }
};

export function getVoiceConfig(industry, platform) {
  const baseConfig = VOICE_MATRIX[industry] || VOICE_MATRIX.automation_ai;
  const platformMods = baseConfig.platformModifiers?.[platform] || {};
  
  return {
    ...baseConfig,
    ...platformMods,
    formalityLevel: platformMods.formalityLevel ?? baseConfig.formalityLevel,
    hookIntensity: platformMods.hookIntensity ?? baseConfig.hookIntensity,
    ctaDirectness: platformMods.ctaDirectness ?? baseConfig.ctaDirectness,
    emojiFrequency: platformMods.emojiFrequency ?? baseConfig.emojiFrequency,
    hashtagCount: platformMods.hashtagCount ?? baseConfig.hashtagCount
  };
}