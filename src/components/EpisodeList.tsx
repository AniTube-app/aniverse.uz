/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Play, Film, ChevronDown, ChevronUp, Plus, RefreshCw, Trash2, Edit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Episode } from '../types';

interface EpisodeListProps {
  isDark?: boolean;
  onEpisodeClick?: () => void;
}

export default function EpisodeList({ isDark = true, onEpisodeClick }: EpisodeListProps) {
  const { currentAnime, currentEpisode, setCurrentEpisode, isAdmin, addEpisode, updateAnimeStatus, deleteEpisode, editEpisode } = useApp();
  const [isOpen, setIsOpen] = useState(true);
  
  // Custom states for admin controls
  const [showAddForm, setShowAddForm] = useState(false);
  const [baseTitle, setBaseTitle] = useState('');
  const [urls, setUrls] = useState<string[]>(['']);
  const [duration, setDuration] = useState('24:00');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // States for Editing Episode
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');

  if (!currentAnime) {
    return (
      <div 
        id="episode-list-no-anime"
        className={`border rounded-xl p-6 text-center transition-all duration-300 ${
          isDark 
            ? 'border-neutral-800 bg-neutral-950/40 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]' 
            : 'border-slate-200 bg-slate-50/50 shadow-sm'
        }`}
      >
        <p className={`text-xs font-mono uppercase tracking-wider ${isDark ? 'text-neutral-500' : 'text-slate-500'}`}>
          Epizodlar ro'yxati mavjud emas
        </p>
        <p className={`text-[11px] font-mono mt-1 ${isDark ? 'text-neutral-650' : 'text-slate-550'}`}>
          Iltimos, epizodlarni ko'rish uchun avval anime tanlang.
        </p>
      </div>
    );
  }

  const episodes = currentAnime.episodes || [];

  const handleToggleStatus = () => {
    const currentStatus = currentAnime.status || 'Ongoing';
    const nextStatus = currentStatus === 'Ongoing' ? 'Tugallangan' : 'Ongoing';
    updateAnimeStatus(currentAnime.id, nextStatus);
    showNotice(`Anime statusi muvaffaqiyatli "${nextStatus}" qilib belgilandi!`);
  };

  const showNotice = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleAddEpisodes = async (e: React.FormEvent) => {
    e.preventDefault();
    const validUrls = urls.filter(u => u.trim() !== '');
    if (validUrls.length === 0) {
      showNotice("Iltimos, kamida bitta havola (link) kiriting!");
      return;
    }

    try {
      const startNum = episodes.length + 1;
      for (let i = 0; i < validUrls.length; i++) {
        const titleValue = baseTitle.trim() 
          ? `${baseTitle} (Qism ${startNum + i})`
          : `${startNum + i}-Qism`;
        await addEpisode(currentAnime.id, titleValue, validUrls[i].trim(), duration.trim() || '24:00');
      }
      showNotice(`${validUrls.length} ta yangi epizod muvaffaqiyatli qo'shildi!`);
      // Reset form states
      setBaseTitle('');
      setUrls(['']);
      setDuration('24:00');
      setShowAddForm(false);
    } catch (err: any) {
      showNotice(`Xatolik: ${err.message}`);
    }
  };

  return (
    <div id="episode-list-container" className="flex flex-col gap-3">
      {/* Clickable List Header */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between border-b pb-2.5 cursor-pointer select-none group/header transition-all ${isDark ? 'border-violet-500/10 hover:border-violet-500/25' : 'border-slate-200 hover:border-indigo-300/45'}`}
      >
        <div className="flex items-center gap-2.5">
          <Film className={`w-4 h-4 transition-transform duration-500 group-hover/header:rotate-12 ${isDark ? 'text-violet-400' : 'text-indigo-600'}`} />
          <h3 className={`text-xs font-mono font-black tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-violet-300 group-hover/header:text-violet-100' : 'text-slate-800 group-hover/header:text-indigo-950'}`}>
            EPIZODLAR RO'YXATI
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
            isDark 
              ? 'text-neutral-400 bg-neutral-900 border-neutral-800' 
              : 'text-slate-650 bg-slate-100 border-slate-200'
          }`}>
            {episodes.length} QISM
          </span>
          {isOpen ? (
            <ChevronUp className={`w-4 h-4 transition-all duration-300 ${isDark ? 'text-violet-400' : 'text-indigo-650'}`} />
          ) : (
            <ChevronDown className={`w-4 h-4 transition-all duration-300 ${isDark ? 'text-violet-400' : 'text-indigo-650'}`} />
          )}
        </div>
      </div>

      {/* Admin Quick Control Panel (Only if user has Admin active rights) */}
      {isAdmin && (
        <div className={`p-4 rounded-xl border flex flex-col gap-3 mb-1 transition-all ${
          isDark ? 'bg-neutral-900/60 border-neutral-805 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
        }`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[10px] uppercase font-mono tracking-wider text-pink-500 font-bold">
              🛠️ Admin Amallari
            </span>
            <span className="text-[10px] font-mono text-neutral-400">
              Hozirgi status: <strong className={currentAnime.status === 'Ongoing' ? 'text-cyan-400' : 'text-emerald-400'}>{currentAnime.status || 'Ongoing'}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="py-2 px-3 rounded-lg border font-mono text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer bg-violet-955/20 border-violet-500/40 text-violet-400 hover:bg-violet-500 hover:text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Epizod Qo'shish</span>
            </button>
            <button
              onClick={handleToggleStatus}
              className="py-2 px-3 rounded-lg border font-mono text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer bg-neutral-950/20 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500 hover:text-black"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Statusni o'zgartirish</span>
            </button>
          </div>

          {/* Collapsible Forms for adding episodes */}
          {showAddForm && (
            <form onSubmit={handleAddEpisodes} className="border-t border-neutral-800/10 pt-3 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  Epizod Nomi (ixtiyoriy, bo'sh qolsa: "X-Qism")
                </label>
                <input
                  type="text"
                  value={baseTitle}
                  onChange={(e) => setBaseTitle(e.target.value)}
                  placeholder="Masalan, Maxsus Qism"
                  className="w-full px-3 py-2 text-xs rounded bg-neutral-950/50 border border-neutral-800 text-white outline-none focus:border-violet-500/50"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-400 flex justify-between">
                  <span>Video havolalar (URLs) *</span>
                  <span className="text-[8px] text-cyan-400 lowercase">har biri bitta epizod bo'ladi</span>
                </label>
                
                <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                  {urls.map((link, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="text-[9px] font-mono text-neutral-500 w-4 font-bold">#{index + 1}</div>
                      <input
                        type="url"
                        required
                        value={link}
                        onChange={(e) => {
                          const nextUrls = [...urls];
                          nextUrls[index] = e.target.value;
                          setUrls(nextUrls);
                        }}
                        placeholder="https://commondatastorage.googleapis.com/...mp4"
                        className="flex-1 px-3 py-2 text-xs rounded bg-neutral-950/50 border border-neutral-800 text-white outline-none focus:border-cyan-550/50"
                      />
                      {urls.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setUrls(urls.filter((_, i) => i !== index))}
                          className="p-2 text-red-500 hover:text-red-400 duration-150 rounded"
                          title="Hovolani o'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setUrls([...urls, ''])}
                  className="mt-1 px-3 py-1.5 rounded border border-cyan-500/20 text-cyan-400 text-[10px] font-mono hover:bg-cyan-950/20 hover:text-cyan-300 select-none self-start flex items-center gap-1 cursor-pointer transition-all uppercase font-bold"
                >
                  <Plus className="w-3 h-3" />
                  <span>Yangi Havola qo'shish (+)</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-1">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] font-mono font-bold uppercase text-neutral-400">
                    Davomiyligi (Duration)
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="24:00"
                    className="px-3 py-2 text-xs rounded bg-neutral-950/50 border border-neutral-800 text-white outline-none focus:border-violet-500/50"
                  />
                </div>
                
                <div className="flex items-end gap-2">
                  <button
                    type="submit"
                    className="w-full py-2 rounded bg-violet-600 border border-violet-500 text-white text-[10px] font-mono font-bold uppercase tracking-wider hover:bg-violet-500 hover:shadow-[0_0_10px_rgba(139,92,246,0.4)] cursor-pointer"
                  >
                    Saqlash (Save)
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Feedback message display */}
          {toastMessage && (
            <div className="p-2 text-[10px] font-mono text-center rounded bg-zinc-950/70 border border-dashed border-cyan-500/30 text-cyan-400 animate-pulse mt-1">
              {toastMessage}
            </div>
          )}
        </div>
      )}

      {/* Accordion Smooth Expandable Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="episodes-list-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {/* Empty State */}
            {episodes.length === 0 ? (
              <div className={`border rounded-lg p-8 text-center mt-2 ${isDark ? 'border-neutral-900 bg-neutral-950/20' : 'border-slate-200 bg-slate-50'}`}>
                <p className={`text-xs font-mono ${isDark ? 'text-neutral-500' : 'text-slate-500'}`}>Ushbu anime uchun hali epizod qo'shilmagan.</p>
              </div>
            ) : (
              /* Grid list with custom scrollbar */
              <div className="flex flex-col gap-2 max-h-[350px] overflow-y-auto pr-1.5 mt-2 cyber-scrollbar">
                {episodes.map((episode, index) => {
                  const isActive = currentEpisode?.id === episode.id;
                  return (
                    <div
                      key={episode.id}
                      id={`episode-row-${episode.id}`}
                      className={`group flex items-center justify-between p-3 rounded-lg border transition-all duration-300 ${
                        isActive
                          ? isDark
                            ? 'bg-violet-950/15 border-violet-500/50 shadow-[0_0_10px_rgba(139,92,246,0.15)]'
                            : 'bg-indigo-50/70 border-indigo-400/50 shadow-[0_0_10px_rgba(79,70,229,0.12)]'
                          : isDark
                            ? 'bg-neutral-950/30 border-neutral-900 hover:border-violet-500/20 hover:bg-neutral-900/35'
                            : 'bg-white border-slate-200/80 hover:border-indigo-500/20 hover:bg-slate-50'
                      }`}
                    >
                      {/* Info and Clickable Play Action */}
                      <button
                        onClick={() => {
                          setCurrentEpisode(episode);
                          if (onEpisodeClick) {
                            onEpisodeClick();
                          }
                        }}
                        className="flex-1 flex items-center gap-3 text-left cursor-pointer"
                      >
                        <div
                          className={`w-7 h-7 rounded-md border flex items-center justify-center font-mono text-xs transition-all duration-300 ${
                            isActive
                              ? isDark
                                ? 'border-violet-400 bg-violet-950/60 text-violet-400'
                                : 'border-indigo-400 bg-indigo-50 text-indigo-600'
                              : isDark
                                ? 'border-neutral-800 bg-neutral-900 text-neutral-400 group-hover:border-violet-500/30 group-hover:text-violet-300'
                                : 'border-slate-200 bg-slate-50 text-slate-500 group-hover:border-indigo-500/30 group-hover:text-indigo-600'
                          }`}
                        >
                          {isActive ? (
                            <Play className={`w-3 h-3 ${isActive ? (isDark ? 'fill-violet-400' : 'fill-indigo-600') : ''}`} />
                          ) : (
                            String(index + 1).padStart(2, '0')
                          )}
                        </div>

                        <div className="flex flex-col min-w-0 pr-2">
                          <span
                            className={`text-xs font-bold truncate transition-colors duration-150 ${
                              isActive 
                                ? isDark ? 'text-violet-300' : 'text-indigo-700' 
                                : isDark ? 'text-neutral-300 group-hover:text-neutral-100' : 'text-slate-700 group-hover:text-black'
                            }`}
                          >
                            {episode.title}
                          </span>
                          {episode.duration && (
                            <span className={`text-[10px] font-mono mt-0.5 ${isDark ? 'text-neutral-500' : 'text-slate-500'}`}>
                              {episode.duration}
                            </span>
                          )}
                        </div>
                      </button>

                      {isAdmin && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingEpisode(episode);
                            setEditTitle(episode.title);
                            setEditVideoUrl(episode.videoUrl);
                          }}
                          className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer shrink-0 active:scale-95 ${
                            isDark 
                              ? 'bg-violet-950/20 border-violet-500/25 text-violet-400 hover:bg-violet-600 hover:text-white hover:border-violet-500 hover:shadow-[0_0_10px_rgba(139,92,246,0.3)]' 
                              : 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-500'
                          }`}
                          title="Epizodni tahrirlash"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      )}

                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Epizodni tahrirlash Modal */}
      {editingEpisode && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md px-4">
          <div 
            className={`relative w-full max-w-md border rounded-3xl p-6 md:p-8 flex flex-col gap-6 shadow-[0_0_50px_rgba(139,92,246,0.25)] ${
              isDark ? 'border-violet-500/30 bg-neutral-950/95' : 'border-slate-300 bg-white text-slate-800'
            }`}
          >
            <div className="flex flex-col gap-1 border-b pb-3 border-neutral-800/10 dark:border-neutral-850">
              <h3 className={`text-sm font-mono font-black tracking-widest uppercase ${isDark ? 'text-violet-400' : 'text-slate-800'}`}>
                EPIZODNI TAHRIRLASH
              </h3>
              <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-wide">Epizod ma'lumotlarini tahrirlash</p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  Epizod nomi
                </label>
                <input 
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border font-mono text-xs outline-none transition-all ${
                    isDark 
                      ? 'bg-neutral-900/50 border-neutral-800 text-white focus:border-violet-500/50' 
                      : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                  }`}
                  placeholder="masalan: 1-qism"
                />
              </div>

              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  Video URL (M3U8 yoki MP4)
                </label>
                <input 
                  type="text"
                  value={editVideoUrl}
                  onChange={(e) => setEditVideoUrl(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border font-mono text-xs outline-none transition-all ${
                    isDark 
                      ? 'bg-neutral-900/50 border-neutral-800 text-white focus:border-cyan-500/50' 
                      : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                  }`}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-2">
              <button 
                onClick={() => setEditingEpisode(null)}
                className={`px-4 py-2 border rounded-xl font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isDark ? 'bg-neutral-900 border-neutral-850 text-neutral-400 hover:bg-neutral-800' : 'bg-slate-100 border-slate-250 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Bekor qilish
              </button>
              <button 
                onClick={async () => {
                  if (!editTitle.trim() || !editVideoUrl.trim()) {
                    alert("Kiritilgan qiymatlar bo'sh bo'lmasligi kerak!");
                    return;
                  }
                  await editEpisode(currentAnime.id, editingEpisode.id, editTitle.trim(), editVideoUrl.trim());
                  showNotice(`"${editTitle}" epizodi muvaffaqiyatli tahrirlandi!`);
                  setEditingEpisode(null);
                }}
                className="px-6 py-2 rounded-xl text-cyan-400 font-mono text-[10px] font-black uppercase tracking-widest border border-cyan-500/30 bg-gradient-to-r from-violet-600/30 to-cyan-600/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all cursor-pointer"
              >
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
