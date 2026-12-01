import React, { useState } from 'react';
import { X, Download, FileText, Check, GripVertical, Settings2, LayoutTemplate } from 'lucide-react';
import { PDFReport } from './PDFReport';
import { pdf } from '@react-pdf/renderer';

interface ExportBuilderProps {
  data: any;
  formula: string[];
  insights: string;
  onClose: () => void;
}

export const ExportBuilder: React.FC<ExportBuilderProps> = ({ data, formula, insights, onClose }) => {
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  const [sections, setSections] = useState<string[]>(['Overview', 'Leaderboard', 'Quadrant', 'Heatmap', 'Insights', 'Table']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);

  const availableSections = ['Overview', 'Leaderboard', 'Quadrant', 'Heatmap', 'Insights', 'Table'];

  const toggleSection = (section: string) => {
    if (sections.includes(section)) {
      setSections(sections.filter(s => s !== section));
    } else {
      setSections([...sections, section]);
    }
  };

  const handleDragStart = (e: React.DragEvent, section: string) => {
    setDraggedSection(section);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetSection: string) => {
    e.preventDefault();
    if (!draggedSection || draggedSection === targetSection) return;

    const newSections = [...sections];
    const draggedIndex = newSections.indexOf(draggedSection);
    const targetIndex = newSections.indexOf(targetSection);

    if (draggedIndex !== -1 && targetIndex !== -1) {
      newSections.splice(draggedIndex, 1);
      newSections.splice(targetIndex, 0, draggedSection);
      setSections(newSections);
    }
    setDraggedSection(null);
  };

  const handleExport = async () => {
    setIsGenerating(true);
    try {
      const doc = <PDFReport data={data} sections={sections} formula={formula} insights={insights} />;
      const asPdf = pdf(doc);
      const blob = await asPdf.toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Campaign_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsGenerating(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Export Report</h2>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">Customize your PDF export</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          
          {/* Sidebar Controls */}
          <div className="w-full md:w-80 border-r border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 flex flex-col shrink-0">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button 
                  onClick={() => setMode('quick')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-bold transition-all ${mode === 'quick' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  <Check className="w-4 h-4" /> Quick
                </button>
                <button 
                  onClick={() => setMode('advanced')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-bold transition-all ${mode === 'advanced' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  <Settings2 className="w-4 h-4" /> Advanced
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">Included Sections</h3>
              
              <div className="space-y-2">
                {sections.map(section => (
                  <div 
                    key={section}
                    draggable={mode === 'advanced'}
                    onDragStart={(e) => handleDragStart(e, section)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, section)}
                    onClick={() => toggleSection(section)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 ${draggedSection === section ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      {mode === 'advanced' && <GripVertical className="w-4 h-4 text-slate-400 cursor-grab" />}
                      <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">{section}</span>
                    </div>
                    <div className="w-5 h-5 rounded-md border flex items-center justify-center bg-indigo-600 border-indigo-600 text-white">
                      <Check className="w-3 h-3" />
                    </div>
                  </div>
                ))}
                
                {availableSections.filter(s => !sections.includes(s)).map(section => (
                  <div 
                    key={section}
                    onClick={() => toggleSection(section)}
                    className="flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-500/30"
                  >
                    <div className="flex items-center gap-3">
                      {mode === 'advanced' && <div className="w-4 h-4" />}
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{section}</span>
                    </div>
                    <div className="w-5 h-5 rounded-md border flex items-center justify-center border-slate-300 dark:border-slate-600">
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <button 
                onClick={handleExport}
                disabled={isGenerating || sections.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white py-3 px-4 rounded-xl font-bold transition-colors shadow-sm"
              >
                {isGenerating ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <Download className="w-5 h-5" />
                )}
                {isGenerating ? 'Generating PDF...' : 'Download PDF'}
              </button>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-6 flex flex-col items-center justify-center overflow-y-auto relative">
            <div className="absolute top-6 left-6 flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <LayoutTemplate className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-widest">Live Preview</span>
            </div>
            
            <div className="w-full max-w-lg bg-white shadow-xl rounded-sm aspect-[1/1.414] mt-8 p-8 flex flex-col gap-4 scale-90 origin-top">
              {/* Mock PDF Preview */}
              <div className="h-8 bg-slate-200 rounded w-3/4 mb-4"></div>
              
              {sections.includes('Overview') && (
                <div className="border border-slate-200 rounded p-4">
                  <div className="h-4 bg-slate-200 rounded w-1/3 mb-4"></div>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="h-12 bg-slate-100 rounded"></div>
                    <div className="h-12 bg-slate-100 rounded"></div>
                    <div className="h-12 bg-slate-100 rounded"></div>
                    <div className="h-12 bg-slate-100 rounded"></div>
                  </div>
                </div>
              )}

              {sections.includes('Leaderboard') && (
                <div className="border border-slate-200 rounded p-4">
                  <div className="h-4 bg-slate-200 rounded w-1/3 mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-6 bg-slate-100 rounded"></div>
                    <div className="h-6 bg-slate-100 rounded"></div>
                    <div className="h-6 bg-slate-100 rounded"></div>
                  </div>
                </div>
              )}

              {sections.includes('Table') && (
                <div className="border border-slate-200 rounded p-4 mt-auto">
                  <div className="h-4 bg-slate-200 rounded w-1/3 mb-4"></div>
                  <div className="h-24 bg-slate-100 rounded"></div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
