import React, { useState } from 'react';
import { MousePointerClick, Zap, Layout, ChevronDown, ChevronUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const HowItWorks: React.FC = () => {
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const steps = [
    {
      id: 1,
      title: "Upload Assets",
      description: "Drop your Instagram screenshots directly. No login required. We support Reels, Posts, and Profile views.",
      icon: MousePointerClick,
      image: "https://firebasestorage.googleapis.com/v0/b/philono-94366.firebasestorage.app/o/philono%2Fguide%2Fstep-02-upload.png?alt=media&token=6252a28e-f2e1-4616-8e09-e76aa9ebb6f0",
      color: "bg-blue-500",
      delay: 0.1
    },
    {
      id: 2,
      title: "AI Extraction",
      description: "Our engine identifies visual icons and extracts likes, views, comments, and shares with high precision.",
      icon: Zap,
      image: "https://firebasestorage.googleapis.com/v0/b/philono-94366.firebasestorage.app/o/philono%2Fguide%2Fstep-03-analysis.png?alt=media&token=d1f2953e-3d97-4a48-8d61-3dd2ba5cb80c",
      color: "bg-indigo-500",
      delay: 0.2
    },
    {
      id: 3,
      title: "Structured Data",
      description: "View results in a clean dashboard. Export to CSV or copy directly to Google Sheets for your reports.",
      icon: Layout,
      image: "https://firebasestorage.googleapis.com/v0/b/philono-94366.firebasestorage.app/o/philono%2Fguide%2Fstep-04-results.png?alt=media&token=250bede7-532c-4d38-8aa4-7be8b2c61cce",
      color: "bg-emerald-500",
      delay: 0.3
    }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto mt-16 mb-24 px-4">
      <div className="flex flex-col items-center text-center mb-16">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 border border-slate-200 dark:border-white/20 transition-colors"
        >
          <Zap className="w-3 h-3" />
          Quick Start Guide
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight transition-colors"
        >
          How Philono Works
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl text-lg transition-colors"
        >
          Three simple steps to transform your visual data into actionable insights.
        </motion.p>
      </div>

      <div className="flex flex-col gap-24">
        {steps.map((step) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center w-full"
          >
            {/* Text Header (Single Line / Minimal) */}
            <div className="text-center mb-8 max-w-3xl px-4">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400 font-bold mb-4 transition-colors">
                {step.id}
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight transition-colors">
                {step.title}
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 transition-colors">
                {step.description}
              </p>
            </div>

            {/* Massive Image Real Estate */}
            <div className="w-full bg-slate-50 dark:bg-black/20 rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden relative group transition-colors">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/5 dark:from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />
                <img 
                  src={step.image} 
                  alt={step.title}
                  className="w-full h-auto object-cover object-top transform group-hover:scale-[1.02] transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Screenshot Guidelines Accordion */}
      <div className="mt-24 w-full max-w-5xl mx-auto">
        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden transition-all duration-300 shadow-sm">
          <button 
            onClick={() => setIsGuideOpen(!isGuideOpen)}
            className="w-full px-6 py-6 sm:px-8 flex items-center justify-between bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Layout className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Screenshot Guidelines</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">Best practices for 95%+ extraction accuracy</p>
              </div>
            </div>
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full shrink-0 ml-4">
              {isGuideOpen ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
            </div>
          </button>
          
          <AnimatePresence>
            {isGuideOpen && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-6 sm:p-8 border-t border-slate-200 dark:border-white/10 flex flex-col md:flex-row gap-10 items-start">
                  {/* Left: Points */}
                  <div className="w-full md:w-7/12 space-y-8 py-2 text-left">
                    <div className="flex gap-4">
                      <div className="mt-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-1.5 rounded-full h-fit shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">1. Ensure Visibility</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">Make sure the likes and the views are already present in the image. If they cannot get it, if the background is a little bit white (the same color as the font, the icons, and the digits or numbers below it), it is going to mess up.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="mt-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-1.5 rounded-full h-fit shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">2. Prefer Darker Backgrounds</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">Always try to go for a darker background in the screenshots to ensure the white text and icons are clearly visible to the AI.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="mt-1 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 p-1.5 rounded-full h-fit shrink-0">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">3. Confidence Score</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">We have a confidence score where it determines the rate, the percentage of how confident we are to extract these metrics from the screenshot. It will be shown and it is 95% because that is the highest we can go for. Anything low below that or something like that, then there should be human intervention so it will be great.</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="mt-1 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 p-1.5 rounded-full h-fit shrink-0">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">4. File Naming Fallback</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">If the user name is not really visible, try to name the file with the username. It will be easier for us to extract the name when we can't find it from the screenshot.</p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Image */}
                  <div className="w-full md:w-5/12 shrink-0 flex justify-center md:justify-end">
                    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-md bg-slate-200 dark:bg-slate-800 flex items-center justify-center p-2 max-w-[300px]">
                      <img 
                        src="https://firebasestorage.googleapis.com/v0/b/philono-94366.firebasestorage.app/o/philono%2Fguide%2Fhowtotakess.jpeg?alt=media&token=1d058667-c018-4e74-b414-babbf90b89e6" 
                        alt="Screenshot Guide"
                        className="w-full h-auto object-contain max-h-[400px] rounded-xl"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-16 pt-8 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {[1,2,3,4].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-800 overflow-hidden flex items-center justify-center text-slate-400 dark:text-slate-500 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
            ))}
          </div>
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors">Trusted by 5+ agencies</p>
        </div>
        
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors">
          <span>Enterprise Ready</span>
          <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600 transition-colors" />
          <span>Secure Extraction</span>
          <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600 transition-colors" />
          <span>99.9% Uptime</span>
        </div>
      </motion.div>
    </div>
  );
};

export default HowItWorks;