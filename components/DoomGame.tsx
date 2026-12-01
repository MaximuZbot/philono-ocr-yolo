import React, { useEffect, useRef, useState } from 'react';
import { Gamepad2, Info, RefreshCw, ShieldAlert, AlertCircle, Cpu, Sliders } from 'lucide-react';

const DoomGame: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const singleDivRef = useRef<HTMLDivElement>(null);
  
  // Game Library Status
  const [libStatus, setLibStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [gameLoading, setGameLoading] = useState(true);
  const [restartKey, setRestartKey] = useState(0);

  // Easter Egg Modes
  const [renderMode, setRenderMode] = useState<'wasm' | 'css'>('wasm');
  const [resolution, setResolution] = useState<'low' | 'medium' | 'high'>('medium');
  const [cssSize, setCssSize] = useState<string>('0 KB');

  // Mutable refs for animation loop
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const ciInstanceRef = useRef<any>(null);

  // Dynamic loading of CDN JS-DOS v8 assets
  useEffect(() => {
    let active = true;

    const loadCSS = (url: string, id: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const existing = document.getElementById(id);
        if (existing) existing.remove();

        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = url;
        link.onload = () => resolve();
        link.onerror = () => reject(new Error(`Failed to load CSS: ${url}`));
        document.head.appendChild(link);
      });
    };

    const loadScript = (url: string, id: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const existing = document.getElementById(id);
        if (existing) existing.remove();

        const script = document.createElement('script');
        script.id = id;
        script.src = url;
        script.async = true;
        script.onload = () => {
          if ((window as any).Dos) {
            resolve();
          } else {
            reject(new Error(`Script loaded from ${url} but window.Dos is undefined.`));
          }
        };
        script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
        document.body.appendChild(script);
      });
    };

    const loadAssets = async () => {
      try {
        setLibStatus('loading');
        setErrorMessage(null);

        // Try jsDelivr first (bypasses ISP blocks in many regions)
        const jsUrl = 'https://cdn.jsdelivr.net/npm/js-dos@8.0.0/dist/js-dos.js';
        const cssUrl = 'https://cdn.jsdelivr.net/npm/js-dos@8.0.0/dist/js-dos.css';

        console.log('Attempting to load JS-DOS from jsDelivr...');
        await loadCSS(cssUrl, 'js-dos-css');
        await loadScript(jsUrl, 'js-dos-js');

        if (active) {
          setLibStatus('loaded');
        }
      } catch (err: any) {
        console.warn('jsDelivr failed, trying official CDN fallback...', err);
        try {
          if (!active) return;
          const jsUrl = 'https://v8.js-dos.com/latest/js-dos.js';
          const cssUrl = 'https://v8.js-dos.com/latest/js-dos.css';

          await loadCSS(cssUrl, 'js-dos-css');
          await loadScript(jsUrl, 'js-dos-js');

          if (active) {
            setLibStatus('loaded');
          }
        } catch (fallbackErr: any) {
          console.error('All CDNs failed to load JS-DOS:', fallbackErr);
          if (active) {
            setLibStatus('error');
            setErrorMessage('Could not load the emulator files. Please check your internet connection or ad-blocker.');
          }
        }
      }
    };

    loadAssets();

    return () => {
      active = false;
    };
  }, [restartKey]);

  // Initialize JS-DOS Player
  useEffect(() => {
    if (libStatus !== 'loaded' || !containerRef.current) return;

    let ciPromise: Promise<any> | null = null;
    let active = true;

    const startDos = async () => {
      try {
        const Dos = (window as any).Dos;
        const emulators = (window as any).emulators;

        if (!Dos || !emulators) {
          throw new Error('JS-DOS engine variables not found.');
        }

        const isJsdelivr = document.getElementById('js-dos-js')?.getAttribute('src')?.includes('jsdelivr');
        emulators.pathPrefix = isJsdelivr
          ? 'https://cdn.jsdelivr.net/npm/js-dos@8.0.0/dist/'
          : 'https://v8.js-dos.com/latest/';

        setGameLoading(true);

        // Correct JS-DOS v8 signature
        ciPromise = Dos(containerRef.current).run('https://cdn.dos.zone/custom/dos/doom.jsdos');
        ciInstanceRef.current = await ciPromise;

        if (active) {
          setGameLoading(false);
          console.log('JS-DOS emulation started.');
        }
      } catch (err: any) {
        console.error('JS-DOS failed to start:', err);
        if (active) {
          setLibStatus('error');
          setErrorMessage(err?.message || 'Error occurred starting the emulator.');
          setGameLoading(false);
        }
      }
    };

    const timer = setTimeout(() => {
      startDos();
    }, 100);

    return () => {
      active = false;
      clearTimeout(timer);
      if (ciInstanceRef.current) {
        ciInstanceRef.current.exit().catch((e: any) => console.warn('JS-DOS exit error:', e));
        ciInstanceRef.current = null;
      }
    };
  }, [libStatus, restartKey]);

  // CSS Rendering Loop
  useEffect(() => {
    let active = true;
    let frameCount = 0;

    const loop = () => {
      if (!active) return;

      const originalCanvas = containerRef.current?.querySelector('canvas');
      
      if (originalCanvas && renderMode === 'css' && !gameLoading) {
        if (!offscreenCanvasRef.current) {
          offscreenCanvasRef.current = document.createElement('canvas');
        }
        
        const offscreen = offscreenCanvasRef.current;
        const N = resolution === 'high' ? 160 : resolution === 'medium' ? 120 : 80;
        const M = resolution === 'high' ? 100 : resolution === 'medium' ? 75 : 50;

        if (offscreen.width !== N || offscreen.height !== M) {
          offscreen.width = N;
          offscreen.height = M;
        }

        const oCtx = offscreen.getContext('2d');
        if (oCtx) {
          oCtx.imageSmoothingEnabled = false;
          oCtx.drawImage(originalCanvas, 0, 0, N, M);

          const imgData = oCtx.getImageData(0, 0, N, M);
          const data = imgData.data;

          // CSS Angle Calculation: N columns maps to 90 + atan(N) degrees
          const alpha = Math.atan(N) * (180 / Math.PI);
          const cssAngle = (90 + alpha).toFixed(4);
          
          // Pixel Step Length: 1 / sqrt(N^2 + 1)
          const step = 1 / Math.sqrt(N * N + 1);

          const cssParts = [];
          for (let i = 0; i < N * M; i++) {
            const idx = i * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            
            // Fast Hex Conversion
            const hex = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
            const start = (i * step).toFixed(4);
            const end = ((i + 1) * step).toFixed(4);
            cssParts.push(`${hex} ${start}px ${end}px`);
          }

          const gradient = `linear-gradient(${cssAngle}deg, ${cssParts.join(', ')})`;
          
          // Direct DOM Injection for 60fps performance (bypasses React diffing lag)
          if (singleDivRef.current && containerRef.current) {
            const el = singleDivRef.current;
            el.style.backgroundImage = gradient;
            
            // Dynamic scale mapping
            const containerWidth = containerRef.current.clientWidth;
            const scale = containerWidth / N;
            el.style.transform = `scale(${scale})`;
            el.style.width = `${N}px`;
            el.style.height = `${M}px`;
          }

          // Throttle state update for string size logging to once per 60 frames
          frameCount++;
          if (frameCount >= 60) {
            const sizeInKb = (gradient.length / 1024).toFixed(1);
            setCssSize(`${sizeInKb} KB`);
            frameCount = 0;
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    if (renderMode === 'css' && !gameLoading) {
      animationFrameRef.current = requestAnimationFrame(loop);
    }

    return () => {
      active = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [renderMode, resolution, gameLoading]);

  const handleRestart = () => {
    setRestartKey(prev => prev + 1);
  };

  // Keyboard capture focus helper
  const handleFocusClick = () => {
    const canvas = containerRef.current?.querySelector('canvas');
    if (canvas) {
      canvas.focus();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[82vh] w-full p-2 sm:p-6 animate-fade-in text-slate-100 font-sans">
      <div className="w-full max-w-4xl bg-slate-900/60 dark:bg-black/60 backdrop-blur-md rounded-3xl border border-slate-200/50 dark:border-white/5 p-4 sm:p-8 shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.06),transparent_60%)] pointer-events-none" />
        
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 relative z-10 border-b border-slate-200/50 dark:border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 dark:bg-red-500/20 flex items-center justify-center text-red-500 animate-[pulse_3s_infinite] shadow-[0_0_15px_rgba(239,68,68,0.15)]">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-wider text-red-600 dark:text-red-500 dark:shadow-[0_0_8px_rgba(239,68,68,0.1)] uppercase">
                DOOM (1993) Shareware
              </h1>
              <p className="text-xs text-slate-400 font-medium font-mono">
                Original MS-DOS binary running locally via WebAssembly
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRestart}
              className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-slate-300 hover:text-red-400 bg-white/5 hover:bg-red-500/15 rounded-xl transition-all border border-white/5 active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Restart Game
            </button>
          </div>
        </div>

        {/* Renderer Settings Panel */}
        <div className="bg-slate-950/80 border border-white/5 p-4 rounded-2xl mb-6 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10 select-none">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-red-500" />
            <div className="text-left">
              <p className="text-xs font-black text-red-500 uppercase tracking-widest">Rendering Mode</p>
              <p className="text-[10px] text-slate-400">Toggle original Canvas vs dynamic CSS linear-gradient</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Selector */}
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
              <button
                onClick={() => setRenderMode('wasm')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renderMode === 'wasm'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                WASM Canvas
              </button>
              <button
                onClick={() => setRenderMode('css')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  renderMode === 'css'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Renders the screen pixels into a single <div> using CSS linear-gradients!"
              >
                Single DIV & CSS 🤯
              </button>
            </div>

            {/* Resolution Selector (Only visible in CSS mode) */}
            {renderMode === 'css' && (
              <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/5">
                <Sliders className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
                {(['low', 'medium', 'high'] as const).map(res => (
                  <button
                    key={res}
                    onClick={() => setResolution(res)}
                    className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                      resolution === res
                        ? 'bg-white/10 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title={
                      res === 'low' ? '80x50 pixels' : res === 'medium' ? '120x75 pixels' : '160x100 pixels'
                    }
                  >
                    {res}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Emulation Viewport container */}
        <div 
          onClick={handleFocusClick}
          className="relative aspect-[4/3] w-full bg-[#050505] rounded-2xl border-2 border-red-500/25 overflow-hidden shadow-2xl transition-all duration-300 hover:border-red-500/50 cursor-pointer flex items-center justify-center"
        >
          {/* 1. Original JS-DOS Container (Hidden offscreen in CSS mode, visible in WASM mode) */}
          <div
            ref={containerRef}
            className={`w-full h-full overflow-hidden ${
              renderMode === 'css' ? 'absolute opacity-0 pointer-events-none w-0 h-0' : ''
            }`}
          />

          {/* 2. Single DIV & CSS rendering viewport */}
          {renderMode === 'css' && !gameLoading && libStatus === 'loaded' && (
            <div
              ref={singleDivRef}
              style={{
                imageRendering: 'pixelated',
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
              }}
              className="transition-transform duration-75 ease-out"
            />
          )}

          {/* CSS Mode Size Overlay HUD */}
          {renderMode === 'css' && !gameLoading && (
            <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-red-500/20 text-[10px] font-mono text-red-500 uppercase tracking-widest font-black select-none pointer-events-none z-30">
              CSS Size: <span className="text-white">{cssSize}</span>
            </div>
          )}

          {/* Loading Indicator */}
          {gameLoading && libStatus === 'loaded' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 z-20">
              <div className="relative w-16 h-16 mb-4">
                <div className="absolute inset-0 border-4 border-red-500/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-red-600 rounded-full animate-spin" />
              </div>
              <p className="text-xs font-bold text-red-500 tracking-widest uppercase animate-pulse">
                Booting MS-DOS Emulator...
              </p>
              <p className="text-[10px] text-slate-500 mt-2">
                Downloading game code & sound assets (~4.2MB)
              </p>
            </div>
          )}

          {/* Library Loading State */}
          {libStatus === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 z-20">
              <div className="relative w-16 h-16 mb-4">
                <div className="absolute inset-0 border-4 border-red-500/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-red-600 rounded-full animate-spin" />
              </div>
              <p className="text-xs font-bold text-red-500 tracking-widest uppercase animate-pulse">
                Fetching Wasm Compilers...
              </p>
              <p className="text-[10px] text-slate-500 mt-2">
                Loading emulators from secure CDN
              </p>
            </div>
          )}

          {/* Error State */}
          {libStatus === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 z-20 p-6 text-center">
              <AlertCircle className="w-16 h-16 text-red-500 mb-4 animate-bounce" />
              <p className="text-sm font-black text-red-500 tracking-widest uppercase">
                EMULATION INITIATION FAILED
              </p>
              <p className="text-xs text-slate-400 mt-2 max-w-md leading-relaxed">
                {errorMessage || 'An error occurred while loading dependencies. Please check your internet connection or ad-blocker settings.'}
              </p>
              <button
                onClick={handleRestart}
                className="mt-6 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold tracking-widest uppercase rounded-xl transition-all active:scale-95 shadow-md shadow-red-500/25"
              >
                Retry Emulation
              </button>
            </div>
          )}
        </div>

        {/* Info & Instructions Panels */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10 border-t border-white/5 pt-6">
          <div className="flex gap-3 bg-white/5 border border-white/5 p-4 rounded-xl">
            <Info className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-300 mb-1">DOS Keyboard Controls</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                • <strong>Move / Steer:</strong> Arrow Keys (or click the screen keyboard for mobile)<br />
                • <strong>Fire Weapon:</strong> Control (Ctrl) key<br />
                • <strong>Open doors / Use:</strong> Spacebar<br />
                • <strong>Strafe (Slide side-to-side):</strong> Hold Alt + Arrow keys<br />
                • <strong>Sprint:</strong> Hold Shift while moving
              </p>
            </div>
          </div>

          <div className="flex gap-3 bg-white/5 border border-white/5 p-4 rounded-xl">
            <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-300 mb-1">Emulation Tips</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                • <strong>Click the emulator screen</strong> to focus controls. The browser will capture mouse and keyboard events.<br />
                • Use the **in-game options** to customize your speed or configuration (press Escape `Esc` inside the game).<br />
                • Press `Ctrl+F9` inside the emulator to shut down or reload.
              </p>
            </div>
          </div>
        </div>

        {/* Easter Egg Disclaimer */}
        <p className="text-center text-[10px] font-semibold text-slate-500 mt-6 tracking-wide select-none">
          Note: This is the original 1993 Shareware version containing Episode 1: Knee-Deep in the Dead.
        </p>

      </div>
    </div>
  );
};

export default DoomGame;
