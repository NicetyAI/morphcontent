import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Type, 
  Sparkles, 
  Lightbulb, 
  BookOpen, 
  Shuffle, 
  Zap,
  Filter
} from 'lucide-react';

const filterConfig = [
  { value: 'all', label: 'All', icon: Filter },
  { value: 'grammar', label: 'Grammar', icon: Type, color: 'bg-rose-100 text-rose-700 hover:bg-rose-200' },
  { value: 'style', label: 'Style', icon: Sparkles, color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200' },
  { value: 'clarity', label: 'Clarity', icon: Lightbulb, color: 'bg-amber-100 text-amber-700 hover:bg-amber-200' },
  { value: 'vocabulary', label: 'Vocabulary', icon: BookOpen, color: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' },
  { value: 'structure', label: 'Structure', icon: Shuffle, color: 'bg-cyan-100 text-cyan-700 hover:bg-cyan-200' },
  { value: 'passive_voice', label: 'Passive', icon: Zap, color: 'bg-violet-100 text-violet-700 hover:bg-violet-200' }
];

export default function FilterButtons({ activeFilter, onFilterChange, suggestions }) {
  const getCounts = () => {
    const counts = {
      all: suggestions.length,
      grammar: suggestions.filter(s => s.type === 'grammar').length,
      style: suggestions.filter(s => s.type === 'style').length,
      clarity: suggestions.filter(s => s.type === 'clarity').length,
      vocabulary: suggestions.filter(s => s.type === 'vocabulary').length,
      structure: suggestions.filter(s => s.type === 'structure').length,
      passive_voice: suggestions.filter(s => s.type === 'passive_voice').length
    };
    return counts;
  };

  const counts = getCounts();

  return (
    <div className="flex gap-2 flex-wrap">
      {filterConfig.map(filter => {
        const Icon = filter.icon;
        const count = counts[filter.value];
        
        if (filter.value !== 'all' && count === 0) return null;

        return (
          <Button
            key={filter.value}
            size="sm"
            variant={activeFilter === filter.value ? 'default' : 'outline'}
            onClick={() => onFilterChange(filter.value)}
            className={`text-xs h-7 ${
              activeFilter === filter.value 
                ? filter.color || 'bg-gray-900 text-white hover:bg-gray-800'
                : 'hover:bg-gray-50'
            }`}
          >
            <Icon className="w-3 h-3 mr-1.5" />
            {filter.label}
            {count > 0 && (
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                activeFilter === filter.value 
                  ? 'bg-white/30' 
                  : 'bg-gray-100'
              }`}>
                {count}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}