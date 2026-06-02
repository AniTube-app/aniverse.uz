/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { PlusCircle, Shield, AlertTriangle, CheckCircle, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AdminPanel() {
  const { animes, currentAnime, addEpisode } = useApp();

  // Selected anime ID
  const [selectedAnimeId, setSelectedAnimeId] = useState<string>(currentAnime?.id || '');
  
  // New episode inputs
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [duration, setDuration] = useState('');

  // Status indicators
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keep selected anime updated to current active anime if not set manually
  if (!selectedAnimeId && currentAnime) {
    setSelectedAnimeId(currentAnime.id);
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedAnimeId) {
      setError("Iltimos, avval epizod qo'shiladigan animeni tanlang!");
      return;
    }

    if (!title.trim() || !videoUrl.trim()) {
      setError("Epizod nomi va video URL manzili talab qilinadi!");
      return;
    }

    setIsSubmitting(true);
    try {
      await addEpisode(selectedAnimeId, title.trim(), videoUrl.trim(), duration.trim() || undefined);
      
      setSuccess("Epizod muvaffaqiyatli qo'shildi!");
      setTitle('');
      setVideoUrl('');
      setDuration('');
      
      // Clear success indicator after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Epizodni saqlab bo'lmadi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="admin-toolbox-container"
      className="border border-cyan-500/25 bg-neutral-950/60 rounded-xl p-5 shadow-[0_0_15px_rgba(6,182,212,0.05)] backdrop-blur-md"
    >
      {/* Title block */}
      <div className="flex items-center gap-2 border-b border-cyan-500/10 pb-3 mb-4">
        <Shield className="w-5 h-5 text-cyan-400" />
        <div className="flex flex-col">
          <h3 className="text-xs font-mono font-bold text-cyan-400 tracking-wider uppercase">
            ADMIN ASBOBLAR KUTISI
          </h3>
          <span className="text-[10px] text-neutral-500 font-mono">
            Katalog boshqaruvi va epizod tahrirlagich
          </span>
        </div>
      </div>

      {/* Inputs Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        {/* Anime Selection Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-mono font-semibold text-neutral-400 uppercase tracking-wider">
            Anime Tanlash
          </label>
          <select
            value={selectedAnimeId}
            onChange={(e) => setSelectedAnimeId(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded-lg px-3 py-2 outline-none focus:border-cyan-500/50 transition-colors w-full cursor-pointer"
          >
            <option value="" className="text-neutral-500">-- Anime tanlang --</option>
            {animes.map((a) => (
              <option key={a.id} value={a.id} className="bg-neutral-950 text-neutral-300">
                {a.title}
              </option>
            ))}
          </select>
        </div>

        {/* Episode title */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-mono font-semibold text-neutral-400 uppercase tracking-wider">
            Epizod Nomi
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masalan: 1-qism: Quyosh tutilishi"
            className="bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded-lg px-3 py-2 outline-none placeholder:text-neutral-600 focus:border-cyan-500/50 transition-colors w-full"
          />
        </div>

        {/* Video URL */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-mono font-semibold text-neutral-400 uppercase tracking-wider">
            Video URL Manzili (MP4 yoki HLS)
          </label>
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://example.com/stream.mp4"
            className="bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded-lg px-3 py-2 outline-none placeholder:text-neutral-600 focus:border-cyan-500/50 transition-colors w-full font-mono"
          />
        </div>

        {/* Duration */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-mono font-semibold text-neutral-400 uppercase tracking-wider">
              Davomiyligi (Ixtiyoriy)
            </label>
            <span className="text-[9px] hover:text-cyan-400 text-neutral-600 transition-colors select-none font-mono">
              OPTIONAL
            </span>
          </div>
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Masalan: 24:15"
            className="bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded-lg px-3 py-2 outline-none placeholder:text-neutral-600 focus:border-cyan-500/50 transition-colors w-full font-mono"
          />
        </div>

        {/* Success/Error Alerts */}
        {error && (
          <div className="flex items-start gap-2 border border-red-500/20 bg-red-950/20 text-red-400 text-[11px] p-2.5 rounded-lg font-mono">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 border border-green-500/20 bg-green-950/20 text-green-400 text-[11px] p-2.5 rounded-lg font-mono">
            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Add Episode Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 disabled:opacity-50 text-neutral-950 text-xs font-mono font-semibold py-2 px-4 rounded-lg select-none hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all duration-300 active:scale-95 cursor-pointer"
        >
          {isSubmitting ? (
            <span className="animate-pulse">Yuklanmoqda...</span>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              <span>YANGI EPIZOD QO'SHISH</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
