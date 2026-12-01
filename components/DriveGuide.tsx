
import React from 'react';
import { AlertCircle } from 'lucide-react';

const DriveGuide: React.FC = () => {
    return (
        <div className="text-slate-700 dark:text-slate-300 space-y-10 text-sm leading-relaxed overflow-y-auto max-h-[60vh] pr-4 custom-scrollbar">
            
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 p-6 rounded-2xl flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-slate-500 dark:text-slate-400 flex-shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-slate-900 dark:text-white font-bold mb-2 tracking-tight">Configuration Required</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        To import folders from your Google Drive, you must authorize a Service Account to view your files. This follows standard secure delegation protocols.
                    </p>
                </div>
            </div>

            <div>
                <h4 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] mb-8">PART A — Cloud Console Setup</h4>
                <div className="space-y-10 pl-2">
                    
                    <div className="border-l border-slate-200 dark:border-slate-700 pl-8 relative group">
                        <div className="absolute -left-[4.5px] top-0 w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-slate-900 dark:group-hover:bg-white transition-colors shadow-[0_0_10px_rgba(0,0,0,0.1)] dark:shadow-none"></div>
                        <strong className="text-slate-900 dark:text-white block mb-3 text-[11px] font-bold uppercase tracking-widest">STEP 1 — Create Project</strong>
                        <ol className="list-decimal pl-5 space-y-2 text-slate-600 dark:text-slate-300 font-medium">
                            <li>Go to your Google Cloud Console</li>
                            <li>Create a new project (e.g. "Philono Drive Tool")</li>
                        </ol>
                    </div>

                    <div className="border-l border-slate-200 dark:border-slate-700 pl-8 relative group">
                        <div className="absolute -left-[4.5px] top-0 w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-slate-900 dark:group-hover:bg-white transition-colors shadow-[0_0_10px_rgba(0,0,0,0.1)] dark:shadow-none"></div>
                        <strong className="text-slate-900 dark:text-white block mb-3 text-[11px] font-bold uppercase tracking-widest">STEP 2 — Enable Drive Service</strong>
                        <ol className="list-decimal pl-5 space-y-2 text-slate-600 dark:text-slate-300 font-medium">
                            <li>Navigate to <strong className="dark:text-slate-200">APIs & Services → Library</strong></li>
                            <li>Search for <strong className="dark:text-slate-200">"Google Drive API"</strong></li>
                            <li>Click <strong className="dark:text-slate-200">Enable</strong> to allow programmatic access</li>
                        </ol>
                    </div>

                    <div className="border-l border-slate-200 dark:border-slate-700 pl-8 relative group">
                        <div className="absolute -left-[4.5px] top-0 w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-slate-900 dark:group-hover:bg-white transition-colors shadow-[0_0_10px_rgba(0,0,0,0.1)] dark:shadow-none"></div>
                        <strong className="text-slate-900 dark:text-white block mb-3 text-[11px] font-bold uppercase tracking-widest">STEP 3 — Create Service Identity</strong>
                        <ol className="list-decimal pl-5 space-y-2 text-slate-600 dark:text-slate-300 font-medium">
                            <li>Go to <strong className="dark:text-slate-200">Credentials</strong></li>
                            <li>Create a <strong className="dark:text-slate-200">Service Account</strong></li>
                            <li>Name it (e.g. "reader-bot")</li>
                        </ol>
                    </div>

                    <div className="border-l border-slate-200 dark:border-slate-700 pl-8 relative group">
                        <div className="absolute -left-[4.5px] top-0 w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-slate-900 dark:group-hover:bg-white transition-colors shadow-[0_0_10px_rgba(0,0,0,0.1)] dark:shadow-none"></div>
                        <strong className="text-slate-900 dark:text-white block mb-3 text-[11px] font-bold uppercase tracking-widest">STEP 4 — Generate Key File</strong>
                        <ol className="list-decimal pl-5 space-y-2 text-slate-600 dark:text-slate-300 font-medium">
                            <li>Select the Service Account</li>
                            <li>Go to <strong className="dark:text-slate-200">Keys</strong> tab</li>
                            <li>Create new <strong className="dark:text-slate-200">JSON</strong> key and download it</li>
                        </ol>
                    </div>

                    <div className="border-l border-slate-200 dark:border-slate-700 pl-8 relative group">
                        <div className="absolute -left-[4.5px] top-0 w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 group-hover:bg-slate-900 dark:group-hover:bg-white transition-colors shadow-[0_0_10px_rgba(0,0,0,0.1)] dark:shadow-none"></div>
                        <strong className="text-slate-900 dark:text-white block mb-3 text-[11px] font-bold uppercase tracking-widest">STEP 5 — Share Folder Access</strong>
                        <ol className="list-decimal pl-5 space-y-2 text-slate-600 dark:text-slate-300 font-medium">
                            <li>Copy the service account email (ends in <code className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">...gserviceaccount.com</code>)</li>
                            <li>Go to your target Drive folder</li>
                            <li>Share the folder with this email as <strong className="dark:text-slate-200">Viewer</strong></li>
                        </ol>
                    </div>
                </div>
            </div>

            <div className="pt-8 border-t border-slate-200 dark:border-slate-700">
                <h4 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] mb-4">PART B — Link Credentials</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                    Upload the JSON file to securely save the configuration to your local profile.
                </p>
            </div>
        </div>
    );
};

export default DriveGuide;
