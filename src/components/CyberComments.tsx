/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Star, Send, User, Sparkles, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { MOCK_DATABASE } from '../App';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  rank: string;
  rankColor: string;
  text: string;
  rating: number;
  time: string;
}

interface CyberCommentsProps {
  animeId: string;
  isDark: boolean;
}

export default function CyberComments({ animeId, isDark }: CyberCommentsProps) {
  const { user } = useApp();
  const [comments, setComments] = useState<Comment[]>([]);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [newCommentText, setNewCommentText] = useState('');

  // Settle mock comments for different anime categories
  useEffect(() => {
    // Attempt saving comment chains to localStorage per animeId
    const cached = localStorage.getItem(`cyber_comments_${animeId}`);
    if (cached) {
      try {
        setComments(JSON.parse(cached));
      } catch (e) {
        console.error("Comments could not be parsed", e);
      }
    } else {
      // Default high quality starter cyberpunk comments loaded from central MOCK_DATABASE
      const starterComments: Comment[] = MOCK_DATABASE.comments;
      setComments(starterComments);
      localStorage.setItem(`cyber_comments_${animeId}`, JSON.stringify(starterComments));
    }

    // Load rating
    const savedRating = localStorage.getItem(`cyber_rating_${animeId}`);
    if (savedRating) {
      setRating(Number(savedRating));
    } else {
      setRating(0);
    }
  }, [animeId]);

  const handleRatingChange = (newVal: number) => {
    setRating(newVal);
    localStorage.setItem(`cyber_rating_${animeId}`, String(newVal));
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const nickname = user?.email?.split('@')[0] || user?.displayName || 'm7515386';
    const newComment: Comment = {
      id: String(Date.now()),
      author: nickname,
      avatar: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=120&auto=format&fit=crop&q=80',
      rank: nickname === 'Guest_Netrunner' || nickname === 'm7515386' ? 'Sector Ghost' : 'Certified User',
      rankColor: 'text-violet-400 border-violet-400/40 bg-violet-950/35',
      text: newCommentText,
      rating: rating > 0 ? rating : 5,
      time: 'Hozirgina'
    };

    const updated = [newComment, ...comments];
    setComments(updated);
    localStorage.setItem(`cyber_comments_${animeId}`, JSON.stringify(updated));
    setNewCommentText('');
  };

  return (
    <div 
      id="cyber-comments-section"
      className={`border rounded-xl p-5 md:p-6 transition-all duration-500 ${
        isDark 
          ? 'bg-neutral-950/80 border-neutral-900 shadow-[0_4px_30px_rgba(0,0,0,0.4)] backdrop-blur-md' 
          : 'bg-white border-slate-200 shadow-md'
      }`}
    >
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-900/45">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400 animate-pulse" />
          <h3 className={`text-sm font-mono font-black uppercase tracking-widest ${
            isDark ? 'text-cyan-400 [text-shadow:0_0_8px_rgba(34,211,238,0.45)]' : 'text-slate-800'
          }`}>
            MUHOKAMALAR ({comments.length})
          </h3>
        </div>
        
        {/* Interactive glowing Neon Rating stars */}
        <div className="flex items-center gap-1.5 bg-neutral-900/40 p-1.5 px-3 rounded-xl border border-neutral-800/80">
          <span className="text-[9px] font-mono font-bold text-neutral-400 tracking-wider">BAHO:</span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const isActive = star <= (hoveredRating || rating);
              return (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => handleRatingChange(star)}
                  className="transition-transform active:scale-75 duration-200 select-none outline-none cursor-pointer"
                >
                  <Star 
                    className={`w-3.5 h-3.5 transition-all duration-300 ${
                      isActive 
                        ? 'text-yellow-400 fill-current drop-shadow-[0_0_6px_rgba(250,204,21,0.7)] scale-110' 
                        : 'text-neutral-600 hover:text-yellow-500/55'
                    }`} 
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Comment Input Form with beautiful cyber aesthetics */}
      <form onSubmit={handleAddComment} className="flex flex-col gap-3 mb-6 bg-neutral-900/15 p-4 rounded-xl border border-neutral-900/60 shadow-inner">
        <div className="flex items-end gap-2.5">
          <textarea
            placeholder="Sharh yozing..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            rows={2}
            className={`flex-1 text-xs px-3.5 py-3 rounded-lg border outline-none resize-none transition-all duration-300 font-sans leading-relaxed ${
              isDark 
                ? 'bg-neutral-950/70 border-neutral-800 focus:border-purple-500 text-white placeholder-neutral-500 focus:shadow-[0_0_10px_rgba(168,85,247,0.25)]' 
                : 'bg-white border-slate-200 focus:border-indigo-500 text-slate-800 placeholder-slate-400 focus:shadow-[0_2px_8px_rgba(0,0,0,0.04)]'
            }`}
          />
          <button
            type="submit"
            className="p-3 px-4 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-650 text-white font-mono text-xs font-bold hover:opacity-90 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 select-none shrink-0 cursor-pointer shadow-[0_4px_15px_rgba(99,102,241,0.3)] hover:shadow-[0_4px_20px_rgba(99,102,241,0.55)]"
          >
            <span>Yuborish</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="flex flex-col gap-4 max-h-[350px] overflow-y-auto pr-2 cyber-scrollbar">
        <AnimatePresence initial={false}>
          {comments.map((cm) => (
            <motion.div
              key={cm.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className={`border p-4 rounded-xl flex items-start gap-3 w-full transition-all hover:bg-neutral-900/5 ${
                isDark 
                  ? 'border-neutral-900/80 bg-neutral-950/50 hover:border-neutral-800' 
                  : 'border-slate-100 bg-slate-50/50 hover:bg-white shadow-sm hover:shadow'
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <div className="w-9 h-9 rounded-full border border-neutral-800 p-0.5 overflow-hidden shadow">
                  <img src={cm.avatar} alt={cm.author} className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex items-center gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className={`w-2 h-2 ${star <= cm.rating ? 'text-yellow-500 fill-current' : 'text-neutral-700'}`} 
                    />
                  ))}
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold font-mono ${isDark ? 'text-neutral-100' : 'text-slate-800'}`}>
                      {cm.author}
                    </span>
                    <span className={`text-[8px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${cm.rankColor}`}>
                      {cm.rank}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-neutral-500 whitespace-nowrap">
                    {cm.time}
                  </span>
                </div>
                <p className={`text-[11.5px] leading-relaxed font-sans ${isDark ? 'text-neutral-300' : 'text-slate-650'}`}>
                  {cm.text}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {comments.length === 0 && (
          <div className="text-center py-8 text-neutral-500 font-mono text-xs">
            Hech qanday kiber-sharh yo'q. Birinchilardan bo'lib fikringizni bildiring!
          </div>
        )}
      </div>
    </div>
  );
}
