import React, { useState, useRef, useEffect } from 'react';
import { DriveConfig, AccountProfile } from '../types';
import DriveGuide from './DriveGuide';
import { Upload, FileJson, CheckCircle2, AlertCircle, ChevronLeft, RefreshCw, Save } from 'lucide-react';
import { motion } from 'motion/react';

interface IntegrationsPageProps {
  accessCode: string;
  currentAccountId: string;
  onConfigSaved: (config: DriveConfig) => void;
  currentConfig: DriveConfig | null;
  onDisconnect: () => void;
  currentAccount: AccountProfile | null;
  onUpdateAccount: (account: AccountProfile) => void;
}

const IntegrationsPage: React.FC<IntegrationsPageProps> = ({ 
    accessCode, 
    currentAccountId, 
    onConfigSaved,
    currentConfig,
    onDisconnect,
    currentAccount,
    onUpdateAccount
}) => {
  const [inputType, setInputType] = useState<'upload' | 'paste'>('upload');
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [jsonText, setJsonText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [isReconfiguring, setIsReconfiguring] = useState(false);
  const [mobileTab, setMobileTab] = useState<'guide' | 'config'>('config');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [webhookUrl, setWebhookUrl] = useState(currentAccount?.webhookUrl || '');
  const [isSavingWebhook, setIsSavingWebhook] = useState(false);

  useEffect(() => {
    if (currentAccount) {
      setWebhookUrl(currentAccount.webhookUrl || '');
    }
  }, [currentAccount]);

  const handleSaveWebhook = async () => {
    if (!currentAccount || !onUpdateAccount) return;
    setIsSavingWebhook(true);
    try {
      await onUpdateAccount({
        ...currentAccount,
        webhookUrl: webhookUrl.trim()
      });
    } finally {
      setIsSavingWebhook(false);
    }
  };

  const hasWebhookChanges = currentAccount && webhookUrl !== (currentAccount.webhookUrl || '');

  const isGuest = !accessCode || !currentAccountId || currentAccountId === 'guest';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setJsonFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleSave = async () => {
    if (isGuest) {
        setError("Account Required: You must activate an Access Code to securely store Drive credentials.");
        return;
    }

    if (inputType === 'upload' && !jsonFile) {
        setError("Please upload the Service Account JSON file.");
        return;
    }
    if (inputType === 'paste' && !jsonText.trim()) {
        setError("Please paste the JSON content.");
        return;
    }

    if (!confirmed) {
        setError("Please confirm you have configured the permissions as described in the guide.");
        return;
    }

    setIsProcessing(true);
    setError(null);

    try {
        let textContent = '';
        
        if (inputType === 'upload' && jsonFile) {
            textContent = await jsonFile.text();
        } else {
            textContent = jsonText;
        }

        let json;
        try {
            json = JSON.parse(textContent);
        } catch (e) {
            throw new Error("Invalid JSON format. Please check your file or pasted text.");
        }

        if (!json.client_email || !json.private_key || !json.project_id) {
            throw new Error("Invalid Service Account JSON. Missing required fields.");
        }

        const config: DriveConfig = {
            clientEmail: json.client_email,
            privateKey: json.private_key,
            projectId: json.project_id,
            enabled: true,
            connectedAt: Date.now()
        };

        onConfigSaved(config);
        setIsReconfiguring(false);
        setJsonFile(null);
        setJsonText('');
        setConfirmed(false);

    } catch (err: any) {
        setError(err.message || "Failed to save configuration.");
    } finally {
        setIsProcessing(false);
    }
  };

  const isConnected = currentConfig?.enabled && !isReconfiguring;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto pb-20"
    >
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Integrations</h2>
        <p className="text-slate-500 mt-2 font-medium">Connect external services to enhance your workflow.</p>
      </div>

      {/* Webhook Quick Connect Hero Card */}
      <div className="mb-8 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
              <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Webhook URL</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium transition-colors">Send campaign results automatically.</p>
              </div>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider transition-colors">Beta</span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
              <input 
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="flex-1 bg-white dark:bg-slate-900/50 text-sm font-medium text-slate-900 dark:text-white tracking-tight focus:outline-none border border-slate-200 dark:border-white/10 focus:border-indigo-500 dark:focus:border-indigo-500 rounded-xl p-4 transition-colors"
                  placeholder="https://hooks.zapier.com/..."
              />
              {hasWebhookChanges && (
                  <button 
                      onClick={handleSaveWebhook}
                      disabled={isSavingWebhook}
                      className="px-8 py-4 bg-indigo-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shrink-0 shadow-sm"
                  >
                      <Save className="w-4 h-4" />
                      {isSavingWebhook ? 'Saving...' : 'Save Webhook'}
                  </button>
              )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-4 transition-colors">
              Automatically send campaign results (JSON) to this URL when a batch finishes. Works great with Zapier or Make.com.
          </p>
      </div>

      <div className="flex flex-col lg:flex-row bg-transparent rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden min-h-[600px] transition-colors">
        
        {/* Mobile Tab Header */}
        <div className="lg:hidden flex border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 shrink-0 transition-colors">
             <button 
                onClick={() => setMobileTab('guide')}
                className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-all ${mobileTab === 'guide' ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white bg-transparent' : 'text-slate-500 dark:text-slate-400'}`}
             >
                 Setup Guide
             </button>
             <button 
                onClick={() => setMobileTab('config')}
                className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-all ${mobileTab === 'config' ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white bg-transparent' : 'text-slate-500 dark:text-slate-400'}`}
             >
                 Configuration
             </button>
        </div>

        {/* Left: Guide (Scrollable) */}
        <div className={`${mobileTab === 'guide' ? 'block' : 'hidden'} lg:block lg:w-1/2 p-8 lg:p-12 bg-slate-50 dark:bg-white/5 border-r border-slate-200 dark:border-white/10 overflow-y-auto custom-scrollbar h-[600px] lg:h-auto transition-colors`}>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-4 transition-colors">
                <span className="p-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm transition-colors"><FileJson className="w-5 h-5" /></span> 
                Setup Guide
            </h3>
            <div className="pb-8 text-slate-600 dark:text-slate-400 transition-colors">
                <DriveGuide />
            </div>
        </div>

        {/* Right: Interaction Area */}
        <div className={`${mobileTab === 'config' ? 'flex' : 'hidden'} lg:flex lg:w-1/2 p-8 lg:p-12 flex-col h-[600px] lg:h-auto overflow-y-auto custom-scrollbar bg-transparent`}>
            <div className="flex justify-between items-start mb-10 flex-shrink-0">
                <div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors">Drive Configuration</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium transition-colors">Configure credentials to unlock folder imports.</p>
                </div>
            </div>

            <div className="flex-grow flex flex-col justify-center max-w-lg mx-auto w-full">
                
                {/* STATE: CONNECTED */}
                {isConnected && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-10 text-center mb-8 shadow-sm">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h4 className="text-slate-900 font-bold text-xl mb-2 tracking-tight">Connection Active</h4>
                        <p className="text-sm text-slate-600 mb-8 font-mono bg-white border border-slate-200 p-4 rounded-xl break-all shadow-sm">
                            {currentConfig?.clientEmail}
                        </p>
                        
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={() => setIsReconfiguring(true)}
                                className="w-full py-3.5 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold rounded-xl transition-all border border-slate-200 shadow-sm uppercase tracking-wider"
                            >
                                Update Configuration
                            </button>
                            <button 
                                onClick={onDisconnect}
                                className="w-full py-3.5 text-rose-600 hover:bg-rose-50 text-xs font-bold rounded-xl transition-all uppercase tracking-wider"
                            >
                                Disconnect Drive
                            </button>
                        </div>
                    </div>
                )}

                {/* STATE: SETUP / RECONFIGURE */}
                {!isConnected && (
                    <div className="space-y-8">
                        {isReconfiguring && (
                            <button 
                            onClick={() => setIsReconfiguring(false)}
                            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 text-xs mb-6 font-bold uppercase tracking-wider transition-all"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Back to Connected Status
                            </button>
                        )}

                        <div className="flex gap-6 border-b border-slate-200 mb-6">
                            <button 
                                onClick={() => { setInputType('upload'); setError(null); }}
                                className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${inputType === 'upload' ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-900'}`}
                            >
                                Upload JSON File
                            </button>
                            <button 
                                onClick={() => { setInputType('paste'); setError(null); }}
                                className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${inputType === 'paste' ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-900'}`}
                            >
                                Paste Credentials
                            </button>
                        </div>

                        <div className="space-y-6">
                            {inputType === 'upload' ? (
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300 group
                                        ${jsonFile ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 bg-slate-50/50 dark:bg-slate-800/50'}`}
                                >
                                    <input 
                                        type="file" 
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        accept=".json"
                                        className="hidden"
                                    />
                                    {jsonFile ? (
                                        <div className="flex flex-col items-center justify-center gap-3 text-emerald-600 dark:text-emerald-400">
                                            <CheckCircle2 className="w-10 h-10" />
                                            <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">{jsonFile.name}</span>
                                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Ready to verify</span>
                                        </div>
                                    ) : (
                                        <div className="text-slate-500 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all">
                                            <Upload className="w-10 h-10 mx-auto mb-4 opacity-50 group-hover:opacity-100 transition-all" />
                                            <p className="text-xs font-bold uppercase tracking-wider">Click to upload .json file</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <textarea
                                    value={jsonText}
                                    onChange={(e) => setJsonText(e.target.value)}
                                    placeholder={`{
  "type": "service_account",
  "project_id": "...",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\\n...",
  "client_email": "...",
  ...
}`}
                                    className="w-full h-48 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 text-xs font-mono text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400 dark:placeholder-slate-600 resize-none custom-scrollbar shadow-sm"
                                />
                            )}
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                            <label className="flex items-start gap-4 cursor-pointer group">
                                <div className="relative flex items-center mt-0.5">
                                    <input 
                                        type="checkbox" 
                                        checked={confirmed}
                                        onChange={(e) => setConfirmed(e.target.checked)}
                                        className="w-4 h-4 text-indigo-600 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 rounded focus:ring-indigo-500 focus:ring-offset-0 transition-all cursor-pointer"
                                    />
                                </div>
                                <span className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                                    I confirm that I have enabled the <strong className="text-slate-900 dark:text-white">Drive Service</strong> in my project and shared the target folder with the service account email.
                                </span>
                            </label>
                        </div>

                        {error && (
                            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                                <span className="text-rose-700 text-sm font-medium leading-relaxed">{error}</span>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4">
                            <button 
                                onClick={handleSave}
                                disabled={isProcessing || (!jsonFile && !jsonText && inputType === 'paste')}
                                className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
                            >
                                {isProcessing ? (
                                    <>
                                        <RefreshCw className="animate-spin h-4 w-4" />
                                        Verifying...
                                    </>
                                ) : 'Save & Enable Drive'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Webhook Configuration removed from here */}

            </div>
        </div>
      </div>
    </motion.div>
  );
};

export default IntegrationsPage;
