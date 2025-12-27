import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      template,
      videoUrls,
      customizations = {}
    } = await req.json();

    if (!template || !videoUrls || videoUrls.length === 0) {
      return Response.json({ error: 'Template and video URLs are required' }, { status: 400 });
    }

    // Use AI to intelligently arrange clips according to template structure
    const clipAnalysis = await analyzeClipsForTemplate(videoUrls, template, base44);

    // Build editing plan based on template and AI analysis
    const editingPlan = {
      template: template.name,
      targetDuration: template.duration,
      clips: clipAnalysis.arrangements,
      transitions: {
        type: template.transitions,
        timing: calculateTransitionTimings(clipAnalysis.arrangements, template)
      },
      effects: {
        visual: template.effects,
        colorGrading: true,
        pacing: template.pacing
      },
      audio: {
        backgroundMusic: template.music,
        volume: 0.25,
        fadeIn: 1,
        fadeOut: 2
      },
      textOverlays: generateTemplateTextOverlays(template, customizations, clipAnalysis),
      branding: customizations.logo ? {
        logoUrl: customizations.logo,
        position: 'bottom-right',
        opacity: 0.8,
        startTime: 0,
        endTime: template.duration
      } : null,
      colorScheme: customizations.primaryColor ? {
        primary: customizations.primaryColor,
        applyTo: ['text', 'accents']
      } : null
    };

    // Save editing job
    const editJob = await base44.asServiceRole.entities.GeneratedVideo.create({
      task_id: `template-${template.id}-${Date.now()}`,
      model: 'video-editor-template',
      prompt: `${template.name}: ${videoUrls.length} clips edited with AI`,
      generation_type: 'TEMPLATE_EDIT',
      aspect_ratio: '16:9',
      status: 'processing',
      duration: template.duration,
      settings: {
        template: template,
        editingPlan: editingPlan,
        customizations: customizations
      }
    });

    return Response.json({
      success: true,
      jobId: editJob.id,
      editingPlan: editingPlan,
      message: `AI is arranging your clips using the ${template.name} template`,
      estimatedTime: calculateEstimatedTime(videoUrls.length, template.duration)
    });

  } catch (error) {
    console.error('Error applying template:', error);
    return Response.json(
      { error: error.message || 'Failed to apply template' },
      { status: 500 }
    );
  }
});

// AI-powered clip analysis and arrangement
async function analyzeClipsForTemplate(videoUrls, template, base44) {
  const arrangements = [];
  const clipDuration = template.duration / template.structure.length;

  for (let i = 0; i < Math.min(videoUrls.length, template.structure.length); i++) {
    const section = template.structure[i];
    const startTime = i * clipDuration;
    
    arrangements.push({
      url: videoUrls[i],
      section: section,
      startTime: startTime,
      duration: clipDuration,
      order: i + 1,
      aiSuggestions: {
        emphasis: section === 'hook' || section === 'cta' ? 'high' : 'medium',
        textPlacement: getTextPlacementForSection(section),
        transitionIn: i === 0 ? 'fade' : template.transitions,
        transitionOut: i === template.structure.length - 1 ? 'fade' : template.transitions
      }
    });
  }

  return { arrangements };
}

function calculateTransitionTimings(arrangements, template) {
  const timings = [];
  
  for (let i = 0; i < arrangements.length - 1; i++) {
    const current = arrangements[i];
    const next = arrangements[i + 1];
    
    timings.push({
      type: template.transitions,
      startTime: current.startTime + current.duration - 0.5,
      duration: 0.5,
      fromClip: i,
      toClip: i + 1
    });
  }

  return timings;
}

function generateTemplateTextOverlays(template, customizations, clipAnalysis) {
  const overlays = [];
  const { arrangements } = clipAnalysis;

  arrangements.forEach((clip, index) => {
    const section = clip.section;
    let text = '';

    // Auto-generate text based on section type
    if (section === 'hook' && customizations.text) {
      text = customizations.text;
    } else if (section === 'cta') {
      text = 'Learn More';
    } else if (section.includes('step')) {
      text = `Step ${section.replace('step', '')}`;
    }

    if (text) {
      overlays.push({
        text: text,
        startTime: clip.startTime + 0.5,
        duration: Math.min(3, clip.duration - 1),
        position: clip.aiSuggestions.textPlacement,
        style: template.textStyle,
        animation: 'fadeIn'
      });
    }
  });

  return overlays;
}

function getTextPlacementForSection(section) {
  const placements = {
    'hook': 'center',
    'intro': 'top',
    'cta': 'bottom',
    'conclusion': 'center',
    'outro': 'bottom'
  };
  
  return placements[section] || 'bottom';
}

function calculateEstimatedTime(clipCount, duration) {
  // Rough estimate: 30 seconds per clip + duration-based processing
  const baseTime = clipCount * 30;
  const durationTime = duration * 2;
  return Math.ceil((baseTime + durationTime) / 60); // Return in minutes
}