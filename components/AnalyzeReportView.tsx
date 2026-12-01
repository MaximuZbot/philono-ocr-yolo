import React, { useState, useCallback, useEffect } from 'react';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import Papa from 'papaparse';
import { AnalysisResult } from '../types';
import CampaignReport from './CampaignReport';

const AnalyzeReportView: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedResults, setParsedResults] = useState<AnalysisResult[] | null>(null);

  useEffect(() => {
    if (parsedResults) {
      window.history.pushState({ analyzing: true }, '');
    }
  }, [parsedResults]);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (parsedResults && !e.state?.analyzing) {
        setParsedResults(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [parsedResults]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const mappedResults: AnalysisResult[] = results.data.map((row: any, index: number) => {
            // Try to map common CSV headers to our data structure
            const getVal = (keys: string[]) => {
              for (const key of keys) {
                const foundKey = Object.keys(row).find(k => k.toLowerCase().trim() === key.toLowerCase());
                if (foundKey) return row[foundKey];
              }
              return null;
            };

            const views = parseInt(getVal(['views', 'views count', 'view count', 'plays']) || '0', 10);
            const likes = parseInt(getVal(['likes', 'likes count', 'like count']) || '0', 10);
            const comments = parseInt(getVal(['comments', 'comments count', 'comment count']) || '0', 10);
            const shares = parseInt(getVal(['shares', 'shares count', 'share count', 'forwards']) || '0', 10);
            const saves = parseInt(getVal(['saves', 'saves count', 'save count', 'bookmarks']) || '0', 10);
            const reposts = parseInt(getVal(['reposts', 'reposts count', 'repost count', 'retweets']) || '0', 10);
            
            const username = getVal(['username', 'user', 'account', 'handle']) || `User_${index + 1}`;
            const fileName = getVal(['filename', 'file name', 'file', 'video']) || `Imported_Row_${index + 1}.mp4`;

            return {
              id: `imported-${Date.now()}-${index}`,
              fileName,
              status: 'completed',
              data: {
                username,
                views_count: views.toString(),
                likes_count: likes.toString(),
                comments_count: comments.toString(),
                shares_count: shares.toString(),
                saves_count: saves.toString(),
                reposts_count: reposts.toString(),
                confidence_score: 100 // Imported data is assumed 100% confident
              }
            } as AnalysisResult;
          });

          if (mappedResults.length === 0) {
            setError('No valid data found in the CSV file.');
            return;
          }

          setParsedResults(mappedResults);
        } catch (err) {
          console.error("Error parsing CSV:", err);
          setError('Failed to parse the CSV file. Please ensure it has valid headers like Views, Likes, Comments, etc.');
        }
      },
      error: (error) => {
        console.error("PapaParse error:", error);
        setError('Failed to read the CSV file.');
      }
    });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  if (parsedResults) {
    return (
      <div className="animate-in fade-in duration-500">
        <CampaignReport 
          results={parsedResults} 
          onClose={() => setParsedResults(null)} 
        />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto pb-20"
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Analyze Report</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Upload your own campaign data (CSV) to generate a detailed analytics report.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-2xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <p className="text-sm text-rose-700 dark:text-rose-400 font-medium">{error}</p>
        </div>
      )}

      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 ease-out bg-white dark:bg-slate-900 ${
          isDragging 
            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 scale-[1.02] shadow-xl shadow-indigo-500/10' 
            : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
        }`}
      >
        <input
          type="file"
          accept=".csv"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className="p-16 flex flex-col items-center justify-center text-center pointer-events-none">
          <div className={`w-20 h-20 mb-6 rounded-full flex items-center justify-center transition-transform duration-500 ${
            isDragging ? 'bg-indigo-100 dark:bg-indigo-500/20 scale-110' : 'bg-slate-100 dark:bg-slate-800'
          }`}>
            <FileSpreadsheet className={`w-10 h-10 ${isDragging ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
          </div>
          
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
            {isDragging ? 'Drop your CSV here' : 'Upload Campaign Data'}
          </h3>
          
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8 leading-relaxed">
            Drag and drop your CSV file containing campaign metrics (Views, Likes, Comments, etc.) or click to browse.
          </p>
          
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-6 py-3 rounded-xl">
            <Upload className="w-4 h-4" />
            Select CSV File
          </div>
        </div>
      </div>

      <div className="mt-8 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Supported CSV Columns</h4>
        <div className="flex flex-wrap gap-2">
          {['Username', 'Views', 'Likes', 'Comments', 'Shares', 'Saves', 'Reposts'].map(col => (
            <span key={col} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 shadow-sm">
              {col}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
          * Column names are case-insensitive. The system will automatically try to match variations like "Views Count" or "Like Count".
        </p>
      </div>
    </motion.div>
  );
};

export default AnalyzeReportView;
