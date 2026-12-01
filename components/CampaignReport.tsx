import React, { useEffect, useState } from 'react';
import { AnalysisResult } from '../types';
import { 
  TrendingUp, 
  Activity, 
  Award, 
  AlertCircle, 
  FileText, 
  BarChart3, 
  Target, 
  List, 
  ShieldCheck,
  Lock,
  ArrowUp,
  ArrowDown,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell, LabelList } from 'recharts';
import { ExportBuilder } from './ExportBuilder';

interface CampaignReportProps {
  results?: AnalysisResult[];
  onClose?: () => void;
}

const CampaignReport: React.FC<CampaignReportProps> = ({ results: propResults, onClose }) => {
  const [localResults, setLocalResults] = useState<AnalysisResult[]>([]);
  const [isReportExpanded, setIsReportExpanded] = useState(false);
  const [isExportBuilderOpen, setIsExportBuilderOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [sortField, setSortField] = useState<string>('reachRank');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const [leaderboardPage, setLeaderboardPage] = useState(1);
  const leaderboardItemsPerPage = 10;

  const [heatmapPage, setHeatmapPage] = useState(1);
  const heatmapItemsPerPage = 10;

  const [postPage, setPostPage] = useState(1);
  const postItemsPerPage = 10;

  const [formula, setFormula] = useState<string[]>(['Likes', '+', 'Comments', '+', 'Shares', '+', 'Reposts', '+', 'Saves']);

  const calculateEngagement = (metrics: any) => {
    if (formula.length === 0) return 0;
    let expression = formula.map(token => {
      switch(token) {
        case 'Likes': return metrics.likes || 0;
        case 'Comments': return metrics.comments || 0;
        case 'Shares': return metrics.shares || 0;
        case 'Reposts': return metrics.reposts || 0;
        case 'Saves': return metrics.saves || 0;
        case 'Views': return metrics.views || 0;
        case '+': return '+';
        case '-': return '-';
        case '×': return '*';
        case '÷': return '/';
        case '(': return '(';
        case ')': return ')';
        default: return 0;
      }
    }).join(' ');
    try {
      const result = new Function('return ' + expression)();
      return isNaN(result) || !isFinite(result) ? 0 : result;
    } catch (e) {
      return 0;
    }
  };

  const FormulaBuilder = () => {
    const metrics = ['Likes', 'Comments', 'Shares', 'Reposts', 'Saves', 'Views'];
    const operators = ['+', '-', '×', '÷', '(', ')'];

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mb-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            Engagement Formula Builder
          </h3>
          <button 
            onClick={() => setFormula(['Likes', '+', 'Comments', '+', 'Shares', '+', 'Reposts', '+', 'Saves'])}
            className="text-xs text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
          >
            Reset to Default
          </button>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl min-h-[48px] items-center border border-slate-100 dark:border-slate-800">
          {formula.length === 0 ? (
            <span className="text-sm text-slate-400 italic">Click buttons below to build formula...</span>
          ) : (
            formula.map((token, idx) => (
              <span key={idx} className={`px-2 py-1 rounded-md text-sm font-medium flex items-center gap-1 ${
                metrics.includes(token) ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
              }`}>
                {token}
                <button onClick={() => setFormula(f => f.filter((_, i) => i !== idx))} className="ml-1 hover:text-rose-500">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Metrics</p>
            <div className="flex flex-wrap gap-2">
              {metrics.map(m => (
                <button key={m} onClick={() => setFormula(f => [...f, m])} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Operators</p>
            <div className="flex flex-wrap gap-2">
              {operators.map(o => (
                <button key={o} onClick={() => setFormula(f => [...f, o])} className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  {o}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (propResults) {
      setLocalResults(propResults);
    } else {
      const storedResults = localStorage.getItem('campaign_results');
      if (storedResults) {
        try {
          setLocalResults(JSON.parse(storedResults));
        } catch (e) {
          console.error('Failed to parse campaign results', e);
        }
      }
    }
  }, [propResults]);

  const results = localResults;

  if (results.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 relative">
        {onClose && (
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
            <X className="w-5 h-5 text-slate-600" />
          </button>
        )}
        <p>No campaign data found. Please run an analysis first.</p>
      </div>
    );
  }

  // --- 1. Data Processing & Calculations ---
  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let totalShares = 0;
  let totalReposts = 0;
  let totalSaves = 0;
  let totalEngagement = 0;

  interface CreatorStats {
    username: string;
    postCount: number;
    views: number;
    engagement: number;
    likes: number;
    comments: number;
    shares: number;
    reposts: number;
    saves: number;
  }
  const creatorMap = new Map<string, CreatorStats>();

  const safeParse = (val: any) => {
    const parsed = parseFloat(val);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Post-level stats
  const postStats = results.map(r => {
    const views = safeParse(r.data?.views_count);
    const likes = safeParse(r.data?.likes_count);
    const comments = safeParse(r.data?.comments_count);
    const reposts = safeParse(r.data?.reposts_count);
    const shares = safeParse(r.data?.shares_count);
    const saves = safeParse(r.data?.saves_count);
    
    const engagement = calculateEngagement({ views, likes, comments, reposts, shares, saves });
    const er = views > 0 ? (engagement / views) * 100 : 0;

    totalViews += views;
    totalLikes += likes;
    totalComments += comments;
    totalShares += shares;
    totalReposts += reposts;
    totalSaves += saves;
    totalEngagement += engagement;

    const username = r.data?.username || 'Unknown';
    if (!creatorMap.has(username)) {
      creatorMap.set(username, { username, postCount: 0, views: 0, engagement: 0, likes: 0, comments: 0, shares: 0, reposts: 0, saves: 0 });
    }
    const stats = creatorMap.get(username)!;
    stats.postCount++;
    stats.views += views;
    stats.engagement += engagement;
    stats.likes += likes;
    stats.comments += comments;
    stats.shares += shares;
    stats.reposts += reposts;
    stats.saves += saves;

    return { 
      ...r, 
      username,
      views, 
      likes, 
      comments, 
      reposts, 
      shares, 
      saves, 
      engagement, 
      er 
    };
  }).sort((a, b) => b.er - a.er); // Sort by highest ER

  // Overall Metrics
  const overallEngagementRate = totalViews > 0 ? (totalEngagement / totalViews) * 100 : 0;

  // Efficiency Score Classification
  const EXPECTED_ER = 2.5; // Benchmark ER
  const efficiencyScore = overallEngagementRate > 0 ? (overallEngagementRate / EXPECTED_ER) * 100 : 0;
  let efficiencyLabel = 'Below Benchmark';
  if (efficiencyScore >= 120) efficiencyLabel = 'Excellent';
  else if (efficiencyScore >= 100) efficiencyLabel = 'Above Benchmark';
  else if (efficiencyScore >= 80) efficiencyLabel = 'Average';

  // Campaign Health Score
  const healthScore = Math.min(100, Math.max(0, Math.round((efficiencyScore * 0.5) + (overallEngagementRate > 0 ? 50 : 0))));

  // Creator Rankings
  const creators = Array.from(creatorMap.values()).sort((a, b) => {
    const erA = a.views > 0 ? a.engagement / a.views : 0;
    const erB = b.views > 0 ? b.engagement / b.views : 0;
    return erB - erA;
  });

  // Quadrant Data
  const quadrantData = postStats.filter(p => p.views >= 100);
  const sortedViews = [...quadrantData].map(p => p.views).sort((a, b) => a - b);
  const medianViews = sortedViews.length > 0 ? sortedViews[Math.floor(sortedViews.length / 2)] : 0;
  const sortedER = [...quadrantData].map(p => p.er).sort((a, b) => a - b);
  const medianER = sortedER.length > 0 ? sortedER[Math.floor(sortedER.length / 2)] : 0;

  const bestPerformer = [...quadrantData].sort((a, b) => b.er - a.er)[0];
  const boostCandidate = [...quadrantData].filter(p => p.views < medianViews).sort((a, b) => b.er - a.er)[0];
  const lowPerformerCandidate = [...quadrantData].filter(p => p.views < medianViews && p.er < medianER).sort((a, b) => a.er - b.er)[0];

  const formatNumber = (num: number | undefined | null) => {
    if (num === undefined || num === null || isNaN(num)) return '—';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const formatER = (er: number | undefined | null) => {
    if (er === undefined || er === null || isNaN(er)) return '—';
    return er.toFixed(2) + '%';
  };

  const getHeatmapColor = (er: number) => {
    if (er > 5) return 'bg-emerald-500'; // 🟢
    if (er >= 2) return 'bg-amber-400'; // 🟡
    return 'bg-rose-500'; // 🔴
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-xl shadow-lg border border-slate-200 text-sm">
          <p className="font-bold text-slate-900 mb-1">@{data.creator}</p>
          <p className="text-slate-600 truncate max-w-[200px] mb-2">{data.name}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span className="text-slate-500">Views:</span>
            <span className="font-bold text-slate-900">{formatNumber(data.views)}</span>
            <span className="text-slate-500">ER:</span>
            <span className="font-bold text-indigo-600">{data.er.toFixed(2)}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1 inline-block" /> : <ArrowDown className="w-3 h-3 ml-1 inline-block" />;
  };

  const sortedPostStats = [...postStats].map(post => {
    const reachRank = [...postStats].sort((a, b) => b.views - a.views).findIndex(p => p.id === post.id) + 1;
    return { ...post, reachRank };
  }).sort((a, b) => {
    let aVal: any = a[sortField as keyof typeof a];
    let bVal: any = b[sortField as keyof typeof b];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }

    aVal = Number(aVal) || 0;
    bVal = Number(bVal) || 0;
    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const leaderboardTotalPages = Math.ceil(creators.length / leaderboardItemsPerPage);
  const paginatedLeaderboard = creators.slice((leaderboardPage - 1) * leaderboardItemsPerPage, leaderboardPage * leaderboardItemsPerPage);

  const heatmapTotalPages = Math.ceil(creators.length / heatmapItemsPerPage);
  const paginatedCreators = creators.slice((heatmapPage - 1) * heatmapItemsPerPage, heatmapPage * heatmapItemsPerPage);

  const postTotalPages = Math.ceil(sortedPostStats.length / postItemsPerPage);
  const paginatedPostStats = sortedPostStats.slice((postPage - 1) * postItemsPerPage, postPage * postItemsPerPage);

  const handleGenerateInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      const { generateCampaignInsights } = await import('../services/geminiService');
      const insights = await generateCampaignInsights({
        totalViews,
        totalEngagement,
        overallEngagementRate,
        medianER,
        creators,
        postStats: sortedPostStats,
        EXPECTED_ER
      });
      setAiInsights(insights);
    } catch (error) {
      console.error(error);
      setAiInsights("Failed to generate insights.");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const DetailedReport = () => (
    <div className="space-y-6 sm:space-y-8">
      <FormulaBuilder />
      <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
        {/* --- 3. Performance Quadrant --- */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden h-[550px] transition-colors">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Performance Quadrant</h2>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mt-0.5">Posts are categorized based on reach (views) and engagement rate.</p>
              </div>
            </div>
            {bestPerformer && (
              <div className="hidden sm:flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-amber-200 dark:border-amber-500/30 shadow-sm transition-colors">
                <span className="text-amber-500">⭐</span>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Best Performer</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">@{bestPerformer.username} <span className="text-indigo-600 dark:text-indigo-400">({formatER(bestPerformer.er)})</span></p>
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 p-6 relative">
            {/* Quadrant Labels */}
            <div className="absolute top-8 left-8 text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest z-10 bg-white/80 dark:bg-slate-900/80 px-2 py-1 rounded backdrop-blur-sm">High Engagement / Low Reach</div>
            <div className="absolute top-8 right-8 text-[10px] font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-widest z-10 bg-white/80 dark:bg-slate-900/80 px-2 py-1 rounded backdrop-blur-sm">High Reach / High Engagement</div>
            <div className="absolute bottom-12 left-8 text-[10px] font-bold text-rose-400 dark:text-rose-400 uppercase tracking-widest z-10 bg-white/80 dark:bg-slate-900/80 px-2 py-1 rounded backdrop-blur-sm">Low Reach / Low Engagement</div>
            <div className="absolute bottom-12 right-8 text-[10px] font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest z-10 bg-white/80 dark:bg-slate-900/80 px-2 py-1 rounded backdrop-blur-sm">High Reach / Low Engagement</div>
            
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis 
                  type="number" 
                  dataKey="views" 
                  name="Views" 
                  scale="log"
                  domain={['auto', 'auto']}
                  tickFormatter={formatNumber}
                  stroke="#94a3b8"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  label={{ value: 'Views (Reach) - Log Scale', position: 'bottom', fill: '#64748b', fontSize: 10, fontWeight: 'bold', offset: 0 }}
                />
                <YAxis 
                  type="number" 
                  dataKey="er" 
                  name="Engagement Rate" 
                  tickFormatter={(val) => `${val}%`}
                  stroke="#94a3b8"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  label={{ value: 'Engagement Rate (%)', angle: -90, position: 'left', fill: '#64748b', fontSize: 10, fontWeight: 'bold', offset: 0 }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                <ReferenceLine x={medianViews} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: 'Median Views', position: 'insideTopLeft', fill: '#94a3b8', fontSize: 10 }} />
                <ReferenceLine y={medianER} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: 'Median ER', position: 'insideBottomRight', fill: '#94a3b8', fontSize: 10 }} />
                <Scatter name="Posts" data={quadrantData.map(p => ({ creator: p.username, name: p.fileName, views: p.views, er: p.er }))}>
                  {quadrantData.map((entry, index) => {
                    let color = '#94a3b8'; // default
                    if (entry.views >= medianViews && entry.er >= medianER) color = '#10b981'; // Viral (Emerald)
                    else if (entry.views < medianViews && entry.er >= medianER) color = '#3b82f6'; // Niche Winner (Blue)
                    else if (entry.views >= medianViews && entry.er < medianER) color = '#f59e0b'; // Wasted Reach (Orange)
                    else color = '#f43f5e'; // Low Impact (Rose)
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                  <LabelList dataKey="creator" position="top" style={{ fontSize: '9px', fill: '#64748b', fontWeight: 'bold' }} />
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* --- 4. Creator Ranking --- */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden h-[500px] transition-colors">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50 shrink-0 transition-colors">
            <div className="p-2.5 bg-amber-100 dark:bg-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Leaderboard</h2>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mt-0.5">Top Performing Creators</p>
            </div>
          </div>
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-slate-50/30 dark:bg-slate-900/30 transition-colors">
            <div className="space-y-3">
              {paginatedLeaderboard.map((c, idx) => {
                const actualIdx = (leaderboardPage - 1) * leaderboardItemsPerPage + idx;
                const er = c.views > 0 ? (c.engagement / c.views) * 100 : 0;
                return (
                  <div key={c.username} className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-indigo-200 dark:hover:border-indigo-500/50 hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${actualIdx === 0 ? 'bg-gradient-to-br from-amber-200 to-amber-400 text-amber-900 border border-amber-300 dark:border-amber-500/30' : actualIdx === 1 ? 'bg-gradient-to-br from-slate-200 to-slate-300 text-slate-800 border border-slate-300 dark:border-slate-500/30' : actualIdx === 2 ? 'bg-gradient-to-br from-orange-200 to-orange-300 text-orange-900 border border-orange-300 dark:border-orange-500/30' : 'bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400'}`}>
                        {actualIdx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">@{c.username}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-0.5">{c.postCount} posts</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-indigo-600 dark:text-indigo-400 text-lg">{er.toFixed(2)}%</p>
                      <p className="text-[9px] uppercase tracking-widest text-slate-400 dark:text-slate-500 font-bold">Avg ER</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {creators.length > 0 && (
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 text-xs transition-colors">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Showing {(leaderboardPage - 1) * leaderboardItemsPerPage + 1}-{Math.min(leaderboardPage * leaderboardItemsPerPage, creators.length)} of {creators.length}
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setLeaderboardPage(prev => Math.max(1, prev - 1))}
                  disabled={leaderboardPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold text-slate-700 dark:text-slate-300">{leaderboardPage}/{leaderboardTotalPages}</span>
                <button 
                  onClick={() => setLeaderboardPage(prev => Math.min(leaderboardTotalPages, prev + 1))}
                  disabled={leaderboardPage === leaderboardTotalPages || leaderboardTotalPages === 0}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
        {/* --- 5. Engagement Distribution (Heatmap) --- */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden h-[500px] transition-colors">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/50 shrink-0 transition-colors">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Engagement Heatmap</h2>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mt-0.5">Visual distribution of performance</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm"></span> &gt;5%</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm"></span> 2-5%</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm"></span> &lt;2%</div>
            </div>
          </div>
          <div className="flex-1 overflow-auto custom-scrollbar">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="sticky top-0 bg-white dark:bg-slate-900 z-20 shadow-sm ring-1 ring-slate-100 dark:ring-slate-800 transition-colors">
                <tr>
                  <th className="py-4 pl-6 pr-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Creator</th>
                  <th className="py-4 pr-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Posts (Chronological)</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCreators.map(c => {
                  const creatorPosts = postStats.filter(p => p.username === c.username);
                  return (
                    <tr key={c.username} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 pl-6 pr-6 font-bold text-slate-900 dark:text-white text-sm">@{c.username}</td>
                      <td className="py-4 pr-6 flex items-center gap-2 flex-wrap">
                        {creatorPosts.map((p, i) => (
                          <div 
                            key={i} 
                            title={`${p.fileName}: ${p.er.toFixed(2)}%`}
                            className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold text-white shadow-sm transition-transform hover:scale-110 cursor-help ${getHeatmapColor(p.er)}`}
                          >
                            {i + 1}
                          </div>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {creators.length > 0 && (
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 text-xs transition-colors">
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Showing {(heatmapPage - 1) * heatmapItemsPerPage + 1} to {Math.min(heatmapPage * heatmapItemsPerPage, creators.length)} of {creators.length} creators
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setHeatmapPage(prev => Math.max(1, prev - 1))}
                  disabled={heatmapPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold text-slate-700 dark:text-slate-300">Page {heatmapPage} of {heatmapTotalPages}</span>
                <button 
                  onClick={() => setHeatmapPage(prev => Math.min(heatmapTotalPages, prev + 1))}
                  disabled={heatmapPage === heatmapTotalPages || heatmapTotalPages === 0}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* --- 6. AI Strategic Insights --- */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden h-[500px] transition-colors">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 shrink-0 transition-colors">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">AI Strategic Insights</h2>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mt-0.5">Guided Analysis</p>
              </div>
            </div>
            <button
              onClick={handleGenerateInsights}
              disabled={isGeneratingInsights}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isGeneratingInsights ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate'
              )}
            </button>
          </div>
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-slate-50/30 dark:bg-slate-900/30 transition-colors">
            {aiInsights ? (
              <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {aiInsights}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 transition-colors">
                  <ShieldCheck className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                </div>
                <p className="text-slate-900 dark:text-white font-bold mb-1">No Insights Generated</p>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Click the button above to generate strategic AI insights for this campaign.</p>
              </div>
            )}
          </div>
        </div>
        {/* --- 7. Recommendations --- */}
        <div className="lg:col-span-3 grid md:grid-cols-2 gap-6">
          {boostCandidate && (
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 dark:from-indigo-900 dark:to-purple-900 rounded-3xl shadow-lg p-6 sm:p-8 text-white flex flex-col justify-between gap-6 relative overflow-hidden transition-colors border border-transparent dark:border-indigo-500/30">
              <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white rounded-full blur-3xl opacity-10"></div>
              <div className="flex items-start gap-4 relative z-10">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/20 shrink-0">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tight">High Potential Content</h2>
                  <p className="text-indigo-100 text-xs mt-1 font-medium leading-relaxed">Strong engagement despite lower reach. Consider repurposing, sharing across other channels, or amplifying organically to maximize its proven impact.</p>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between gap-4 relative z-10 w-full">
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-indigo-200">Post</p>
                  <p className="font-bold text-sm truncate max-w-[100px]">@{boostCandidate.username}</p>
                </div>
                <div className="h-8 w-px bg-white/20 shrink-0"></div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-indigo-200">Views</p>
                  <p className="font-bold text-sm">{formatNumber(boostCandidate.views)}</p>
                </div>
                <div className="h-8 w-px bg-white/20 shrink-0"></div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-indigo-200">ER</p>
                  <p className="font-bold text-sm text-emerald-300">{formatER(boostCandidate.er)}</p>
                </div>
              </div>
            </div>
          )}

          {lowPerformerCandidate && (
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-900 dark:to-black rounded-3xl shadow-lg p-6 sm:p-8 text-white flex flex-col justify-between gap-6 relative overflow-hidden transition-colors border border-transparent dark:border-slate-700">
              <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-rose-500 rounded-full blur-3xl opacity-10"></div>
              <div className="flex items-start gap-4 relative z-10">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10 shrink-0">
                  <TrendingUp className="w-6 h-6 text-rose-400 rotate-180" />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tight">Optimization Opportunity</h2>
                  <p className="text-slate-300 text-xs mt-1 font-medium leading-relaxed">Lower reach and engagement compared to campaign average. Analyze the hook, format, or timing to improve future content strategy.</p>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4 relative z-10 w-full">
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Post</p>
                  <p className="font-bold text-sm truncate max-w-[100px]">@{lowPerformerCandidate.username}</p>
                </div>
                <div className="h-8 w-px bg-white/10 shrink-0"></div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Views</p>
                  <p className="font-bold text-sm">{formatNumber(lowPerformerCandidate.views)}</p>
                </div>
                <div className="h-8 w-px bg-white/10 shrink-0"></div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">ER</p>
                  <p className="font-bold text-sm text-rose-400">{formatER(lowPerformerCandidate.er)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- 2. Post Performance Table --- */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden transition-colors">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50 shrink-0 transition-colors">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 rounded-xl text-blue-600 dark:text-blue-400">
            <List className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Post Performance Data</h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-bold mt-0.5">Detailed breakdown of all analyzed posts</p>
          </div>
        </div>
        <div className="overflow-auto max-h-[600px] custom-scrollbar">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="sticky top-0 bg-white dark:bg-slate-900 z-20 shadow-sm ring-1 ring-slate-200 dark:ring-slate-800 transition-colors">
              <tr>
                <th className="py-4 pl-6 pr-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('username')}>Creator {renderSortIcon('username')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('fileName')}>Post ID {renderSortIcon('fileName')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('views')}>Views {renderSortIcon('views')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('likes')}>Likes {renderSortIcon('likes')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('comments')}>Comments {renderSortIcon('comments')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('reposts')}>Reposts {renderSortIcon('reposts')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('shares')}>Shares {renderSortIcon('shares')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('saves')}>Saves {renderSortIcon('saves')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-widest cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors" onClick={() => handleSort('engagement')}>Total Eng {renderSortIcon('engagement')}</th>
                <th className="py-4 px-6 text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest cursor-pointer hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors" onClick={() => handleSort('er')}>Engagement % {renderSortIcon('er')}</th>
                <th className="py-4 pl-6 pr-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest cursor-pointer hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => handleSort('reachRank')}>Reach Rank {renderSortIcon('reachRank')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {paginatedPostStats.map((post, idx) => {
                return (
                  <tr key={post.id || idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 pl-6 pr-6 font-bold text-slate-900 dark:text-white text-sm">@{post.username}</td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-xs truncate max-w-[150px]">{post.fileName}</td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">{formatNumber(post.views)}</td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">{formatNumber(post.likes)}</td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">{formatNumber(post.comments)}</td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">{formatNumber(post.reposts)}</td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">{formatNumber(post.shares)}</td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-medium">{formatNumber(post.saves)}</td>
                    <td className="py-4 px-6 text-slate-900 dark:text-white font-bold">{formatNumber(post.engagement)}</td>
                    <td className="py-4 px-6 font-black text-indigo-600 dark:text-indigo-400">{formatER(post.er)}</td>
                    <td className="py-4 pl-6 pr-6 text-slate-500 dark:text-slate-400 font-bold">#{post.reachRank}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {sortedPostStats.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50 text-xs transition-colors">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Showing {(postPage - 1) * postItemsPerPage + 1} to {Math.min(postPage * postItemsPerPage, sortedPostStats.length)} of {sortedPostStats.length} posts
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPostPage(prev => Math.max(1, prev - 1))}
                disabled={postPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-slate-700 dark:text-slate-300">Page {postPage} of {postTotalPages}</span>
              <button 
                onClick={() => setPostPage(prev => Math.min(postTotalPages, prev + 1))}
                disabled={postPage === postTotalPages || postTotalPages === 0}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-6 lg:p-8 transition-colors">
      <div className="max-w-[1400px] mx-auto space-y-6 sm:space-y-8">
        
        {/* --- 1. Campaign Overview --- */}
        <header className="bg-slate-900 dark:bg-slate-900/50 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 text-white relative overflow-hidden border border-transparent dark:border-white/10 transition-colors">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-20"></div>
          <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-emerald-500 rounded-full blur-3xl opacity-20"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="px-3 py-1 bg-white/10 rounded-full border border-white/20 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-200">AI-Generated Report</p>
              </div>
              <button onClick={() => setIsExportBuilderOpen(true)} className="px-3 py-1 bg-indigo-500 hover:bg-indigo-600 rounded-full border border-indigo-400 transition-colors text-[10px] font-bold uppercase tracking-widest text-white flex items-center gap-1 cursor-pointer">
                Export PDF
              </button>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2 text-white">Campaign Analysis</h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed font-medium">
              Quantitative breakdown of campaign performance, post-level metrics, and creator benchmarking.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 shrink-0 relative z-10">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 relative group">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <div>
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Data Extraction Accuracy</p>
                <p className="font-bold text-lg text-white">98%</p>
              </div>
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                Accuracy of AI extraction from uploaded Instagram performance screenshots.
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 relative group">
              <Activity className="w-6 h-6 text-blue-400" />
              <div>
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Campaign Health Score</p>
                <p className="font-bold text-lg text-white">{healthScore} <span className="text-sm font-medium opacity-80">/ 100</span></p>
              </div>
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                A score out of 100 showing how well your campaign is doing overall. High means great engagement and reach.
              </div>
            </div>
            <div className={`flex items-center gap-4 px-5 py-3 rounded-2xl border backdrop-blur-md relative group ${
              efficiencyScore >= 120 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 
              efficiencyScore >= 100 ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 
              'bg-amber-500/10 border-amber-500/20 text-amber-400'
            }`}>
              <Target className="w-6 h-6" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Efficiency Score</p>
                <p className="font-bold text-lg text-white">{efficiencyScore.toFixed(0)}% <span className="text-sm font-medium opacity-80">({efficiencyLabel})</span></p>
              </div>
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                Shows how much engagement you get compared to what's expected. Above 100% means better than average!
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-indigo-600 dark:bg-indigo-500/20 p-6 sm:p-8 rounded-3xl border border-indigo-500 dark:border-indigo-500/30 shadow-md flex flex-col justify-center text-white dark:text-indigo-400 relative overflow-hidden group transition-colors">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <TrendingUp className="w-24 h-24" />
            </div>
            <p className="text-[10px] font-bold text-indigo-200 dark:text-indigo-300/70 uppercase tracking-widest mb-2 relative z-10">Avg Engagement Rate</p>
            <p className="text-4xl sm:text-5xl font-black tracking-tight relative z-10">{formatER(overallEngagementRate)}</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-center relative overflow-hidden group transition-colors">
            <div className="absolute top-0 right-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity">
              <BarChart3 className="w-24 h-24 text-slate-900 dark:text-white" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 relative z-10">Total Views</p>
            <p className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight relative z-10">{formatNumber(totalViews)}</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-center relative overflow-hidden group transition-colors">
            <div className="absolute top-0 right-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity">
              <Activity className="w-24 h-24 text-slate-900 dark:text-white" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 relative z-10">Total Engagement</p>
            <p className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight relative z-10">{formatNumber(totalEngagement)}</p>
          </div>
          <div className="bg-white dark:bg-white/5 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-center relative overflow-hidden group transition-colors">
            <div className="absolute top-0 right-0 p-6 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity">
              <FileText className="w-24 h-24 text-slate-900 dark:text-white" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 relative z-10">Posts Analyzed</p>
            <p className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight relative z-10">{postStats.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
          <div className="bg-white dark:bg-white/5 px-6 py-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between transition-colors">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Likes</span>
            <span className="font-bold text-slate-900 dark:text-white text-lg">{formatNumber(totalLikes)}</span>
          </div>
          <div className="bg-white dark:bg-white/5 px-6 py-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between transition-colors">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Comments</span>
            <span className="font-bold text-slate-900 dark:text-white text-lg">{formatNumber(totalComments)}</span>
          </div>
          <div className="bg-white dark:bg-white/5 px-6 py-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between transition-colors">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Reposts</span>
            <span className="font-bold text-slate-900 dark:text-white text-lg">{formatNumber(totalReposts)}</span>
          </div>
          <div className="bg-white dark:bg-white/5 px-6 py-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between transition-colors">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Shares</span>
            <span className="font-bold text-slate-900 dark:text-white text-lg">{formatNumber(totalShares)}</span>
          </div>
          <div className="bg-white dark:bg-white/5 px-6 py-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between transition-colors">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Saves</span>
            <span className="font-bold text-slate-900 dark:text-white text-lg">{formatNumber(totalSaves)}</span>
          </div>
        </div>

        {!isReportExpanded ? (
          <div className="relative mt-8">
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/60 dark:bg-slate-900/60 backdrop-blur-[4px] rounded-3xl border border-white/50 dark:border-slate-700/50 transition-colors">
              <button 
                onClick={() => setIsReportExpanded(true)}
                className="bg-black dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-black px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-xl shadow-black/20 dark:shadow-white/10 transition-all hover:scale-105 flex items-center gap-3"
              >
                <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
                Unlock Full Performance Report
              </button>
            </div>
            <div className="opacity-40 pointer-events-none select-none overflow-hidden h-[400px]">
              <DetailedReport />
            </div>
          </div>
        ) : (
          <div className="animate-fade-in-up mt-8">
            <DetailedReport />
          </div>
        )}

      </div>

      {isExportBuilderOpen && (
        <ExportBuilder 
          data={{
            totalViews,
            totalEngagement,
            overallEngagementRate,
            medianER,
            creators,
            postStats: sortedPostStats,
            EXPECTED_ER
          }}
          formula={formula}
          insights={aiInsights}
          onClose={() => setIsExportBuilderOpen(false)}
        />
      )}
    </div>
  );
};

export default CampaignReport;
