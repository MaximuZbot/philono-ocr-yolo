import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Copy, Check } from 'lucide-react';

export type ExportFormat = 'csv' | 'sheets' | 'json';

export interface ExportField {
  id: string;
  label: string;
  selected: boolean;
}

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (format: ExportFormat, selectedFields: string[]) => void;
}

const DEFAULT_FIELDS: ExportField[] = [
  { id: 'fileName', label: 'File Name', selected: true },
  { id: 'sourceType', label: 'Source Type', selected: true },
  { id: 'fileLink', label: 'File Link', selected: true },
  { id: 'username', label: 'Username', selected: true },
  { id: 'views', label: 'Views', selected: true },
  { id: 'engagement', label: 'Engagement', selected: true },
  { id: 'engagementRate', label: 'Engagement Rate %', selected: true },
  { id: 'likes', label: 'Likes', selected: true },
  { id: 'comments', label: 'Comments', selected: true },
  { id: 'reposts', label: 'Reposts', selected: true },
  { id: 'shares', label: 'Shares', selected: true },
  { id: 'saves', label: 'Saves', selected: true },
  { id: 'confidenceScore', label: 'Confidence Score', selected: true },
];

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onExport }) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [fields, setFields] = useState<ExportField[]>(DEFAULT_FIELDS);

  if (!isOpen) return null;

  const toggleField = (id: string) => {
    setFields(prev => prev.map(f => f.id === id ? { ...f, selected: !f.selected } : f));
  };

  const handleExport = () => {
    const selectedFields = fields.filter(f => f.selected).map(f => f.id);
    onExport(format, selectedFields);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Export dataset</h3>
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-8">
            {/* Format Selection */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-900 dark:text-white">Format</label>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setFormat('csv')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    format === 'csv' 
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30' 
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${format === 'csv' ? 'border-indigo-500' : 'border-slate-300 dark:border-slate-600'}`}>
                    {format === 'csv' && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                  </div>
                  CSV
                </button>
                <button
                  onClick={() => setFormat('sheets')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    format === 'sheets' 
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30' 
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${format === 'sheets' ? 'border-indigo-500' : 'border-slate-300 dark:border-slate-600'}`}>
                    {format === 'sheets' && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                  </div>
                  Copy to Sheets
                </button>
                <button
                  onClick={() => setFormat('json')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    format === 'json' 
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30' 
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${format === 'json' ? 'border-indigo-500' : 'border-slate-300 dark:border-slate-600'}`}>
                    {format === 'json' && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
                  </div>
                  Copy as JSON
                </button>
              </div>
            </div>

            {/* Fields Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-900 dark:text-white">Select fields (optional)</label>
                <button 
                  onClick={() => setFields(prev => prev.map(f => ({ ...f, selected: true })))}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Select All
                </button>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                <div className="flex flex-wrap gap-2">
                  {fields.map(field => (
                    <button
                      key={field.id}
                      onClick={() => toggleField(field.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                        field.selected 
                          ? 'bg-slate-800 text-white border-slate-800 dark:bg-slate-700 dark:border-slate-600' 
                          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      {field.label}
                      {field.selected ? (
                        <X className="w-3 h-3 opacity-70 hover:opacity-100" />
                      ) : (
                        <Check className="w-3 h-3 opacity-50" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 flex items-center gap-3">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm"
            >
              {format === 'csv' ? <Download className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {format === 'csv' ? 'Download CSV' : 'Copy Data'}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-sm font-bold transition-colors"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ExportModal;
