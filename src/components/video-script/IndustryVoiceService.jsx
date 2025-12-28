/**
 * Industry Voice Service - Voice guides for all 12 industries
 */
export class IndustryVoiceService {
  
  constructor() {
    this.voices = {
      'automation-ai': {
        industry: 'automation-ai',
        narrativeBeats: ['Pain Point', 'Cost', 'Solution', 'Results', 'Action'],
        toneKeywords: ['bold', 'practical', 'ROI-driven', 'simple'],
        vocabularyPreferences: ['automate', 'simplify', 'scale', '24/7', 'zero manual work'],
        avoidWords: ['complicated', 'technical jargon', 'maybe'],
        voiceSample: 'Every missed call is money walking away. Our AI answers instantly and works 24/7.'
      },
      'chiropractic': {
        industry: 'chiropractic',
        narrativeBeats: ['Pain', 'Cause', 'Relief', 'Lifestyle', 'Local Trust'],
        toneKeywords: ['direct', 'simple', 'reassuring', 'accessible'],
        vocabularyPreferences: ['pain relief', 'alignment', 'mobility', 'live pain-free'],
        avoidWords: ['medical jargon', 'dramatic promises'],
        voiceSample: 'When your spine is out of alignment, everything feels harder. A simple adjustment brings real relief.'
      },
      'regenerative-medicine': {
        industry: 'regenerative-medicine',
        narrativeBeats: ['Empathy', 'Education', 'Hope', 'Proof', 'Invitation'],
        toneKeywords: ['educational', 'gentle', 'trustworthy', 'hopeful'],
        vocabularyPreferences: ['restore', 'regenerate', 'support healing', 'evidence-based'],
        avoidWords: ['miracle', 'guarantee', 'cure-all'],
        voiceSample: 'Your body has an incredible ability to heal. Regenerative therapy supports that natural process.'
      },
      'business-law': {
        industry: 'business-law',
        narrativeBeats: ['Risk', 'Implication', 'Protection', 'Process', 'Confidence'],
        toneKeywords: ['confident', 'calm', 'advisory', 'precise'],
        vocabularyPreferences: ['compliance', 'protection', 'risk management', 'enforceable'],
        avoidWords: ['fluff', 'hype', 'emotional exaggerations'],
        voiceSample: 'Clear, enforceable agreements protect your interests and prevent costly disputes.'
      },
      'health-wellness': {
        industry: 'health-wellness',
        narrativeBeats: ['Struggle', 'Understanding', 'Path Forward', 'Small Win', 'Empowerment'],
        toneKeywords: ['encouraging', 'uplifting', 'relatable', 'coach-like'],
        vocabularyPreferences: ['balance', 'vitality', 'reset', 'mind-body connection'],
        avoidWords: ['clinical', 'guilt-driven', 'overly technical'],
        voiceSample: 'You don't need perfection. Just one small shift to bring mind and body back into alignment.'
      },
      'long-term-care': {
        industry: 'long-term-care',
        narrativeBeats: ['Emotional Weight', 'Dignity', 'Support', 'Peace', 'Partnership'],
        toneKeywords: ['tender', 'comforting', 'emotionally safe', 'respectful'],
        vocabularyPreferences: ['dignity', 'comfort', 'peace of mind', 'companionship'],
        avoidWords: ['pushy', 'clinical coldness', 'over-the-top promises'],
        voiceSample: 'Caring for a loved one is a journey you shouldn't walk alone. We're here with compassion every step.'
      },
      'financial-services': {
        industry: 'financial-services',
        narrativeBeats: ['Concern', 'Complexity', 'Clarity', 'Strategy', 'Security'],
        toneKeywords: ['trustworthy', 'sophisticated', 'advisory', 'confident'],
        vocabularyPreferences: ['financial security', 'strategic planning', 'wealth management', 'investment'],
        avoidWords: ['get rich quick', 'guaranteed returns', 'risk-free'],
        voiceSample: 'Smart financial planning isn't about quick wins. It's about building lasting security for your future.'
      },
      'medical-dental': {
        industry: 'medical-dental',
        narrativeBeats: ['Concern', 'Understanding', 'Care', 'Treatment', 'Wellbeing'],
        toneKeywords: ['professional', 'caring', 'reassuring', 'knowledgeable'],
        vocabularyPreferences: ['patient care', 'modern treatment', 'oral health', 'preventive care'],
        avoidWords: ['scary', 'painful', 'expensive'],
        voiceSample: 'Your oral health impacts your overall wellbeing. Modern dentistry makes care comfortable and effective.'
      },
      'retail': {
        industry: 'retail',
        narrativeBeats: ['Discovery', 'Value', 'Experience', 'Style', 'Action'],
        toneKeywords: ['exciting', 'trendy', 'accessible', 'aspirational'],
        vocabularyPreferences: ['discover', 'exclusive', 'style', 'curated', 'limited time'],
        avoidWords: ['cheap', 'discount', 'clearance'],
        voiceSample: 'Discover styles that express who you are. Curated collections that fit your life perfectly.'
      },
      'restaurants': {
        industry: 'restaurants',
        narrativeBeats: ['Craving', 'Experience', 'Flavor', 'Atmosphere', 'Visit'],
        toneKeywords: ['inviting', 'sensory', 'warm', 'experiential'],
        vocabularyPreferences: ['fresh', 'authentic', 'handcrafted', 'locally sourced', 'signature'],
        avoidWords: ['greasy', 'cheap', 'fast food'],
        voiceSample: 'Every dish tells a story. Fresh ingredients, authentic flavors, crafted with passion.'
      },
      'real-estate': {
        industry: 'real-estate',
        narrativeBeats: ['Dream', 'Journey', 'Discovery', 'Decision', 'Home'],
        toneKeywords: ['aspirational', 'professional', 'supportive', 'knowledgeable'],
        vocabularyPreferences: ['dream home', 'investment', 'neighborhood', 'lifestyle', 'market expertise'],
        avoidWords: ['pushy', 'desperate', 'urgent'],
        voiceSample: 'Finding your perfect home is a journey. With local expertise and dedication, we make it happen.'
      },
      'home-services': {
        industry: 'home-services',
        narrativeBeats: ['Problem', 'Urgency', 'Solution', 'Reliability', 'Trust'],
        toneKeywords: ['reliable', 'urgent', 'professional', 'trustworthy'],
        vocabularyPreferences: ['fast response', 'licensed', 'guaranteed', '24/7', 'expert service'],
        avoidWords: ['cheap', 'maybe', 'sometime'],
        voiceSample: 'When your home needs help, you need experts fast. Licensed professionals, guaranteed work, 24/7.'
      }
    };
  }
  
  /**
   * Get voice guide for industry
   * @param {string} industry
   * @returns {Object}
   */
  getVoice(industry) {
    return this.voices[industry] || this.voices['retail'];
  }
}