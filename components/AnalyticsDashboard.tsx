import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { RefreshCw, Coins, Activity, ArrowUpRight, Zap, ShieldCheck, TrendingUp } from 'lucide-react';
import { AccessCodeData, UsageLog } from '../types';
import { fetchUsageLogs } from '../services/analyticsService';
import { UserAvatar } from './AvatarUtils';
import { motion } from 'motion/react';

interface AnalyticsDashboardProps {
  accountDetails: AccessCodeData | null;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ accountDetails }) => {
  const [logs, setLogs] = useState<UsageLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | 'all'>('30d');

  const fetchLogs = async () => {
    if (!accountDetails?.code) return;
    setLoading(true);
    try {
      const fetchedLogs = await fetchUsageLogs(accountDetails.code);
      setLogs(fetchedLogs);
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [accountDetails?.code]);

  const getLogDate = (log: UsageLog) => {
    if (log.timestamp?.seconds) {
      return new Date(log.timestamp.seconds * 1000);
    }
    return new Date();
  };

  const filteredLogs = useMemo(() => {
    if (timeRange === 'all') return logs;
    const now = new Date();
    const days = timeRange === '7d' ? 7 : 30;
    const cutoff = new Date(now.setDate(now.getDate() - days));
    return logs.filter(log => getLogDate(log) >= cutoff);
  }, [logs, timeRange]);

  const chartData = useMemo(() => {
    const dataMap = new Map<string, number>();
    const days = timeRange === '7d' ? 7 : (timeRange === '30d' ? 30 : 30);
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dataMap.set(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), 0);
    }

    filteredLogs.forEach(log => {
      const dateStr = getLogDate(log).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dataMap.has(dateStr)) {
        dataMap.set(dateStr, (dataMap.get(dateStr) || 0) + log.imagesProcessed);
      }
    });

    return Array.from(dataMap.entries()).map(([date, count]) => ({ date, count }));
  }, [filteredLogs, timeRange]);

  const totalProcessed = useMemo(() => filteredLogs.reduce((sum, log) => sum + log.imagesProcessed, 0), [filteredLogs]);
  const successRate = useMemo(() => {
    if (filteredLogs.length === 0) return 0;
    const successful = filteredLogs.filter(l => l.status === 'success').length;
    return (successful / filteredLogs.length) * 100;
  }, [filteredLogs]);

  if (!accountDetails) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
        <div className="p-6 bg-slate-100 dark:bg-white/5 rounded-3xl border border-slate-200 dark:border-white/10 mb-8 shadow-sm transition-colors">
          <Activity className="w-16 h-16 text-slate-400 dark:text-slate-500 transition-colors" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">No Account Data</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs text-center font-medium transition-colors">Analytics are only available for verified accounts with active sessions.</p>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Analytics Overview</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium transition-colors">Real-time performance metrics for your account</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm transition-colors">
            {(['7d', '30d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  timeRange === range 
                    ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {range === 'all' ? 'All Time' : range}
              </button>
            ))}
          </div>
          <button 
            onClick={fetchLogs} 
            disabled={loading} 
            className="p-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl hover:bg-slate-50 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Current Plan', value: accountDetails.planName, icon: ShieldCheck, color: 'text-indigo-400', bg: 'bg-indigo-500/20', border: 'border-indigo-500/30', trend: 'Active', trendUp: true },
          { label: 'Processed', value: totalProcessed.toLocaleString(), icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30', trend: '+5.4%', trendUp: true },
          { label: 'Credits Left', value: `${Math.max(0, accountDetails.limit - accountDetails.usage)}`, icon: Coins, color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/30', trend: `${accountDetails.limit} total`, trendUp: true },
          { label: 'Success Rate', value: `${successRate.toFixed(1)}%`, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', trend: '+0.2%', trendUp: true },
        ].map((item, i) => (
          <motion.div 
            key={i}
            variants={itemVariants}
            className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-sm transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${item.bg} ${item.color} rounded-xl border ${item.border}`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold uppercase tracking-wider ${item.trendUp ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'}`}>
                {item.trend}
              </div>
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 transition-colors">{item.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">{item.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 bg-white dark:bg-white/5 p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-sm transition-colors"
        >
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Processing Volume</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium transition-colors">Daily activity for the selected period</p>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-white/10" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'currentColor', fontSize: 11, fontWeight: 600 }}
                  className="text-slate-400 dark:text-slate-500"
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'currentColor', fontSize: 11, fontWeight: 600 }}
                  className="text-slate-400 dark:text-slate-500"
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--tw-colors-white)', 
                    borderRadius: '12px', 
                    border: '1px solid var(--tw-colors-slate-200)', 
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    padding: '12px'
                  }}
                  itemStyle={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--tw-colors-slate-900)' }}
                  labelStyle={{ fontSize: '11px', color: 'var(--tw-colors-slate-500)', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.05em' }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[4, 4, 0, 0]} 
                  fill="#4f46e5"
                  barSize={32}
                >
                  {chartData.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fillOpacity={index === chartData.length - 1 ? 1 : 0.7} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col backdrop-blur-sm transition-colors"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 rounded-xl border border-indigo-100 dark:border-indigo-500/30 transition-colors">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Recent Activity</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 transition-colors">Latest processing logs</p>
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto pr-2 custom-scrollbar">
            {filteredLogs.slice(0, 8).map((log, i) => (
              <div key={i} className="flex items-start gap-4 group/item">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${log.status === 'success' ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-rose-500 dark:bg-rose-400'}`} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate tracking-tight transition-colors">{log.name || 'Unknown Asset'}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-widest transition-colors">
                    {getLogDate(log).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {log.status}
                  </p>
                </div>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <p className="text-sm text-slate-500 font-medium transition-colors">No recent activity found</p>
              </div>
            )}
          </div>

          <button className="mt-6 w-full py-3 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-widest rounded-xl border border-slate-200 dark:border-white/10 transition-all flex items-center justify-center gap-2">
            View Full History
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>

      {/* Activity Table */}
      <motion.div 
        variants={itemVariants}
        className="bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden backdrop-blur-sm transition-colors"
      >
        <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-black/20 transition-colors">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Detailed Log</h3>
          <div className="p-2 bg-white dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/10 transition-colors">
            <Activity className="w-4 h-4 text-slate-500 dark:text-slate-400 transition-colors" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-black/20 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200 dark:border-white/10 transition-colors">
              <tr>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">User / Asset</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5 transition-colors">
              {filteredLogs.slice(0, 10).map((log, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-xs font-mono font-medium text-slate-500 dark:text-slate-400 transition-colors">
                    {getLogDate(log).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar avatarId="cosmos" size="sm" className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 shadow-sm transition-colors" />
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[200px] tracking-tight transition-colors">{log.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300 font-medium transition-colors">
                    Processed {log.imagesProcessed} image{log.imagesProcessed !== 1 ? 's' : ''}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                      log.status === 'success' 
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30' 
                        : 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30'
                    } transition-colors`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-mono font-bold text-slate-500 transition-colors">
                    -{log.imagesProcessed}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500 font-medium transition-colors">
                    No activity found in this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AnalyticsDashboard;

