
import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import UploadZone from './components/FileUpload';
import ResultsTable from './components/ResultsTable';
import Sidebar from './components/Sidebar';
import AccountModal from './components/AccountModal';
import IntegrationsPage from './components/IntegrationsPage';
import SettingsPage from './components/SettingsPage';
import HowItWorks from './components/HowItWorks';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import CampaignReport from './components/CampaignReport';
import HistoryView from './components/HistoryView';
import AnalyzeReportView from './components/AnalyzeReportView';
import DriveImportBar from './components/DriveImportBar';
import ExportModal, { ExportFormat } from './components/ExportModal';
import ChatSupport from './components/ChatSupport';
import DoomGame from './components/DoomGame';
import { analyzeInstagramReel } from './services/geminiService';
import { logUsage } from './services/analyticsService';
import { 
    getStoredAccounts,
    saveAccount,
    deleteAccount,
    getActiveAccountId, 
    setActiveAccountId, 
    createGuestAccount, 
    getAccessCodeDetails, 
    incrementAccessCodeUsage, 
    incrementGuestUsage,
    getGuestUsage,
    saveDriveConfigToAccount,
    removeDriveConfigFromAccount,
    GUEST_LIMIT
} from './services/accountService';
import { extractDriveId, listFolderFiles, downloadDriveFile } from './services/driveService';
import { AnalysisResult, AccountProfile, AccessCodeData, DriveConfig } from './types';

const getConcurrencyConfig = (): { limit: number; mode: string } => {
  return { limit: 3, mode: 'Concurrent Stream (x3)' };
};

function App() {
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  
  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'account' | 'upgrade' | 'faq'>('account');
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'dashboard' | 'analytics' | 'integrations' | 'settings' | 'history' | 'analyze_report' | 'chat' | 'report' | 'doom'>('dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      
      if (hash === '#analyze') setViewMode('analyze_report');
      else if (hash === '#history') setViewMode('history');
      else if (hash === '#analytics') setViewMode('analytics');
      else if (hash === '#integrations') setViewMode('integrations');
      else if (hash === '#settings') setViewMode('settings');
      else if (hash === '#chat') setViewMode('chat');
      else if (hash === '#report') setViewMode('report');
      else if (hash === '#doom') setViewMode('doom');
      else if (hash === '' || hash === '#dashboard') setViewMode('dashboard');
    };
    
    window.addEventListener('hashchange', handleHashChange);
    // Initial sync
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSetViewMode = (mode: typeof viewMode) => {
    window.location.hash = mode === 'dashboard' ? '' : `#${mode === 'analyze_report' ? 'analyze' : mode}`;
  };

  // Account State
  const [currentAccount, setCurrentAccount] = useState<AccountProfile | null>(null);
  const [accountDetails, setAccountDetails] = useState<AccessCodeData | null>(null);
  const [driveConfig, setDriveConfig] = useState<DriveConfig | null>(null);

  // Progress State
  const completedCount = results.filter(r => r.status === 'completed' || r.status === 'error').length;
  const totalCount = results.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // --- Account Logic ---

  const refreshAccountData = useCallback(async () => {
    try {
        const storedAccounts = await getStoredAccounts();
        
        const activeId = getActiveAccountId();
        let active = storedAccounts.find(a => a.id === activeId);

        if (!active) {
            // No active account found in DB, fallback to Guest
            active = createGuestAccount();
        }
        
        setCurrentAccount(active);
        setDriveConfig(active.driveConfig || null);

        if (active.accessCode) {
            try {
                const details = await getAccessCodeDetails(active.accessCode);
                if (details) {
                    setAccountDetails(details);
                    await saveAccount({
                        ...active,
                        cachedPlanName: details.planName,
                        cachedUsage: details.usage,
                        cachedLimit: details.limit,
                        role: details.role
                    });
                }
            } catch (e) {
                console.error("System connection issue", e);
                if (active.cachedPlanName) {
                    setAccountDetails({
                        code: active.accessCode,
                        planName: active.cachedPlanName,
                        usage: active.cachedUsage || 0,
                        limit: active.cachedLimit || 0,
                        isActive: active.status === 'active',
                        role: active.role || 'user'
                    });
                } else {
                    setAccountDetails(null);
                }
            }
        } else {
            setAccountDetails(null);
        }
    } catch (error) {
        console.error("Profile load error:", error);
    } finally {
        setIsAppLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAccountData();
  }, [refreshAccountData]);

  const handleLogout = async () => {
     if (currentAccount && currentAccount.id !== 'guest') {
         await deleteAccount(currentAccount.id);
     }
     setActiveAccountId('');
     window.location.reload();
  };

  const handleUpdateAccount = async (updatedAccount: AccountProfile) => {
      await saveAccount(updatedAccount);
      await refreshAccountData();
  };

  const handleDriveConfigSaved = async (config: DriveConfig) => {
      if (currentAccount && currentAccount.id !== 'guest') {
          await saveDriveConfigToAccount(currentAccount.id, config);
          await refreshAccountData();
      }
  };

  const handleDriveDisconnect = async () => {
      if (currentAccount && currentAccount.id !== 'guest') {
          await removeDriveConfigFromAccount(currentAccount.id);
          await refreshAccountData();
      }
  };

  // --- Processing Logic ---

  const checkQuota = useCallback((): boolean => {
    if (!currentAccount) return false;

    if (!currentAccount.accessCode) {
        const usage = getGuestUsage();
        if (usage >= GUEST_LIMIT) {
            setIsAccountModalOpen(true);
            return false;
        }
        return true;
    } else {
        if (accountDetails) {
            if (!accountDetails.isActive) {
                alert("Account is inactive.");
                return false;
            }
            // Do not block if usage >= limit for subscribed users.
            // Extra usage is tracked and billed automatically.
            return true;
        }
        return false; 
    }
  }, [currentAccount, accountDetails]);

  const consumeQuota = async () => {
      if (!currentAccount) return;
      if (!currentAccount.accessCode) {
          incrementGuestUsage();
      } else {
          await incrementAccessCodeUsage(currentAccount.accessCode);
          if (accountDetails) {
              setAccountDetails({ ...accountDetails, usage: accountDetails.usage + 1 });
          }
      }
  };

  // WORKER POOL IMPLEMENTATION
  const processQueue = async (filesToProcess: { file: File, index: number, id: string }[], config: { limit: number; mode: string }) => {
     const queue = [...filesToProcess];
     let processedCount = 0;
     let failedCount = 0;
     
     const runWorker = async () => {
        while (queue.length > 0) {
            const task = queue.shift();
            if (!task) break;

            const hasQuota = checkQuota();
            if (!hasQuota) {
                 setResults(prev => prev.map((r, idx) => (idx === task.index ? { ...r, status: 'blocked', error: 'Quota Limit Reached' } : r)));
                 failedCount++;
                 continue; // stop this task, pick next (which will also likely fail quota, effectively draining queue)
            }

            // Small delay to prevent rate-limit bursts
            await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));

            await consumeQuota();
            const success = await processFile(task.file, task.index, task.id);
            if (success) processedCount++;
            else failedCount++;
        }
     };

     const workers = Array(config.limit).fill(null).map(() => runWorker());
     await Promise.all(workers);
     
     // Trigger webhook if configured
     if (currentAccount?.webhookUrl && processedCount > 0) {
         try {
             // We need to wait a tick for state to update, or use the data we just got
             // Since we don't have the data here, we'll use a timeout to let React update the state
             setTimeout(async () => {
                 // Get the latest results that were just processed
                 // We use the functional form of setResults to get the absolute latest state
                 setResults(currentResults => {
                     const latestResults = currentResults.filter(r => filesToProcess.some(f => f.id === r.id) && r.status === 'completed');
                     
                     if (latestResults.length > 0) {
                         const payload = latestResults.map(r => ({
                             fileName: r.fileName,
                             sourceType: r.sourceType || 'upload',
                             fileLink: r.driveWebLink || r.sourceUrl || '',
                             username: r.data?.username || '',
                             views: r.data?.views_count || '0',
                             likes: r.data?.likes_count || '0',
                             comments: r.data?.comments_count || '0',
                             shares: r.data?.shares_count || '0',
                             saves: r.data?.saves_count || '0',
                             confidenceScore: r.data?.confidence_score || 0
                         }));

                         fetch(currentAccount.webhookUrl!, {
                             method: 'POST',
                             headers: {
                                 'Content-Type': 'application/json',
                             },
                             body: JSON.stringify({
                                 event: 'batch_completed',
                                 timestamp: new Date().toISOString(),
                                 account: currentAccount.displayName,
                                 results: payload
                             })
                         }).then(() => {
                             console.log('Webhook triggered successfully');
                         }).catch(error => {
                             console.error('Failed to trigger webhook:', error);
                         });
                     }
                     return currentResults;
                 });
             }, 1000);
         } catch (error) {
             console.error('Failed to trigger webhook:', error);
         }
     }
     
     return { processed: processedCount, failed: failedCount };
  };

  const processFile = async (file: File, index: number, id: string): Promise<boolean> => {
      setResults(prev => prev.map((r, i) => (i === index ? { ...r, status: 'processing' } : r)));
      try {
        const data = await analyzeInstagramReel(file, id);
        setResults(prev => prev.map((r, i) => (i === index ? { ...r, status: 'completed', data, processedBy: 'gemini' } : r)));
        return true;
      } catch (mainError) {
        console.warn(`Primary engine failed for ${file.name}.`, mainError);
        const errString = mainError instanceof Error ? mainError.message : "System Error";
        setResults(prev => prev.map((r, i) => (i === index ? { ...r, status: 'error', error: errString } : r)));
        return false;
      }
    };

  const handleFileSelect = useCallback(async (files: File[] | FileList | null) => {
    if (!files || files.length === 0) return;
    if (!checkQuota()) return;

    setIsProcessing(true);
    const config = getConcurrencyConfig();
    
    const startIdx = results.length;
    const newFiles: AnalysisResult[] = Array.from(files).map(file => {
        const id = crypto.randomUUID();
        return {
            id,
            fileName: file.name,
            file: file, // Store file for retry mechanism
            status: 'pending',
            previewUrl: URL.createObjectURL(file),
            sourceType: 'upload'
        };
    });

    setResults(prev => [...prev, ...newFiles]);

    const tasks = Array.from(files).map((file, index) => ({ 
        file, 
        index: startIdx + index,
        id: newFiles[index].id!
    }));
    
    const stats = await processQueue(tasks, config);

    // LOG USAGE (If authenticated)
    if (currentAccount?.accessCode) {
        await logUsage(
            currentAccount.accessCode, 
            currentAccount.displayName, 
            { uploaded: tasks.length, processed: stats.processed, failed: stats.failed }
        );
    }
    
    setIsProcessing(false);
  }, [results.length, checkQuota, currentAccount]);

  // NEW: Retry Logic for Failed Items
  const handleRetryErrors = useCallback(async () => {
    const failedItems = results
        .map((r, index) => ({ result: r, index }))
        .filter(item => item.result.status === 'error' && item.result.file);

    if (failedItems.length === 0) return;
    if (!checkQuota()) return;

    setIsProcessing(true);
    const config = getConcurrencyConfig();

    // Reset status to pending
    setResults(prev => prev.map(r => r.status === 'error' ? { ...r, status: 'pending', error: undefined } : r));

    const tasks = failedItems.map(item => ({
        file: item.result.file!,
        index: item.index,
        id: item.result.id!
    }));

    const stats = await processQueue(tasks, config);

    if (currentAccount?.accessCode) {
        await logUsage(
            currentAccount.accessCode, 
            currentAccount.displayName, 
            { uploaded: tasks.length, processed: stats.processed, failed: stats.failed }
        );
    }

    setIsProcessing(false);
  }, [results, checkQuota, currentAccount]);

  // NEW: Clear Session
  const handleClearResults = useCallback(() => {
      // Revoke URLs to prevent memory leaks
      results.forEach(r => {
          if (r.previewUrl) URL.revokeObjectURL(r.previewUrl);
      });
      setResults([]);
  }, [results]);

  const handleUrlImport = useCallback(async (url: string) => {
    if (!checkQuota()) return;

    setIsProcessing(true);
    
    const startIdx = results.length;
    let currentIdx = startIdx;
    
    const filesToProcess: { file: File, index: number, id: string }[] = [];

    const driveInfo = extractDriveId(url);
    
    if (driveInfo && driveInfo.isFolder) {
        if (!driveConfig?.enabled) {
            alert("Please configure Google Drive in Settings first.");
            setIsProcessing(false);
            return;
        }

        try {
            const folderFiles = await listFolderFiles(driveInfo.id, driveConfig);
            
            const folderResults: AnalysisResult[] = folderFiles.map(f => ({
                id: crypto.randomUUID(),
                fileName: f.name,
                status: 'pending',
                sourceUrl: f.webViewLink,
                sourceType: 'drive_folder',
                driveWebLink: f.webViewLink
            }));
            
            setResults(prev => [...prev, ...folderResults]);

            await Promise.all(folderFiles.map(async (f, i) => {
                const idx = currentIdx + i;
                const resultId = folderResults[i].id!;

                setResults(prev => prev.map((r, index) => index === idx ? { ...r, status: 'processing' } : r));

                try {
                    const blob = await downloadDriveFile(f.id, driveConfig);
                    const file = new File([blob], f.name, { type: f.mimeType });
                    
                    setResults(prev => prev.map((r, index) => index === idx ? { 
                        ...r, 
                        status: 'pending', 
                        previewUrl: URL.createObjectURL(file),
                        file: file // Store file for retry
                    } : r));

                    filesToProcess.push({ file, index: idx, id: resultId });
                } catch (e) {
                    setResults(prev => prev.map((r, index) => index === idx ? { ...r, status: 'error', error: "Download Failed" } : r));
                }
            }));

            currentIdx += folderFiles.length;

        } catch (e) {
            console.error(e);
            alert("Failed to access Folder. Check permissions.");
        }

    } else {
        alert("Please provide a valid Google Drive folder link.");
        setIsProcessing(false);
        return;
    }

    setTimeout(async () => {
        if (filesToProcess.length > 0) {
            filesToProcess.sort((a, b) => a.index - b.index);
            const config = getConcurrencyConfig();
            
            const stats = await processQueue(filesToProcess, config);
            
            if (currentAccount?.accessCode) {
                await logUsage(
                    currentAccount.accessCode, 
                    currentAccount.displayName, 
                    { uploaded: filesToProcess.length, processed: stats.processed, failed: stats.failed }
                );
            }

            setIsProcessing(false);
        } else {
            setIsProcessing(false);
        }
    }, 2000);

  }, [results.length, checkQuota, driveConfig, currentAccount]);

  const handleExport = useCallback((format: ExportFormat, selectedFields: string[]) => {
    if (results.length === 0) return;

    const fieldMap: Record<string, { label: string, getValue: (result: AnalysisResult, data: any, engagement: number, er: string) => string }> = {
      fileName: { label: 'File Name', getValue: (r) => r.fileName },
      sourceType: { label: 'Source Type', getValue: (r) => r.sourceType || 'upload' },
      fileLink: { label: 'File Link', getValue: (r) => r.driveWebLink || r.sourceUrl || '' },
      username: { label: 'Username', getValue: (r, d) => {
        let username = d.username || '';
        if (username.includes('...')) {
            const parts = r.fileName.split('-');
            if (parts.length > 1) {
                username = parts[0].trim();
            }
        }
        return username;
      }},
      views: { label: 'Views', getValue: (_r, d) => d.views_count || '' },
      engagement: { label: 'Engagement', getValue: (_r, _d, e) => e.toString() },
      engagementRate: { label: 'Engagement Rate %', getValue: (_r, _d, _e, er) => format === 'sheets' ? er.replace('.', ',') : er },
      likes: { label: 'Likes', getValue: (_r, d) => d.likes_count || '' },
      comments: { label: 'Comments', getValue: (_r, d) => d.comments_count || '' },
      reposts: { label: 'Reposts', getValue: (_r, d) => d.reposts_count || '' },
      shares: { label: 'Shares', getValue: (_r, d) => d.shares_count || '' },
      saves: { label: 'Saves', getValue: (_r, d) => d.saves_count || '' },
      confidenceScore: { label: 'Confidence Score', getValue: (_r, d) => d.confidence_score !== undefined && d.confidence_score !== null ? d.confidence_score.toString() : '' }
    };

    const headers = selectedFields.map(fieldId => fieldMap[fieldId].label);
    
    const rows = results.filter(result => result.status === 'completed' && result.data).map(result => {
        const data = result.data!;
        
        const safeParse = (val: string | null | undefined): number => {
            if (!val) return 0;
            const parsed = parseFloat(val.replace(/,/g, ''));
            return isNaN(parsed) ? 0 : parsed;
        };

        const views = safeParse(data.views_count);
        const likes = safeParse(data.likes_count);
        const comments = safeParse(data.comments_count);
        const reposts = safeParse(data.reposts_count);
        const shares = safeParse(data.shares_count);
        const saves = safeParse(data.saves_count);
        
        const engagement = likes + comments + reposts + shares + saves;
        let er = '0';
        if (views > 0) {
             er = ((engagement / views) * 100).toFixed(2);
        }

        return selectedFields.map(fieldId => fieldMap[fieldId].getValue(result, data, engagement, er));
    });

    if (format === 'csv') {
        const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
        const csvRows = [headers.join(',')];
        rows.forEach(row => {
            csvRows.push(row.map(escape).join(','));
        });
        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'philono_analysis.csv');
        link.click();
    } else if (format === 'json') {
        const jsonObjects = rows.map(row => {
            const obj: Record<string, string> = {};
            headers.forEach((header, index) => {
                obj[header] = row[index];
            });
            return obj;
        });
        const jsonString = JSON.stringify(jsonObjects, null, 2);
        navigator.clipboard.writeText(jsonString).then(() => {
            setCopyFeedback("JSON copied to clipboard!");
            setTimeout(() => setCopyFeedback(null), 3000);
        }).catch(err => {
            console.error('Failed to copy JSON: ', err);
            setCopyFeedback("Failed to copy JSON.");
            setTimeout(() => setCopyFeedback(null), 3000);
        });
    } else {
        const tsvString = [headers.join('\t'), ...rows.map(row => row.join('\t'))].join('\n');
        navigator.clipboard.writeText(tsvString).then(() => {
            setCopyFeedback("Copied to clipboard! Paste into Google Sheets.");
            setTimeout(() => setCopyFeedback(null), 3000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            setCopyFeedback("Failed to copy.");
            setTimeout(() => setCopyFeedback(null), 3000);
        });
    }
  }, [results]);

  useEffect(() => {
    return () => {
      results.forEach(result => {
        if (result.previewUrl) URL.revokeObjectURL(result.previewUrl);
      });
    };
  }, [results]);

  if (isAppLoading) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-transparent">
              <div className="flex flex-col items-center">
                  <div className="relative w-12 h-12 animate-[spin_1.5s_linear_infinite]">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-slate-900 dark:bg-white rounded-full"></div>
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-slate-900 dark:bg-white rounded-full"></div>
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-slate-900 dark:bg-white rounded-full"></div>
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-slate-900 dark:bg-white rounded-full"></div>
                  </div>
                  <p className="mt-6 text-slate-500 text-sm font-medium animate-pulse">Initializing Workspace...</p>
              </div>
          </div>
      );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 font-sans transition-colors">
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header 
            onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            isProcessing={isProcessing} 
            progress={{ total: totalCount, completed: completedCount, percent: progressPercent }}
            title={viewMode === 'dashboard' ? 'Workspace' : viewMode === 'analytics' ? 'Analytics' : viewMode === 'integrations' ? 'Integrations' : viewMode === 'history' ? 'History' : viewMode === 'chat' ? 'Chat Support' : viewMode === 'doom' ? 'Doom Mode 👾' : 'Settings'}
            onUpgradeClick={() => {
              setSettingsInitialTab('upgrade');
              handleSetViewMode('settings');
            }}
            theme={theme}
            toggleTheme={toggleTheme}
            currentAccessCode={currentAccount?.accessCode || undefined}
            onNavigate={(view) => handleSetViewMode(view as any)}
            isGuest={!currentAccount?.accessCode}
            guestUsage={getGuestUsage()}
            guestLimit={GUEST_LIMIT}
            planName={accountDetails?.planName}
        />
        
        <div className="flex-1 overflow-hidden p-2 sm:p-4">
          <div className="h-full overflow-y-auto bg-white dark:bg-[#161920] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm custom-scrollbar p-4 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {viewMode === 'analyze_report' ? (
                    <AnalyzeReportView />
                ) : viewMode === 'report' ? (
                    <CampaignReport />
                ) : viewMode === 'history' ? (
                    <HistoryView results={results} />
                ) : viewMode === 'doom' ? (
                    <DoomGame />
                ) : viewMode === 'chat' ? (
                    <ChatSupport 
                        currentAccessCode={currentAccount?.accessCode || ''} 
                        isAdmin={accountDetails?.role === 'admin'} 
                        planName={accountDetails?.planName} 
                        isGuest={!currentAccount?.accessCode} 
                        userAvatarId={currentAccount?.avatarId}
                    />
                ) : viewMode === 'analytics' && accountDetails ? (
                    <AnalyticsDashboard accountDetails={accountDetails} />
                ) : viewMode === 'integrations' ? (
                    <IntegrationsPage 
                      accessCode={currentAccount?.accessCode || ''}
                      currentAccountId={currentAccount?.id || ''}
                      onConfigSaved={handleDriveConfigSaved}
                      currentConfig={driveConfig}
                      onDisconnect={handleDriveDisconnect}
                      currentAccount={currentAccount}
                      onUpdateAccount={handleUpdateAccount}
                    />
                ) : viewMode === 'settings' ? (
                    <SettingsPage 
                      currentAccount={currentAccount}
                      accountDetails={accountDetails}
                      initialTab={settingsInitialTab}
                      onLogout={handleLogout}
                      onUpdateAccount={handleUpdateAccount}
                    />
                ) : (
                    <>
                            <div className="flex flex-col gap-4">
                                <UploadZone 
                                    onFilesSelected={handleFileSelect} 
                                    disabled={isProcessing} 
                                />
                                <DriveImportBar 
                                    onImport={handleUrlImport}
                                    disabled={isProcessing}
                                />
                                {isProcessing && (
                                    <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm animate-fade-in transition-colors">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm font-bold text-slate-900 dark:text-white transition-colors">Processing Files...</span>
                                            <span className="text-sm font-bold text-slate-500 dark:text-slate-400 transition-colors">{completedCount} / {totalCount}</span>
                                        </div>
                                        <div className="w-full bg-slate-200 dark:bg-white/10 rounded-full h-2.5 overflow-hidden transition-colors">
                                            <div 
                                                className="bg-indigo-500 h-2.5 rounded-full transition-all duration-300 ease-out" 
                                                style={{ width: `${progressPercent}%` }}
                                            ></div>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center transition-colors">Please keep this window open while we analyze your content.</p>
                                    </div>
                                )}
                            </div>

                        {results.length === 0 && <HowItWorks />}

                        {results.length > 0 && (
                            <div className="animate-fade-in-up">
                                <ResultsTable 
                                    results={results} 
                                    onClear={handleClearResults}
                                    onExportClick={() => setIsExportModalOpen(true)}
                                    onRetryFailed={handleRetryErrors}
                                    isProcessing={isProcessing}
                                />
                                {copyFeedback && (
                                    <div className="fixed bottom-4 right-4 bg-slate-800 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium animate-fade-in-up z-50">
                                        {copyFeedback}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
          </div>
        </div>
      </main>

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        currentAccount={currentAccount}
        accountDetails={accountDetails}
        onAddAccount={() => { setIsSidebarOpen(false); setIsAccountModalOpen(true); }}
        driveConfig={driveConfig}
        onConfigureDrive={() => { setIsSidebarOpen(false); handleSetViewMode('integrations'); }}
        onShowAnalytics={() => { handleSetViewMode('analytics'); setIsSidebarOpen(false); }}
        onOpenSettings={() => {
          setSettingsInitialTab('account');
          handleSetViewMode('settings');
          setIsSidebarOpen(false);
        }}
        viewMode={viewMode}
        setViewMode={handleSetViewMode}
      />

      <AccountModal 
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onAccountCreated={async (acc) => {
            await saveAccount(acc);
            await refreshAccountData();
        }}
      />

      <ExportModal 
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={handleExport}
      />
    </div>
  );
}

export default App;
