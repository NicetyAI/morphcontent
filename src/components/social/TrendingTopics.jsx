import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TrendingUp, Flame, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function TrendingTopics({ industry, country, onSelectTopic, open, onClose }) {
  const [trends, setTrends] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTrends = async () => {
    setIsLoading(true);
    try {
      const { data: result } = await base44.functions.invoke('getTrendingTopics', {
        industry,
        country: country || 'us'
      });
      setTrends(result.trends || []);
    } catch (error) {
      console.error('Failed to fetch trends:', error);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (open && trends.length === 0) {
      fetchTrends();
    }
  }, [open]);

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'hot':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'warm':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'rising':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getUrgencyIcon = (urgency) => {
    if (urgency === 'hot') return <Flame className="w-3 h-3" />;
    if (urgency === 'rising') return <TrendingUp className="w-3 h-3" />;
    return <Sparkles className="w-3 h-3" />;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl">Trending Topics Right Now</DialogTitle>
              <p className="text-sm text-gray-500">Fresh content ideas for your industry</p>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="h-[500px] pr-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mb-4" />
              <p className="text-gray-600">Searching the web for hot topics...</p>
            </div>
          ) : trends.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <TrendingUp className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500">No trends loaded yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {trends.map((trend, idx) => (
                <Card key={idx} className="p-5 hover:shadow-lg transition-shadow border-2 border-gray-100">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`${getUrgencyColor(trend.urgency)} flex items-center gap-1`}>
                          {getUrgencyIcon(trend.urgency)}
                          {trend.urgency}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{trend.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{trend.whyTrending}</p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-2">Content Angles:</p>
                      <div className="space-y-1">
                        {trend.contentAngles?.map((angle, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <ArrowRight className="w-3 h-3 text-indigo-600 mt-1 flex-shrink-0" />
                            <p className="text-sm text-gray-700">{angle}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {trend.hashtags?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {trend.hashtags.map((tag, i) => (
                          <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => {
                      onSelectTopic(trend.title);
                      onClose();
                    }}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    Create Post About This
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="flex items-center justify-between pt-4 border-t">
          <p className="text-xs text-gray-500">Powered by real-time web search</p>
          <Button variant="outline" onClick={fetchTrends} disabled={isLoading}>
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Refresh Trends
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}