import React from 'react';
import { Clock, Video, MessageSquare, Camera, Sparkles, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ScriptDisplay({ script }) {
  const [copied, setCopied] = React.useState(false);

  if (!script) return null;

  const handleCopy = () => {
    // Handle new V2 format
    if (script.metadata && script.scenes) {
      const scriptText = script.scenes.map(scene => 
        `Scene ${scene.sceneNumber}: ${scene.narrationText}\n${scene.mainDescription}`
      ).join('\n\n');
      navigator.clipboard.writeText(scriptText);
    } else {
      // Handle old format
      const scriptText = script.scenes?.map(scene => {
        const timing = typeof scene.timing === 'string' ? scene.timing : '';
        const desc = typeof scene.description === 'string' ? scene.description : (typeof scene.visual_description === 'string' ? scene.visual_description : '');
        const dialogue = typeof scene.dialogue === 'string' ? scene.dialogue : (scene.dialogue?.text || '');
        return `${timing}\n${desc}\nDialogue: ${dialogue}\n`;
      }).join('\n') || script.raw_script || '';
      navigator.clipboard.writeText(scriptText);
    }
    
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle new V2 format
  const isV2Format = script.metadata && script.characters !== undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Video size={20} className="text-pink-600" />
            {isV2Format ? script.metadata.projectTitle : (script.metadata?.topic || script.title || 'Video Script')}
          </h3>
          {script.hook && (
            <p className="text-sm text-slate-600 mt-1">Hook: "{script.hook}"</p>
          )}
          {isV2Format && script.metadata && (
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {script.metadata.totalDuration}s
              </span>
              <span>•</span>
              <span>{script.metadata.totalScenes} scenes</span>
              <span>•</span>
              <span className="capitalize">{script.metadata.industry.replace(/-/g, ' ')}</span>
              {script.characters?.length > 0 && (
                <>
                  <span>•</span>
                  <span>👤 {script.characters[0].characterName}</span>
                </>
              )}
            </div>
          )}
          {!isV2Format && script.metadata && (
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {script.metadata.total_duration}s
              </span>
              <span>•</span>
              <span>{script.metadata.scene_count} scenes</span>
              <span>•</span>
              <span className="capitalize">{script.metadata.industry}</span>
            </div>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
        >
          {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
          {copied ? 'Copied!' : 'Copy Script'}
        </button>
      </div>

      {/* Scenes - V2 Format */}
      {isV2Format && script.scenes && script.scenes.length > 0 ? (
        <div className="space-y-3">
          {script.scenes.map((scene) => (
            <div
              key={scene.sceneNumber}
              className="bg-white rounded-xl p-4 border border-slate-200 hover:border-pink-200 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-sm">
                    {scene.sceneNumber}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Scene {scene.sceneNumber}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Clock size={12} className="text-slate-400" />
                      <p className="text-xs text-slate-600 font-medium">8 seconds</p>
                      <span className="text-slate-300">•</span>
                      <p className="text-xs text-slate-600">{scene.location}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 bg-slate-100 rounded text-[10px] font-semibold text-slate-600">
                  <Camera size={10} />
                  {scene.cameraShot}
                </div>
              </div>

              {/* Visual Description */}
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Sparkles size={14} className="text-purple-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Visual</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{scene.mainDescription}</p>
                  </div>
                </div>

                {/* Narration */}
                {scene.narrationText && (
                  <div className="flex items-start gap-2 pt-2 border-t border-slate-100">
                    <MessageSquare size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Narration</p>
                      <p className="text-sm text-slate-700 leading-relaxed italic">"{scene.narrationText}"</p>
                    </div>
                  </div>
                )}

                {/* Camera & Mood */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-semibold">
                    {scene.cameraAngle} • {scene.cameraMovement}
                  </span>
                  <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-semibold">
                    {scene.musicMood}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : script.scenes && script.scenes.length > 0 ? (
        <div className="space-y-3">
          {script.scenes.map((scene, index) => {
            // Extract nested data safely
            const sceneNumber = scene.scene_number || index + 1;
            const timestamp = typeof scene.timestamp === 'string' ? scene.timestamp : 'N/A';
            const duration = scene.duration || 8;
            
            // Camera info
            const cameraShot = scene.camera?.shot_type || scene.camera_angle || 'N/A';
            const cameraAngle = scene.camera?.angle || '';
            const cameraMovement = scene.camera?.movement || '';
            
            // Visual description - check multiple possible locations
            const visualDesc = scene.main_visual_description || 
                              scene.description || 
                              scene.visual_description ||
                              scene.visualDescription ||
                              scene.setting?.location ||
                              'No description available';
            
            // Audio/Narration - check multiple possible locations
            const narration = scene.audio?.spoken_narration || 
                             scene.dialogue?.text || 
                             scene.dialogue ||
                             scene.spoken_script ||
                             '';
            
            // Transition
            const transition = scene.transition?.type || scene.transition || '';
            
            return (
              <div
                key={index}
                className="bg-white rounded-xl p-4 border border-slate-200 hover:border-pink-200 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-700 font-bold flex items-center justify-center text-sm">
                      {sceneNumber}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Scene {sceneNumber}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Clock size={12} className="text-slate-400" />
                        <p className="text-xs text-slate-600 font-medium">{timestamp}</p>
                        <span className="text-slate-300">•</span>
                        <p className="text-xs text-slate-600">{duration}s</p>
                      </div>
                    </div>
                  </div>
                  {cameraShot !== 'N/A' && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-slate-100 rounded text-[10px] font-semibold text-slate-600">
                      <Camera size={10} />
                      {cameraShot}
                    </div>
                  )}
                </div>

                {/* Visual Description */}
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Sparkles size={14} className="text-purple-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Visual</p>
                      <p className="text-sm text-slate-700 leading-relaxed">{visualDesc}</p>
                    </div>
                  </div>

                  {/* Narration */}
                  {narration && (
                    <div className="flex items-start gap-2 pt-2 border-t border-slate-100">
                      <MessageSquare size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Narration</p>
                        <p className="text-sm text-slate-700 leading-relaxed italic">"{narration}"</p>
                      </div>
                    </div>
                  )}

                  {/* Camera & Transition */}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {cameraAngle && (
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-semibold">
                        {cameraAngle}{cameraMovement && ` • ${cameraMovement}`}
                      </span>
                    )}
                    {transition && (
                      <span className="px-2 py-0.5 bg-pink-50 text-pink-700 rounded text-xs font-semibold">
                        {transition}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : script.raw_script ? (
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{script.raw_script}</p>
        </div>
      ) : null}

      {/* Footer Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {script.cta && (
          <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-3 border border-pink-200">
            <p className="text-xs font-bold text-pink-700 uppercase mb-1">Call to Action</p>
            <p className="text-sm text-slate-700 font-semibold">
              {typeof script.cta === 'string' ? script.cta : 
               (script.cta?.text || script.cta?.content || String(script.cta))}
            </p>
          </div>
        )}

        {script.music_suggestion && (
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-3 border border-purple-200">
            <p className="text-xs font-bold text-purple-700 uppercase mb-1">Music Suggestion</p>
            <p className="text-sm text-slate-700">
              {typeof script.music_suggestion === 'string' ? script.music_suggestion : 
               (script.music_suggestion?.description || script.music_suggestion?.content || String(script.music_suggestion))}
            </p>
          </div>
        )}
      </div>

      {script.key_moments && script.key_moments.length > 0 && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <p className="text-xs font-bold text-slate-700 uppercase mb-2">Key Moments to Highlight</p>
          <ul className="space-y-1">
            {script.key_moments.map((moment, i) => {
              const momentText = typeof moment === 'string' ? moment : 
                                (moment?.text || moment?.content || JSON.stringify(moment));
              return (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="text-pink-500 mt-0.5">•</span>
                  {momentText}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </motion.div>
  );
}