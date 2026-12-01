import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { 
  sendMessage, 
  subscribeToMessages, 
  subscribeToAdminContacts, 
  markMessagesAsRead,
  createTicket,
  closeTicket,
  reopenTicket,
  subscribeToUserTickets,
  getUserDetails
} from '../services/chatService';
import { Mail, Plus, MessageSquare, AlertCircle, CreditCard, Settings, HelpCircle, XCircle, CheckCircle, Send, User, Shield, Key } from 'lucide-react';
import { UserAvatar, DEFAULT_AVATAR } from './AvatarUtils';

interface ChatSupportProps {
  currentAccessCode: string;
  isAdmin: boolean;
  planName?: string;
  isGuest?: boolean;
  userAvatarId?: string;
}

const ISSUE_TYPES = [
  { id: 'billing', title: 'Billing Issue', icon: CreditCard, description: 'Questions about charges, invoices, or plans' },
  { id: 'technical', title: 'Technical Issue', icon: AlertCircle, description: 'Bugs, errors, or features not working' },
  { id: 'account', title: 'Account Problem', icon: Settings, description: 'Login issues, settings, or access problems' },
  { id: 'other', title: 'Other', icon: HelpCircle, description: 'General questions or feedback' },
];

const ChatSupport: React.FC<ChatSupportProps> = ({ currentAccessCode, isAdmin, planName, isGuest, userAvatarId }) => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isCreatingTicket, setIsCreatingTicket] = useState(isGuest || false);
  const [userDetails, setUserDetails] = useState<any | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      const unsubscribe = subscribeToAdminContacts((newTickets) => {
        setTickets(newTickets);
      });
      return () => unsubscribe();
    } else if (!isGuest && currentAccessCode) {
      const unsubscribe = subscribeToUserTickets(currentAccessCode, (newTickets) => {
        setTickets(newTickets);
        if (newTickets.length === 0) {
          setIsCreatingTicket(true);
        }
      });
      return () => unsubscribe();
    }
  }, [isAdmin, currentAccessCode, isGuest]);

  useEffect(() => {
    if (createdTicketId && tickets.length > 0) {
      const newTicket = tickets.find(t => t.id === createdTicketId);
      if (newTicket) {
        setSelectedTicket(newTicket);
        setCreatedTicketId(null);
      }
    }
  }, [tickets, createdTicketId]);

  useEffect(() => {
    if (selectedTicket) {
      const readerId = isAdmin ? 'admin' : currentAccessCode;
      const unsubscribe = subscribeToMessages(selectedTicket.id, (newMessages) => {
        setMessages(newMessages);
        markMessagesAsRead(selectedTicket.id, readerId);
      });
      
      if (isAdmin) {
        getUserDetails(selectedTicket.code).then(details => {
          setUserDetails(details);
        });
      }
      
      return () => unsubscribe();
    } else {
      setMessages([]);
      setUserDetails(null);
    }
  }, [selectedTicket, isAdmin, currentAccessCode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleCreateTicket = async (issueType: string) => {
    if (isGuest) return;
    try {
      const ticketId = await createTicket(currentAccessCode, issueType);
      setIsCreatingTicket(false);
      setCreatedTicketId(ticketId);
    } catch (error) {
      console.error("Failed to create ticket", error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTicket) return;

    const senderId = isAdmin ? 'admin' : currentAccessCode;
    const userId = isAdmin ? selectedTicket.code : currentAccessCode;

    try {
      await sendMessage(selectedTicket.id, senderId, newMessage, userId);
      setNewMessage('');
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  const handleToggleTicketStatus = async () => {
    if (!selectedTicket) return;
    try {
      if (selectedTicket.status === 'open') {
        await closeTicket(selectedTicket.id);
      } else {
        await reopenTicket(selectedTicket.id);
      }
    } catch (error) {
      console.error("Failed to toggle ticket status", error);
    }
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const renderIssueSelection = () => (
    <div className="flex-1 flex flex-col bg-transparent">
      {(isGuest || planName === 'Free') && (
        <div className="bg-indigo-50 dark:bg-indigo-500/10 border-b border-indigo-100 dark:border-indigo-500/20 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg text-indigo-600 dark:text-indigo-400 mt-0.5">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-indigo-900 dark:text-indigo-300 mb-1">
                Faster Support via Email
              </h3>
              <p className="text-xs text-indigo-700 dark:text-indigo-400/80 leading-relaxed">
                For the fastest and most efficient assistance, we highly recommend reaching out to us directly at <a href="mailto:support@philono.com" className="font-medium underline hover:text-indigo-800 dark:hover:text-indigo-300">support@philono.com</a>. 
                {isGuest ? ' Guest users must use email for support.' : ' Please include your access code and any relevant details so we can assist you promptly.'}
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-3">How can we help you?</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg">Select a category below to start a new support ticket.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ISSUE_TYPES.map((issue) => {
              const Icon = issue.icon;
              return (
                <button
                  key={issue.id}
                  onClick={() => handleCreateTicket(issue.title)}
                  disabled={isGuest}
                  className={`flex flex-col items-start p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 text-left group transition-all ${isGuest ? 'opacity-50 cursor-not-allowed' : 'hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-lg hover:-translate-y-1'}`}
                >
                  <div className={`p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400 mb-4 transition-transform ${isGuest ? '' : 'group-hover:scale-110'}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-slate-800 dark:text-white mb-1">{issue.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{issue.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[600px] bg-transparent rounded-3xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-xl">
      {/* Left Sidebar - Ticket List */}
      <div className="w-1/3 border-r border-slate-200 dark:border-white/10 flex flex-col bg-slate-50/50 dark:bg-slate-900/30">
        <div className="p-6 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-white dark:bg-slate-900/50">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            {isAdmin ? 'All Tickets' : 'Your Tickets'}
          </h2>
          {!isAdmin && !isGuest && (
            <button 
              onClick={() => {
                setIsCreatingTicket(true);
                setSelectedTicket(null);
              }}
              className="p-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
              title="New Ticket"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {tickets.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm flex flex-col items-center">
              <MessageSquare className="w-12 h-12 mb-4 text-slate-300 dark:text-slate-700" />
              {isAdmin ? 'No tickets yet' : 'You have no support tickets'}
            </div>
          ) : (
            tickets.map(ticket => (
              <button
                key={ticket.id}
                onClick={() => {
                  setSelectedTicket(ticket);
                  setIsCreatingTicket(false);
                }}
                className={`w-full text-left p-5 border-b border-slate-200 dark:border-white/5 hover:bg-white dark:hover:bg-slate-800/50 transition-colors ${selectedTicket?.id === ticket.id ? 'bg-white dark:bg-slate-800/80 shadow-sm border-l-4 border-l-indigo-500' : 'border-l-4 border-l-transparent'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-800 dark:text-white truncate text-sm">
                        {isAdmin ? ticket.code : ticket.issueType || 'Support Ticket'}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${ticket.status === 'closed' ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'}`}>
                        {ticket.status === 'closed' ? 'Closed' : 'Open'}
                      </span>
                    </div>
                    {isAdmin && <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-medium">{ticket.issueType}</div>}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[10px] font-medium text-slate-400 whitespace-nowrap">{formatDate(ticket.timestamp)}</span>
                    {ticket.unread > 0 && (
                      <span className="bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                        {ticket.unread}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                  {ticket.lastMessage || 'No messages yet'}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col ${(!selectedTicket && !isCreatingTicket) ? 'items-center justify-center bg-transparent' : ''}`}>
        {isCreatingTicket && !isAdmin ? (
          renderIssueSelection()
        ) : !selectedTicket ? (
          <div className="text-slate-400 dark:text-slate-600 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-6">
              <MessageSquare className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Select a conversation</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm">Choose a ticket from the sidebar to view details and continue the conversation.</p>
          </div>
        ) : (
          <>
            <div className="p-6 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/50 flex items-center justify-between shadow-sm z-10">
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-3">
                  {isAdmin ? `Ticket: ${selectedTicket.code}` : selectedTicket.issueType || 'Support Ticket'}
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${selectedTicket.status === 'closed' ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'}`}>
                    {selectedTicket.status === 'closed' ? 'Closed' : 'Open'}
                  </span>
                </h2>
                {isAdmin && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">{selectedTicket.issueType}</p>}
              </div>
              
              {isAdmin && (
                <button
                  onClick={handleToggleTicketStatus}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    selectedTicket.status === 'closed' 
                      ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {selectedTicket.status === 'closed' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {selectedTicket.status === 'closed' ? 'Reopen Ticket' : 'Close Ticket'}
                </button>
              )}
            </div>
            
            {(isGuest || planName === 'Free') && !isAdmin && (
              <div className="bg-indigo-50 dark:bg-indigo-500/10 border-b border-indigo-100 dark:border-indigo-500/20 p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg text-indigo-600 dark:text-indigo-400 mt-0.5">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-indigo-900 dark:text-indigo-300 mb-1">
                      Faster Support via Email
                    </h3>
                    <p className="text-xs text-indigo-700 dark:text-indigo-400/80 leading-relaxed">
                      For the fastest and most efficient assistance, we highly recommend reaching out to us directly at <a href="mailto:support@philono.com" className="font-medium underline hover:text-indigo-800 dark:hover:text-indigo-300">support@philono.com</a>. 
                      Please include your access code and any relevant details so we can assist you promptly.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-transparent">
              {isGuest ? (
                <div className="text-center text-slate-500 text-sm mt-10 max-w-md mx-auto bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
                  <AlertCircle className="w-10 h-10 mx-auto mb-4 text-slate-400" />
                  <p className="mb-4 text-base font-medium text-slate-800 dark:text-white">Guest users cannot send chat messages.</p>
                  <p>Please contact <a href="mailto:support@philono.com" className="text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium">support@philono.com</a> for any inquiries.</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-slate-500 text-sm mt-10">
                  {isAdmin ? 'No messages yet.' : 'Send a message to support. We usually reply within a few hours.'}
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isMine = msg.senderId === (isAdmin ? 'admin' : currentAccessCode);
                  
                  return (
                    <div key={msg.id || idx} className={`flex gap-3 ${isMine ? 'justify-end' : 'justify-start'}`}>
                      {!isMine && (
                        <div className="flex-shrink-0 mt-auto mb-1">
                          {isAdmin ? (
                            <UserAvatar avatarId={userDetails?.avatarId || DEFAULT_AVATAR} size="sm" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                              <Shield className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} max-w-[75%]`}>
                        <div className={`rounded-2xl px-5 py-3 shadow-sm ${
                          isMine 
                            ? 'bg-indigo-600 text-white rounded-br-sm' 
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 rounded-bl-sm'
                        }`}>
                          <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                        </div>
                        <p className={`text-[11px] font-medium mt-1.5 px-1 ${isMine ? 'text-slate-400 dark:text-slate-500' : 'text-slate-400 dark:text-slate-500'}`}>
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>

                      {isMine && (
                        <div className="flex-shrink-0 mt-auto mb-1">
                          {isAdmin ? (
                            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                              <Shield className="w-4 h-4" />
                            </div>
                          ) : (
                            <UserAvatar avatarId={userAvatarId || DEFAULT_AVATAR} size="sm" />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 sm:p-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-white/10">
              {selectedTicket.status === 'closed' ? (
                <div className="text-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-sm font-medium">
                  This ticket is closed. {!isAdmin && 'If you need further assistance, please open a new ticket.'}
                </div>
              ) : (
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={isGuest ? "Chat is disabled for guests" : "Type your message..."}
                      disabled={isGuest}
                      className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl pl-5 pr-12 py-3.5 text-[15px] focus:ring-2 focus:ring-indigo-500 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-shadow"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || isGuest}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl px-5 py-3.5 transition-all shadow-md shadow-indigo-500/20 flex items-center justify-center group active:scale-95"
                  >
                    <Send className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>

      {/* Right Sidebar - Admin User Details */}
      {isAdmin && selectedTicket && (
        <div className="w-1/4 border-l border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/30 flex flex-col">
          <div className="p-6 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/50">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">User Details</h2>
          </div>
          <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
            {userDetails ? (
              <div className="flex flex-col items-center text-center pb-6 border-b border-slate-200 dark:border-white/10">
                <UserAvatar avatarId={userDetails.avatarId || DEFAULT_AVATAR} size="lg" className="mb-4 shadow-md" />
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{userDetails.displayName || 'Unknown User'}</h3>
                <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
                  {userDetails.planName || 'Unknown Plan'}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center pb-6 border-b border-slate-200 dark:border-white/10">
                <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center mb-4 animate-pulse">
                  <User className="w-8 h-8 text-slate-400" />
                </div>
                <div className="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-2"></div>
                <div className="h-4 w-16 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
              </div>
            )}

            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Access Code</p>
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
                <Key className="w-4 h-4 text-slate-400" />
                <p className="font-mono text-sm font-medium text-slate-800 dark:text-white break-all">
                  {selectedTicket.code}
                </p>
              </div>
            </div>
            
            {userDetails && (
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Usage Statistics</p>
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-3xl font-black text-slate-800 dark:text-white leading-none">{userDetails.usage || 0}</span>
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ {userDetails.maxImages || '∞'} images</span>
                  </div>
                  {userDetails.maxImages && (
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, ((userDetails.usage || 0) / userDetails.maxImages) * 100)}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSupport;
