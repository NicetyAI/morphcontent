import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Anthropic from 'npm:@anthropic-ai/sdk@0.27.3';

const anthropic = new Anthropic({
  apiKey: Deno.env.get('CLAUDE_API_KEY'),
});

// Voice Matrix for precise voice parameter control
const VOICE_MATRIX = {
  business_law: { formality: 8, hookIntensity: 6, ctaDirectness: 5, emojiFreq: 'minimal', hashtags: '2-3' },
  automation_ai: { formality: 5, hookIntensity: 9, ctaDirectness: 9, emojiFreq: 'selective', hashtags: '2-3' },
  regenerative_medicine: { formality: 7, hookIntensity: 5, ctaDirectness: 4, emojiFreq: 'minimal', hashtags: '2-4' },
  long_term_care: { formality: 6, hookIntensity: 3, ctaDirectness: 4, emojiFreq: 'minimal', hashtags: '2-3' },
  chiropractor: { formality: 5, hookIntensity: 7, ctaDirectness: 8, emojiFreq: 'selective', hashtags: '3-5' },
  health_wellness: { formality: 4, hookIntensity: 6, ctaDirectness: 6, emojiFreq: 'moderate', hashtags: '4-6' },
  medical_dental: { formality: 8, hookIntensity: 5, ctaDirectness: 6, emojiFreq: 'minimal', hashtags: '2-4' },
  home_services: { formality: 4, hookIntensity: 7, ctaDirectness: 8, emojiFreq: 'selective', hashtags: '3-5' },
  real_estate: { formality: 6, hookIntensity: 7, ctaDirectness: 7, emojiFreq: 'selective', hashtags: '4-6' },
  restaurants: { formality: 3, hookIntensity: 6, ctaDirectness: 7, emojiFreq: 'moderate', hashtags: '6-10' },
  retail: { formality: 4, hookIntensity: 8, ctaDirectness: 9, emojiFreq: 'moderate', hashtags: '5-8' },
  financial_services: { formality: 9, hookIntensity: 4, ctaDirectness: 5, emojiFreq: 'none', hashtags: '1-2' }
};

const INDUSTRY_VOICES = {
  business_law: `BUSINESS LAW VOICE (David Ogilvy meets Bob Bly):
- Professional but not stuffy
- Risk-focused and protective
- Data and precedent-heavy
- "Here's what this means for you" clarity
- Ethical authority, zero hype

VOCABULARY BANK:
✓ compliance, liability, due diligence, enforceable
✓ "Here's what most business owners miss..."
✓ "The costly mistake I see every week:"
✓ "Before you sign that contract..."

FORBIDDEN PHRASES:
✗ "Legal can be scary!"
✗ Any emoji-heavy content
✗ Casual slang or memes
✗ Guarantees or promises

HOOK EXAMPLES:
"I reviewed 50+ partnership agreements last month. 47 of them had this fatal flaw:"
"Before you hire that contractor, check these 3 clauses:"
"The $100K mistake hiding in your service agreement:"`,

  automation_ai: `AUTOMATION & AI VOICE (Dave Gerhardt meets Alex Hormozi):
- Bold, ROI-obsessed, value-stacking
- Outcome-first, tech-second
- Modern, punchy, confident
- "Make tech feel human"
- Specific numbers and results

VOCABULARY BANK:
✓ automate, scale, convert, 24/7, intelligent
✓ "Every missed call is $X walking away"
✓ "Save [X] hours per month"
✓ "Zero manual work"

FORBIDDEN PHRASES:
✗ Technical jargon dumps
✗ Vague "streamline" language
✗ Robotic/corporate tone

HOOK EXAMPLES:
"We saved a client 127 hours last month. Here's the automation that did it:"
"Your AI receptionist just booked 3 appointments while you read this."
"What if you never missed another lead? Not hypothetical. Here's how:"`,

  regenerative_medicine: `REGENERATIVE MEDICINE VOICE (Ray Edwards meets Dr. Axe):
- Educational + inspirational
- Medically responsible, ethically bounded
- Empathetic, hope-driven
- Soft science explanation
- Patient stories over sales

VOCABULARY BANK:
✓ restore, regenerate, support healing, non-invasive
✓ evidence-based, cellular repair, mobility
✓ quality of life, long-term health

FORBIDDEN PHRASES:
✗ "Miracle cure"
✗ "Guaranteed results"
✗ Aggressive marketing language
✗ Unrealistic timelines

HOOK EXAMPLES:
"Your body has an incredible ability to heal. Here's how regenerative therapy supports it:"
"I treated a patient who'd tried everything for knee pain. Here's what finally worked:"
"The science behind cellular repair is fascinating. Let me explain it simply:"`,

  long_term_care: `LONG-TERM HOME CARE VOICE (Joanna Wiebe meets StoryBrand):
- Gentle, emotionally safe, tender
- Family-focused, dignity-centered
- Storytelling over selling
- Reassurance and peace of mind
- Slow, warm pacing

VOCABULARY BANK:
✓ dignity, comfort, peace of mind, companionship
✓ independence, trust, reliability, daily support

FORBIDDEN PHRASES:
✗ Pushy sales language
✗ Clinical coldness
✗ Over-promising
✗ Urgency tactics

HOOK EXAMPLES:
"Caring for a loved one is a journey you shouldn't walk alone."
"When Mom started needing help, I didn't know where to turn. Here's what I learned:"
"The moment you realize your parent needs support is overwhelming. You're not alone."`,

  chiropractor: `CHIROPRACTOR VOICE (Dan Kennedy style):
- Direct, problem-pain-relief structure
- Community-focused, local expert
- Real testimonials and stories
- Practical, everyday benefits
- Before/after framing

VOCABULARY BANK:
✓ pain relief, alignment, mobility, tension release
✓ posture, nerve flow, pain-free, flexible, active

FORBIDDEN PHRASES:
✗ Medical jargon
✗ Dramatic promises
✗ Vague wellness speak

HOOK EXAMPLES:
"Your headaches might be coming from your spine. Here's why:"
"When your spine is misaligned, everything feels harder. Here's a simple test:"
"I helped someone go from barely walking to running again. Here's the process:"`,

  health_wellness: `HEALTH & WELLNESS VOICE (Marie Forleo meets Ann Handley):
- Warm, motivational, coach-like
- Relatable struggles and wins
- Everyday language and metaphors
- Transformation-focused
- Encouraging, not pushy

VOCABULARY BANK:
✓ balance, vitality, reset, restore, energy
✓ small wins, transformation, progress, daily habits

FORBIDDEN PHRASES:
✗ Clinical/technical language
✗ Guilt-driven messaging
✗ Perfect routine obsession

HOOK EXAMPLES:
"You don't need a perfect routine to feel better. You need this one shift:"
"Three months ago, I could barely get through the day. Here's what changed:"
"Your body is trying to tell you something. Are you listening?"`,

  medical_dental: `MEDICAL/DENTAL VOICE (Healthcare Authority + Patient Trust):
- Professional, reassuring, credible
- Patient education focused
- Ethical and compliant (HIPAA conscious)
- Empathetic without being patronizing
- Science-backed, evidence-based

VOCABULARY BANK:
✓ preventive care, oral health, wellness, treatment options
✓ smile confidence, pain relief, comprehensive care
✓ "Your comfort is our priority"
✓ "Evidence-based approach"

FORBIDDEN PHRASES:
✗ Guarantees of specific outcomes
✗ Fear-mongering tactics
✗ Before/after patient photos (privacy concerns)
✗ Medical jargon without explanation

HOOK EXAMPLES:
"Most people don't realize [condition] can be prevented with [simple action]:"
"Your [symptom] might be telling you something important. Here's what to look for:"
"We see patients every day who wish they'd known this earlier:"

VOICE MATRIX:
- Formality: 8/10
- Hook Intensity: 5/10
- CTA Directness: 6/10
- Emoji Frequency: minimal
- Hashtag Count: 2-4`,

  home_services: `HOME SERVICES VOICE (Local Expert + Problem Solver):
- Helpful neighbor energy
- Emergency-ready, reliable
- Value and transparency focused
- Before/after transformation emphasis
- Community-oriented

VOCABULARY BANK:
✓ same-day service, licensed & insured, satisfaction guaranteed
✓ peace of mind, expert craftsmanship, transparent pricing
✓ "We've got you covered"
✓ "Local family-owned"

FORBIDDEN PHRASES:
✗ Pushy sales tactics
✗ Unrealistic timing promises
✗ Hidden fee implications

HOOK EXAMPLES:
"That weird noise your [appliance] is making? Here's what it means:"
"Before you DIY that [project], know this:"
"We just saved a homeowner $[amount] by catching this early:"

VOICE MATRIX:
- Formality: 4/10
- Hook Intensity: 7/10
- CTA Directness: 8/10
- Emoji Frequency: selective
- Hashtag Count: 3-5`,

  real_estate: `REAL ESTATE VOICE (Market Insider + Trusted Advisor):
- Knowledgeable, market-savvy
- Aspiration meets practicality
- Data-driven with emotional appeal
- Community and lifestyle focused
- Confidence-building

VOCABULARY BANK:
✓ market insights, investment opportunity, dream home
✓ neighborhood guide, move-in ready, equity building
✓ "Your next chapter starts here"
✓ "Market conditions favor [buyers/sellers]"

FORBIDDEN PHRASES:
✗ Desperate urgency tactics
✗ "Once in a lifetime opportunity"
✗ Pressure-based messaging

HOOK EXAMPLES:
"Just sold a home in [neighborhood] for [X]% over asking. Here's what made the difference:"
"Thinking about selling in [season]? Here's what you need to know now:"
"The [neighborhood] housing market just shifted. What this means for you:"

VOICE MATRIX:
- Formality: 6/10
- Hook Intensity: 7/10
- CTA Directness: 7/10
- Emoji Frequency: selective
- Hashtag Count: 4-6`,

  restaurants: `RESTAURANT VOICE (Culinary Storyteller + Community Hub):
- Mouth-watering, sensory-driven
- Authentic, personality-rich
- Behind-the-scenes intimate
- Experience and atmosphere focused
- Event and seasonal emphasis

VOCABULARY BANK:
✓ farm-to-table, handcrafted, fresh daily, signature dish
✓ culinary experience, reservations available, chef's special
✓ "Made with love"
✓ "Your new favorite spot"

FORBIDDEN PHRASES:
✗ Generic food descriptions
✗ Stock photo vibe
✗ Over-promising taste

HOOK EXAMPLES:
"Our chef just created something you've never tasted before:"
"Behind every dish is a story. Here's the inspiration behind [menu item]:"
"Locals know [neighborhood] is changing. And we're honored to be part of it:"

VOICE MATRIX:
- Formality: 3/10
- Hook Intensity: 6/10
- CTA Directness: 7/10
- Emoji Frequency: moderate
- Hashtag Count: 6-10`,

  retail: `RETAIL VOICE (Lifestyle Curator + Style Authority):
- Trendy, aspirational, accessible
- Value and styling tips focused
- Community and customer-love heavy
- Product education without being salesy
- Urgency through scarcity, not pressure

VOCABULARY BANK:
✓ new arrivals, limited edition, customer favorite, styling tips
✓ exclusive offer, trending now, perfect for [season/occasion]
✓ "Shop the look"
✓ "While supplies last"

FORBIDDEN PHRASES:
✗ Constant sales pressure
✗ "Everything must go" desperation
✗ Generic product descriptions

HOOK EXAMPLES:
"This [product] just sold out in 3 hours. We restocked and here's why everyone loves it:"
"How to style [item] 3 different ways:"
"Our customers asked for [product feature]. We listened. Here's what's new:"

VOICE MATRIX:
- Formality: 4/10
- Hook Intensity: 8/10
- CTA Directness: 9/10
- Emoji Frequency: moderate
- Hashtag Count: 5-8`,

  financial_services: `FINANCIAL SERVICES VOICE (Trusted Guide + Wealth Builder):
- Professional, ethical, transparent
- Education-first, not sales-first
- Regulatory compliant language
- Long-term relationship focused
- Jargon-free explanations

VOCABULARY BANK:
✓ financial planning, retirement readiness, wealth management
✓ tax-efficient, portfolio diversification, peace of mind
✓ "Your financial future"
✓ "Strategies that work for you"

FORBIDDEN PHRASES:
✗ Get rich quick implications
✗ Guaranteed returns
✗ Fear-based selling
✗ Market timing promises

HOOK EXAMPLES:
"Most people make this mistake with their [financial instrument]. Here's what to do instead:"
"You're 10 years from retirement. Here's your checklist:"
"The tax law change that might affect your [situation]:"

VOICE MATRIX:
- Formality: 9/10
- Hook Intensity: 4/10
- CTA Directness: 5/10
- Emoji Frequency: none
- Hashtag Count: 1-2`
};

const CONTENT_TYPE_GUIDES = {
  post: `SINGLE POST FORMAT:
- One cohesive piece of content
- Clear beginning, middle, end
- Self-contained message
- Standard platform structure`,

  carousel: `CAROUSEL FORMAT (Multi-slide):
- Slide 1: Attention-grabbing hook/question
- Slides 2-8: One key point per slide
- Last slide: Summary + CTA
- Each slide must be skimmable
- Use numbers ("1/8", "2/8") for structure
- Write as if each slide is standalone
- Format: "SLIDE 1: [content]\n\nSLIDE 2: [content]..." etc.`,

  story: `STORY FORMAT (24-hour content):
- Ultra casual, personal tone
- Direct address to viewer
- Behind-the-scenes feel
- Shorter, punchier text
- Poll/question/swipe-up friendly
- More emoji usage than standard posts
- "Quick tip" or "Real talk" vibe`,

  ad: `PAID AD FORMAT:
- Interrupt pattern instantly
- Lead with specific benefit/result
- Problem-agitate-solve structure
- Clear, compelling CTA
- Overcome ad skepticism
- Use social proof if possible
- Tight, benefit-focused copy`,

  thread: `TWITTER/X THREAD FORMAT:
- Tweet 1: Hook that promises value
- Tweets 2-10: One insight per tweet
- Each tweet stands alone but flows
- Use numbers "1/10, 2/10..." 
- Final tweet: Summary + CTA
- Keep each tweet under 280 characters
- Format: "TWEET 1: [content]\n\nTWEET 2: [content]..." etc.`
};

const PLATFORM_GUIDES = {
  linkedin: `LINKEDIN PSYCHOLOGY:
- Users scroll during work breaks - looking for career value
- Algorithm prioritizes "dwell time" - make them stop and read
- Comments drive reach - end with discussion-worthy questions
- Personal stories > corporate speak (even for B2B)
- Credibility signals matter: data, credentials, case studies

LINKEDIN HOOK FORMULAS:
1. Contrarian take: "Everyone says X. Here's why they're wrong:"
2. Specific number: "I analyzed 347 [industry thing] and found this pattern:"
3. Bold claim: "The #1 mistake [target audience] makes with [topic]:"
4. Story opening: "Three years ago, I made a $50K mistake. Here's what I learned:"
5. Pattern interrupt: "Stop doing [common practice]. Do this instead:"

LINKEDIN STRUCTURE:
- Hook (1-2 lines) → Whitespace → Value/Story (3-8 short paragraphs) → Whitespace → CTA/Question
- Use single-line paragraphs for scannability
- Strategic whitespace = higher engagement

LINKEDIN ANTI-AI PATTERNS:
✗ "In today's fast-paced business world..." (NEVER start like this)
✗ "Imagine if you could..." (overused AI pattern)
✗ "Let that sink in" (cringe)
✓ Start with hard data or specific story
✓ Use dashes for emphasis—like this
✓ Occasional sentence fragments. They work.`,

  facebook: `FACEBOOK PSYCHOLOGY:
- Community and connection over professional value
- Longer content performs well IF it tells a story
- Emotional resonance > logical arguments
- Visual + caption combo is king

FACEBOOK STRUCTURE:
- Hook → Story (3-6 paragraphs) → Insight/Lesson → CTA
- More conversational tone than LinkedIn
- Emoji use is natural and expected

FACEBOOK ANTI-AI PATTERNS:
✗ Overly formal tone
✗ "I hope this helps" (AI filler)
✓ Personal anecdotes with details
✓ Emotional language and vulnerability`,

  instagram: `INSTAGRAM PSYCHOLOGY:
- Visual-first: caption supports the image
- Quick consumption: most won't read past line 3
- Authenticity > perfection
- Heavy emoji use is normalized

INSTAGRAM STRUCTURE:
- Hook (1 line) → Line break → 2-4 short paragraphs → CTA → Emojis → Hashtags
- Keep it scannable
- Emojis as bullet points: ✨ → 💡 → 🎯

INSTAGRAM ANTI-AI PATTERNS:
✗ Overly polished corporate language
✗ No emojis (feels stiff)
✓ Strategic emoji use
✓ "Drop a 🔥 if you agree" style engagement`,

  twitter: `TWITTER PSYCHOLOGY:
- Attention span: 3 seconds max
- Wit and insight win over explanation
- Character efficiency is critical

TWITTER STRUCTURE:
- Single tweet: Hook → Insight → Optional hashtag
- Every word must earn its place

TWITTER ANTI-AI PATTERNS:
✗ "Here's why this matters:" (boring transition)
✗ Hashtag spam
✓ Punchy, direct statements
✓ One hashtag max (usually none)`,

  ad_copy: `AD COPY PSYCHOLOGY:
- User is NOT looking for ads - you're interrupting
- Must overcome skepticism immediately
- Benefit must be crystal clear in 2 seconds
- Specificity builds trust

AD STRUCTURE:
- Headline: Benefit or curiosity
- Primary text: Problem → Solution → CTA
- CTA: Action verb + clear outcome

AD ANTI-AI PATTERNS:
✗ Vague benefits: "boost your business"
✗ Generic CTAs: "Learn more"
✓ Specific numbers: "Save 50+ hours/month"
✓ Clear CTAs: "Get Your Free Audit"`
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      platform,
      industry,
      goal,
      contentType,
      topic,
      includeHashtags,
      includeEmojis,
      includeQuestion,
      ctaType,
      characterLimit,
      articleToSummarize
    } = await req.json();

    const industryVoice = INDUSTRY_VOICES[industry] || INDUSTRY_VOICES.automation_ai;
    const platformGuide = PLATFORM_GUIDES[platform] || PLATFORM_GUIDES.linkedin;
    const contentTypeGuide = CONTENT_TYPE_GUIDES[contentType] || CONTENT_TYPE_GUIDES.post;
    const voiceParams = VOICE_MATRIX[industry] || VOICE_MATRIX.automation_ai;

    // Summarize article if provided
    let articleSummary = '';
    if (articleToSummarize && articleToSummarize.trim()) {
      const summaryResponse = await anthropic.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: `Summarize this article in 3-5 key points that can be used for social media content:\n\n${articleToSummarize}`
        }]
      });
      articleSummary = summaryResponse.content[0].text;
    }

    const prompt = `You are the Social Media Manager Agent for Morph Content Studio. You create social media content that industry insiders would write - content that demonstrates deep expertise, authentic voice, and platform mastery.

═══════════════════════════════════════════════════════
GENERATION PARAMETERS
═══════════════════════════════════════════════════════
Platform: ${platform}
Industry: ${industry}
Content Type: ${contentType}
Topic: ${topic}
Campaign Goal: ${goal}
Character Limit: ${characterLimit}
Include Hashtags: ${includeHashtags}
Include Emojis: ${includeEmojis}
End with Question: ${includeQuestion}
CTA Type: ${ctaType}
${articleSummary ? `\nARTICLE SUMMARY:\n${articleSummary}\n` : ''}

═══════════════════════════════════════════════════════
VOICE MATRIX PARAMETERS
═══════════════════════════════════════════════════════
These EXACT parameters define the voice you must use:

FORMALITY LEVEL: ${voiceParams.formality}/10 (1=very casual, 10=very formal)
HOOK INTENSITY: ${voiceParams.hookIntensity}/10 (1=soft/gentle, 10=bold/aggressive)
CTA DIRECTNESS: ${voiceParams.ctaDirectness}/10 (1=subtle suggestion, 10=direct command)
EMOJI FREQUENCY: ${voiceParams.emojiFreq} (none/minimal/selective/moderate/liberal/heavy)
HASHTAG RANGE: ${voiceParams.hashtags} tags

Apply these parameters to EVERY aspect of the content generation.

═══════════════════════════════════════════════════════
CONTENT TYPE FORMAT REQUIREMENTS
═══════════════════════════════════════════════════════
${contentTypeGuide}

CRITICAL: Follow the exact format specified for "${contentType}" content type above.

═══════════════════════════════════════════════════════
INDUSTRY VOICE FOUNDATION
═══════════════════════════════════════════════════════
${industryVoice}

═══════════════════════════════════════════════════════
PLATFORM PSYCHOLOGY & BEST PRACTICES
═══════════════════════════════════════════════════════
${platformGuide}

═══════════════════════════════════════════════════════
CONTENT AUTHENTICITY CHECKLIST
═══════════════════════════════════════════════════════

Before finalizing each variation, verify:

✓ INSIDER LANGUAGE: Would someone in this industry write this way?
✓ SPECIFIC DETAILS: Real numbers, concrete examples, no vague claims
✓ NATURAL RHYTHM: Varied sentence length, occasional fragments
✓ PERSONALITY INJECTION: Voice distinct from generic AI
✓ STRATEGIC IMPERFECTION: Not overly polished
✓ ENGAGEMENT DESIGN: Leaves room for comments/discussion
✓ PLATFORM CONVENTION: Matches how humans use this platform

✗ AVOID AI TELLS:
- "In today's world/fast-paced/digital age..."
- "Imagine if you could..."
- "Let that sink in"
- Perfect grammar with zero typos (too polished)
- Generic motivational speak

═══════════════════════════════════════════════════════
OUTPUT FORMAT
═══════════════════════════════════════════════════════

Generate 3 DISTINCT variations:

VARIATION 1 - BOLD & DIRECT
- Strongest hook, most confident tone
- Numbers and specifics front-loaded
- For audiences ready to take action

VARIATION 2 - STORY-DRIVEN
- Opens with relatable narrative or case study
- Emotional connection before logic
- For audiences needing trust-building

VARIATION 3 - EDUCATIONAL
- Insight or pattern-sharing
- "Here's what I've learned" framing
- For thought leadership positioning

═══════════════════════════════════════════════════════
VISUAL CONTENT REQUIREMENTS
═══════════════════════════════════════════════════════

Your visualBrief MUST be detailed and actionable for AI image generation:

FOR CAROUSEL/THREAD:
- Provide SLIDE-BY-SLIDE visual descriptions
- Format: "SLIDE 1: [detailed description]\n\nSLIDE 2: [detailed description]..." 
- Include specific colors, layout, text placement, imagery for EACH slide
- Maintain visual consistency across slides
- Specify exact design elements (icons, charts, photos, illustrations)

FOR SINGLE POST:
- Detailed scene description with specific elements
- Color palette and mood
- Text overlay placement if applicable
- Style direction (photographic, illustration, 3D, minimal, etc.)
- Composition and focal point

CRITICAL: VARY THE VISUAL APPROACH across the 3 variations:
✓ Variation 1: Single focused subject (person, product, or scene)
✓ Variation 2: Action/lifestyle shot with context
✓ Variation 3: Abstract concept, data visualization, or metaphorical imagery
✗ AVOID: Repeating the same composition pattern (especially split-screen) across variations
✗ AVOID: Using "split-screen" or "before/after" unless explicitly relevant to the content

FOR STORY:
- Vertical format considerations
- Interactive elements placement
- Text readability on mobile
- Swipe-up area preservation

FOR AD:
- Hero visual that stops scrolling
- Product/service visualization
- Benefit-forward imagery
- CTA visual support

QUALITY STANDARDS:
✓ Be SPECIFIC: "Modern office with MacBook showing analytics dashboard, warm lighting, shallow depth of field" NOT "professional office setting"
✓ Include design style: minimalist, bold, photorealistic, flat design, 3D render, etc.
✓ Specify color schemes: exact colors or palette names
✓ Define text treatment: font style, size hierarchy, positioning
✓ Detail composition: rule of thirds, centered, asymmetric, etc.

═══════════════════════════════════════════════════════
ADDITIONAL FEATURES
═══════════════════════════════════════════════════════

1. HEADLINE VARIATIONS: Generate 4-5 alternative headlines for each variation
2. LINKING OPPORTUNITIES: Suggest 2-3 relevant links for each variation:
   - Internal links (to business resources, services, or content)
   - External authoritative links (industry reports, studies, news)

Return ONLY valid JSON with this exact structure:
{
  "variations": [
    {
      "id": 1,
      "style": "Bold & Direct",
      "hook": "First 1-2 sentences",
      "content": "Full post with natural rhythm and strategic whitespace",
      "hashtags": ["relevant", "tags"] or null if not requested,
      "visualBrief": "HIGHLY DETAILED image generation prompt following requirements above",
      "characterCount": 0,
      "headlineVariations": ["headline 1", "headline 2", "headline 3", "headline 4"],
      "linkingSuggestions": {
        "internal": ["Description of internal link 1", "Description of internal link 2"],
        "external": ["Topic for external link 1 (e.g., 'Latest industry report on AI automation')", "Topic for external link 2"]
      }
    },
    {
      "id": 2,
      "style": "Story-Driven",
      "hook": "...",
      "content": "...",
      "hashtags": [...] or null,
      "visualBrief": "...",
      "characterCount": 0,
      "headlineVariations": ["...", "...", "...", "..."],
      "linkingSuggestions": {
        "internal": ["...", "..."],
        "external": ["...", "..."]
      }
    },
    {
      "id": 3,
      "style": "Educational",
      "hook": "...",
      "content": "...",
      "hashtags": [...] or null,
      "visualBrief": "...",
      "characterCount": 0,
      "headlineVariations": ["...", "...", "...", "..."],
      "linkingSuggestions": {
        "internal": ["...", "..."],
        "external": ["...", "..."]
      }
    }
  ]
}

Quality over quantity. Authentic over perfect. Engaging over polished.
Now generate 3 variations that make people stop scrolling.`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const content = response.content[0].text;
    
    // Extract JSON from response
    let jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const result = JSON.parse(jsonMatch[0]);

    // Calculate character counts for each variation
    result.variations = result.variations.map(v => ({
      ...v,
      characterCount: (v.hook?.length || 0) + (v.content?.length || 0) + 
        (v.hashtags ? v.hashtags.join(' ').length + v.hashtags.length : 0)
    }));

    return Response.json(result);

  } catch (error) {
    console.error('Social media generation error:', error);
    return Response.json({ 
      error: error.message || 'Failed to generate content' 
    }, { status: 500 });
  }
});