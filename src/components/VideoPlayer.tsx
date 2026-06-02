/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Loader2, ArrowLeft, Settings, X, SkipForward, SkipBack } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface VideoPlayerProps {
  isDark?: boolean;
}

export default function VideoPlayer({ isDark = true }: VideoPlayerProps) {
  const { currentEpisode, currentAnime, setCurrentEpisode } = useApp();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Core States
  const [ambientMode] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showRipple, setShowRipple] = useState(false);

  // Auto-hide Timer Ref
  const autoHideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Settings Menu overlays
  const [showSettings, setShowSettings] = useState(false);

  // Next Episode Countdown states
  const [nextEpCountdown, setNextEpCountdown] = useState(10);
  const [showNextEpCard, setShowNextEpCard] = useState(false);

  // Calculate Next Episode & Previous Episode
  const currentEpisodeIndex = currentAnime?.episodes.findIndex(ep => ep.id === currentEpisode?.id) ?? -1;
  const prevEpisode = currentEpisodeIndex > 0 && currentAnime
    ? currentAnime.episodes[currentEpisodeIndex - 1]
    : null;
  const nextEpisode = currentEpisodeIndex !== -1 && currentAnime && currentEpisodeIndex + 1 < currentAnime.episodes.length
    ? currentAnime.episodes[currentEpisodeIndex + 1]
    : null;

  // Bookmarks timestamps
  const bookmarks = [
    { time: 0.15, label: "Intro o'chirish", color: "bg-cyan-400 text-cyan-400" },
    { time: 0.50, label: "Epik Jang", color: "bg-pink-500 text-pink-500" },
    { time: 0.82, label: "Muhim Voqea", color: "bg-amber-400 text-amber-400" }
  ];

  // Auto-hide helper functions
  const startAutoHideTimer = () => {
    clearAutoHideTimer();
    if (isPlaying) {
      autoHideTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 5000); // 5 seconds auto-hide
    }
  };

  const clearAutoHideTimer = () => {
    if (autoHideTimeoutRef.current) {
      clearTimeout(autoHideTimeoutRef.current);
      autoHideTimeoutRef.current = null;
    }
  };

  // Sync state with HTML5 Video element
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(false);
    setShowNextEpCard(false);
    setNextEpCountdown(10);
    setShowControls(true);
  }, [currentEpisode]);

  // Synchronize controls with play state
  useEffect(() => {
    if (isPlaying) {
      setShowControls(true);
      startAutoHideTimer();
    } else {
      setShowControls(true);
      clearAutoHideTimer();
    }
    return () => clearAutoHideTimer();
  }, [isPlaying]);

  // Mouse move resets auto-hide
  const handleMouseMove = () => {
    if (!showControls) {
      setShowControls(true);
    }
    startAutoHideTimer();
  };

  // Sync volume & native properties
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Watch for external fullscreen changes 
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Global Keyboard Event Listener (Smart Hotkeys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept key events if typing in form inputs, textareas, or content-editable elements
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (videoRef.current) {
          const newTime = Math.min(videoRef.current.currentTime + 10, duration);
          videoRef.current.currentTime = newTime;
          setCurrentTime(newTime);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (videoRef.current) {
          const newTime = Math.max(videoRef.current.currentTime - 10, 0);
          videoRef.current.currentTime = newTime;
          setCurrentTime(newTime);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlaying, duration]);

  // Show "Next Ep" notification remaining 10s
  useEffect(() => {
    if (duration > 15 && currentTime >= duration - 10 && nextEpisode) {
      if (!showNextEpCard) {
        setShowNextEpCard(true);
        setNextEpCountdown(10);
      }
    } else {
      if (showNextEpCard) {
        setShowNextEpCard(false);
      }
    }
  }, [currentTime, duration]);

  // Auto-Next Episode countdown
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (showNextEpCard && nextEpCountdown > 0 && isPlaying) {
      timer = setInterval(() => {
        setNextEpCountdown(prev => {
          if (prev <= 1) {
            if (nextEpisode) {
              setCurrentEpisode(nextEpisode);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showNextEpCard, nextEpCountdown, isPlaying, nextEpisode]);

  if (!currentEpisode) {
    return (
      <div 
        id="video-player-placeholder"
        className={`w-full aspect-video rounded-3xl border border-dashed flex flex-col items-center justify-center p-8 text-center transition-all duration-300 ${
          isDark 
            ? 'border-violet-500/30 bg-neutral-950 shadow-[0_0_20px_rgba(139,92,246,0.06)]' 
            : 'border-slate-300 bg-slate-50 shadow-sm'
        }`}
      >
        <div className={`w-16 h-16 rounded-full border flex items-center justify-center mb-4 transition-all duration-500 ${
          isDark 
            ? 'border-violet-500/50 bg-violet-950/20 shadow-[0_0_15px_rgba(139,92,246,0.2)] text-violet-400' 
            : 'border-indigo-200 bg-white shadow-sm text-indigo-600'
        }`}>
          <Play className="w-8 h-8 animate-pulse ml-1 fill-current" />
        </div>
        <h3 className={`text-lg font-semibold tracking-wide font-sans uppercase ${
          isDark ? 'text-violet-400' : 'text-slate-800'
        }`}>
          Teleskopga teshik ochildi
        </h3>
        <p className={`text-xs font-mono mt-2 max-w-md ${
          isDark ? 'text-neutral-400' : 'text-slate-500'
        }`}>
          Iltimos, tomosha qilish uchun pastdagi yoki yon paneldagi ro'yxatdan biror epizodni tanlang.
        </p>
      </div>
    );
  }

  // Handle Play/Pause Action
  const togglePlay = () => {
    if (!videoRef.current) return;
    setShowRipple(true);
    setTimeout(() => setShowRipple(false), 800);

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(err => console.log('Autoplay or play blocked:', err));
    }
  };

  // Single Click on Player screen yields visibility toggling
  const handlePlayerClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Prevent toggling if user clicks any buttons, sliders, or bookmarks
    if (target.closest('button') || target.closest('input') || target.closest('a') || target.closest('.group\\/dot')) {
      return;
    }

    setShowControls(prev => {
      const next = !prev;
      if (next && isPlaying) {
        startAutoHideTimer();
      } else {
        clearAutoHideTimer();
      }
      return next;
    });
  };

  // Skip / seek using scrubber
  const handleScrub = (value: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = value;
    setCurrentTime(value);
  };

  // Skip Intro jumps automatically past 85s
  const handleSkipIntro = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 85;
      setCurrentTime(85);
    }
  };

  // Convert seconds to readable format
  const formatTime = (timeInSec: number) => {
    if (isNaN(timeInSec)) return '00:00';
    const minutes = Math.floor(timeInSec / 60);
    const seconds = Math.floor(timeInSec % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Close back behavior
  const handleBack = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch((err) => {
        console.error('Fullscreen exit failed:', err);
      });
    } else {
      setCurrentEpisode(null);
    }
  };

  // Handling Fullscreen correctly
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error('Fullscreen request failed:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const primaryGlowColor = isDark ? '#8b5cf6' : '#2563eb';
  const secondaryGlowColor = isDark ? '#ec4899' : '#06b6d4';

  const safeDuration = duration && duration > 0 ? duration : 1;
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const volumePercent = volume * 100;

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleScrub(Number(e.target.value));
  };

  return (
    <div 
      className="relative w-full z-10" 
      id="video-player-ambient-wrapper"
    >
      {/* Cyber-Kinematic Animated Ambilight Glow Behind Player */}
      {ambientMode && !isFullscreen && (
        <div className="absolute -inset-10 -z-10 pointer-events-none rounded-3xl opacity-75 transition-all duration-[1200ms] blur-3xl overflow-hidden scale-105 select-none md:block hidden animate-[pulse_6s_infinite]">
          <div 
            className="absolute inset-0 transition-opacity duration-[1200ms]"
            style={{
              background: isDark 
                ? `radial-gradient(circle at center, ${primaryGlowColor}30 0%, ${secondaryGlowColor}20 40%, rgba(0,0,0,0) 70%)`
                : `radial-gradient(circle at center, rgba(37, 99, 235, 0.1) 0%, rgba(6, 182, 212, 0.05) 50%, rgba(0,0,0,0) 70%)`
            }}
          />
        </div>
      )}

      {/* Main Container */}
      <div
        id="cyberpunk-video-player-container"
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onClick={handlePlayerClick}
        className={`relative w-full h-full aspect-video rounded-3xl overflow-hidden border transition-all duration-500 group ${
          isDark ? 'bg-neutral-950' : 'bg-slate-100'
        }`}
        style={{
          borderColor: isDark ? `${primaryGlowColor}45` : '#cbd5e1',
          boxShadow: ambientMode 
            ? isDark
              ? `0 20px 45px rgba(139, 92, 246, 0.15), 0 0 35px rgba(236, 72, 153, 0.08), inset 0 0 15px ${primaryGlowColor}10`
              : '0 12px 35px rgba(15, 23, 42, 0.06), border-slate-200 shadow-inner'
            : isDark 
              ? `0 8px 30px rgba(0,0,0,0.85)`
              : `0 4px 15px rgba(0,0,0,0.06)`
        }}
      >
        {/* Back button removed - now handled globally at root-level */}

        {/* 2. SYMMETRIC FULL SCREEN TRIGGER (Top Right & Fades cleanly) */}
        <button
          onClick={toggleFullscreen}
          className={`absolute top-4 right-4 z-50 p-2.5 rounded-full border transition-all duration-500 transform hover:scale-110 active:scale-90 group cursor-pointer ${
            showControls ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none'
          } ${
            isDark 
              ? 'bg-neutral-950/85 border-violet-500/40 text-violet-400 hover:text-white hover:border-violet-400 hover:shadow-[0_0_15px_rgba(139,92,246,0.5)]'
              : 'bg-white/95 border-slate-300 text-slate-800 hover:text-indigo-900 hover:border-indigo-400 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]'
          }`}
          title="To'liq ekran"
        >
          <Maximize className="w-4 h-4 transition-transform duration-300" />
        </button>

        {/* Dynamic backdrop cover art */}
        {currentAnime?.coverUrl && (
          <div className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-1000 select-none overflow-hidden ${
            isPlaying ? 'opacity-10 blur-2xl scale-125' : 'opacity-65 blur-none scale-100'
          }`}>
            <img 
              src={currentAnime.coverUrl} 
              alt={currentAnime.title} 
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {/* Gradient fade overlay */}
            <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-neutral-950/40' : 'bg-white/40'}`} />
          </div>
        )}

        {/* Video core node */}
        <video
          ref={videoRef}
          src={currentEpisode.videoUrl}
          className="w-full h-full object-contain cursor-pointer relative z-10"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={() => {
            if (videoRef.current) {
              setCurrentTime(videoRef.current.currentTime);
            }
          }}
          onLoadedMetadata={() => {
            if (videoRef.current) {
              setDuration(videoRef.current.duration);
            }
          }}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onSeeking={() => setIsBuffering(true)}
          onSeeked={() => setIsBuffering(false)}
          onCanPlay={() => setIsBuffering(false)}
        />

        {/* Cyberpunk Neon Glow Grid Background */}
        {isDark && (
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,18,18,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(18,18,18,0.12)_1px,transparent_1px)] bg-[size:30px_30px] mix-blend-overlay opacity-25 z-10" />
        )}

        {/* Buffering Spinner Overlay */}
        {isBuffering && (
          <div 
            id="video-player-buffering"
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-md transition-all duration-300 z-25"
          >
            <div className="relative flex items-center justify-center">
              <Loader2 className={`w-14 h-14 animate-spin ${isDark ? 'text-violet-400' : 'text-indigo-600'}`} />
              <div className={`absolute w-20 h-20 rounded-full border border-t-transparent border-r-transparent animate-ping opacity-35 ${
                isDark ? 'border-violet-500' : 'border-indigo-500'
              }`} />
            </div>
            <span className={`text-[10px] font-semibold tracking-widest font-mono mt-4 animate-pulse uppercase ${
              isDark ? 'text-violet-300 [text-shadow:0_0_8px_rgba(139,92,246,0.4)]' : 'text-slate-200'
            }`}>
              BUFERLANMOQDA...
            </span>
          </div>
        )}

        {/* 3. THE NEURAL CORE (100% PERFECTLY CENTERED PLAY/PAUSE, NEXT, AND PREVIOUS EPISODE CONTROLS) */}
        <div 
          className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-500 z-40 ${
            showControls ? 'opacity-100 font-bold' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div 
            className="flex flex-row flex-nowrap items-center gap-9 sm:gap-14 md:gap-16 pointer-events-auto relative z-50 select-none pb-2"
            onClick={(e) => {
              // Stop propagation to avoid toggling controls visibility or triggering play/pause of player
              e.stopPropagation();
            }}
          >
            {/* Previous Episode Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (prevEpisode) {
                  setCurrentEpisode(prevEpisode);
                }
              }}
              disabled={!prevEpisode}
              className={`flex flex-col items-center justify-center w-11 h-11 sm:w-12 sm:h-12 p-2 rounded-full border transition-all duration-300 relative z-50 shrink-0 ${
                !prevEpisode
                  ? 'opacity-20 cursor-not-allowed pointer-events-none'
                  : 'hover:scale-115 active:scale-90 cursor-pointer ' + (isDark
                      ? 'border-violet-500/30 bg-neutral-950/90 text-violet-300 hover:text-white hover:border-violet-400 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                      : 'border-indigo-200 bg-white/95 text-indigo-600 hover:text-indigo-800 hover:border-indigo-400 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]')
              }`}
              style={{
                boxShadow: prevEpisode && isDark ? '0 0 15px rgba(139, 92, 246, 0.2)' : '0 4px 12px rgba(37, 99, 235, 0.1)'
              }}
              title="Oldingi epizod"
            >
              <SkipBack className="w-4.5 h-4.5" />
              <span className="absolute -bottom-5 text-[8px] font-mono font-bold tracking-wide select-none hidden sm:block">OLDINGI</span>
            </button>

            {/* Central Play/Pause Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              className={`flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 p-3.5 rounded-full border transition-all duration-300 hover:scale-115 active:scale-95 cursor-pointer relative z-40 shrink-0 ${
                isDark 
                  ? 'border-violet-500/50 bg-neutral-950/95 text-violet-400 hover:text-white hover:border-violet-400'
                  : 'border-indigo-300 bg-white/95 text-indigo-600 hover:text-indigo-800 hover:border-indigo-500'
              }`}
              style={{
                boxShadow: isDark 
                  ? '0 0 30px rgba(139, 92, 246, 0.6), inset 0 0 12px rgba(139, 92, 246, 0.45)'
                  : '0 6px 22px rgba(37, 99, 235, 0.22)'
              }}
              title={isPlaying ? "Tanaffus" : "Ijro etish"}
            >
              <span className="absolute -inset-2 rounded-full border border-violet-500/25 animate-pulse duration-1000 animate-[pulse_1.5s_infinite]" />
              <span className="absolute -inset-4.5 rounded-full border border-violet-500/10 animate-[ping_2.5s_infinite] opacity-35" />

              {isPlaying ? (
                <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              ) : (
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current translate-x-[2px]" />
              )}

              {showRipple && (
                <span className={`absolute -inset-10 rounded-full animate-[ping_0.8s_ease-out_1] pointer-events-none opacity-50 ${
                  isDark ? 'bg-violet-400/30 border border-violet-400/50' : 'bg-indigo-300/30 border border-indigo-400/40'
                }`} />
              )}
            </button>

            {/* Next Episode Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (nextEpisode) {
                  setCurrentEpisode(nextEpisode);
                }
              }}
              disabled={!nextEpisode}
              className={`flex flex-col items-center justify-center w-11 h-11 sm:w-12 sm:h-12 p-2 rounded-full border transition-all duration-300 relative z-50 ${
                !nextEpisode
                  ? 'opacity-20 cursor-not-allowed pointer-events-none'
                  : 'hover:scale-115 active:scale-90 cursor-pointer ' + (isDark
                      ? 'border-violet-500/30 bg-neutral-950/90 text-violet-300 hover:text-white hover:border-violet-400 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                      : 'border-indigo-200 bg-white/95 text-indigo-600 hover:text-indigo-800 hover:border-indigo-400 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]')
              }`}
              style={{
                boxShadow: nextEpisode && isDark ? '0 0 15px rgba(139, 92, 246, 0.2)' : '0 4px 12px rgba(37, 99, 235, 0.1)'
              }}
              title="Keyingi epizod"
            >
              <SkipForward className="w-4.5 h-4.5" />
              <span className="absolute -bottom-5 text-[8px] font-mono font-bold tracking-wide select-none hidden sm:block">KEYINGI</span>
            </button>
          </div>
        </div>

        {/* ⏭️ NEON "SKIP INTRO" TRIGGER */}
        {duration > 90 && currentTime >= 10 && currentTime <= 85 && (
          <button
            onClick={handleSkipIntro}
            className="absolute bottom-20 right-6 z-40 flex items-center gap-1.5 p-2 px-4 rounded-xl border bg-neutral-950/85 backdrop-blur-lg border-cyan-500/40 text-cyan-400 hover:text-white hover:border-cyan-400 font-sans text-xs font-semibold shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_22px_rgba(6,182,212,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer animate-pulse"
          >
            <span>Kirishni o'tkazib yuborish</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        )}

        {/* ⏭️ AUTOPLAY NEXT EPISODE POPUP OVERLAY */}
        {showNextEpCard && nextEpisode && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 md:translate-x-0 md:translate-y-0 md:top-auto md:left-auto md:bottom-20 md:right-6 z-40 p-4 w-72 rounded-2xl border border-pink-500/30 bg-neutral-950/95 backdrop-blur-xl shadow-[0_15px_40px_rgba(236,72,153,0.3)] flex flex-col gap-3 transition-opacity">
            <div className="flex justify-between items-start">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono tracking-widest text-pink-500 font-bold uppercase">KEYINGI QISM</span>
                <span className="text-xs font-semibold text-white truncate max-w-[190px]">{nextEpisode.title}</span>
              </div>
              <button 
                onClick={() => setShowNextEpCard(false)} 
                className="text-neutral-400 hover:text-red-400 transition-colors p-1 rounded-md hover:bg-white/5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="flex items-center justify-between mt-1">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-neutral-300">
                <span>Avtomatik ijro:</span>
                <span className="text-pink-400 font-bold text-sm select-none">{nextEpCountdown}s</span>
              </div>
              
              <button
                onClick={() => setCurrentEpisode(nextEpisode)}
                className="flex items-center gap-1 text-[10px] font-bold p-1.5 px-3 rounded-lg border bg-pink-600/30 border-pink-400 text-pink-300 hover:bg-pink-600 hover:text-white hover:border-pink-300 shadow-[0_0_12px_rgba(236,72,153,0.35)] transition-all cursor-pointer"
              >
                <span>Ijro etish</span>
                <SkipForward className="w-3 h-3 fill-current" />
              </button>
            </div>
          </div>
        )}

        {/* ⚙️ CYBER QUALITY SETTINGS DROPDOWN (ONLY SHOWS 'VIDEO TEZLIGI' Menu) */}
        {showSettings && (
          <div className="absolute right-6 bottom-20 p-4 w-52 rounded-xl backdrop-blur-xl bg-neutral-950/95 border border-violet-500/30 text-white shadow-[0_12px_36px_rgba(139,92,246,0.35)] flex flex-col gap-3 z-50">
            <div className="text-[11px] uppercase tracking-wider text-violet-400 font-mono font-bold pb-1.5 border-b border-white/10 flex justify-between items-center">
              <span>Sozlash markazi</span>
              <button onClick={() => setShowSettings(false)} className="hover:text-red-400 p-0.5 rounded transition-colors cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-mono text-neutral-400 tracking-wider">VIDEO TEZLIGI</span>
              <div className="grid grid-cols-3 gap-1">
                {([1.0, 1.5, 2.0] as const).map(rate => (
                  <button
                    key={rate}
                    onClick={() => {
                      setPlaybackRate(rate);
                      setShowSettings(false);
                    }}
                    className={`text-[10px] font-mono font-bold py-1.5 px-1 rounded transition-all border ${
                      playbackRate === rate
                        ? 'bg-violet-600/30 border-violet-400 text-violet-300 shadow-[0_0_8px_rgba(139,92,246,0.5)]'
                        : 'bg-white/5 border-transparent text-neutral-300 hover:bg-white/10'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. MINIMALISTIC BOTTOM CONTROLS (COMPLETELY TRANSPARENT, PROGRESS BAR AT THE VERY BOTTOM 0) */}
        <div
          id="video-player-controls"
          className={`absolute bottom-2 left-4 right-4 z-30 transition-all duration-500 ease-in-out flex flex-col gap-1.5 select-none ${
            showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          {/* Lower controls logic shown ONLY in fullscreen */}
          {isFullscreen && (
            <div className="flex items-center justify-between gap-4 w-full list-none px-1 text-white">
              {/* Kichik Play */}
              <button
                onClick={togglePlay}
                className={`transition-all duration-300 hover:scale-115 active:scale-95 flex items-center justify-center p-2 rounded-lg hover:bg-white/10 cursor-pointer ${
                  isDark ? 'text-violet-400 hover:text-cyan-400' : 'text-indigo-650 hover:text-indigo-800'
                }`}
                title={isPlaying ? "Tanaffus" : "Ijro etish"}
              >
                {isPlaying ? <Pause className="w-4.5 h-4.5 animate-pulse" /> : <Play className="w-4.5 h-4.5 fill-current" />}
              </button>

              {/* Volume scale */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`transition-all duration-300 cursor-pointer p-1.5 rounded-lg hover:bg-white/10 ${
                    isDark 
                      ? isMuted ? 'text-rose-400' : 'text-blue-400 hover:text-blue-300'
                      : isMuted ? 'text-rose-650' : 'text-indigo-600 hover:text-blue-600'
                  }`}
                  title={isMuted ? "Ovozni yoqish" : "Ovozni o'chirish"}
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => {
                    setVolume(Number(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  className="volume-slider w-20 h-1 cursor-pointer outline-none transition-all duration-300"
                  style={{
                    background: isDark
                      ? `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${volumePercent}%, rgba(255, 255, 255, 0.15) ${volumePercent}%, rgba(255, 255, 255, 0.15) 100%)`
                      : `linear-gradient(to right, #2563eb 0%, #3b82f6 ${volumePercent}%, rgba(15, 23, 42, 0.12) ${volumePercent}%, rgba(15, 23, 42, 0.12) 100%)`,
                  }}
                />
              </div>

              {/* Active info overlay */}
              {currentEpisode && (
                <div className="hidden md:flex flex-col items-center">
                  <span className="text-[11px] font-semibold truncate max-w-[150px] drop-shadow-md">
                    {currentEpisode.title}
                  </span>
                  <span className="text-[8px] font-mono uppercase tracking-widest text-neutral-400">
                    Epizod {currentEpisode.number}
                  </span>
                </div>
              )}

              {/* Settings Trigger inside Fullscreen */}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`transition-all duration-350 p-1.5 rounded-lg hover:bg-white/10 cursor-pointer ${
                  showSettings 
                    ? 'text-cyan-400 rotate-45' 
                    : isDark ? 'text-violet-400 hover:text-white' : 'text-indigo-650 hover:text-indigo-800'
                }`}
                title="Video tezligi"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Glowing gradient PROGRESS SEEK BAR (Always Visible and very close to the bottom-0) */}
          <div className="flex items-center gap-3 w-full px-1">
            <span className="text-[10px] font-mono select-none font-semibold text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex-1 flex items-center h-4">
              <div className="relative w-full h-1.5 flex items-center">
                <input
                  type="range"
                  min="0"
                  max={safeDuration}
                  value={currentTime || 0}
                  onChange={handleSeek}
                  className="w-full h-1.5 appearance-none rounded-lg cursor-pointer focus:outline-none bg-transparent"
                  style={{
                    background: `linear-gradient(to right, #a855f7 ${progressPercent}%, #374151 ${progressPercent}%)`,
                    WebkitAppearance: 'none'
                  }}
                />
              </div>

              {/* bookmarks indicator */}
              {duration > 0 && bookmarks.map((bm, idx) => (
                <div 
                  key={idx} 
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 flex items-center justify-center group/dot pointer-events-auto z-10" 
                  style={{ left: `calc(${bm.time * 100}% - 6px)` }}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${bm.color} hover:scale-150 transition-all duration-200 shadow-[0_0_8px_currentColor] cursor-pointer`} />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-1.5 px-2 bg-neutral-950/95 border border-violet-500/35 text-[9px] text-violet-200 rounded whitespace-nowrap opacity-0 pointer-events-none group-hover/dot:opacity-100 transition-all duration-200 z-50 shadow-md font-semibold tracking-wide backdrop-blur-md">
                    {bm.label}
                  </div>
                </div>
              ))}
            </div>
            <span className="text-[10px] font-mono select-none font-semibold text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
