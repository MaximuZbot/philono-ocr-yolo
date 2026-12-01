import React, { useCallback, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { motion } from 'motion/react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    if (files.length > 0) {
      onFilesSelected(files);
    }
  }, [onFilesSelected, disabled]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      onFilesSelected(files);
    }
    e.target.value = '';
  }, [onFilesSelected, disabled]);

  return (
    <div className="relative group h-full">
      <motion.div 
        className={`relative h-full border border-slate-200 dark:border-white/10 rounded-[32px] p-12 flex flex-col items-center justify-center text-center transition-all cursor-pointer z-10 bg-white/50 dark:bg-black/20 backdrop-blur-xl shadow-xl shadow-black/5 dark:shadow-black/20 ${
          isDragging 
            ? 'bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/20 scale-[0.99]' 
            : 'hover:border-slate-300 dark:hover:border-white/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && document.getElementById('file-upload')?.click()}
        whileHover={!disabled ? { y: -4 } : {}}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        <motion.div 
          className="w-24 h-24 bg-slate-100 dark:bg-white/5 rounded-[24px] flex items-center justify-center shadow-xl shadow-black/5 dark:shadow-black/50 mb-8 border border-slate-200 dark:border-white/10 relative transition-colors"
          animate={isDragging ? { scale: 1.05, y: -10 } : { scale: 1, y: 0 }}
        >
          <UploadCloud className={`w-10 h-10 ${isDragging ? 'text-slate-900 dark:text-white' : 'text-slate-400'} transition-colors`} />
        </motion.div>

        <div className="space-y-4">
          <h3 className="text-3xl font-serif italic tracking-tight text-slate-900 dark:text-white transition-colors">Upload Assets</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[280px] mx-auto leading-relaxed font-medium transition-colors">
            Drag & drop Instagram Reels screenshots here, or <span className="text-slate-900 dark:text-white font-bold underline underline-offset-4 transition-colors">browse files</span>
          </p>
        </div>

        <div className="mt-12 flex items-center gap-6 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] transition-colors">
          <div className="h-px w-12 bg-slate-200 dark:bg-white/10 transition-colors" />
          <span>JPG • PNG</span>
          <div className="h-px w-12 bg-slate-200 dark:bg-white/10 transition-colors" />
        </div>

        <input 
          id="file-upload" 
          type="file" 
          multiple 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileInput}
          disabled={disabled}
        />
      </motion.div>
    </div>
  );
};

export default FileUpload;
