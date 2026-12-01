import React, { useState } from 'react';
import { Link, ArrowRight } from 'lucide-react';

interface DriveImportBarProps {
  onImport: (url: string) => void;
  disabled?: boolean;
}

const DriveImportBar: React.FC<DriveImportBarProps> = ({ onImport, disabled }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() && !disabled) {
      onImport(url.trim());
      setUrl('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full mt-4">
      <div className="relative flex items-center w-full bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.05)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden focus-within:border-slate-300 dark:focus-within:border-white/30 focus-within:ring-4 focus-within:ring-slate-100 dark:focus-within:ring-white/5 transition-all">
        <div className="pl-6 pr-3 text-slate-400">
          <Link className="w-5 h-5" />
        </div>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste Google Drive folder link here..."
          disabled={disabled}
          className="flex-1 py-5 bg-transparent border-none focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium transition-colors"
        />
        <div className="pr-2">
          <button
            type="submit"
            disabled={disabled || !url.trim()}
            className="flex items-center justify-center w-12 h-12 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </form>
  );
};

export default DriveImportBar;
