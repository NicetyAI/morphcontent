import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  GripVertical, 
  Plus, 
  Trash2, 
  Check,
  Loader2,
  Sparkles
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

export default function OutlineEditor({ 
  initialOutline, 
  onConfirm, 
  onRegenerate,
  isRegenerating 
}) {
  const [outline, setOutline] = useState(initialOutline || []);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(outline);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setOutline(items);
  };

  const handleEdit = (id, currentTitle) => {
    setEditingId(id);
    setEditValue(currentTitle);
  };

  const handleSaveEdit = (id) => {
    setOutline(outline.map(item => 
      item.id === id ? { ...item, title: editValue } : item
    ));
    setEditingId(null);
    setEditValue('');
  };

  const handleDelete = (id) => {
    setOutline(outline.filter(item => item.id !== id));
  };

  const handleAdd = () => {
    const newSection = {
      id: `section-${Date.now()}`,
      title: 'New Section',
      completed: false
    };
    setOutline([...outline, newSection]);
    setEditingId(newSection.id);
    setEditValue(newSection.title);
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Review Your Outline</h2>
            <p className="text-gray-500">Edit, reorder, or add sections before generating content</p>
          </div>
          <Button
            onClick={onRegenerate}
            disabled={isRegenerating}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            {isRegenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Regenerating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Regenerate
              </>
            )}
          </Button>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="outline">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-3 mb-6"
              >
                <AnimatePresence>
                  {outline.map((item, index) => (
                    <Draggable key={item.id} draggableId={item.id} index={index}>
                      {(provided, snapshot) => (
                        <motion.div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05 }}
                          className={`bg-gray-50 rounded-lg border-2 ${
                            snapshot.isDragging ? 'border-indigo-400 shadow-lg' : 'border-gray-200'
                          } p-4 flex items-center gap-3 group hover:border-gray-300 transition-colors`}
                        >
                          <div {...provided.dragHandleProps}>
                            <GripVertical className="w-5 h-5 text-gray-400 cursor-grab active:cursor-grabbing" />
                          </div>

                          <div className="flex-1">
                            {editingId === item.id ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveEdit(item.id);
                                    if (e.key === 'Escape') setEditingId(null);
                                  }}
                                  className="flex-1"
                                  autoFocus
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveEdit(item.id)}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                              </div>
                            ) : (
                              <p
                                onClick={() => handleEdit(item.id, item.title)}
                                className="text-gray-900 font-medium cursor-pointer hover:text-indigo-600 transition-colors"
                              >
                                {index + 1}. {item.title}
                              </p>
                            )}
                          </div>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(item.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </motion.div>
                      )}
                    </Draggable>
                  ))}
                </AnimatePresence>
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        <Button
          onClick={handleAdd}
          variant="outline"
          className="w-full mb-6 border-dashed border-2"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Section
        </Button>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            {outline.length} sections in your outline
          </p>
          <Button
            onClick={() => onConfirm(outline)}
            disabled={outline.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            Confirm & Generate Content
          </Button>
        </div>
      </motion.div>
    </div>
  );
}