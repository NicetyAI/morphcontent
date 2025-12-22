import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Target, Clock, Save } from 'lucide-react';

export default function GoalsDialog({ open, onClose, currentGoals, onSave }) {
  const [goals, setGoals] = useState(currentGoals || {
    daily_word_count: 500,
    session_word_count: 250,
    daily_time_minutes: 30,
    session_time_minutes: 15
  });

  const handleSave = () => {
    onSave(goals);
    onClose();
  };

  const updateGoal = (field, value) => {
    setGoals(prev => ({
      ...prev,
      [field]: parseInt(value) || 0
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600" />
            Configure Writing Goals
          </DialogTitle>
          <DialogDescription>
            Set targets to track your writing progress and stay motivated.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="daily" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="daily">Daily Goals</TabsTrigger>
            <TabsTrigger value="session">Session Goals</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="daily_words" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Daily Word Count Target
              </Label>
              <Input
                id="daily_words"
                type="number"
                min="0"
                step="50"
                value={goals.daily_word_count || ''}
                onChange={(e) => updateGoal('daily_word_count', e.target.value)}
                placeholder="e.g., 500"
              />
              <p className="text-xs text-gray-500">
                Total words to write each day
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="daily_time" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Daily Time Target (minutes)
              </Label>
              <Input
                id="daily_time"
                type="number"
                min="0"
                step="5"
                value={goals.daily_time_minutes || ''}
                onChange={(e) => updateGoal('daily_time_minutes', e.target.value)}
                placeholder="e.g., 30"
              />
              <p className="text-xs text-gray-500">
                Total minutes to spend writing each day
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-800">
                💡 <strong>Tip:</strong> Daily goals reset at midnight and help you build consistent writing habits.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="session" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="session_words" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Session Word Count Target
              </Label>
              <Input
                id="session_words"
                type="number"
                min="0"
                step="50"
                value={goals.session_word_count || ''}
                onChange={(e) => updateGoal('session_word_count', e.target.value)}
                placeholder="e.g., 250"
              />
              <p className="text-xs text-gray-500">
                Words to write in this writing session
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="session_time" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Session Time Target (minutes)
              </Label>
              <Input
                id="session_time"
                type="number"
                min="0"
                step="5"
                value={goals.session_time_minutes || ''}
                onChange={(e) => updateGoal('session_time_minutes', e.target.value)}
                placeholder="e.g., 15"
              />
              <p className="text-xs text-gray-500">
                Time to spend writing in this session
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="text-xs text-emerald-800">
                💡 <strong>Tip:</strong> Session goals help you focus on shorter, achievable targets during each writing period.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
            <Save className="w-4 h-4 mr-2" />
            Save Goals
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}