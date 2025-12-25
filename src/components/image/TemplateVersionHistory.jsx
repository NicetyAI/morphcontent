import React from 'react';
import { X, History, Plus, Download } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';

export default function TemplateVersionHistory({ template, onClose, onCreateVersion }) {
  const { data: versions = [] } = useQuery({
    queryKey: ['templateVersions', template.parent_template_id || template.id],
    queryFn: async () => {
      const parentId = template.parent_template_id || template.id;
      const allVersions = await base44.entities.ImageGenerationJob.filter({});
      return allVersions.filter(t => 
        t.id === parentId || t.parent_template_id === parentId
      ).sort((a, b) => (b.version || 1) - (a.version || 1));
    },
    initialData: []
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="glass-strong border border-gray-200 rounded-xl w-full max-w-2xl max-h-[80vh] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">Version History</h3>
              <p className="text-xs text-gray-600">{template.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {versions.map((version, index) => (
              <div
                key={version.id}
                className={`glass border rounded-xl p-4 ${
                  version.id === template.id
                    ? 'border-indigo-500 ring-2 ring-indigo-200'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs font-bold">
                        v{version.version || 1}
                      </span>
                      {version.id === template.id && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-bold">
                          Current
                        </span>
                      )}
                      {index === 0 && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-bold">
                          Latest
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{version.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Created {format(new Date(version.created_date), 'MMM d, yyyy h:mm a')}
                    </p>
                    {version.template_description && (
                      <p className="text-xs text-gray-600 mt-2">{version.template_description}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">{version.creative_type}</span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">{version.industry}</span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                    {version.platforms?.length || 0} platforms
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200">
          <button
            onClick={() => {
              onCreateVersion(template);
              onClose();
            }}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create New Version
          </button>
        </div>
      </div>
    </div>
  );
}