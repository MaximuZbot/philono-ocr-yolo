
import React, { useState } from 'react';
import { extractDriveId } from '../services/driveService';

interface LinkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (urls: string[]) => void;
  onSetupDrive: () => void;
  isDriveEnabled: boolean;
}

const LinkImportModal: React.FC<LinkImportModalProps> = ({ isOpen, onClose, onImport, onSetupDrive, isDriveEnabled }) => {
  const [text, setText] = useState('');
  const [hasFolderError, setHasFolderError] = useState(false);

  if (!isOpen) return null;

  const handleImport = () => {
    setHasFolderError(false);
    const urls = text.split('\n').map(u => u.trim()).filter(u => u.length > 0);
    
    // Check for folders
    const folderLinks = urls.filter(url => {
        const info = extractDriveId(url);
        return info && info.isFolder;
    });

    if (folderLinks.length > 0 && !isDriveEnabled) {
        setHasFolderError(true);
        return;
    }

    onImport(urls);
    setText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-gray-900 border border-cyan-900/50 rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.15)] overflow-hidden">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-800 bg-gray-900/50">
          <h3 className="text-cyan-400 font-mono tracking-wider uppercase flex items-center gap-2">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
            Import from URL / Drive
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
            
            {hasFolderError ? (
                <div className="mb-4 bg-red-500/10 border border-red-500/20 p-4 rounded text-center animate-pulse">
                     <p className="text-red-400 font-bold mb-2">🔐 Google Drive Folder Access Locked</p>
                     <p className="text-gray-400 text-xs mb-3">
                         You pasted a folder link. Folder imports require a one-time Service Account setup to work securely.
                     </p>
                     <button 
                        onClick={() => { onClose(); onSetupDrive(); }}
                        className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider"
                     >
                         View Setup Guide
                     </button>
                </div>
            ) : (
                <div className="mb-4 text-xs text-gray-400 bg-gray-800/50 p-3 rounded border border-gray-700">
                    <p className="font-semibold text-yellow-500 mb-1">⚠️ Import Modes</p>
                    <ul className="list-disc pl-4 space-y-1 mt-1 text-gray-500">
                        <li><strong>Individual Files:</strong> Works immediately (Any public link).</li>
                        <li><strong>Folders:</strong> Requires <button onClick={() => { onClose(); onSetupDrive(); }} className="text-cyan-400 hover:underline">Drive Setup</button> to be enabled.</li>
                    </ul>
                </div>
            )}

          <textarea
            className="w-full h-48 bg-black/50 border border-gray-700 rounded-lg p-4 text-gray-200 font-mono text-xs focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 placeholder-gray-600 resize-none"
            placeholder={`Paste URLs here (one per line)...

Example File: https://drive.google.com/file/d/1abc.../view
Example Folder: https://drive.google.com/drive/folders/1xyz...`}
            value={text}
            onChange={(e) => { setText(e.target.value); setHasFolderError(false); }}
          ></textarea>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800 flex justify-end gap-3 bg-gray-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            CANCEL
          </button>
          <button
            onClick={handleImport}
            disabled={!text.trim()}
            className="px-6 py-2 bg-cyan-900/50 border border-cyan-500/50 text-cyan-400 text-sm font-medium rounded hover:bg-cyan-500 hover:text-white transition-all shadow-[0_0_10px_rgba(6,182,212,0.2)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            INITIATE SEQUENCE
          </button>
        </div>
      </div>
    </div>
  );
};

export default LinkImportModal;
