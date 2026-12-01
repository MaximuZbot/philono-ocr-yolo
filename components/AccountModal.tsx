import React, { useState } from 'react';
import { validateAccessCode, setActiveAccountId } from '../services/accountService';
import { AccountProfile } from '../types';
import { AVATAR_PRESETS, UserAvatar, DEFAULT_AVATAR } from './AvatarUtils';
import { X, User, Key, RefreshCw, AlertTriangle, ArrowRight, Shield, Sparkles } from 'lucide-react';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccountCreated: (account: AccountProfile) => void;
}

const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose, onAccountCreated }) => {
  const [displayName, setDisplayName] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_AVATAR);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (!displayName.trim()) {
        throw new Error("Display name is required");
      }

      let validCode = null;
      if (accessCode.trim()) {
        const codeData = await validateAccessCode(accessCode.trim());
        if (!codeData) {
          throw new Error("Invalid access code.");
        }
        if (!codeData.isActive) {
            throw new Error("This access code has been deactivated.");
        }
        validCode = codeData.code;
      } else {
         throw new Error("Access Code is required for a new account.");
      }

      const newAccount: AccountProfile = {
        id: crypto.randomUUID(),
        displayName: displayName.trim(),
        accessCode: validCode,
        avatarId: selectedAvatar,
        status: 'active',
        createdAt: Date.now()
      };

      setActiveAccountId(newAccount.id);
      onAccountCreated(newAccount);
      onClose();

    } catch (err: any) {
      setError(err.message || "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-white dark:bg-[#0F1115] animate-fade-in">
      {/* Left Side - Branding / Info (Full Height) */}
      <div className="hidden lg:flex lg:w-5/12 bg-slate-900 relative flex-col justify-between p-12 overflow-hidden border-r border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">Philono <span className="text-indigo-400 font-medium">Workspace</span></h2>
          </div>
          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">Welcome to your <br/>creative hub.</h1>
          <p className="text-slate-400 text-lg leading-relaxed max-w-md">
            Enter your access code to unlock premium features, track analytics, and collaborate with your team.
          </p>
        </div>

        <div className="relative z-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 mt-12 max-w-md">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-indigo-400" />
            <h4 className="text-white font-medium text-sm">Enterprise-Grade Security</h4>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">
            Your access code ensures that your workspace data remains private, secure, and isolated within your organization.
          </p>
        </div>
      </div>

      {/* Right Side - Form (Full Height, Centered) */}
      <div className="w-full lg:w-7/12 flex flex-col relative bg-white dark:bg-[#0F1115]">
        <div className="absolute top-6 right-6 z-10">
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center p-8 sm:p-12 overflow-y-auto custom-scrollbar">
          <div className="w-full max-w-md">
            <div className="mb-10 text-center lg:text-left">
              <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Philono</h2>
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Get Started</h2>
              <p className="text-slate-500 dark:text-slate-400 text-base">Enter your details and access code to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              
              {error && (
                <div className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl text-sm text-rose-600 dark:text-rose-400 flex items-start gap-3 animate-shake">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Display Name</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="block w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all sm:text-sm"
                      placeholder="e.g. Alex Rivera"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Access Code</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Key className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                      className="block w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all uppercase font-mono tracking-wider sm:text-sm"
                      placeholder="ENTER-CODE"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Choose an Avatar</label>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
                  {AVATAR_PRESETS.map((preset) => {
                    const isSelected = selectedAvatar === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedAvatar(preset.id)}
                        className={`relative group p-1 rounded-xl transition-all duration-200 ${
                          isSelected 
                            ? 'bg-indigo-50 dark:bg-indigo-500/20 ring-2 ring-indigo-500 scale-110 z-10' 
                            : 'hover:bg-slate-50 dark:hover:bg-white/5 hover:scale-105 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <UserAvatar avatarId={preset.id} size="md" className="shadow-sm" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={isLoading || !displayName.trim() || !accessCode.trim()}
                  className="w-full py-4 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 group active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="animate-spin h-5 w-5" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Continue to Workspace
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountModal;
