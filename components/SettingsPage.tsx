import React, { useState, useEffect } from 'react';
import { Mail, Phone, HelpCircle, User, CreditCard, Shield, ChevronRight, LogOut, Save, FileText } from 'lucide-react';
import { AccountProfile, AccessCodeData } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { AVATAR_PRESETS, UserAvatar, DEFAULT_AVATAR } from './AvatarUtils';
import { sendQuoteRequestNotification } from '../services/chatService';

interface SettingsPageProps {
  currentAccount: AccountProfile | null;
  accountDetails: AccessCodeData | null;
  initialTab?: 'account' | 'upgrade' | 'faq';
  onLogout?: () => void;
  onUpdateAccount?: (account: AccountProfile) => void;
}

const faqs = [
  {
    q: "How does the credit system work?",
    a: "One credit is consumed for each successful image or video processed. If an extraction fails, the credit is refunded."
  },
  {
    q: "Can I process multiple files at once?",
    a: "Yes! You can drag and drop multiple screenshots or videos into the upload area to process them in a batch."
  },
  {
    q: "Is my data stored securely?",
    a: "We do not store your images or videos. They are processed in real-time and immediately discarded. Only the extracted metrics are temporarily held in your browser session."
  },
  {
    q: "How do I connect Google Drive?",
    a: "Go to Integrations in the sidebar, and provide your Google Cloud Service Account credentials. This allows the app to read folders you share with that service account."
  },
  {
    q: "What happens if I close the tab?",
    a: "Since we prioritize your privacy, data is stored locally in your browser session. If you close the tab or refresh without exporting, your current session data will be lost."
  },
  {
    q: "Can I export my data to Google Sheets?",
    a: "Yes! Once you have processed your files, you can use the 'Export' button and select 'Google Sheets' to directly send your data to a connected spreadsheet."
  },
  {
    q: "Why did my extraction fail?",
    a: "Extractions can fail if the image is too blurry, the text is unreadable, or if the API rate limits are reached. You can use the 'Retry Failed' button to attempt processing again."
  }
];

const SettingsPage: React.FC<SettingsPageProps> = ({ currentAccount, accountDetails, initialTab = 'account', onLogout, onUpdateAccount }) => {
  const [activeTab, setActiveTab] = useState<'account' | 'upgrade' | 'faq'>(initialTab);
  const [displayName, setDisplayName] = useState(currentAccount?.displayName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(currentAccount?.avatarId || DEFAULT_AVATAR);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentAccount) {
      setDisplayName(currentAccount.displayName);
      setSelectedAvatar(currentAccount.avatarId || DEFAULT_AVATAR);
    }
  }, [currentAccount]);

  const hasChanges = currentAccount && (displayName !== currentAccount.displayName || selectedAvatar !== currentAccount.avatarId);

  const handleSaveProfile = async () => {
    if (!currentAccount || !onUpdateAccount) return;
    setIsSaving(true);
    try {
      await onUpdateAccount({
        ...currentAccount,
        displayName: displayName.trim() || 'User',
        avatarId: selectedAvatar
      });
    } finally {
      setIsSaving(false);
    }
  };

  const [isRequestingQuote, setIsRequestingQuote] = useState(false);
  const [quoteRequested, setQuoteRequested] = useState(false);

  const handleRequestQuote = async () => {
    if (!currentAccount?.accessCode) return;
    setIsRequestingQuote(true);
    try {
      await sendQuoteRequestNotification(currentAccount.accessCode, `User ${currentAccount.displayName} requested a custom quote.`);
      setQuoteRequested(true);
      setTimeout(() => setQuoteRequested(false), 5000);
    } catch (error) {
      console.error("Failed to request quote", error);
    } finally {
      setIsRequestingQuote(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto pb-20"
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Settings & Support</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium transition-colors">Manage your account and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row bg-transparent rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden min-h-[600px] transition-colors">
        {/* Sidebar Tabs */}
        <div className="lg:w-72 bg-slate-50 dark:bg-slate-900/30 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/10 p-6 lg:p-8 shrink-0 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible transition-colors">
          {[
            { id: 'account', label: 'Account', icon: User },
            { id: 'upgrade', label: 'Upgrade Plan', icon: CreditCard },
            { id: 'faq', label: 'FAQs', icon: HelpCircle },
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center justify-between group px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-white dark:text-black' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white'} transition-colors`} />
                {tab.label}
              </div>
              {activeTab === tab.id && <ChevronRight className="w-4 h-4 text-white dark:text-black hidden lg:block transition-colors" />}
            </button>
          ))}
          
          <div className="hidden lg:block mt-auto pt-8 border-t border-slate-200 dark:border-white/10 transition-colors">
            <div className="bg-white dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-white/10 shadow-sm transition-colors">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 transition-colors">Pro Tip</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium transition-colors">Use the local engine fallback for offline extraction.</p>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12 custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'account' && (
              <motion.div 
                key="account"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8 max-w-2xl"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Profile Information</h4>
                    {hasChanges && (
                      <button 
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                    )}
                  </div>
                  <div className="grid gap-6">
                    <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-white/10 group hover:border-slate-300 dark:hover:border-white/20 transition-all">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 transition-colors">Display Picture</p>
                      <div className="grid grid-cols-5 sm:grid-cols-6 gap-y-6 gap-x-4 justify-items-center">
                         {AVATAR_PRESETS.map((preset) => {
                             const isSelected = selectedAvatar === preset.id;
                             return (
                                 <button
                                     key={preset.id}
                                     type="button"
                                     onClick={() => setSelectedAvatar(preset.id)}
                                     className={`relative group/avatar p-1.5 rounded-2xl transition-all duration-300 ${
                                         isSelected 
                                         ? 'bg-white dark:bg-slate-800 ring-2 ring-slate-300 dark:ring-slate-600 scale-110 shadow-sm' 
                                         : 'hover:bg-white dark:hover:bg-slate-800 hover:scale-105 opacity-60 hover:opacity-100'
                                     }`}
                                 >
                                     <UserAvatar avatarId={preset.id} size="md" className="shadow-sm" />
                                     {isSelected && (
                                         <div className="absolute -bottom-1.5 -right-1.5 w-5 h-5 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center shadow-sm border-2 border-white dark:border-slate-800">
                                             <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                         </div>
                                     )}
                                 </button>
                             );
                         })}
                      </div>
                    </div>

                    <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-white/10 group hover:border-slate-300 dark:hover:border-white/20 transition-all">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 transition-colors">Display Name</p>
                      <input 
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full bg-transparent text-lg font-bold text-slate-900 dark:text-white tracking-tight focus:outline-none border-b border-transparent focus:border-slate-300 dark:focus:border-slate-600 transition-colors pb-1"
                        placeholder="Enter your name"
                      />
                    </div>

                    <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-white/10 group hover:border-slate-300 dark:hover:border-white/20 transition-all">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 transition-colors">Access Code</p>
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-mono font-bold text-slate-900 dark:text-white tracking-widest transition-colors">
                          {currentAccount?.accessCode || 'NONE-TRIAL-MODE'}
                        </p>
                        <div className="px-3 py-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-white/10 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider shadow-sm transition-colors">
                          Private
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-white/10 group hover:border-slate-300 dark:hover:border-white/20 transition-all">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 transition-colors">Current Plan</p>
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 transition-colors">
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-lg font-bold text-slate-900 dark:text-white tracking-tight transition-colors">{accountDetails?.planName || 'Free Trial'}</p>
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest mt-0.5 transition-colors">Active Subscription</p>
                        </div>
                      </div>
                      
                      {/* Usage Bar */}
                      {accountDetails && (
                        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-white/10">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider transition-colors">Usage</span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white transition-colors">{accountDetails.usage.toLocaleString()} / {accountDetails.limit.toLocaleString()}</span>
                          </div>
                          <div className="h-2 w-full bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden transition-colors">
                            <div 
                              className={`h-full rounded-full transition-all ${accountDetails.usage > accountDetails.limit ? 'bg-amber-500' : (accountDetails.usage / accountDetails.limit) > 0.9 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                              style={{ width: `${Math.min((accountDetails.usage / accountDetails.limit) * 100, 100)}%` }}
                            />
                          </div>
                          {accountDetails.usage > accountDetails.limit && (
                            <p className="text-xs text-amber-600 dark:text-amber-500 mt-2 font-bold transition-colors">
                              Extra {(accountDetails.usage - accountDetails.limit).toLocaleString()} billed this cycle.
                            </p>
                          )}
                        </div>
                      )}
                      
                      {/* Standard SaaS Placeholders */}
                      <div className="mt-6 grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Billing Cycle</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">Monthly</p>
                        </div>
                        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm">
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Next Invoice</p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">May 1, 2026</p>
                        </div>
                      </div>
                      <div className="mt-4 flex gap-3">
                        <button onClick={() => setActiveTab('upgrade')} className="flex-1 py-3 bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors shadow-sm">
                          Manage Subscription
                        </button>
                        <button className="px-4 py-3 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                          Invoices
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {onLogout && (
                    <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/10 transition-colors">
                      <button 
                        onClick={onLogout}
                        className="flex items-center gap-3 px-6 py-3 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Terminate Session
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'upgrade' && (
              <motion.div 
                key="upgrade"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8 max-w-4xl"
              >
                <div className="text-center p-10 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-white/10 relative overflow-hidden transition-colors">
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-black dark:bg-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm transition-colors">
                      <CreditCard className="w-8 h-8 text-white dark:text-black transition-colors" />
                    </div>
                    <h4 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Choose Your Plan</h4>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-lg mx-auto font-medium leading-relaxed text-sm transition-colors">
                      Scale your analysis with our affordable plans. Contact us via WhatsApp or Email to purchase credits or upgrade your account.
                    </p>
                  </div>
                </div>

                {/* Pricing Tiers */}
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Starter Plan */}
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-sm hover:shadow-md transition-all relative flex flex-col">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Starter</h3>
                    <div className="mt-4 flex items-baseline text-3xl font-extrabold text-slate-900 dark:text-white transition-colors">
                      ₹999
                      <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">/month</span>
                    </div>
                    <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">Perfect for small agencies starting out.</p>
                    <ul className="mt-6 space-y-4 flex-1">
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors">1,000 images included</span>
                      </li>
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors">Basic analytics</span>
                      </li>
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors">Email support</span>
                      </li>
                    </ul>
                    <p className="mt-6 text-[10px] text-slate-400 dark:text-slate-500 font-medium text-center">No interruptions. Extra usage billed automatically.</p>
                  </div>

                  {/* Growth Plan */}
                  <div className="bg-slate-900 dark:bg-slate-800 rounded-3xl border border-slate-800 dark:border-slate-700 p-6 shadow-lg relative flex flex-col transform md:-translate-y-2 transition-colors">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors">
                      Most Popular
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight transition-colors">Growth</h3>
                    <div className="mt-4 flex items-baseline text-3xl font-extrabold text-white transition-colors">
                      ₹3,499
                      <span className="ml-1 text-xs font-medium text-slate-400 transition-colors">/month</span>
                    </div>
                    <p className="mt-4 text-xs text-slate-400 font-medium transition-colors">For established growth agencies.</p>
                    <ul className="mt-6 space-y-4 flex-1">
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-indigo-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-300 font-medium transition-colors">5,000 images included</span>
                      </li>
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-indigo-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-300 font-medium transition-colors">Advanced analytics</span>
                      </li>
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-indigo-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-300 font-medium transition-colors">Priority support</span>
                      </li>
                    </ul>
                    <p className="mt-6 text-[10px] text-slate-400 font-medium text-center">No interruptions. Extra usage billed automatically.</p>
                  </div>

                  {/* Agency Plan */}
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/10 p-6 shadow-sm hover:shadow-md transition-all relative flex flex-col">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Agency</h3>
                    <div className="mt-4 flex items-baseline text-3xl font-extrabold text-slate-900 dark:text-white transition-colors">
                      ₹8,999
                      <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">/month</span>
                    </div>
                    <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 font-medium transition-colors">For high-volume UGC agencies.</p>
                    <ul className="mt-6 space-y-4 flex-1">
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors">10,000 images included</span>
                      </li>
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors">Full analytics</span>
                      </li>
                      <li className="flex gap-3">
                        <Shield className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 transition-colors" />
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-medium transition-colors">Priority + faster support</span>
                      </li>
                    </ul>
                    <p className="mt-6 text-[10px] text-slate-400 dark:text-slate-500 font-medium text-center">No interruptions. Extra usage billed automatically.</p>
                  </div>
                </div>

                {/* Credit Packs */}
                <div className="mt-12 pt-8 border-t border-slate-200 dark:border-white/10 transition-colors">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight mb-6 transition-colors">Optional Credit Packs</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">Top up your account with extra credits if you need a bulk boost.</p>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-sm flex flex-col items-center text-center transition-colors">
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white mb-2">10,000 Images</h5>
                      <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">₹3,000</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-sm flex flex-col items-center text-center transition-colors">
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white mb-2">25,000 Images</h5>
                      <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">₹7,500</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 p-5 shadow-sm flex flex-col items-center text-center transition-colors">
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white mb-2">50,000 Images</h5>
                      <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">₹15,000</div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-200 dark:border-white/10 transition-colors">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight mb-6 transition-colors">Contact to Upgrade</h4>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <a 
                      href={import.meta.env.VITE_SUPPORT_WHATSAPP_URL || "#"} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-5 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all group/item shadow-sm"
                    >
                      <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 group-hover/item:bg-emerald-500 group-hover/item:text-white transition-colors">
                        <Phone className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1 transition-colors">WhatsApp / Call</p>
                        <p className="text-base font-bold text-slate-900 dark:text-white tracking-tight transition-colors">{import.meta.env.VITE_SUPPORT_PHONE || "Configure VITE_SUPPORT_PHONE"}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover/item:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors" />
                    </a>

                    <a 
                      href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL || "support@philono.example"}`}
                      className="flex items-center gap-5 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all group/item shadow-sm"
                    >
                      <div className="p-3 bg-indigo-100 dark:bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400 group-hover/item:bg-indigo-500 group-hover/item:text-white transition-colors">
                        <Mail className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1 transition-colors">Email Support</p>
                        <p className="text-base font-bold text-slate-900 dark:text-white tracking-tight truncate transition-colors">{import.meta.env.VITE_SUPPORT_EMAIL || "support@philono.example"}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover/item:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
                    </a>
                  </div>
                  
                  {currentAccount?.accessCode && (
                    <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-white/10 flex items-center justify-between transition-colors">
                      <div>
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white transition-colors">Need a Custom Plan?</h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 transition-colors">Request a custom quote tailored to your specific needs.</p>
                      </div>
                      <button 
                        onClick={handleRequestQuote}
                        disabled={isRequestingQuote || quoteRequested}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 ${quoteRequested ? 'bg-emerald-500 text-white' : 'bg-slate-900 dark:bg-white text-white dark:text-black hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-50'}`}
                      >
                        {quoteRequested ? (
                          <>
                            <Shield className="w-4 h-4" />
                            Quote Requested
                          </>
                        ) : (
                          <>
                            <FileText className="w-4 h-4" />
                            {isRequestingQuote ? 'Sending...' : 'Request Quote'}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'faq' && (
              <motion.div 
                key="faq"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 max-w-3xl"
              >
                <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight transition-colors">Frequently Asked Questions</h4>
                <div className="grid gap-4">
                  {faqs.map((faq, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all group">
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-start gap-3 tracking-tight transition-colors">
                        <div className="w-5 h-5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-black dark:group-hover:bg-white group-hover:border-black dark:group-hover:border-white transition-all">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-white dark:group-hover:bg-black transition-all" />
                        </div>
                        {faq.q}
                      </h5>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-8 font-medium transition-colors">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default SettingsPage;
