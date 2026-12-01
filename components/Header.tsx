import React from 'react';
import { PanelRight, Sun, Moon } from 'lucide-react';
import NotificationsDropdown from './NotificationsDropdown';

interface HeaderProps {
  onMenuClick: () => void;
  isProcessing: boolean;
  progress?: {
    total: number;
    completed: number;
    percent: number;
  };
  title: string;
  onUpgradeClick: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currentAccessCode?: string;
  onNavigate: (view: string) => void;
  isGuest?: boolean;
  guestUsage?: number;
  guestLimit?: number;
  planName?: string;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, isProcessing, progress, title, onUpgradeClick, theme, toggleTheme, currentAccessCode, onNavigate, isGuest, guestUsage, guestLimit, planName }) => {
  return (
    <header className="h-14 bg-transparent px-4 sm:px-6 flex items-center justify-between z-40 flex-shrink-0 transition-colors relative">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
            <img src="https://firebasestorage.googleapis.com/v0/b/philono-94366.firebasestorage.app/o/philono%2Flogo%2Fphilono-logo-%20black-Photoroom.png?alt=media&token=cd08f3b5-05a1-4a7f-8e2b-cbcf18919ea9" alt="Philono Logo" className="w-full h-full object-contain dark:hidden transition-all" referrerPolicy="no-referrer" />
            <img src="https://firebasestorage.googleapis.com/v0/b/philono-94366.firebasestorage.app/o/philono%2Flogo%2Fphilono-logo-white-Photoroom.png?alt=media&token=7f14daf0-b311-4f69-9de3-9bccd956ab6d" alt="Philono Logo" className="w-full h-full object-contain hidden dark:block transition-all" referrerPolicy="no-referrer" />
          </div>
          <div className="flex flex-col justify-center">
            <div className="flex items-baseline gap-1.5">
              <h1 className="text-slate-900 dark:text-white text-[15px] font-bold leading-none transition-colors whitespace-nowrap">Philono</h1>
              <span className="text-slate-500 dark:text-slate-400 text-[9px] font-medium transition-colors whitespace-nowrap">v3.3.0</span>
            </div>
            <h2 className="text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors mt-0.5">{title}</h2>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Status Bar */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-full text-[10px] font-bold border border-slate-200 dark:border-white/10 transition-colors">
          <span className={`w-1.5 h-1.5 rounded-full ${isProcessing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
          <span className="hidden sm:inline">{isProcessing ? `Processing (${progress?.percent.toFixed(0)}%)` : 'System Idle'}</span>
        </div>
        
        <div className="h-5 w-px bg-slate-200 dark:bg-white/10 hidden sm:block transition-colors"></div>
        
        <button onClick={toggleTheme} className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-all">
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <NotificationsDropdown currentAccessCode={currentAccessCode} onNavigate={onNavigate} isGuest={isGuest} guestUsage={guestUsage} guestLimit={guestLimit} planName={planName} />
        
        <button 
          onClick={onUpgradeClick}
          className="bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-black text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm shadow-black/10 dark:shadow-black/20 transition-all active:scale-95 whitespace-nowrap"
        >
          Upgrade Plan
        </button>

        <button 
          onClick={onMenuClick}
          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-all md:hidden"
        >
          <PanelRight className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export default Header;