
import React from 'react';
import { InstagramData } from '../types';
import { UserIcon, HeartIcon, CommentIcon, ShareIcon, RepostIcon, SaveIcon } from './IconComponents';

interface ResultCardProps {
  data: InstagramData;
}

const MetricItem: React.FC<{ icon: React.ReactNode; label: string; value: string | null }> = ({ icon, label, value }) => (
  <div className="flex flex-col items-center justify-center p-4 bg-gray-900/50 rounded-lg">
    <div className="flex items-center text-gray-400">
      {icon}
      <span className="ml-2 text-sm font-medium">{label}</span>
    </div>
    <p className={`mt-2 text-2xl font-bold ${value ? 'text-white' : 'text-gray-600'}`}>{value || '-'}</p>
  </div>
);

const ResultCard: React.FC<ResultCardProps> = ({ data }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-center mb-6 text-gray-200">Analysis Results</h2>
      <div className="flex items-center justify-center mb-6 p-3 bg-gray-900 rounded-lg">
        <UserIcon />
        <p className="ml-3 text-2xl font-semibold text-indigo-400">{data.username || 'Not Found'}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <MetricItem icon={<HeartIcon />} label="Likes" value={data.likes_count} />
        <MetricItem icon={<CommentIcon />} label="Comments" value={data.comments_count} />
        <MetricItem icon={<ShareIcon />} label="Shares" value={data.shares_count} />
        <MetricItem icon={<RepostIcon />} label="Reposts" value={data.reposts_count} />
        <MetricItem icon={<SaveIcon />} label="Saves" value={data.saves_count} />
      </div>
    </div>
  );
};

export default ResultCard;
