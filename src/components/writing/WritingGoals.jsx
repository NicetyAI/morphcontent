import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  Clock, 
  TrendingUp,
  Settings,
  Award,
  Flame
} from 'lucide-react';

export default function WritingGoals({ 
  goals, 
  sessionStats, 
  dailyStats,
  onConfigureGoals 
}) {
  if (!goals) return null;

  const calculateProgress = (current, target) => {
    if (!target || target === 0) return 0;
    return Math.min(100, Math.round((current / target) * 100));
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return 'bg-emerald-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-amber-500';
    return 'bg-gray-400';
  };

  const getMotivationalMessage = (progress, type) => {
    if (progress >= 100) {
      return {
        icon: Award,
        message: `🎉 ${type} goal achieved! Amazing work!`,
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
      };
    }
    if (progress >= 75) {
      return {
        icon: TrendingUp,
        message: `Almost there! Just ${100 - progress}% more to reach your ${type} goal.`,
        color: 'text-blue-600 bg-blue-50 border-blue-200'
      };
    }
    if (progress >= 50) {
      return {
        icon: Flame,
        message: `Great progress! You're halfway to your ${type} goal.`,
        color: 'text-amber-600 bg-amber-50 border-amber-200'
      };
    }
    if (progress >= 25) {
      return {
        icon: Target,
        message: `Good start! Keep writing to reach your ${type} goal.`,
        color: 'text-indigo-600 bg-indigo-50 border-indigo-200'
      };
    }
    return null;
  };

  const sessionWordProgress = calculateProgress(
    sessionStats.words, 
    goals.session_word_count
  );
  const sessionTimeProgress = calculateProgress(
    sessionStats.timeMinutes, 
    goals.session_time_minutes
  );
  const dailyWordProgress = calculateProgress(
    dailyStats.words, 
    goals.daily_word_count
  );
  const dailyTimeProgress = calculateProgress(
    dailyStats.timeMinutes, 
    goals.daily_time_minutes
  );

  const bestProgress = Math.max(
    sessionWordProgress,
    sessionTimeProgress,
    dailyWordProgress,
    dailyTimeProgress
  );

  const motivation = getMotivationalMessage(bestProgress, 'writing');

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Target className="w-5 h-5 text-indigo-600" />
          Writing Goals
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onConfigureGoals}
          className="h-8 text-gray-600 hover:text-gray-900"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Session Goals */}
        {(goals.session_word_count > 0 || goals.session_time_minutes > 0) && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">Session Goals</p>
            
            {goals.session_word_count > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Words
                  </span>
                  <span className="font-medium text-gray-900">
                    {sessionStats.words} / {goals.session_word_count}
                  </span>
                </div>
                <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${sessionWordProgress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full ${getProgressColor(sessionWordProgress)}`}
                  />
                </div>
              </div>
            )}

            {goals.session_time_minutes > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Time
                  </span>
                  <span className="font-medium text-gray-900">
                    {sessionStats.timeMinutes} / {goals.session_time_minutes} min
                  </span>
                </div>
                <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${sessionTimeProgress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full ${getProgressColor(sessionTimeProgress)}`}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Daily Goals */}
        {(goals.daily_word_count > 0 || goals.daily_time_minutes > 0) && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">Daily Goals</p>
            
            {goals.daily_word_count > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Words
                  </span>
                  <span className="font-medium text-gray-900">
                    {dailyStats.words} / {goals.daily_word_count}
                  </span>
                </div>
                <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dailyWordProgress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full ${getProgressColor(dailyWordProgress)}`}
                  />
                </div>
              </div>
            )}

            {goals.daily_time_minutes > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Time
                  </span>
                  <span className="font-medium text-gray-900">
                    {dailyStats.timeMinutes} / {goals.daily_time_minutes} min
                  </span>
                </div>
                <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dailyTimeProgress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full ${getProgressColor(dailyTimeProgress)}`}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Motivational Message */}
      {motivation && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-start gap-2 p-3 rounded-lg border ${motivation.color}`}
        >
          <motivation.icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p className="text-xs font-medium leading-relaxed">
            {motivation.message}
          </p>
        </motion.div>
      )}
    </div>
  );
}