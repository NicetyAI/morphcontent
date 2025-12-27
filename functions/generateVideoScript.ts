import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      topic, 
      keywords = [], 
      target_audience = 'general audience',
      duration = 30,
      industry = 'retail',
      platform = 'social media',
      tone = 'professional'
    } = await req.json();

    if (!topic) {
      return Response.json({ error: 'Topic is required' }, { status: 400 });
    }

    const claudeApiKey = Deno.env.get('CLAUDE_API_KEY');
    if (!claudeApiKey) {
      return Response.json({ error: 'Claude API key not configured' }, { status: 500 });
    }

    // Calculate number of 8-second scenes (Veo model constraint)
    const sceneCount = Math.ceil(duration / 8);
    const totalDuration = sceneCount * 8;

    // Industry-specific voice guides for all 12 industries
    const industryVoiceGuides = {
      'regenerative_medicine': {
        toneKeywords: ['educational', 'gentle', 'trustworthy', 'hopeful', 'medically responsible'],
        vocabularyPreferences: ['restore', 'regenerate', 'support healing', 'evidence-based', 'cellular repair'],
        avoidWords: ['miracle', 'guarantee', 'cure-all', 'revolutionary breakthrough'],
        pacing: 'moderate',
        visualStyle: 'clean, modern medical, soft lighting, professional but warm',
        musicStyle: 'gentle, hopeful, understated',
        narrativeStructure: [
          { beat: 'Empathy', purpose: 'Show understanding of pain/struggle' },
          { beat: 'Education', purpose: 'Explain the science simply' },
          { beat: 'Hope', purpose: 'Introduce regenerative solution' },
          { beat: 'Proof', purpose: 'Share patient success story' },
          { beat: 'Invitation', purpose: 'Gentle call to consultation' }
        ]
      },
      'automation_ai': {
        toneKeywords: ['bold', 'practical', 'ROI-driven', 'friendly', 'simple'],
        vocabularyPreferences: ['automate', 'simplify', 'scale', 'capture leads', '24/7', 'zero manual work'],
        avoidWords: ['complicated', 'technical jargon', 'maybe', 'possibly'],
        pacing: 'fast',
        visualStyle: 'modern, sleek, dynamic, high-energy visuals',
        musicStyle: 'upbeat electronic, confident',
        narrativeStructure: [
          { beat: 'Pain Point', purpose: 'Show business problem clearly' },
          { beat: 'Cost', purpose: 'Quantify what being lost' },
          { beat: 'Solution', purpose: 'Introduce automation simply' },
          { beat: 'Results', purpose: 'Show specific ROI metrics' },
          { beat: 'Action', purpose: 'Direct call to start' }
        ]
      },
      'chiropractic': {
        toneKeywords: ['direct', 'simple', 'reassuring', 'community-friendly'],
        vocabularyPreferences: ['pain relief', 'alignment', 'mobility', 'live pain-free', 'active'],
        avoidWords: ['medical jargon', 'dramatic promises'],
        pacing: 'moderate',
        visualStyle: 'local, relatable, bright, clean, community-focused',
        musicStyle: 'positive, gentle, approachable',
        narrativeStructure: [
          { beat: 'Pain', purpose: 'Identify the specific discomfort' },
          { beat: 'Cause', purpose: 'Explain misalignment simply' },
          { beat: 'Relief', purpose: 'Show adjustment benefit' },
          { beat: 'Lifestyle', purpose: 'Connect to daily life improvement' },
          { beat: 'Local Trust', purpose: 'Establish community presence' }
        ]
      },
      'business_law': {
        toneKeywords: ['confident', 'calm', 'advisory', 'precise', 'professional'],
        vocabularyPreferences: ['compliance', 'protection', 'risk management', 'enforceable', 'clarity'],
        avoidWords: ['fluff', 'hype', 'emotional exaggerations', 'slang'],
        pacing: 'moderate-to-slow',
        visualStyle: 'sophisticated, professional, authoritative, classic office aesthetic',
        musicStyle: 'subtle, professional, confidence-building',
        narrativeStructure: [
          { beat: 'Risk', purpose: 'Identify legal vulnerability' },
          { beat: 'Implication', purpose: 'Show potential consequences' },
          { beat: 'Protection', purpose: 'Present legal solution' },
          { beat: 'Process', purpose: 'Outline clear steps' },
          { beat: 'Confidence', purpose: 'Reassure with expertise' }
        ]
      },
      'health_wellness': {
        toneKeywords: ['encouraging', 'uplifting', 'relatable', 'coach-like'],
        vocabularyPreferences: ['balance', 'vitality', 'reset', 'mind-body connection', 'small wins'],
        avoidWords: ['clinical', 'guilt-driven', 'overly technical'],
        pacing: 'moderate',
        visualStyle: 'warm, natural, lifestyle-focused, aspirational but attainable',
        musicStyle: 'inspirational, uplifting, organic',
        narrativeStructure: [
          { beat: 'Struggle', purpose: 'Validate reader challenge' },
          { beat: 'Understanding', purpose: 'Show you get it' },
          { beat: 'Path Forward', purpose: 'Offer achievable solution' },
          { beat: 'Small Win', purpose: 'Highlight one simple action' },
          { beat: 'Empowerment', purpose: 'Inspire sustainable change' }
        ]
      },
      'long_term_care': {
        toneKeywords: ['tender', 'comforting', 'emotionally safe', 'respectful'],
        vocabularyPreferences: ['dignity', 'comfort', 'peace of mind', 'companionship', 'trust'],
        avoidWords: ['pushy', 'clinical coldness', 'over-the-top promises'],
        pacing: 'slow',
        visualStyle: 'soft, warm, intimate, home-like settings, natural light',
        musicStyle: 'gentle, comforting, emotional warmth',
        narrativeStructure: [
          { beat: 'Emotional Weight', purpose: 'Acknowledge family burden' },
          { beat: 'Dignity', purpose: 'Center on loved one comfort' },
          { beat: 'Support', purpose: 'Show daily care reality' },
          { beat: 'Peace', purpose: 'Emphasize family reassurance' },
          { beat: 'Partnership', purpose: 'Position as caring ally' }
        ]
      },
      'medical_dental': {
        toneKeywords: ['professional', 'reassuring', 'empathetic', 'educational'],
        vocabularyPreferences: ['gentle care', 'comfort', 'healthy smile', 'preventive', 'modern technology'],
        avoidWords: ['painful', 'scary', 'drill', 'surgery (unless necessary)'],
        pacing: 'moderate',
        visualStyle: 'clean, modern, bright clinical space with warm touches',
        musicStyle: 'calm, reassuring, positive',
        narrativeStructure: [
          { beat: 'Concern', purpose: 'Address dental anxiety or issue' },
          { beat: 'Comfort', purpose: 'Emphasize gentle approach' },
          { beat: 'Technology', purpose: 'Show modern solutions' },
          { beat: 'Results', purpose: 'Demonstrate beautiful outcomes' },
          { beat: 'Care', purpose: 'Invite to experience difference' }
        ]
      },
      'financial_services': {
        toneKeywords: ['trustworthy', 'clear', 'sophisticated', 'forward-thinking'],
        vocabularyPreferences: ['secure', 'grow wealth', 'plan ahead', 'financial freedom', 'strategic'],
        avoidWords: ['get rich quick', 'guaranteed returns', 'risky', 'gamble'],
        pacing: 'moderate',
        visualStyle: 'sophisticated, clean, professional with data visualization',
        musicStyle: 'confident, stable, aspirational',
        narrativeStructure: [
          { beat: 'Uncertainty', purpose: 'Acknowledge financial concerns' },
          { beat: 'Clarity', purpose: 'Simplify complex concepts' },
          { beat: 'Strategy', purpose: 'Present clear planning approach' },
          { beat: 'Security', purpose: 'Show long-term stability' },
          { beat: 'Partnership', purpose: 'Invite to financial journey' }
        ]
      },
      'real_estate': {
        toneKeywords: ['aspirational', 'knowledgeable', 'friendly', 'trustworthy'],
        vocabularyPreferences: ['dream home', 'investment', 'neighborhood', 'lifestyle', 'opportunity'],
        avoidWords: ['pushy sales', 'pressure', 'limited time (overused)'],
        pacing: 'moderate',
        visualStyle: 'aspirational lifestyle, beautiful properties, warm inviting spaces',
        musicStyle: 'uplifting, hopeful, dreamy',
        narrativeStructure: [
          { beat: 'Dream', purpose: 'Connect with home ownership desire' },
          { beat: 'Challenge', purpose: 'Acknowledge market complexity' },
          { beat: 'Expertise', purpose: 'Show local market knowledge' },
          { beat: 'Opportunity', purpose: 'Present perfect match' },
          { beat: 'Journey', purpose: 'Invite to start home search' }
        ]
      },
      'restaurants': {
        toneKeywords: ['appetizing', 'inviting', 'authentic', 'passionate'],
        vocabularyPreferences: ['fresh', 'handcrafted', 'signature', 'flavors', 'experience'],
        avoidWords: ['cheap', 'fast food (unless that brand)', 'generic'],
        pacing: 'moderate-to-fast',
        visualStyle: 'appetizing close-ups, warm ambiance, happy diners',
        musicStyle: 'upbeat, cultural (if applicable), inviting',
        narrativeStructure: [
          { beat: 'Craving', purpose: 'Trigger appetite and desire' },
          { beat: 'Craft', purpose: 'Show food preparation care' },
          { beat: 'Flavor', purpose: 'Highlight signature dishes' },
          { beat: 'Experience', purpose: 'Show dining atmosphere' },
          { beat: 'Visit', purpose: 'Call to come taste' }
        ]
      },
      'retail': {
        toneKeywords: ['trendy', 'exciting', 'value-focused', 'lifestyle'],
        vocabularyPreferences: ['discover', 'exclusive', 'style', 'curated', 'perfect for you'],
        avoidWords: ['expensive', 'cheap', 'old'],
        pacing: 'fast',
        visualStyle: 'dynamic, colorful, lifestyle-focused, product showcases',
        musicStyle: 'energetic, modern, upbeat',
        narrativeStructure: [
          { beat: 'Desire', purpose: 'Show what customer wants' },
          { beat: 'Discovery', purpose: 'Reveal product selection' },
          { beat: 'Quality', purpose: 'Highlight value and craftsmanship' },
          { beat: 'Lifestyle', purpose: 'Show how it fits their life' },
          { beat: 'Shop', purpose: 'Direct call to browse/buy' }
        ]
      },
      'home_services': {
        toneKeywords: ['reliable', 'urgent', 'trustworthy', 'local'],
        vocabularyPreferences: ['fast response', 'licensed', 'guaranteed', 'same-day', 'trusted'],
        avoidWords: ['maybe', 'cheap', 'unprofessional'],
        pacing: 'fast',
        visualStyle: 'action-oriented, before/after, professional crew in action',
        musicStyle: 'energetic, confident, urgent (if emergency service)',
        narrativeStructure: [
          { beat: 'Problem', purpose: 'Show urgent home issue' },
          { beat: 'Urgency', purpose: 'Emphasize why act now' },
          { beat: 'Solution', purpose: 'Introduce service clearly' },
          { beat: 'Trust', purpose: 'Show credentials and reviews' },
          { beat: 'Call', purpose: 'Direct call to book now' }
        ]
      }
    };

    const voiceGuide = industryVoiceGuides[industry] || industryVoiceGuides['retail'];

    const prompt = `You are an expert AI video script writer specializing in creating production-ready, multi-scene video scripts optimized for AI video generation models with 8-second scene limits.

CRITICAL CONSTRAINTS:
- Each scene MUST be exactly 8 seconds
- Total video duration: ${totalDuration} seconds (${sceneCount} scenes)
- Each scene is generated independently by AI, so extreme detail is required for visual consistency

PROJECT SPECIFICATIONS:
Topic: ${topic}
Industry: ${industry}
Target Audience: ${target_audience}
Platform: ${platform}
Keywords: ${keywords.join(', ')}
Tone: ${tone}

INDUSTRY VOICE GUIDE:
- Tone: ${voiceGuide.toneKeywords.join(', ')}
- Preferred vocabulary: ${voiceGuide.vocabularyPreferences.join(', ')}
- Avoid words: ${voiceGuide.avoidWords.join(', ')}
- Pacing: ${voiceGuide.pacing}
- Visual Style: ${voiceGuide.visualStyle}
- Music Style: ${voiceGuide.musicStyle}

NARRATIVE STRUCTURE (${voiceGuide.narrativeStructure.length} beats):
${voiceGuide.narrativeStructure.map((beat, i) => `${i + 1}. ${beat.beat}: ${beat.purpose}`).join('\n')}

REQUIRED OUTPUT - Generate ${sceneCount} scenes following this structure for EACH scene:

## SCENE [NUMBER] - "[Beat Name]" ([Start:End])

### Visual Description
**Setting:**
- Location: [Specific detailed location]
- Time of Day: [e.g., "Golden hour", "Midday"]
- Lighting: [Detailed lighting - natural, artificial, mood]
- Atmosphere: [Professional, warm, energetic, etc.]
- Color Palette: [3-5 main colors]

**Camera:**
- Shot Type: [wide/medium/close-up/extreme-close-up]
- Angle: [eye-level/low-angle/high-angle]
- Movement: [static/pan-left/pan-right/zoom-in/zoom-out/dolly-forward/tracking]
- Movement Speed: [slow/medium/fast]
- Focus Point: [What the camera focuses on]

**Scene Description (150-200 words):**
[Comprehensive description of everything happening in this 8-second scene - actions, environment, props, movements, visual flow from start to finish]

**Key Props/Objects:**
[List 2-4 important visible objects with brief descriptions]

### Characters (if people appear)
**Character:** [Name or role - e.g., "Professional woman", "Business owner"]
- Physical: [Age, ethnicity, gender, hair (color/style), eye color, skin tone, build, height, distinctive features]
- Wardrobe: [Complete outfit with colors - top, bottom, shoes, accessories]
- Consistency: [Note if same as previous scenes]

**Action:** [Exactly what character does in 8 seconds]

**Facial Expression:**
- Primary: [Main expression - smile, serious, thoughtful]
- Eyes: [Eye expression details]
- Mouth: [Mouth/lip position]
- Micro-expressions: [Subtle emotional shifts]

**Body Language:**
- Posture: [How standing/sitting]
- Hand Position: [Where hands are, what doing]
- Movement: [How moving through scene]
- Energy: [low/medium/high]

**Frame Position:**
- Framing: [Center/left/right, % of frame occupied]
- Depth: [foreground/midground/background]
- Eye Line: [Looking at camera/person/object]

### Audio Design
**Dialogue/Narration:**
- Speaker: [Character or "Voiceover"]
- Text: "[Exact spoken words - MAX 18-20 words for 8 seconds]"
- Delivery: [Tone, emotion, emphasis]
- Pacing: [slow/moderate/fast]
- Timing: [When spoken - e.g., "1.0s - 6.5s"]

**Music:**
- Description: [Genre and instruments]
- Mood: [Emotional feel]
- Energy: [low/medium/high]
- Volume: [background/prominent]

**Sound Effects:**
- [Any specific sounds, when they occur, purpose]

**Ambient Sound:**
- [Background environmental sounds, volume level]

### Transition
- Type: [cut/fade/dissolve/wipe/zoom]
- Duration: [e.g., "0.5 seconds"]
- Purpose: [Why this transition for story flow]

### Text Overlays (if any)
- Text: "[Exact text]"
- Style: [caption/title/statistic]
- Position: [Where on screen]
- Animation: [fade-in/slide-up/typewriter]
- Timing: Appear [X]s, disappear [Y]s

### Narrative Purpose
[One sentence: what this scene accomplishes]

### Emotional Beat
[The emotion viewers should feel]

---

CRITICAL QUALITY REQUIREMENTS:
1. Each scene EXACTLY 8 seconds
2. Timestamps: "00:00 - 00:08", "00:08 - 00:16", etc.
3. Character appearance MUST be identical across scenes (or note changes)
4. Dialogue: 15-20 words MAX per 8-second scene
5. Visual descriptions detailed enough for AI consistency
6. Use industry vocabulary from voice guide
7. Follow narrative beat structure
8. Smooth narrative flow between scenes
9. Each scene visually interesting and purposeful
10. Maintain character wardrobe consistency unless explicitly transitioning

Generate the complete ${sceneCount}-scene production-ready script NOW:`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 16000,
        temperature: 0.7,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return Response.json({ 
        error: 'Failed to generate script',
        details: result
      }, { status: 400 });
    }

    const scriptText = result.content[0].text;
    
    // Parse scenes from the markdown-formatted response
    const sceneMatches = scriptText.match(/## SCENE \d+.*?(?=## SCENE \d+|$)/gs) || [];
    
    const scenes = sceneMatches.map((sceneText, index) => {
      // Extract scene header
      const titleMatch = sceneText.match(/## SCENE (\d+) - "([^"]+)" \(([^)]+)\)/);
      const sceneNumber = titleMatch ? parseInt(titleMatch[1]) : index + 1;
      const sceneName = titleMatch ? titleMatch[2] : `Scene ${sceneNumber}`;
      const timing = titleMatch ? titleMatch[3] : `${index * 8}:${(index + 1) * 8}`;
      
      // Extract dialogue
      const dialogueMatch = sceneText.match(/Text: "([^"]+)"/);
      const dialogue = dialogueMatch ? dialogueMatch[1] : '';
      
      // Extract scene description
      const descMatch = sceneText.match(/\*\*Scene Description.*?\*\*\s*\n([^\n#]+(?:\n(?!###|\*\*)[^\n#]+)*)/);
      const description = descMatch ? descMatch[1].trim() : sceneText.substring(0, 300);
      
      // Extract visual elements
      const visualMatch = sceneText.match(/### Visual Description([\s\S]*?)(?=###|$)/);
      const visual = visualMatch ? visualMatch[1].trim() : '';
      
      return {
        scene_number: sceneNumber,
        scene_name: sceneName,
        timing,
        duration: 8,
        description: description || `Scene ${sceneNumber} details`,
        dialogue,
        visual_details: visual,
        full_scene_text: sceneText
      };
    });

    const scriptData = {
      metadata: {
        topic,
        total_duration: totalDuration,
        scene_count: sceneCount,
        industry,
        platform,
        target_audience,
        keywords,
        tone,
        voice_guide: {
          tone: voiceGuide.toneKeywords.join(', '),
          visual_style: voiceGuide.visualStyle,
          music_style: voiceGuide.musicStyle,
          pacing: voiceGuide.pacing
        },
        created_at: new Date().toISOString()
      },
      scenes,
      raw_script: scriptText,
      narrative_structure: voiceGuide.narrativeStructure
    };

    return Response.json({
      success: true,
      script: scriptData,
      message: `Generated ${sceneCount} detailed 8-second scenes (${totalDuration}s total) optimized for AI video generation with full character consistency specifications`
    });

  } catch (error) {
    console.error('Script generation error:', error);
    return Response.json({ 
      error: error.message || 'Internal server error',
      details: error.toString()
    }, { status: 500 });
  }
});