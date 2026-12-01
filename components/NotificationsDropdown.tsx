import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bell, MessageSquare, Award, FileText, X, ArrowRight } from 'lucide-react';
import { AppNotification } from '../types';
import { subscribeToNotifications, markNotificationAsRead } from '../services/chatService';

interface NotificationsDropdownProps {
  currentAccessCode?: string;
  onNavigate: (view: string) => void;
  isGuest?: boolean;
  guestUsage?: number;
  guestLimit?: number;
  planName?: string;
}

const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({ currentAccessCode, onNavigate, isGuest, guestUsage = 0, guestLimit = 3, planName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<AppNotification | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isFreeTier = isGuest || (planName && planName.toLowerCase().includes('free'));

    if (isFreeTier) {
      // Handle free tier notifications locally
      if (guestUsage >= guestLimit) {
        setNotifications([{
          id: 'guest-quota-reached',
          userId: 'guest',
          title: 'Free Tier Quota Reached',
          body: 'Yo, I hope everything is great. Would you like to increase your quota for everything? If you have any kind of problem, you can reach out, and we can talk and stuff like that.',
          type: 'milestone',
          timestamp: new Date(),
          read: false
        } as AppNotification]);
      } else {
        setNotifications([]);
      }
      return;
    }
    
    if (!currentAccessCode) return;

    const unsubscribe = subscribeToNotifications(currentAccessCode, (newNotifications) => {
      setNotifications(newNotifications);
    });
    
    return () => unsubscribe();
  }, [currentAccessCode, isGuest, guestUsage, guestLimit, planName]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = async (notification: AppNotification) => {
    if (!notification.read && notification.userId !== 'guest') {
      await markNotificationAsRead(currentAccessCode!, notification.id!);
      setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    }
    
    setSelectedNotification(notification);
    setIsOpen(false);
  };

  const handleModalAction = () => {
    if (selectedNotification?.type === 'chat') {
      onNavigate('chat');
    } else if (selectedNotification?.userId === 'guest' || selectedNotification?.id === 'guest-quota-reached') {
      onNavigate('settings');
    }
    setSelectedNotification(null);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'chat': return <MessageSquare className="w-4 h-4 text-indigo-500" />;
      case 'milestone': return <Award className="w-4 h-4 text-amber-500" />;
      case 'quote': return <FileText className="w-4 h-4 text-emerald-500" />;
      default: return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="relative p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-all"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-black"></span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-white/10 overflow-hidden z-50">
            <div className="p-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <span className="text-xs font-medium bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            
            <div className="max-h-96 overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                  No notifications yet
                </div>
              ) : (
                notifications.map((notification) => (
                  <div 
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors flex gap-3 ${!notification.read ? 'bg-indigo-50/50 dark:bg-indigo-500/5' : ''}`}
                  >
                    <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${!notification.read ? 'bg-white dark:bg-slate-800 shadow-sm' : 'bg-slate-100 dark:bg-slate-800/50'}`}>
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <p className={`text-sm truncate pr-2 ${!notification.read ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                          {notification.title}
                        </p>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                          {formatTime(notification.timestamp)}
                        </span>
                      </div>
                      <p className={`text-xs line-clamp-2 ${!notification.read ? 'text-slate-600 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                        {notification.body}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0"></div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Notification Modal */}
      {selectedNotification && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-white/10 animate-scale-in">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center">
                    {getIcon(selectedNotification.type)}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {selectedNotification.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatTime(selectedNotification.timestamp)}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedNotification(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mt-6 mb-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">
                {selectedNotification.body}
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
                <button 
                  onClick={() => setSelectedNotification(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Close
                </button>
                {(selectedNotification.type === 'chat' || selectedNotification.userId === 'guest' || selectedNotification.id === 'guest-quota-reached') && (
                  <button 
                    onClick={handleModalAction}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                  >
                    {selectedNotification.type === 'chat' ? 'View Chat' : 'Upgrade Plan'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default NotificationsDropdown;
