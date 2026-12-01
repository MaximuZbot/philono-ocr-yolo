import React, { useState, useRef } from 'react';
import { Cpu, Upload, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ModelUploaderProps {
  onModelLoaded: (buffer: ArrayBuffer) => void;
  isModelLoaded: boolean;
  modelError: string | null;
  isProcessing: boolean;
}

const ModelUploader: React.FC<ModelUploaderProps> = ({ onModelLoaded, isModelLoaded, modelError, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadModel(file);
    }
  };

  const loadModel = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result instanceof ArrayBuffer) {
        onModelLoaded(e.target.result);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith('.onnx')) {
      loadModel(file);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel p-8 flex flex-col h-full relative overflow-hidden group"
    >
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full -mr-20 -mb-20 blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity" />
      
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-100 rounded-2xl border border-slate-200 shadow-xl">
            <Cpu className="w-6 h-6 text-slate-400" />
          </div>
          <div>
            <h3 className="text-xl font-serif italic text-slate-900 tracking-tight">Local Engine</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Offline Fallback</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {isModelLoaded ? (
            <motion.span 
              key="active"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex items-center gap-2 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-4 py-2 rounded-full uppercase tracking-widest border border-emerald-400/20 shadow-[0_0_15px_rgba(52,211,153,0.1)]"
            >
              <ShieldCheck className="w-4 h-4" /> Active
            </motion.span>
          ) : (
            <motion.span 
              key="inactive"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-slate-100 px-4 py-2 rounded-full uppercase tracking-widest border border-slate-200"
            >
              Inactive
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <p className="text-sm text-slate-500 mb-8 leading-relaxed relative z-10 font-medium">
        Upload a local <span className="font-bold text-slate-900">.onnx</span> model to enable offline processing and fallback capabilities if the cloud engine fails.
      </p>

      <AnimatePresence>
        {modelError && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-4 relative z-10"
          >
            <AlertTriangle className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-rose-400 font-medium leading-relaxed">{modelError}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        className={`flex-1 border-2 border-dashed rounded-[32px] flex flex-col items-center justify-center p-8 text-center transition-all cursor-pointer relative z-10 ${
          isDragging 
            ? 'border-slate-400 bg-slate-100 scale-[0.98]' 
            : 'border-slate-200 bg-white/40 hover:border-slate-300 hover:bg-white/60'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        whileHover={{ y: -4 }}
      >
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center shadow-2xl border border-slate-200 mb-5 group-hover:scale-110 transition-transform">
          <Upload className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
          {isModelLoaded ? 'Replace .onnx model' : 'Click or drag .onnx file'}
        </p>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept=".onnx" 
          className="hidden" 
          disabled={isProcessing}
        />
      </motion.div>
    </motion.div>
  );
};

export default ModelUploader;
