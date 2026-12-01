import React, { useMemo, useState } from 'react';
import { Download, Trash2, ChevronLeft, ChevronRight, ExternalLink, Image as ImageIcon, BarChart, HelpCircle, ArrowUp, ArrowDown, X } from 'lucide-react';
import { AnalysisResult } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface TableRow extends AnalysisResult {
  timestamp: number;
  username?: string;
  engagementRate?: number;
  engagement?: number;
  views?: number;
  likes?: number;
  comments?: number;
  reposts?: number;
  shares?: number;
  saves?: number;
  confidenceScore?: number;
}

const safeParse = (val: string | null | undefined): number => {
  if (!val) return 0;
  const parsed = parseFloat(val.replace(/,/g, ''));
  return isNaN(parsed) ? 0 : parsed;
};

interface ResultsTableProps {
  results: AnalysisResult[];
  onClear: () => void;
  onExportClick: () => void;
  hideReportButton?: boolean;
  onRetryFailed?: () => void;
  isProcessing?: boolean;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ results, onClear, onExportClick, hideReportButton, onRetryFailed, isProcessing }) => {
  const [sortField, setSortField] = useState<keyof TableRow>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showConfidenceInfo, setShowConfidenceInfo] = useState(false);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [itemsPerPage, results.length]);

  const handleSort = (field: keyof TableRow) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedResults = useMemo(() => {
    const mappedResults: TableRow[] = results.map((r, index) => {
      let er: number | undefined;
      let views: number | undefined;
      let likes: number | undefined;
      let comments: number | undefined;
      let reposts: number | undefined;
      let shares: number | undefined;
      let saves: number | undefined;
      let engagement: number | undefined;
      let confidenceScore: number | undefined;

      let username = r.data?.username;
      if (username && username.includes('...')) {
        const parts = r.fileName.split('-');
        if (parts.length > 1) {
          username = parts[0].trim();
        }
      }

      if (r.data) {
        views = safeParse(r.data.views_count);
        likes = safeParse(r.data.likes_count);
        comments = safeParse(r.data.comments_count);
        reposts = safeParse(r.data.reposts_count);
        shares = safeParse(r.data.shares_count);
        saves = safeParse(r.data.saves_count);
        confidenceScore = r.data.confidence_score !== null ? r.data.confidence_score : undefined;
        
        engagement = likes + comments + reposts + shares + saves;

        if (views > 0) {
            er = (engagement / views) * 100;
        } else {
            er = 0;
        }
      }

      return {
        ...r,
        timestamp: index,
        username: username || undefined,
        engagementRate: er,
        engagement,
        views,
        likes,
        comments,
        reposts,
        shares,
        saves,
        confidenceScore
      };
    });

    return mappedResults.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (aVal === undefined || aVal === null) return sortDirection === 'asc' ? -1 : 1;
      if (bVal === undefined || bVal === null) return sortDirection === 'asc' ? 1 : -1;

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });
  }, [results, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedResults.length / itemsPerPage);
  const paginatedResults = sortedResults.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const formatNumber = (num?: number) => {
    if (num === undefined || num === null || isNaN(num)) return '-';
    return num.toLocaleString();
  };

  const renderSortIcon = (field: keyof TableRow) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1 inline-block" /> : <ArrowDown className="w-3 h-3 ml-1 inline-block" />;
  };

  const handleViewReport = () => {
    // Remove the 'file' property from results before stringifying to avoid issues
    const safeResults = results.map(({ file, ...rest }) => rest);
    localStorage.setItem('campaign_results', JSON.stringify(safeResults));
    window.open('/#report', '_blank');
  };

  const errorCount = results.filter(r => r.status === 'error').length;

  if (results.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden mt-8 text-slate-600 dark:text-slate-300 font-sans backdrop-blur-sm transition-colors"
    >
      <div className="p-6 border-b border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-black/20 transition-colors">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase tracking-wider transition-colors">Results Stream</h2>
            <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1 border border-emerald-200 dark:border-emerald-500/30 transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400"></span>
              {results.length} Items
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onRetryFailed && errorCount > 0 && !isProcessing && (
            <button 
              onClick={onRetryFailed}
              className="flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/30 rounded-xl text-xs font-bold transition-all border border-rose-200 dark:border-rose-500/30 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Retry {errorCount} Failed
            </button>
          )}
          {!hideReportButton && (
            <button 
              onClick={handleViewReport}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 rounded-xl text-xs font-bold transition-all border border-indigo-200 dark:border-indigo-500/30 shadow-sm"
            >
              <BarChart className="w-4 h-4" />
              View Campaign Report
            </button>
          )}
          <button 
            onClick={onExportClick}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <div className="w-px h-8 bg-slate-200 dark:bg-white/10 mx-1 transition-colors" />
          <button 
            onClick={onClear}
            className="p-2 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
            title="Clear all results"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showConfidenceInfo && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative"
            >
              <button 
                onClick={() => setShowConfidenceInfo(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-500" />
                Confidence Score
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                A low confidence score indicates ambiguity or poor image quality. Human intervention may be needed to verify these metrics.
              </p>
              <button 
                onClick={() => setShowConfidenceInfo(false)} 
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-slate-50 dark:bg-black/20 border-b border-slate-200 dark:border-white/10 transition-colors">
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Preview</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('fileName')}>
                File Name {renderSortIcon('fileName')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Link</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors group/th relative" onClick={() => handleSort('confidenceScore')}>
                <div className="flex items-center gap-1">
                  Confidence {renderSortIcon('confidenceScore')}
                  <div className="relative flex items-center">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowConfidenceInfo(true);
                      }}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
                    >
                      <HelpCircle className="w-3 h-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300" />
                    </button>
                  </div>
                </div>
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('username')}>
                Username {renderSortIcon('username')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('views')}>
                Views {renderSortIcon('views')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('engagement')}>
                Engagement {renderSortIcon('engagement')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('likes')}>
                Likes {renderSortIcon('likes')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('comments')}>
                Comments {renderSortIcon('comments')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('reposts')}>
                Reposts {renderSortIcon('reposts')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('shares')}>
                Shares {renderSortIcon('shares')}
              </th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('saves')}>
                Saves {renderSortIcon('saves')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/5 transition-colors">
            <AnimatePresence mode="popLayout">
              {paginatedResults.map((result) => (
                <motion.tr 
                  key={result.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group"
                >
                  <td className="px-6 py-3">
                    <div className="w-10 h-14 rounded bg-slate-100 dark:bg-white/5 overflow-hidden border border-slate-200 dark:border-white/10 flex-shrink-0 relative group/img shadow-sm flex items-center justify-center transition-colors">
                      {result.previewUrl ? (
                        <img src={result.previewUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400 dark:text-slate-500 transition-colors" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-[140px] transition-colors">{result.fileName}</p>
                      {result.status === 'processing' && (
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" title="Analyzing..." />
                      )}
                      {result.status === 'error' && (
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500" title="Failed" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    {result.sourceUrl ? (
                      <a 
                        href={result.sourceUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-slate-400 dark:text-slate-500 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-600 transition-colors">-</span>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    {result.confidenceScore !== undefined ? (
                      <div className="flex flex-col gap-1.5 w-24">
                        <div className="flex items-center justify-end">
                          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                            {result.confidenceScore}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              result.confidenceScore >= 80 ? 'bg-emerald-500' :
                              result.confidenceScore >= 50 ? 'bg-amber-500' :
                              'bg-rose-500'
                            }`}
                            style={{ width: `${result.confidenceScore}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500 transition-colors">-</span>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    {result.username ? (
                      <span className="text-xs font-bold text-slate-900 dark:text-white transition-colors">{result.username}</span>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500 italic transition-colors">-</span>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.views)}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.engagement)}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.likes)}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.comments)}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.reposts)}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.shares)}</span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors">{formatNumber(result.saves)}</span>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {sortedResults.length > 0 && (
        <div className="px-6 py-4 bg-slate-50 dark:bg-black/20 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-4">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, sortedResults.length)} of {sortedResults.length}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Rows:</span>
              <select 
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-lg text-xs px-2 py-1 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center px-1 gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = i + 1;
                if (totalPages > 5) {
                  if (currentPage > 3) {
                    pageNum = currentPage - 2 + i;
                    if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                  }
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all ${
                      currentPage === pageNum 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ResultsTable;
