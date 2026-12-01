import React, { useState } from 'react';
import { Link, HardDrive, ArrowRight, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DriveConfig } from '../types';
import { isGoogleDriveFolderUrl } from '../services/driveService';

interface LinkImportPanelProps {
  onImportLinks: (links: string[]) => void;
  disabled?: boolean;
  driveConfig: DriveConfig | null;
  onConfigureDrive: () => void;
}

const LinkImportPanel: React.FC<LinkImportPanelProps> = ({ onImportLinks, disabled, driveConfig, onConfigureDrive }) => {
  const [inputText, setInputText] = useState('');
  const [showDriveWarning, setShowDriveWarning] = useState(false);

  const handleProcess = () => {
    if (!inputText.trim() || disabled) return;

    const links = inputText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Check if any link is a Google Drive folder
    const hasDriveFolder = links.some(link => isGoogleDriveFolderUrl(link));
    
    if (hasDriveFolder && !driveConfig?.enabled) {
        setShowDriveWarning(true);
        return;
    }

    onImportLinks(links);
    setInputText('');
    setShowDriveWarning(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass-panel p-8 flex flex-col h-full relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div>
          <h3 className="text-xl font-serif italic tracking-tight text-slate-900">Import Links</h3>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">Direct URLs or Drive folders</p>
        </div>
        <div className="flex gap-3">
          <div className="p-2.5 bg-slate-100 rounded-2xl border border-slate-200">
            <Link className="w-4 h-4 text-slate-400" />
          </div>
          <div className="p-2.5 bg-slate-100 rounded-2xl border border-slate-200">
            <HardDrive className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>

      <textarea 
        className="flex-1 min-h-[160px] w-full rounded-[24px] border border-slate-200 bg-white/40 text-sm focus:ring-0 focus:border-slate-300 placeholder:text-slate-400 p-6 resize-none transition-all relative z-10 text-slate-900 font-medium leading-relaxed"
        placeholder="Paste Instagram links or Drive URLs here... (one per line)"
        value={inputText}
        onChange={(e) => {
            setInputText(e.target.value);
            if (showDriveWarning) setShowDriveWarning(false);
        }}
        disabled={disabled}
      />

      <AnimatePresence>
        {showDriveWarning && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-6 p-5 bg-amber-500/10 border border-amber-500/20 rounded-[24px] flex items-start gap-4 relative z-10"
            >
                <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                    <p className="text-xs text-amber-400 font-bold uppercase tracking-widest">Configuration Required</p>
                    <p className="text-[10px] text-amber-400/70 mt-1.5 leading-relaxed font-medium">Google Drive folder links require integration setup.</p>
                    <button 
                        onClick={onConfigureDrive}
                        className="mt-4 text-[10px] font-bold bg-amber-400 text-black px-5 py-2 rounded-full hover:bg-amber-300 transition-all uppercase tracking-widest"
                    >
                        Configure
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={handleProcess}
        disabled={disabled || !inputText.trim()}
        className="mt-8 w-full box-gradient-filled text-white hover:opacity-90 disabled:opacity-30 disabled:hover:opacity-30 text-[11px] font-bold uppercase tracking-[0.2em] py-4 rounded-full transition-all flex items-center justify-center gap-3 group relative z-10"
      >
        Process Links
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>
    </motion.div>
  );
};

export default LinkImportPanel;
