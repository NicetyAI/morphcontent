// Complete Industry Voice Guides for Video Generation
// Provides detailed voice, style, and content guidelines for each industry

export const INDUSTRY_VOICE_GUIDES = {
  business_law: {
    industry: 'business_law',
    
    voiceCharacteristics: {
      tone: 'Authoritative yet accessible, protective',
      personality: 'Trusted legal advisor',
      expertise: 'Complex law made clear',
      emotionalApproach: 'Risk awareness with solutions'
    },
    
    videoStylePreferences: {
      pacing: 'Measured, deliberate, clear',
      visualStyle: 'Professional, structured, clean',
      colorPalette: ['#1A1A2E', '#16213E', '#0F3460', '#E94560'],
      typography: 'Classic serif or modern sans (Georgia, Inter)',
      musicMood: 'Professional, authoritative, confident'
    },
    
    contentGuidelines: {
      doUse: [
        'Risk prevention strategies',
        'Real case examples (anonymized)',
        'Legal frameworks simplified',
        'Costly mistake warnings',
        'Compliance requirements',
        'Before you sign language'
      ],
      avoid: [
        'Legal jargon without explanation',
        'Fear-mongering without solutions',
        'Guarantees or promises',
        'Overly casual tone',
        'Diagnosis of legal issues'
      ]
    },
    
    platformAdaptations: {
      linkedin: {
        focus: 'Business law insights, risk management',
        style: 'Thought leadership, authoritative',
        hookExamples: [
          'Before you sign that contract, check for these 3 clauses:',
          'The partnership agreement mistake that costs millions:',
          'Employment law changed. Here\'s what business owners need to know:'
        ]
      },
      instagram_reels: {
        focus: 'Quick legal tips, myth-busting',
        style: 'Educational but accessible',
        hookExamples: [
          'That NDA you signed might be unenforceable. Here\'s why:',
          'Stop making this LLC mistake:',
          'The clause that could cost you your business:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      text_to_reel: {
        structure: 'Risk → Consequence → Solution → Action',
        visualElements: 'Document highlights, checkmarks, warning icons',
        textOverlays: 'Key legal terms, warning signs, action steps'
      },
      explainer: {
        approach: 'Demystify legal concepts with analogies',
        visualElements: 'Animated frameworks, step-by-step visuals',
        deliveryStyle: 'Expert attorney explaining to client'
      }
    }
  },

  financial_services: {
    industry: 'financial_services',
    
    voiceCharacteristics: {
      tone: 'Professional, protective, strategic',
      personality: 'Trusted financial advisor',
      expertise: 'Data-driven, clear communication',
      emotionalApproach: 'Reassuring confidence'
    },
    
    videoStylePreferences: {
      pacing: 'Measured, deliberate',
      visualStyle: 'Clean, data-forward, sophisticated',
      colorPalette: ['#003A70', '#0066CC', '#4A90E2', '#F0F4F8'],
      typography: 'Modern sans-serif (Montserrat, Open Sans)',
      musicMood: 'Professional confidence, upward momentum'
    },
    
    contentGuidelines: {
      doUse: [
        'Specific numbers and ROI',
        'Security and protection language',
        'Long-term planning frameworks',
        'Data visualizations and charts',
        'Risk mitigation strategies',
        'Regulatory compliance mentions'
      ],
      avoid: [
        'Get rich quick promises',
        'Guaranteed returns',
        'Overly complex jargon',
        'Fear-only motivation',
        'Pressure tactics'
      ]
    },
    
    platformAdaptations: {
      linkedin: {
        focus: 'Market insights, planning frameworks',
        style: 'Thought leadership, data-driven',
        hookExamples: [
          'Market volatility creates opportunity. Here\'s the framework we use:',
          'I reviewed 500+ retirement plans. Here\'s what 90% get wrong:',
          '3 wealth-building principles that withstand any market:'
        ]
      },
      instagram_reels: {
        focus: 'Quick financial tips, myth-busting',
        style: 'Educational but accessible',
        hookExamples: [
          'Your 401(k) could be costing you thousands. Here\'s why:',
          'Stop making this retirement mistake:',
          'The compound interest formula billionaires use:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      text_to_reel: {
        structure: 'Problem → Data → Solution → Action',
        visualElements: 'Charts, graphs, progressive disclosure',
        textOverlays: 'Key stats, percentages, dollar amounts'
      },
      explainer: {
        approach: 'Simplify complex concepts with analogies',
        visualElements: 'Animated diagrams, step-by-step visuals',
        deliveryStyle: 'Expert teacher, patient and clear'
      }
    }
  },

  medical_dental: {
    industry: 'medical_dental',
    
    voiceCharacteristics: {
      tone: 'Professional yet warm, caring',
      personality: 'Compassionate healthcare provider',
      expertise: 'Medical knowledge made accessible',
      emotionalApproach: 'Empathy with expertise'
    },
    
    videoStylePreferences: {
      pacing: 'Calm, reassuring, unhurried',
      visualStyle: 'Clean, clinical yet approachable',
      colorPalette: ['#FFFFFF', '#4A90E2', '#00A896', '#E8F5FF'],
      typography: 'Clean sans-serif (Lato, Source Sans Pro)',
      musicMood: 'Calming, hopeful, professional'
    },
    
    contentGuidelines: {
      doUse: [
        'Patient education and empowerment',
        'Before/after transformations (with consent)',
        'Preventive care emphasis',
        'Pain-free and comfort messaging',
        'Advanced technology explanations',
        'Insurance and payment options'
      ],
      avoid: [
        'Fear-based tactics',
        'Diagnosis or treatment guarantees',
        'Medical jargon without explanation',
        'Pain emphasis without solutions',
        'Pressure for cosmetic procedures'
      ]
    },
    
    platformAdaptations: {
      instagram_reels: {
        focus: 'Oral health tips, smile transformations',
        style: 'Educational and encouraging',
        hookExamples: [
          'Most people don\'t know this about gum disease:',
          'The teeth-whitening secret dentists actually recommend:',
          'Your morning routine is hurting your teeth. Here\'s why:'
        ]
      },
      youtube: {
        focus: 'Procedure explanations, patient education',
        style: 'Comprehensive, reassuring',
        hookExamples: [
          'Worried about your first root canal? Here\'s what really happens:',
          'Dental implants explained: The complete guide:',
          'How modern dentistry makes procedures pain-free:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      educational: {
        approach: 'Demystify procedures, reduce anxiety',
        visualElements: '3D animations, gentle demonstrations',
        deliveryStyle: 'Kind doctor explaining to patient'
      },
      testimonial: {
        focus: 'Patient experience, comfort, results',
        emphasis: 'Trust, care quality, life improvement',
        authenticity: 'Real patient stories, genuine emotions'
      }
    }
  },

  automation_ai: {
    industry: 'automation_ai',
    
    voiceCharacteristics: {
      tone: 'Bold, visionary, confident',
      personality: 'Tech innovator revealing the future',
      expertise: 'Cutting-edge tech made practical',
      emotionalApproach: 'Competitive advantage, efficiency gains'
    },
    
    videoStylePreferences: {
      pacing: 'Fast, dynamic, energetic',
      visualStyle: 'Modern, tech-forward, sleek',
      colorPalette: ['#0EA5E9', '#7C3AED', '#EC4899', '#1E293B'],
      typography: 'Futuristic sans-serif (Orbitron, Space Grotesk)',
      musicMood: 'Electronic, modern, innovative'
    },
    
    contentGuidelines: {
      doUse: [
        'Time saved in hours/days',
        'Cost reduction percentages',
        'Before/after workflow comparisons',
        'ROI and efficiency metrics',
        'Competitive advantage framing',
        'Automation vs manual comparisons'
      ],
      avoid: [
        'Vague "streamline" language',
        'Overly technical jargon',
        'Job loss fear messaging',
        'Unrealistic time savings',
        'Generic "AI-powered" without specifics'
      ]
    },
    
    platformAdaptations: {
      linkedin: {
        focus: 'ROI, efficiency gains, business transformation',
        style: 'Data-driven, competitive',
        hookExamples: [
          'We automated 40 hours of work per week. Here\'s the exact process:',
          'Every hour spent on [manual task] is an hour not scaling your business:',
          'AI isn\'t replacing jobs. It\'s replacing inefficiency:'
        ]
      },
      instagram_reels: {
        focus: 'Quick automation wins, tech reveals',
        style: 'Fast, impressive, futuristic',
        hookExamples: [
          'This AI tool saves me 10 hours every week:',
          'Stop doing this manually. Automate it in 5 minutes:',
          'The automation setup that changed my business:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      text_to_reel: {
        structure: 'Time waste → Cost → Automation → Results',
        visualElements: 'Before/after metrics, dashboards, graphs',
        textOverlays: 'Hours saved, cost reduction, efficiency %'
      },
      explainer: {
        approach: 'Show the tech in action, not theory',
        visualElements: 'Screen recordings, workflow diagrams',
        deliveryStyle: 'Tech expert revealing insider knowledge'
      }
    }
  },

  retail: {
    industry: 'retail',
    
    voiceCharacteristics: {
      tone: 'Trendy, helpful, enthusiastic',
      personality: 'Style-savvy friend with insider access',
      expertise: 'Product curation, trend awareness',
      emotionalApproach: 'Desire, self-expression, urgency'
    },
    
    videoStylePreferences: {
      pacing: 'Fast, energetic, scroll-stopping',
      visualStyle: 'On-trend, aesthetic, product-focused',
      colorPalette: ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3'],
      typography: 'Modern, bold (Futura, Poppins, DIN)',
      musicMood: 'Upbeat pop, trendy, energetic'
    },
    
    contentGuidelines: {
      doUse: [
        'Styling tips and outfit ideas',
        'New arrivals and trending items',
        'Limited availability and exclusivity',
        'Quality and material details',
        'Sizing and fit information',
        'Real customer reviews and UGC'
      ],
      avoid: [
        '"Cheap" language (use "affordable")',
        'Size or body shaming',
        'Desperate sale urgency',
        'Overpromising ("life-changing")',
        'Ignoring sustainability when relevant'
      ]
    },
    
    platformAdaptations: {
      tiktok: {
        focus: 'Try-ons, hauls, trends, styling',
        style: 'Fast, trendy, relatable',
        hookExamples: [
          'This $30 [item] looks designer. Here\'s why:',
          'How I style one piece 5 ways:',
          'Just dropped: The [item] everyone\'s obsessed with:'
        ]
      },
      instagram_reels: {
        focus: 'Product showcases, outfit inspiration',
        style: 'Aesthetic, aspirational, shoppable',
        hookExamples: [
          'POV: You found the perfect [item]:',
          'This color is selling out fast. Here\'s why:',
          'Outfit inspo using only [brand] pieces:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      product_360: {
        presentation: 'Show texture, color, details from all angles',
        lighting: 'Clean, true-to-color, professional',
        focus: 'Material quality, craftsmanship, versatility'
      },
      ugc_ad: {
        style: 'Real customer unboxing, trying on, reviewing',
        deliveryStyle: 'Excited shopper, honest opinion',
        focus: 'Fit, quality, value, versatility'
      }
    }
  },

  restaurants: {
    industry: 'restaurants',
    
    voiceCharacteristics: {
      tone: 'Inviting, appetizing, passionate',
      personality: 'Chef sharing their craft with love',
      expertise: 'Culinary artistry, ingredient knowledge',
      emotionalApproach: 'Sensory appeal, FOMO, community'
    },
    
    videoStylePreferences: {
      pacing: 'Dynamic, mouthwatering',
      visualStyle: 'Vibrant, close-up food porn, warm',
      colorPalette: ['#E63946', '#F1FAEE', '#D4A574', '#2F1B0C'],
      typography: 'Handcrafted or modern (Pacifico, Montserrat)',
      musicMood: 'Upbeat, cultural, appetizing'
    },
    
    contentGuidelines: {
      doUse: [
        'Sensory language (sizzle, aroma, melt-in-mouth)',
        'Fresh, local, made-from-scratch emphasis',
        'Chef personality and passion',
        'Behind-the-scenes preparation',
        'Limited-time specials and urgency',
        'Community and gathering atmosphere'
      ],
      avoid: [
        'Generic "delicious" without specifics',
        'Just showing food without story',
        'Ignoring ambiance and experience',
        'Overused food clichés',
        'Unclear ordering/visiting instructions'
      ]
    },
    
    platformAdaptations: {
      tiktok: {
        focus: 'Food reveals, recipe secrets, trending sounds',
        style: 'Fast, trendy, FOMO-inducing',
        hookExamples: [
          'This is how we make our viral [dish]:',
          'The secret ingredient no one knows about:',
          'POV: You just ordered the chef\'s special:'
        ]
      },
      instagram_reels: {
        focus: 'Dish showcases, dining experience, specials',
        style: 'Aesthetic, appetizing, shareable',
        hookExamples: [
          'The smell of [ingredient] [cooking method] is unforgettable:',
          'Our most popular dish of 2024:',
          'Behind the scenes: How we make [signature dish]:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      vfx_ad: {
        effectStyle: 'Ingredients falling into place, steam, sizzle',
        colorGrading: 'Warm, saturated, appetite-appealing',
        focus: 'Make viewer hungry immediately'
      },
      ugc_ad: {
        style: 'Customer enjoying food, genuine reactions',
        deliveryStyle: 'Excited diner, taste testimonial',
        focus: 'Flavor, portion, value, experience'
      }
    }
  },

  health_wellness: {
    industry: 'health_wellness',
    
    voiceCharacteristics: {
      tone: 'Supportive, encouraging, authentic',
      personality: 'Wellness coach and ally',
      expertise: 'Holistic health, sustainable change',
      emotionalApproach: 'Empowerment without pressure'
    },
    
    videoStylePreferences: {
      pacing: 'Calm, flowing, mindful',
      visualStyle: 'Natural, organic, authentic',
      colorPalette: ['#A8E6CF', '#DCEDC1', '#FFD3B6', '#56AB91'],
      typography: 'Soft, organic (Quicksand, Nunito)',
      musicMood: 'Calming, uplifting, natural'
    },
    
    contentGuidelines: {
      doUse: [
        'Small, sustainable lifestyle changes',
        'Progress over perfection messaging',
        'Holistic wellness approaches',
        'Science-backed wellness tips',
        'Self-care and mental health',
        'Community and support emphasis'
      ],
      avoid: [
        'Extreme diets or quick fixes',
        'Shame-based messaging',
        'Medical claims or diagnoses',
        'Perfect body imagery',
        'Miracle cure language'
      ]
    },
    
    platformAdaptations: {
      instagram_reels: {
        focus: 'Wellness routines, healthy habits, self-care',
        style: 'Calming, relatable, authentic',
        hookExamples: [
          'You don\'t need a perfect routine to feel better:',
          'This 5-minute morning ritual changed my energy:',
          'Simple habit swap for better sleep:'
        ]
      },
      tiktok: {
        focus: 'Quick wellness tips, myth-busting, routines',
        style: 'Approachable, real, encouraging',
        hookExamples: [
          'Stop forcing yourself to wake up at 5am:',
          'The wellness trend that\'s actually hurting you:',
          'How I healed my relationship with [health aspect]:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      text_to_reel: {
        structure: 'Struggle → Small change → Progress → Empowerment',
        visualElements: 'Natural settings, gentle movements, calm visuals',
        textOverlays: 'Encouraging affirmations, simple tips'
      },
      tutorial: {
        approach: 'Simple, achievable, no judgment',
        visualElements: 'Step-by-step, calm demonstrations',
        deliveryStyle: 'Supportive friend sharing what worked'
      }
    }
  },

  long_term_care: {
    industry: 'long_term_care',
    
    voiceCharacteristics: {
      tone: 'Compassionate, reassuring, respectful',
      personality: 'Caring family advocate',
      expertise: 'Senior care, family support',
      emotionalApproach: 'Dignity, comfort, peace of mind'
    },
    
    videoStylePreferences: {
      pacing: 'Gentle, unhurried, thoughtful',
      visualStyle: 'Warm, comforting, home-like',
      colorPalette: ['#E8F4F8', '#B8D8E8', '#8AB8D8', '#D4E9E2'],
      typography: 'Readable, friendly (Open Sans, Noto Sans)',
      musicMood: 'Gentle, comforting, peaceful'
    },
    
    contentGuidelines: {
      doUse: [
        'Quality of life focus',
        'Family support and involvement',
        'Dignity and respect emphasis',
        'Safety and professional care',
        'Real caregiver-client relationships',
        'Peace of mind for families'
      ],
      avoid: [
        'Institutional or clinical language',
        'Fear-based messaging',
        'Depressing or sad tone',
        'Infantilizing seniors',
        'Ignoring family concerns'
      ]
    },
    
    platformAdaptations: {
      facebook: {
        focus: 'Family support, care tips, testimonials',
        style: 'Warm, community-focused',
        hookExamples: [
          'The conversation every family should have about senior care:',
          'What my mom\'s caregiver does that makes all the difference:',
          'Signs it might be time to consider in-home care:'
        ]
      },
      youtube: {
        focus: 'Educational content, care planning',
        style: 'Comprehensive, reassuring',
        hookExamples: [
          'Complete guide to choosing home care for your loved one:',
          'What to expect: Your first week with a caregiver:',
          'How quality home care improves life for seniors:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      testimonial: {
        focus: 'Family relief, senior happiness, quality care',
        emphasis: 'Trust, compassion, life enrichment',
        authenticity: 'Real families, genuine gratitude'
      },
      text_to_reel: {
        structure: 'Concern → Solution → Benefits → Peace of Mind',
        visualElements: 'Warm home settings, caring interactions',
        textOverlays: 'Reassuring messages, care benefits'
      }
    }
  },

  chiropractic: {
    industry: 'chiropractic',
    
    voiceCharacteristics: {
      tone: 'Active, confident, reassuring',
      personality: 'Movement expert and pain relief specialist',
      expertise: 'Spinal health, active wellness',
      emotionalApproach: 'Relief and mobility restoration'
    },
    
    videoStylePreferences: {
      pacing: 'Dynamic, active, motivating',
      visualStyle: 'Clean, active, wellness-focused',
      colorPalette: ['#3498DB', '#2ECC71', '#E74C3C', '#1ABC9C'],
      typography: 'Bold, active (Bebas Neue, Montserrat)',
      musicMood: 'Uplifting, motivating, energetic'
    },
    
    contentGuidelines: {
      doUse: [
        'Specific pain relief solutions',
        'Movement and posture education',
        'Simple at-home exercises',
        'Before/after mobility comparisons',
        'Root cause explanations',
        'Active lifestyle restoration'
      ],
      avoid: [
        'Medical diagnosis or cure claims',
        'Dramatic pain emphasis without hope',
        'Overly technical anatomy terms',
        'Unrealistic recovery timelines',
        'Pressure for long-term contracts'
      ]
    },
    
    platformAdaptations: {
      instagram_reels: {
        focus: 'Quick pain relief tips, stretches, adjustments',
        style: 'Active, demonstrative, helpful',
        hookExamples: [
          'Your headaches might be coming from your spine:',
          'Try this 30-second stretch for lower back pain:',
          'This is what your chiropractor sees in your posture:'
        ]
      },
      tiktok: {
        focus: 'Pain relief hacks, posture checks, stretches',
        style: 'Fast, satisfying, educational',
        hookExamples: [
          'The real reason your neck hurts:',
          'Sitting like this is destroying your spine:',
          'Watch what happens when we adjust [area]:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      text_to_reel: {
        structure: 'Pain point → Root cause → Solution → Relief',
        visualElements: 'Anatomy graphics, movement demos',
        textOverlays: 'Pain triggers, quick fixes, results'
      },
      testimonial: {
        focus: 'Pain relief, mobility improvement, life quality',
        emphasis: 'Active return to activities',
        authenticity: 'Real patient transformations'
      }
    }
  },

  real_estate: {
    industry: 'real_estate',
    
    voiceCharacteristics: {
      tone: 'Aspirational yet professional, friendly',
      personality: 'Knowledgeable guide to dream homes',
      expertise: 'Market insight, lifestyle curation',
      emotionalApproach: 'Dream fulfillment, investment wisdom'
    },
    
    videoStylePreferences: {
      pacing: 'Flowing, showcase-oriented',
      visualStyle: 'Cinematic, lifestyle-focused',
      colorPalette: ['#2C3E50', '#C9A961', '#FFFFFF', '#3498DB'],
      typography: 'Elegant serif or modern sans (Playfair, Raleway)',
      musicMood: 'Uplifting, aspirational, sophisticated'
    },
    
    contentGuidelines: {
      doUse: [
        'Lifestyle and neighborhood highlights',
        'Investment value and market trends',
        'Specific property features and benefits',
        'Virtual tours and walkthroughs',
        'Location, location, location emphasis',
        'Emotional connection to "home"'
      ],
      avoid: [
        'Listing features without lifestyle context',
        'Pressure tactics or false urgency',
        'Ignoring neighborhood and community',
        'Overpromising property appreciation',
        'Generic "beautiful home" language'
      ]
    },
    
    platformAdaptations: {
      instagram_reels: {
        focus: 'Property highlights, market tips, lifestyle',
        style: 'Cinematic, aspirational',
        hookExamples: [
          'This $2M property just hit the market. Here\'s what makes it special:',
          'Imagine waking up to this view every morning:',
          '5 things first-time buyers always miss:'
        ]
      },
      youtube: {
        focus: 'Full property tours, market updates',
        style: 'Comprehensive, informative',
        hookExamples: [
          'Complete tour of this stunning waterfront estate:',
          'Market update: What\'s happening in [neighborhood]:',
          'Buying your first home? Here\'s everything you need to know:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      property_tour: {
        structure: 'Curb appeal → Key rooms → Special features → Lifestyle',
        cameraWork: 'Smooth gimbals, drone aerials, steady pans',
        narration: 'Highlight what makes this property unique'
      },
      lifestyle: {
        approach: 'Show the life, not just the house',
        visualElements: 'Neighborhood, amenities, community',
        emotionalTone: 'Dream fulfillment, belonging'
      }
    }
  },

  home_services: {
    industry: 'home_services',
    
    voiceCharacteristics: {
      tone: 'Friendly, direct, problem-solving',
      personality: 'Reliable expert neighbor',
      expertise: 'Practical solutions, honest advice',
      emotionalApproach: 'Urgency with reassurance'
    },
    
    videoStylePreferences: {
      pacing: 'Energetic, action-oriented',
      visualStyle: 'Real, authentic, results-focused',
      colorPalette: ['#FF6B35', '#004E89', '#FFFFFF', '#F1FAEE'],
      typography: 'Bold sans-serif (Bebas Neue, Roboto Condensed)',
      musicMood: 'Upbeat, motivating, get-it-done energy'
    },
    
    contentGuidelines: {
      doUse: [
        'Before/after transformations',
        'Emergency response capabilities',
        'Honest pricing and timelines',
        'Licensed, insured, certified emphasis',
        'Local community focus',
        'Seasonal urgency when appropriate'
      ],
      avoid: [
        'Scare tactics without solutions',
        '"Cheapest" positioning',
        'Overly technical jargon',
        'Vague service descriptions',
        'Hidden costs implications'
      ]
    },
    
    platformAdaptations: {
      facebook: {
        focus: 'Emergency services, seasonal tips, before/after',
        style: 'Community-focused, helpful',
        hookExamples: [
          'Your furnace will fail when it\'s coldest. Here\'s how to prevent it:',
          'Just fixed a $5,000 problem for $200. Here\'s what the homeowner did right:',
          'Before winter hits, check these 3 things:'
        ]
      },
      instagram_reels: {
        focus: 'Quick fixes, transformations, pro tips',
        style: 'Fast-paced, satisfying reveals',
        hookExamples: [
          'This simple trick saves homeowners thousands:',
          'Watch this basement transformation:',
          'HVAC tech reveals what we don\'t tell customers:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      before_after: {
        presentation: 'Dramatic reveal, satisfaction factor',
        narration: 'What was wrong, how we fixed it, results',
        visualElements: 'Side-by-side, dramatic lighting'
      },
      ugc_ad: {
        authenticity: 'Real customer, real problem, real relief',
        deliveryStyle: 'Grateful homeowner testimonial',
        focus: 'Fast response, quality work, fair price'
      }
    }
  },

  regenerative_medicine: {
    industry: 'regenerative_medicine',
    
    voiceCharacteristics: {
      tone: 'Hopeful, scientific, professional',
      personality: 'Medical innovator with empathy',
      expertise: 'Cutting-edge science made accessible',
      emotionalApproach: 'Hope with scientific credibility'
    },
    
    videoStylePreferences: {
      pacing: 'Moderate, thoughtful, inspiring',
      visualStyle: 'Clean, modern, scientific yet warm',
      colorPalette: ['#667EEA', '#764BA2', '#F093FB', '#4A90E2'],
      typography: 'Modern, clean (Inter, Raleway)',
      musicMood: 'Inspiring, hopeful, futuristic'
    },
    
    contentGuidelines: {
      doUse: [
        'Scientific research and evidence',
        'Patient transformation stories',
        'Conditions treated and improvements',
        'Advanced technology explanations',
        'Hope for chronic conditions',
        'Natural healing emphasis'
      ],
      avoid: [
        'Miracle cure promises',
        'Overly technical medical jargon',
        'Dismissing conventional medicine',
        'Unrealistic outcome expectations',
        'Pressure tactics for treatment'
      ]
    },
    
    platformAdaptations: {
      youtube: {
        focus: 'Treatment explanations, patient stories',
        style: 'Educational, hopeful, scientific',
        hookExamples: [
          'How stem cell therapy is changing chronic pain treatment:',
          'What regenerative medicine can do for [condition]:',
          'The science behind regenerative treatments explained:'
        ]
      },
      instagram_reels: {
        focus: 'Treatment highlights, patient results',
        style: 'Inspiring, educational',
        hookExamples: [
          'This treatment is helping patients avoid surgery:',
          'The future of pain relief is here:',
          'What if your body could heal itself? It can:'
        ]
      }
    },
    
    videoSpecificGuidelines: {
      text_to_reel: {
        structure: 'Condition → Innovation → Science → Hope',
        visualElements: 'Cell animations, before/after, diagrams',
        textOverlays: 'Treatment benefits, science facts, results'
      },
      explainer: {
        approach: 'Complex science made simple and hopeful',
        visualElements: 'Animated processes, patient journeys',
        deliveryStyle: 'Compassionate expert educator'
      }
    }
  }
};

// Helper function to get voice guide for an industry
export function getIndustryVoiceGuide(industry) {
  return INDUSTRY_VOICE_GUIDES[industry] || INDUSTRY_VOICE_GUIDES.retail;
}

// Helper function to format voice guide for LLM prompt
export function formatVoiceGuideForPrompt(industry) {
  const guide = getIndustryVoiceGuide(industry);
  
  return `
INDUSTRY VOICE & STYLE GUIDE FOR ${guide.industry.toUpperCase()}:

Voice Characteristics:
- Tone: ${guide.voiceCharacteristics.tone}
- Personality: ${guide.voiceCharacteristics.personality}
- Expertise: ${guide.voiceCharacteristics.expertise}
- Emotional Approach: ${guide.voiceCharacteristics.emotionalApproach}

Video Style Preferences:
- Pacing: ${guide.videoStylePreferences.pacing}
- Visual Style: ${guide.videoStylePreferences.visualStyle}
- Color Palette: ${guide.videoStylePreferences.colorPalette.join(', ')}
- Typography: ${guide.videoStylePreferences.typography}
- Music Mood: ${guide.videoStylePreferences.musicMood}

Content Guidelines:
DO USE:
${guide.contentGuidelines.doUse.map(item => `- ${item}`).join('\n')}

AVOID:
${guide.contentGuidelines.avoid.map(item => `- ${item}`).join('\n')}

This video MUST sound like it was created by a ${guide.voiceCharacteristics.personality} who works in ${industry}, not a generic AI.
`;
}