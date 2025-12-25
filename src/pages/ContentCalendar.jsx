import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const PLATFORM_ICONS = {
  linkedin: '💼',
  facebook: '👥',
  instagram: '📸',
  twitter: '🐦',
  ad_copy: '📢'
};

const PLATFORM_COLORS = {
  linkedin: 'bg-blue-100 border-blue-300 text-blue-800',
  facebook: 'bg-blue-100 border-blue-300 text-blue-800',
  instagram: 'bg-pink-100 border-pink-300 text-pink-800',
  twitter: 'bg-sky-100 border-sky-300 text-sky-800',
  ad_copy: 'bg-purple-100 border-purple-300 text-purple-800'
};

export default function ContentCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['socialMediaPosts'],
    queryFn: () => base44.entities.SocialMediaPost.list('-created_date', 500),
    initialData: []
  });

  const updatePostMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SocialMediaPost.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialMediaPosts'] });
    }
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const postsByDate = useMemo(() => {
    const grouped = {};
    posts.forEach(post => {
      if (post.scheduled_date) {
        const dateKey = format(new Date(post.scheduled_date), 'yyyy-MM-dd');
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(post);
      }
    });
    return grouped;
  }, [posts]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const postId = result.draggableId;
    const newDate = result.destination.droppableId;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const scheduledDateTime = post.scheduled_date 
      ? new Date(post.scheduled_date) 
      : new Date();
    
    const [year, month, day] = newDate.split('-').map(Number);
    scheduledDateTime.setFullYear(year, month - 1, day);

    updatePostMutation.mutate({
      id: postId,
      data: {
        scheduled_date: scheduledDateTime.toISOString(),
        status: 'scheduled'
      }
    });
  };

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-lg shadow-lg">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Content Calendar</h1>
                <p className="text-gray-500">Schedule and manage your social media posts</p>
              </div>
            </div>
            <Link to={createPageUrl('SocialMediaManager')}>
              <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                <Plus className="w-4 h-4" />
                Create New Post
              </Button>
            </Link>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between bg-white rounded-xl p-4 shadow-sm">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="hover:bg-gray-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h2 className="text-xl font-bold text-gray-900">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="hover:bg-gray-100"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Day Headers */}
            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-3 text-center">
                  <span className="text-sm font-bold text-gray-600">{day}</span>
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day, idx) => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const dayPosts = postsByDate[dateKey] || [];
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isToday = isSameDay(day, new Date());

                return (
                  <Droppable key={dateKey} droppableId={dateKey}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[140px] p-2 border-r border-b border-gray-200 ${
                          !isCurrentMonth ? 'bg-gray-50' : 'bg-white'
                        } ${
                          snapshot.isDraggingOver ? 'bg-indigo-50' : ''
                        } ${
                          idx % 7 === 6 ? 'border-r-0' : ''
                        }`}
                      >
                        <div className={`text-sm font-semibold mb-2 ${
                          isToday 
                            ? 'w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center' 
                            : isCurrentMonth 
                            ? 'text-gray-900' 
                            : 'text-gray-400'
                        }`}>
                          {format(day, 'd')}
                        </div>

                        <div className="space-y-1.5">
                          {dayPosts.map((post, index) => (
                            <Draggable
                              key={post.id}
                              draggableId={post.id}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`${PLATFORM_COLORS[post.platform]} rounded-lg px-2 py-1.5 text-xs cursor-move border ${
                                    snapshot.isDragging ? 'shadow-lg scale-105' : ''
                                  }`}
                                >
                                  <div className="flex items-center gap-1 mb-0.5">
                                    <span>{PLATFORM_ICONS[post.platform]}</span>
                                    {post.scheduled_date && (
                                      <span className="flex items-center gap-0.5 text-[10px] opacity-70">
                                        <Clock className="w-2.5 h-2.5" />
                                        {format(new Date(post.scheduled_date), 'h:mm a')}
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-medium line-clamp-2 leading-tight">
                                    {post.title}
                                  </p>
                                </div>
                              )}
                            </Draggable>
                          ))}
                        </div>

                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </div>
        </DragDropContext>

        {/* Legend */}
        <div className="mt-6 bg-white rounded-xl p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Platform Legend</h3>
          <div className="flex flex-wrap gap-3">
            {Object.entries(PLATFORM_ICONS).map(([key, icon]) => (
              <div key={key} className={`${PLATFORM_COLORS[key]} px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border`}>
                <span>{icon}</span>
                <span className="capitalize">{key.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}