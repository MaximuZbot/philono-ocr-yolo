
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, BarChart3, Plug, Settings, MoreVertical, History, FileSearch, MessageSquare, Gamepad2 } from 'lucide-react';
import { AccountProfile, AccessCodeData, DriveConfig } from '../types';
import { UserAvatar } from './AvatarUtils';
import { subscribeToAdminContacts, subscribeToUserTickets } from '../services/chatService';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentAccount: AccountProfile | null;
  accountDetails: AccessCodeData | null;
  onAddAccount: () => void;
  driveConfig: DriveConfig | null;
  onConfigureDrive: () => void;
  onShowAnalytics: () => void;
  onOpenSettings: () => void;
  viewMode?: 'dashboard' | 'analytics' | 'integrations' | 'settings' | 'history' | 'analyze_report' | 'chat' | 'report' | 'doom';
  setViewMode?: (mode: 'dashboard' | 'analytics' | 'integrations' | 'settings' | 'history' | 'analyze_report' | 'chat' | 'report' | 'doom') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    isOpen, 
    onClose, 
    currentAccount, 
    accountDetails: details, 
    onAddAccount,
    driveConfig,
    onConfigureDrive,
    onShowAnalytics,
    onOpenSettings,
    viewMode = 'dashboard',
    setViewMode
}) => {
  const isGuest = !currentAccount || !currentAccount.accessCode;
  const [unreadCount, setUnreadCount] = useState(0);
  
  useEffect(() => {
    if (isGuest) return;
    
    const accessCode = currentAccount.accessCode!;
    if (details?.role === 'admin') {
      const unsubscribe = subscribeToAdminContacts((contacts: any[]) => {
        const totalUnread = contacts.reduce((sum: number, contact: any) => sum + contact.unread, 0);
        setUnreadCount(totalUnread);
      });
      return () => unsubscribe();
    } else {
      const unsubscribe = subscribeToUserTickets(accessCode, (tickets: any[]) => {
        const totalUnread = tickets.reduce((sum: number, ticket: any) => sum + ticket.unread, 0);
        setUnreadCount(totalUnread);
      });
      return () => unsubscribe();
    }
  }, [currentAccount, isGuest, details]);

  // Force TS to see it as read
  console.log(details);
  
  const [isHovered, setIsHovered] = useState(false);
  const expanded = isOpen || isHovered;

  const handleNavClick = (mode: 'dashboard' | 'analytics' | 'integrations' | 'settings' | 'history' | 'analyze_report' | 'chat' | 'doom') => {
      if (setViewMode) setViewMode(mode);
      if (mode === 'analytics') onShowAnalytics();
      if (mode === 'integrations') onConfigureDrive();
      if (mode === 'settings') onOpenSettings();
      // Don't close on click if it's a permanent sidebar, unless on mobile
      if (window.innerWidth < 768) {
        onClose();
      }
  };

  const sidebarContent = (
    <>
      <div className="p-3 flex flex-col border-b border-slate-200/50 dark:border-white/5">
        <div className={`flex items-center justify-between transition-all duration-300 ${expanded ? 'w-full px-1' : 'w-full justify-center'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm overflow-hidden bg-slate-100 dark:bg-white/10 flex-shrink-0">
              <UserAvatar avatarId={currentAccount?.avatarId || 'guest'} size="sm" className="w-full h-full" />
            </div>
            <div className={`flex flex-col overflow-hidden transition-all duration-300 ${expanded ? 'w-auto opacity-100' : 'w-0 opacity-0'}`}>
              <p className="text-xs font-bold truncate text-slate-900 dark:text-white transition-colors">{currentAccount?.displayName || 'Guest User'}</p>
              <p className="text-[9px] text-slate-500 dark:text-slate-400 truncate transition-colors">{isGuest ? 'Trial Mode' : (details?.planName || 'Pro Plan')}</p>
            </div>
          </div>
          <div 
            onClick={() => isGuest ? onAddAccount() : handleNavClick('settings')}
            className={`p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer transition-colors ${expanded ? 'block opacity-100' : 'hidden opacity-0'}`}
            title="Account Settings"
          >
            <MoreVertical className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 transition-colors" />
          </div>
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        <button 
          onClick={() => handleNavClick('dashboard')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'dashboard' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Workspace"
        >
          <LayoutDashboard className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'dashboard' ? 'font-semibold' : 'font-medium'}`}>Workspace</span>
        </button>
        <button 
          onClick={() => handleNavClick('analytics')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'analytics' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Analytics"
        >
          <BarChart3 className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'analytics' ? 'font-semibold' : 'font-medium'}`}>Analytics</span>
        </button>
        <button 
          onClick={() => handleNavClick('history')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'history' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="History"
        >
          <History className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'history' ? 'font-semibold' : 'font-medium'}`}>History</span>
        </button>
        <button 
          onClick={() => handleNavClick('analyze_report')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'analyze_report' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Analyze Report"
        >
          <FileSearch className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'analyze_report' ? 'font-semibold' : 'font-medium'}`}>Analyze Report</span>
        </button>
        <button 
          onClick={() => handleNavClick('chat')}
          className={`w-full flex items-center ${expanded ? 'justify-between px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors relative ${viewMode === 'chat' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Chat Support"
        >
          <div className="flex items-center">
            <MessageSquare className="w-[18px] h-[18px] flex-shrink-0" />
            <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'chat' ? 'font-semibold' : 'font-medium'}`}>Chat Support</span>
          </div>
          {unreadCount > 0 && (
            <span className={`bg-indigo-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full ${expanded ? '' : 'absolute top-1 right-1 px-1 py-0.5 text-[8px]'}`}>
              {unreadCount}
            </span>
          )}
        </button>
        <button 
          onClick={() => handleNavClick('integrations')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'integrations' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Integrations"
        >
          <Plug className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'integrations' ? 'font-semibold' : 'font-medium'}`}>Integrations {driveConfig?.enabled && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block ml-1"></span>}</span>
        </button>
        <button 
          onClick={() => handleNavClick('settings')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'settings' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Settings"
        >
          <Settings className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'settings' ? 'font-semibold' : 'font-medium'}`}>Settings</span>
        </button>
        <button 
          onClick={() => handleNavClick('doom')}
          className={`w-full flex items-center ${expanded ? 'justify-start px-3' : 'justify-center px-0'} py-2 rounded-xl transition-colors ${viewMode === 'doom' ? 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'}`}
          title="Bored? try this 👾"
        >
          <Gamepad2 className="w-[18px] h-[18px] flex-shrink-0" />
          <span className={`text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ${expanded ? 'ml-2.5 w-auto opacity-100' : 'ml-0 w-0 opacity-0'} ${viewMode === 'doom' ? 'font-semibold' : 'font-medium'}`}>Bored? try this 👾</span>
        </button>
      </nav>
    </>
  );

  return (
    <>
      {/* Backdrop for mobile */}
      <div 
        className={`md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Placeholder to keep main content from going under the sidebar */}
      <div className={`hidden md:block flex-shrink-0 transition-all duration-300 ${expanded ? 'w-48' : 'w-14'}`} />

      {/* Sidebar (Right side, permanent mini or expanded) */}
      <div 
        className={`fixed right-0 inset-y-0 flex-shrink-0 bg-slate-50 dark:bg-[#0B0C10] z-50 md:z-40 transition-all duration-300 ease-out flex flex-col border-l border-slate-200/50 dark:border-white/5 ${expanded ? 'w-48 translate-x-0 shadow-2xl md:shadow-none' : 'w-14 translate-x-full md:translate-x-0'}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* We need to adjust the content to hide text when collapsed */}
        <div className="flex flex-col h-full overflow-hidden">
          {sidebarContent}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
