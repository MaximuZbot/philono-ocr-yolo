
import React, { useState } from 'react';
import { XIcon, DriveIcon } from './components/IconComponents';
import { AccountProfile, AccessCodeData, DriveConfig } from './types';
import { UserAvatar } from './components/AvatarUtils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentAccount: AccountProfile | null;
  accountDetails: AccessCodeData | null;
  allAccounts: AccountProfile[];
  onSwitchAccount: (id: string) => void;
  onAddAccount: () => void;
  onLogout: () => void;
  driveConfig: DriveConfig | null;
  onConfigureDrive: () => void;
  onShowAnalytics: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    isOpen, 
    onClose, 
    currentAccount, 
    allAccounts,
    onSwitchAccount,
    onAddAccount,
    onLogout,
    driveConfig,
    onConfigureDrive,
    onShowAnalytics
}) => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const isGuest = !currentAccount || !currentAccount.accessCode;
  
  const accountCodeDisplay = isGuest ? 'NO ACCESS CODE' : currentAccount?.accessCode;
  const whatsappShortLink = import.meta.env.VITE_SUPPORT_WHATSAPP_URL || "#";
  const emailAddress = import.meta.env.VITE_SUPPORT_EMAIL || "support@philono.example";

  const manualItems = [
    {
      title: "Authorization Protocols",
      content: (
        <div className="space-y-2">
          <p>Access to advanced modules (Drive Import) and extended processing quotas requires a verified Identity Key.</p>
          <p>Guest sessions are rate-limited. Enterprise keys unlock higher concurrency limits.</p>
        </div>
      )
    },
    {
      title: "Resource Metering",
      content: (
        <div className="space-y-2">
            <p>The system operates on a unit-based economy.</p>
            <ul className="list-disc pl-3 space-y-1 text-gray-500">
                <li><span className="text-gray-300">1 Successful Analysis</span> = 1 Compute Unit.</li>
                <li>Failed extractions are automatically refunded.</li>
                <li>Local compute (YOLO) runs free of charge.</li>
            </ul>
        </div>
      )
    },
    {
      title: "Data Sovereignty",
      content: (
        <div className="space-y-2">
          <p>Philono adheres to a strict "Ephemeral-Only" architecture.</p>
          <ul className="list-disc pl-3 space-y-1 text-gray-500">
              <li>Images are processed in RAM and discarded immediately.</li>
              <li>No visual data is written to persistent storage.</li>
              <li>Credentials are encrypted locally on your device.</li>
          </ul>
        </div>
      )
    }
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div className={`fixed inset-y-0 right-0 w-80 sm:w-96 bg-[#0B0C10] border-l border-[#252830] z-50 transform transition-transform duration-300 ease-out shadow-2xl flex flex-col font-sans ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        <div className="flex items-center justify-between px-6 py-6 border-b border-[#252830] bg-[#111318]">
          <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-philono-accent rounded-full shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
              <h2 className="text-lg font-bold text-white tracking-wide">Account</h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-white transition-colors bg-[#252830]/50 hover:bg-[#252830] p-2 rounded-full"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-8 space-y-10">
          
          <section>
            <div className="flex items-center gap-2 mb-4 opacity-80">
                <svg className="w-3 h-3 text-philono-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Operator Identity</h3>
            </div>
            
            <div className="bg-[#161920] rounded-xl p-1 border border-[#252830] shadow-lg group hover:border-philono-accent/30 transition-colors">
                <div className="p-4 bg-[#0F1115]/80 rounded-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none"></div>

                    <div className="flex items-start justify-between mb-5 relative z-10">
                        <div className="flex items-center gap-4">
                            <UserAvatar avatarId={currentAccount?.avatarId || 'guest'} size="md" className="ring-2 ring-[#252830] shadow-xl" />
                            <div>
                                <p className="text-white font-bold text-sm tracking-tight">{currentAccount?.displayName || 'Guest User'}</p>
                                <p className="text-[10px] text-gray-500 font-mono tracking-wider mt-0.5">{accountCodeDisplay}</p>
                            </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider border ${isGuest ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-philono-accent/10 text-philono-accent border-philono-accent/20'}`}>
                            {isGuest ? 'TRIAL' : 'VERIFIED'}
                        </div>
                    </div>

                    <div className="relative z-10">
                        {!isGuest ? (
                            <button 
                                onClick={() => { onClose(); onShowAnalytics(); }}
                                className="w-full flex items-center justify-between p-3 bg-[#1A1D24] border border-[#252830] hover:border-philono-accent/50 hover:bg-[#20232A] rounded-lg transition-all group/analytics"
                            >
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-philono-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    <span className="text-xs font-bold text-gray-300 group-hover/analytics:text-white">Usage & Analytics</span>
                                </div>
                                <svg className="w-3 h-3 text-gray-600 group-hover/analytics:text-white transform group-hover/analytics:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        ) : (
                            <div className="w-full p-2 bg-yellow-500/5 border border-yellow-500/10 rounded text-center">
                                <span className="text-[10px] text-yellow-600 font-medium">Analytics unavailable in Trial Mode</span>
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="bg-[#111318] px-2 py-2 border-t border-[#252830] rounded-b-lg flex flex-col gap-1">
                     {!isGuest && (
                         <div className="mb-2 px-2 pt-1">
                             <p className="text-[9px] text-gray-600 uppercase font-bold mb-2 tracking-wider">Switch Profile</p>
                             <div className="space-y-1">
                                {allAccounts.map(acc => (
                                    acc.id !== currentAccount?.id && (
                                        <button
                                            key={acc.id}
                                            onClick={() => onSwitchAccount(acc.id)}
                                            className="w-full flex items-center justify-between p-2 rounded hover:bg-white/5 transition-colors group/item"
                                        >
                                            <div className="flex items-center gap-2">
                                                <UserAvatar avatarId={acc.avatarId} size="sm" className="w-5 h-5 text-[8px]" />
                                                <span className="text-xs text-gray-400 group-hover/item:text-white transition-colors">{acc.displayName}</span>
                                            </div>
                                            <span className="text-[9px] text-gray-600 group-hover/item:text-philono-accent opacity-0 group-hover/item:opacity-100 transition-opacity">ACTIVATE</span>
                                        </button>
                                    )
                                ))}
                             </div>
                         </div>
                     )}
                     
                     <button
                        onClick={onAddAccount}
                        className="w-full py-2.5 text-[10px] font-bold text-gray-400 hover:text-white border border-dashed border-[#252830] hover:border-gray-500 rounded transition-all uppercase tracking-wider hover:bg-white/5 flex items-center justify-center gap-2"
                     >
                        <span className="text-lg leading-none mb-[1px]">+</span> {isGuest ? 'Activate Access Code' : 'Add New Identity'}
                     </button>
                </div>
            </div>
          </section>

          {!isGuest && (
            <section>
                 <div className="flex items-center gap-2 mb-4 opacity-80">
                    <svg className="w-3 h-3 text-philono-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Active Uplinks</h3>
                </div>
                
                <div className="bg-[#161920] border border-[#252830] rounded-xl overflow-hidden hover:border-gray-600 transition-colors">
                     <div className="flex items-center justify-between p-4">
                         <div className="flex items-center gap-3">
                             <div className={`p-2.5 rounded-lg bg-[#0F1115] border border-[#252830] ${driveConfig?.enabled ? 'text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 'text-gray-600'}`}>
                                <DriveIcon className="w-5 h-5" />
                             </div>
                             <div>
                                 <p className={`text-sm font-bold ${driveConfig?.enabled ? 'text-white' : 'text-gray-500'}`}>Google Drive</p>
                                 <div className="flex items-center gap-1.5 mt-0.5">
                                    <div className={`w-1.5 h-1.5 rounded-full ${driveConfig?.enabled ? 'bg-green-500 animate-pulse' : 'bg-gray-700'}`}></div>
                                    <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wide">
                                        {driveConfig?.enabled ? 'CONNECTED' : 'OFFLINE'}
                                    </p>
                                 </div>
                             </div>
                         </div>
                         <button 
                            onClick={onConfigureDrive}
                            className={`text-[9px] font-bold px-3 py-1.5 rounded transition-all uppercase tracking-wider ${driveConfig?.enabled ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : 'bg-[#252830] text-gray-400 hover:text-white'}`}
                         >
                             {driveConfig?.enabled ? 'Manage' : 'Connect'}
                         </button>
                     </div>
                     {driveConfig?.enabled && (
                         <div className="bg-[#111318] px-4 py-2 border-t border-[#252830] flex items-center gap-2">
                             <span className="text-[9px] text-gray-600 font-mono">ID:</span>
                             <p className="text-[10px] text-gray-500 truncate font-mono flex-1">{driveConfig.clientEmail}</p>
                         </div>
                     )}
                </div>
            </section>
          )}

          <section>
             <div className="flex items-center gap-2 mb-4 opacity-80">
                <svg className="w-3 h-3 text-philono-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">System Protocols</h3>
            </div>

             <div className="space-y-3">
                 <button 
                    onClick={onConfigureDrive}
                    className="w-full text-left p-3 rounded-lg border border-[#252830] bg-gradient-to-r from-[#161920] to-[#1A1D24] hover:border-philono-accent/40 hover:from-[#1A1D24] hover:to-[#20232A] transition-all group shadow-sm"
                 >
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-gray-200 group-hover:text-white flex items-center gap-2 uppercase tracking-wide">
                            <DriveIcon className="w-4 h-4 text-philono-accent opacity-80 group-hover:opacity-100" />
                            Drive Connectivity
                        </span>
                        <svg className="w-3 h-3 text-gray-600 group-hover:text-white transform group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                    <p className="text-[10px] text-gray-500 pl-6 leading-relaxed">
                        Interactive manual for Service Account authorization and batch import protocols.
                    </p>
                </button>

                 {manualItems.map((item, idx) => (
                    <details key={idx} className="group bg-[#161920] border border-[#252830] rounded-lg overflow-hidden transition-colors hover:border-gray-700">
                        <summary className="flex justify-between items-center p-3 cursor-pointer list-none hover:bg-white/5 transition-colors">
                            <span className="text-[11px] font-bold text-gray-400 group-hover:text-gray-200 uppercase tracking-wide">{item.title}</span>
                            <span className="text-gray-600 group-hover:text-gray-400 transition-transform duration-200 group-open:rotate-180">
                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor"><path d="M1 1L5 5L9 1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            </span>
                        </summary>
                        <div className="px-3 pb-4 pt-1 text-[10px] text-gray-500 leading-relaxed bg-[#0F1115]/50 border-t border-[#252830] pl-4">
                            {item.content}
                        </div>
                    </details>
                 ))}
             </div>
          </section>

          <section>
             <div className="flex items-center gap-2 mb-4 opacity-80">
                <svg className="w-3 h-3 text-philono-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Communications</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
                <a 
                    href={whatsappShortLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-3 bg-[#25D366]/5 border border-[#25D366]/20 hover:border-[#25D366]/50 hover:bg-[#25D366]/10 text-[#25D366] rounded-lg transition-all text-xs font-bold uppercase tracking-wider group"
                >
                    <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                    WhatsApp Priority
                </a>
                
                <div className="flex items-center justify-between p-3 rounded-lg border border-[#252830] bg-[#161920]">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Direct Mail</span>
                    <a href={`mailto:${emailAddress}`} className="text-xs text-gray-300 hover:text-white transition-colors font-mono">
                        {emailAddress}
                    </a>
                </div>
            </div>
          </section>

        </div>

        <div className="p-6 border-t border-[#252830] bg-[#0B0C10]">
            {!isGuest ? (
                showLogoutConfirm ? (
                    <div className="bg-red-900/10 border border-red-500/20 rounded-lg p-3 text-center animate-fade-in-up">
                        <p className="text-[10px] text-red-400 font-bold mb-2 tracking-wide uppercase">Confirm Termination</p>
                        <p className="text-[9px] text-gray-500 mb-3">This action will purge local cryptographic keys. Drive access will need reconfiguration.</p>
                        <div className="flex gap-2 justify-center">
                            <button onClick={() => setShowLogoutConfirm(false)} className="text-[10px] text-gray-400 hover:text-white px-3 py-1.5 rounded hover:bg-white/5 transition-colors uppercase tracking-wide font-medium">Abort</button>
                            <button onClick={onLogout} className="text-[10px] bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded font-bold transition-colors shadow-lg shadow-red-500/20 uppercase tracking-wide">Kill Session</button>
                        </div>
                    </div>
                ) : (
                    <button 
                        onClick={() => setShowLogoutConfirm(true)}
                        className="w-full py-3 border border-[#252830] hover:border-red-500/30 text-gray-500 hover:text-red-400 rounded-lg transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider group bg-[#111318]"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Terminate Session
                    </button>
                )
            ) : (
                <div className="text-center">
                    <p className="text-[9px] text-gray-600 font-mono mb-3">SESSION: <span className="text-gray-400">GUEST-NO-AUTH</span></p>
                    <button 
                        onClick={onAddAccount} 
                        className="w-full py-3 bg-philono-accent hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg shadow-indigo-500/20 transition-all"
                    >
                        Initialize Identity
                    </button>
                </div>
            )}
        </div>

      </div>
    </>
  );
};

export default Sidebar;
