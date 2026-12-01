import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import { AnalysisResult } from '../types';
import ResultsTable from './ResultsTable';

interface HistoryViewProps {
  results: AnalysisResult[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ results }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-transparent transition-colors">
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Session History</h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Review the data you've extracted during this session.</p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
          <div className="flex items-start gap-4">
            <div className="p-2 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 mt-1">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-amber-900 dark:text-amber-300 tracking-tight mb-2">
                TEMPORARY LOCAL SESSION
              </h3>
              <p className="text-amber-800 dark:text-amber-200/80 text-sm font-medium leading-relaxed">
                This app runs entirely in your browser's local memory. <strong className="font-black text-amber-900 dark:text-amber-100">If you close this tab or refresh the page, you will lose your progress.</strong> We do this by design—we do not store your data on our servers to ensure your absolute privacy. Please export your data before leaving.
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        {results.length === 0 ? (
          <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No history yet</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              You haven't processed any videos in this session. Go to the Workspace to start extracting data.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Current Session Data</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">Showing {results.length} items processed so far</p>
            </div>
            <ResultsTable 
              results={results} 
              onClear={() => {}} 
              onExportClick={() => {}} 
              hideReportButton={true}
            />
          </div>
        )}

      </div>
    </div>
  );
};

export default HistoryView;
