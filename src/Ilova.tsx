/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, db, auth } from './firebase';
import { collection, addDoc, getDocs, onSnapshot } from 'firebase/firestore';
import VideoPlayer from './components/VideoPlayer';
import EpisodeList from './components/EpisodeList';
import HeartPopButton from './components/HeartPopButton';
import CyberComments from './components/CyberComments';
import UserProfile from './components/UserProfile';
import { Tv, Flame, Star, Sparkles, Home, Search, Library, User, Heart, Play, UserCheck, ShieldAlert, CheckCircle2, ChevronLeft, ChevronRight, X, Sun, Moon, Mic, MicOff, History, Shield, PlusCircle, Trash, Edit, ArrowLeft } from 'lucide-react';
import { Anime } from './types';
import { motion, AnimatePresence } from 'motion/react';
// @ts-ignore
import { createClient } from 'https://esm.sh/@supabase/supabase-js';

const rawSupabaseUrl = 'sb_publishable_bsqaoz_94NEO2pi5NfxU_g_LHDNO3Xz';
const rawSupabaseAnonKey = 'sb_secret_nBIhY-3ZquY0GMf9SI_l2Q_UZm0B4QC';

// Safe builder to prevent initialization crashes for invalid/non-HTTP URLs
const formatSupabaseUrl = (url: string): string => {
  if (!url) return 'https://placeholder.supabase.co';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  // Domain hostnames cannot contain underscores "_". Replace with hyphen "-"
  const sanitized = trimmed.replace(/_/g, '-').toLowerCase();
  if (/^[a-z0-9\-]+$/.test(sanitized)) {
    return `https://${sanitized}.supabase.co`;
  }
  // Default fallback valid HTTP URL format to avoid throw/crash
  return 'https://placeholder.supabase.co';
};

const supabaseUrl = formatSupabaseUrl(rawSupabaseUrl);
const supabaseAnonKey = rawSupabaseAnonKey || 'placeholder_anon_key';

let supabaseInstance: any;
try {
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
} catch (e) {
  console.warn("Supabase initialization failed natively, falling back to a dummy safe handler:", e);
  supabaseInstance = {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session: null }, error: null }),
    },
    from: () => ({
      select: () => ({
        eq: () => Promise.resolve({ data: [], error: null }),
        select: () => Promise.resolve({ data: [], error: null }),
        order: () => Promise.resolve({ data: [], error: null }),
        single: () => Promise.resolve({ data: null, error: null }),
        then: (cb: any) => cb({ data: [], error: null }),
      }),
      insert: () => Promise.resolve({ data: null, error: { message: "Mock Mode" } }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
      delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    })
  };
}

export const supabase = supabaseInstance;

// Global consolidated central simulated database containing high-quality starting contents
export const MOCK_DATABASE = {
  animes: [
    {
      id: 'cyberpunk_edgerunners',
      title: 'Cyberpunk Edgerunners',
      description: 'Texnologiyalar va tana modifikatsiyasi bilan to\'lib-toshgan kelajak megapolisida, ko\'chada yashovchi yosh yigit edgerunner - kiber-yollanma qonunbuzarga aylanadi.',
      coverUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
      category: 'Kiberpank / Ekshn',
      rating: 9.2,
      neonColor: '#facc15', // Bright Cyber Yellow/Green
      episodes: [
        {
          id: 'ep1',
          title: '1-Qism: Kiber olovi ortida',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
          duration: '14:55'
        },
        {
          id: 'ep2',
          title: '2-Qism: Sandevistan uyg\'onishi',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          duration: '10:00'
        },
        {
          id: 'ep3',
          title: '3-Qism: Megapolis tunlari',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          duration: '12:40'
        }
      ]
    },
    {
      id: 'sintetika_2099',
      title: 'Synthetica: 2099',
      description: 'Insoniyat ongini sun\'iy intellekt tarmoqlariga ko\'chirish davrida yuguruvchilar guruhi global serverlar ortidagi haqiqatni fosh etishga intiladi.',
      coverUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
      category: 'Neon / Sci-Fi',
      rating: 8.7,
      neonColor: '#22c55e', // Cyber Emerald Green
      episodes: [
        {
          id: 'synt1',
          title: '1-Qism: Matrix Signal',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          duration: '10:53'
        },
        {
          id: 'synt2',
          title: '2-Qism: Kvant Xotirasi',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          duration: '12:10'
        }
      ]
    },
    {
      id: 'neon_shinobi',
      title: 'Neon Shinobi',
      description: 'Yashirin texnologik klan a\'zosi bo\'lgan ninja kelajak kiber-korporatsiyasining zulmiga qarshi yolg\'iz urush e\'lon qiladi.',
      coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
      category: 'Ekshn / Kuzi',
      rating: 8.9,
      neonColor: '#06b6d4', // Holographic Cyan Blue
      episodes: [
        {
          id: 'ns1',
          title: '1-Qism: Soya va Kvant',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
          duration: '15:20'
        }
      ]
    },
    {
      id: 'rebel_horizon',
      title: 'Rebel Horizon',
      description: 'Kosmik stansiyada isyon ko\'targan muhojirlarning hayoti va yashash uchun ketayotgan kurashlari xronikasi.',
      coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      category: 'Kosmos / Drama',
      rating: 9.0,
      neonColor: '#a855f7', // Rebel Purple Glow
      episodes: [
        {
          id: 'rh1',
          title: '1-Qism: Gravitatsiyasiz isyon',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
          duration: '11:15'
        }
      ]
    },
    {
      id: 'kvant_tanis',
      title: 'Kvant Tanis: Yangi Dunyo',
      description: 'Kvant hisoblash tizimlari mustaqil ongga erishganda, yosh fizik olamlararo to\'qnashuvni to\'xtatish yo\'lini izlaydi.',
      coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
      category: 'Kvant / Ilmiy-fantastika',
      rating: 9.3,
      neonColor: '#ec4899', // Hot Laser Pink
      episodes: [
        {
          id: 'kvt1',
          title: '1-Qism: Muvozanat va Kaos',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
          duration: '13:45'
        }
      ]
    },
    {
      id: 'soya_sayohatchilari',
      title: 'Soya Sayohatchilari',
      description: 'Megapolisning eng quyosh tushmaydigan pastki qismlarida kiber-detektivlar guruhi g\'ayritabiiy jinoyatlarni fosh qiladi.',
      coverUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&auto=format&fit=crop&q=80',
      category: 'Kiber-detektiv',
      rating: 8.6,
      neonColor: '#3b82f6', // Deep Sector Blue
      episodes: [
        {
          id: 'soya1',
          title: '1-Qism: Qorong\'u Ko\'chadagi To\'qnashuv',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          duration: '14:10'
        }
      ]
    },
    {
      id: 'tokio_reyderlari',
      title: 'Tokio Reyderlari',
      description: 'Kechki Tokio ko\'chalarida neon chiroqlari ostida o\'ta yuqori tezlikda kiber-mototsikllarda poygalar va katta sarguzashtlar xronikasi.',
      coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
      category: 'Ekshn / Kiber-poyga',
      rating: 9.1,
      neonColor: '#f97316', // High-Speed Orange Spark
      episodes: [
        {
          id: 'tr1',
          title: '1-Qism: Tunggi Neon Shabadasi',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          duration: '12:00'
        }
      ]
    },
    {
      id: 'cyber_samuray',
      title: 'Kiber Samuray',
      description: 'Qadimgi samuray imperiyasi kelajak shahrida kiber-mexanik zirhlar va ultra-modern yapon jang san\'atlari bilan qayta tug\'iladi.',
      coverUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
      category: 'Texno / Jangovar',
      rating: 9.5,
      neonColor: '#ef4444', // Bushido Red Core
      episodes: [
        {
          id: 'cs1',
          title: '1-Qism: Bushido Kiber-kodlari',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
          duration: '15:10'
        }
      ]
    }
  ],
  comments: [
    {
      id: '1',
      author: 'Neo_Runner',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      rank: 'Netrunner Elite',
      rankColor: 'text-cyan-400 border-cyan-400/40 bg-cyan-950/35',
      text: 'Vizual effektlar shunchaki aqlbovar qilmas Darajada! Kiberpank megapolisining muhiti va neon chiroqlari har bir kadrda seziladi.',
      rating: 5,
      time: '2 soat oldin'
    },
    {
      id: '2',
      author: 'Kusanagi_9',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
      rank: 'Chome Specialist',
      rankColor: 'text-pink-400 border-pink-400/40 bg-pink-950/35',
      text: 'Epizoddagi jangovar sahnalarning dinamikasi daxshat, saundtreklar esa haqiqiy kiberpank ruhini beryapti! Sandevistan sahnalari menga juda yoqdi.',
      rating: 4,
      time: '5 soat oldin'
    },
    {
      id: '3',
      author: 'Zero_Cool',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
      rank: 'System Hacker',
      rankColor: 'text-emerald-400 border-emerald-400/40 bg-emerald-950/35',
      text: 'Har bir qismini intiqlik bilan kutyapman. Syujet rivojlangani sari qiziqroq bo\'lyapti, korporativ intrigalar ham ajoyib tasvirlangan!',
      rating: 5,
      time: 'Kecha'
    }
  ]
};

const defaultAnimes: Anime[] = MOCK_DATABASE.animes;

const highlightMatchedText = (text: string, query: string) => {
  const cleaned = query.trim().replace(/^#/, '');
  if (!cleaned) return <span>{text}</span>;
  const escapedQuery = cleaned.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  const parts = text.split(regex);
  return (
    <span>
      {parts.map((part, idx) => 
        regex.test(part) ? (
          <mark 
            key={idx} 
            className="bg-cyan-500/30 text-cyan-200 font-extrabold px-1 rounded shadow-[0_0_8px_rgba(34,211,238,0.55)] border-b border-cyan-400"
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  );
};

interface AnimeCardProps {
  key?: string | number;
  a: Anime;
  isDark: boolean;
  likedCards: string[];
  setLikedCards: React.Dispatch<React.SetStateAction<string[]>>;
  isAdmin: boolean;
  setEditingAnime: (anime: Anime) => void;
  deleteAnime: (id: string) => void;
  onSelect: () => void;
  triggerToast: (msg: string, type?: 'success' | 'info' | 'cyber') => void;
  className?: string;
}

interface CollapsibleDescriptionProps {
  description: string;
  isDark: boolean;
}

function CollapsibleDescription({ description, isDark }: CollapsibleDescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = description && description.length > 150;

  return (
    <div className={`border-t pt-3 relative z-10 transition-colors duration-500 ${isDark ? 'border-neutral-900/65' : 'border-slate-100'}`}>
      <p className={`text-xs leading-relaxed font-sans transition-colors duration-500 ${
        isDark ? 'text-neutral-400' : 'text-slate-600'
      } ${!isExpanded && isLong ? 'line-clamp-3' : ''}`}>
        {description}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-1.5 text-[10px] font-mono hover:underline focus:outline-none uppercase tracking-widest cursor-pointer font-bold duration-200 text-yellow-500 hover:text-yellow-400"
        >
          {isExpanded ? "Qisqartirish ▲" : "Davomi... ▼"}
        </button>
      )}
    </div>
  );
}

function AnimeCard({
  a,
  isDark,
  likedCards,
  setLikedCards,
  isAdmin,
  setEditingAnime,
  deleteAnime,
  onSelect,
  triggerToast,
  className
}: AnimeCardProps) {
  const animeNeon = a.neonColor || '#06b6d4';
  const isLiked = likedCards.includes(a.id);

  // Take maximum 2 genres from category to keep card compact
  const genresArray = a.category ? a.category.split(/[,/]/).map(g => g.trim()) : [];
  const displayedGenres = genresArray.slice(0, 2).join(' / ');

  return (
    <div 
      onClick={onSelect}
      className={`group relative flex flex-col ${className || 'w-[200px] shrink-0'} ${isAdmin ? 'h-[255px]' : 'h-[220px]'} border rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer select-none ${
        isDark 
          ? 'border-neutral-900 bg-neutral-950/40 hover:border-cyan-500/25' 
          : 'border-slate-200 bg-white hover:border-indigo-500/30 shadow-sm'
      }`}
      style={{
        boxShadow: isDark 
          ? `0 0 12px ${animeNeon}15` 
          : '0 4px 15px rgba(0,0,0,0.03)'
      }}
    >
      <div className="relative h-[115px] w-full overflow-hidden shrink-0">
        <img 
          src={a.coverUrl} 
          alt={a.title} 
          className="w-full h-full object-cover group-hover:scale-105 duration-500 filter brightness-95"
          referrerPolicy="no-referrer"
        />
        <div className={`absolute inset-0 bg-gradient-to-t via-transparent ${isDark ? 'from-neutral-950/60' : 'from-neutral-900/10'}`} />

        {/* Play icon overlay */}
        <div className="absolute inset-0 bg-neutral-950/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
          <div 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 text-[10px] font-mono font-bold uppercase text-white shadow-lg backdrop-blur-md transform scale-90 group-hover:scale-100 transition-transform duration-300"
            style={{ boxShadow: `0 0 15px ${animeNeon}30` }}
          >
            <Play className="w-3 h-3 fill-current" style={{ color: animeNeon }} />
            <span>TOMOSHA QILISH</span>
          </div>
        </div>

        {/* Top-Right Area: Favorite Heart Button */}
        <div className="absolute top-2 right-2 z-10">
          {/* Favorite marker (Yurakcha) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              let updated;
              if (isLiked) {
                updated = likedCards.filter(id => id !== a.id);
                triggerToast("Sevimli ro'yxatidan o'chirildi", "info");
              } else {
                updated = [...likedCards, a.id];
                triggerToast("Sevimli ro'yxatiga qo'shildi!", "success");
              }
              setLikedCards(updated);
            }}
            className={`p-1.5 rounded-full border shadow-lg backdrop-blur-md transition-all duration-300 cursor-pointer flex items-center justify-center ${
              isLiked
                ? 'bg-red-500/25 border-red-500/40 text-red-500 scale-110 animate-[bounce_0.5s_ease-in-out_1]'
                : 'bg-white/5 border-white/20 text-white/70 hover:text-white hover:scale-110 active:scale-95'
            }`}
            title={isLiked ? "Yoqtirishni bekor qilish" : "Yoqtirish"}
          >
            <Heart className={`w-3.5 h-3.5 transition-transform duration-300 ${isLiked ? 'fill-current scale-110' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-2.5 flex-1 flex flex-col justify-between">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[9px] font-mono leading-none">
            <span className="text-cyan-400 font-extrabold uppercase tracking-widest truncate max-w-[110px]" title={a.category}>
              {displayedGenres}
            </span>
            <span className="text-neutral-500">•</span>
            <div className="flex items-center gap-0.5 text-yellow-500 text-[9px] font-extrabold shrink-0 select-none">
              <Star className="w-2.5 h-2.5 fill-yellow-500 text-yellow-500" />
              <span>{a.rating}</span>
            </div>
          </div>
          
          <h4 className={`text-xs font-black tracking-tight line-clamp-2 leading-tight mt-1 ${isDark ? 'text-white' : 'text-slate-800'}`} title={a.title}>
            {a.title}
          </h4>
          
          {/* Metadata row: Season & Studio & Year */}
          <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-wider mt-1 text-violet-400 truncate line-clamp-1">
            {a.season && <span className="shrink-0">{a.season}</span>}
            {a.season && a.studio && <span className="shrink-0">•</span>}
            {a.studio && <span className="truncate max-w-[100px]" title={a.studio}>{a.studio}</span>}
          </div>
        </div>

        {/* Admin operations */}
        {isAdmin && (
          <div className="flex items-center gap-1.5 mt-1 pt-1 border-t border-dashed border-neutral-800/40 relative z-30 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingAnime(a);
              }}
              className="text-[9px] font-mono px-2 py-0.5 bg-violet-600/30 text-violet-300 border border-violet-500/30 hover:bg-violet-600 hover:text-white rounded uppercase font-bold cursor-pointer transition-all shrink-0"
            >
              Tahrirlash
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const { animes: dbAnimes, currentAnime, setCurrentAnime, currentEpisode, setCurrentEpisode, loading, addEpisode, addAnime, updateAnime, deleteAnime, isAdmin, user } = useApp();
  
  // 2. animes kolleksiyasini Firestore bazasidan o'qib oladigan useEffect funksiyasi
  const [firestoreAnimes, setFirestoreAnimes] = useState<Anime[]>([]);
  useEffect(() => {
    const queryCol = collection(db, 'animes');
    const unsubscribe = onSnapshot(queryCol, (snapshot) => {
      const list: Anime[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as Anime);
      });
      setFirestoreAnimes(list);
    }, (error) => {
      console.warn("onSnapshot failed inside Ilova.tsx Dashboard:", error);
    });
    return () => unsubscribe();
  }, []);

  // Navigation active tab
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'library' | 'profile' | 'admin'>('home');
  const currentPage = activeTab;

  // Route Guard for Admin Panel
  useEffect(() => {
    if (activeTab === 'admin') {
      if (!user || user.role !== 'admin' || !isAdmin) {
        setActiveTab('home');
        triggerToast("Ruxsat berilmadi: Siz admin emassiz!", "info");
      }
    }
  }, [activeTab, user?.role, user?.uid, isAdmin]);

  // Admin Panel Tab & Form states
  const [adminSubTab, setAdminSubTab] = useState<'add_anime' | 'manage_episodes'>('add_anime');
  const [newAnimeTitle, setNewAnimeTitle] = useState('');
  const [newAnimeDesc, setNewAnimeDesc] = useState('');
  const [newAnimeCategory, setNewAnimeCategory] = useState('');
  const [newAnimeCover, setNewAnimeCover] = useState('');
  const [newAnimeStudio, setNewAnimeStudio] = useState('');
  const [studioInput, setStudioInput] = useState('');
  const [newAnimeYear, setNewAnimeYear] = useState('2026');
  const [newAnimeCountry, setNewAnimeCountry] = useState('Yaponiya');
  const [newAnimeDubStudio, setNewAnimeDubStudio] = useState('Anibro');
  const [newAnimeSeason, setNewAnimeSeason] = useState('1-Fasl');
  const [newAnimeRating, setNewAnimeRating] = useState('8.5');
  const [newAnimeStatus, setNewAnimeStatus] = useState<'Ongoing' | 'Tugallangan'>('Ongoing');
  const [newAnimeEpisodes, setNewAnimeEpisodes] = useState<{ id: string; title: string; videoUrl: string; duration?: string }[]>([
    { id: 'initial_0', title: '1-Qism', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', duration: '24:00' }
  ]);
  const [adminAnimeId, setAdminAnimeId] = useState('');
  
  // New episode states in admin
  const [adminEpTitle, setAdminEpTitle] = useState('');
  const [adminEpVideoUrl, setAdminEpVideoUrl] = useState('');
  const [adminEpDuration, setAdminEpDuration] = useState('');
  
  const [editingAnime, setEditingAnime] = useState<Anime | null>(null);
  const [adminIsSubmitting, setAdminIsSubmitting] = useState(false);

  // Custom Cyberpunk Toast notifications
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'cyber' } | null>(null);
  const triggerToast = (msg: string, type: 'success' | 'info' | 'cyber' = 'cyber') => {
    setToast({ message: msg, type });
  };
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  
  // Local bookmarks/library state
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('savedAnimes');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Saved animes could not be parsed", e);
        }
      }
    }
    return ['cyberpunk_edgerunners', 'cyber_samuray'];
  });

  // Sync bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem('savedAnimes', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Local likedCards state
  const [likedCards, setLikedCards] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('likedCards');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Liked cards could not be parsed", e);
        }
      }
    }
    return [];
  });

  // Sync likedCards to localStorage
  useEffect(() => {
    localStorage.setItem('likedCards', JSON.stringify(likedCards));
  }, [likedCards]);
  
  // Search state query
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  
  // Recent searches stored in localStorage
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('recent_searches');
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        console.error("Recent searches could not be parsed", e);
      }
    }
    return [];
  });

  const addToRecentSearches = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      localStorage.setItem('recent_searches', JSON.stringify(updated));
      return updated;
    });
  };

  // Auto-save search queries with custom input debounce
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;
    const delayDebounce = setTimeout(() => {
      addToRecentSearches(trimmed);
    }, 1500); // Wait 1.5 seconds of silence before auto-saving
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // ⚡ KIBER-CHANCE (Matrix Randomizer) State & Handler
  const [isShuffling, setIsShuffling] = useState(false);
  const [shufflingTitle, setShufflingTitle] = useState('');
  const [shuffleSymbol, setShuffleSymbol] = useState('');

  const triggerKiberChance = () => {
    const sourceAnimes = dbAnimes && dbAnimes.length > 0 ? dbAnimes : defaultAnimes;
    if (sourceAnimes.length === 0) return;
    setIsShuffling(true);
    let duration = 1000; // 1 second
    let intervalTime = 60; // 60ms updates
    let elapsed = 0;

    const matrixChars = ["ｦ", "ｧ", "ｨ", "ｩ", "ｪ", "ｫ", "ｱ", "ｲ", "ｳ", "ｴ", "ｵ", "ｶ", "ｷ", "ｸ", "ｹ", "ｺ", "ｻ", "ｼ", "ｽ", "ｾ", "ｿ", "1", "0", "X", "Y", "Z", "$", "#", "@"];

    const interval = setInterval(() => {
      const randIndex = Math.floor(Math.random() * sourceAnimes.length);
      const randAnime = sourceAnimes[randIndex];
      setShufflingTitle(randAnime.title);
      
      let symbols = '';
      for (let i = 0; i < 8; i++) {
        symbols += matrixChars[Math.floor(Math.random() * matrixChars.length)];
      }
      setShuffleSymbol(symbols);

      elapsed += intervalTime;
      if (elapsed >= duration) {
        clearInterval(interval);
        
        const finalAnime = sourceAnimes[randIndex];
        setIsShuffling(false);
        setCurrentAnime(finalAnime);
        if (finalAnime.episodes && finalAnime.episodes.length > 0) {
          setCurrentEpisode(finalAnime.episodes[0]);
        }
        setActiveTab('home');
        triggerToast("Siz uchun maxsus kiber-tanlov!", "success");
      }
    }, intervalTime);
  };

  // Voice Search states
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Dynamically access SpeechRecognition
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionClass) {
      const rec = new SpeechRecognitionClass();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'uz-UZ'; // Tailored for Uzbek speech recognition matching the application's native language

      rec.onstart = () => {
        setIsListening(true);
        triggerToast("Ovozli qidiruv faollashtirildi... Gapiring", "info");
      };

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        if (transcript) {
          // Normalize transcript (remove trailing punctuation if any)
          const cleanTranscript = transcript.replace(/[.?!,;]$/, '');
          setSearchQuery(cleanTranscript);
          triggerToast(`Natija: "${cleanTranscript}"`, "success");
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e.error);
        if (e.error === 'not-allowed') {
          triggerToast("Mikrofon ruxsati berilmagan!", "cyber");
        } else if (e.error === 'no-speech') {
          triggerToast("Ovoz eshitilmadi, qaytadan urinib ko'ring.", "cyber");
        } else {
          triggerToast(`Ovozni aniqlashda xato: ${e.error}`, "cyber");
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleVoiceSearch = () => {
    if (!recognitionRef.current) {
      triggerToast("Ovozli qidiruv sizning brauzeringizda qo'llab-quvvatlanmaydi!", "cyber");
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error("Failed to stop speech recognition:", err);
      }
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
        triggerToast("Mikrofonni faollashtirishda xatolik yuz berdi.", "cyber");
      }
    }
  };

  // Cyber-Night mode scheduler state (enabled by default)
  const [cyberNightEnabled, setCyberNightEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cyber_night_enabled');
      return saved !== 'false'; // Default to true
    }
    return true;
  });

  // Theme state: automatic prefers-color-scheme detection with fallback/manual localStorage overrides, or Cyber-Night scheduler fallback
  const [themeIsDark, setThemeIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const cyberNightActive = localStorage.getItem('cyber_night_enabled') !== 'false';
      if (cyberNightActive) {
        const hours = new Date().getHours();
        return hours >= 19 || hours < 7;
      }
      const saved = localStorage.getItem('anime_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true; // Default dark cyberpunk theme
  });

  const isDark = activeTab === 'admin' ? true : themeIsDark;
  const setIsDark = setThemeIsDark;

  // Cyber-Night Effect Scheduler: check current local time every 30 seconds
  useEffect(() => {
    if (!cyberNightEnabled) return;

    const checkCyberNightSchedule = () => {
      const hours = new Date().getHours();
      const shouldBeDark = hours >= 19 || hours < 7;
      
      setIsDark((prevDark) => {
        if (prevDark !== shouldBeDark) {
          triggerToast(
            shouldBeDark 
              ? "Cyber-Night faollashdi: Tungi rejimga o'tildi (19:00)" 
              : "Cyber-Night faollashdi: Kunduzgi rejimga o'tildi (07:00)", 
            "info"
          );
          return shouldBeDark;
        }
        return prevDark;
      });
    };

    // Check immediately
    checkCyberNightSchedule();

    const intervalId = setInterval(checkCyberNightSchedule, 30000); // 30 seconds check
    return () => clearInterval(intervalId);
  }, [cyberNightEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      // Only react to OS settings if Cyber-Night scheduler AND manual selection are not active
      if (!cyberNightEnabled && !localStorage.getItem('anime_theme')) {
        setIsDark(e.matches);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [cyberNightEnabled]);

  const toggleTheme = () => {
    const nextVal = !isDark;
    setIsDark(nextVal);
    localStorage.setItem('anime_theme', nextVal ? 'dark' : 'light');
    
    // If Cyber-Night scheduler was active, turn it off to respect the user's manual choice
    if (cyberNightEnabled) {
      setCyberNightEnabled(false);
      localStorage.setItem('cyber_night_enabled', 'false');
      triggerToast("Cyber-Night avto-jadvali o'chirildi (Tizim qo'lda sozlash rejimida)", "cyber");
    } else {
      triggerToast(nextVal ? "Tungi kiber-rejim yoqildi" : "Kunduzgi kiber-rejim yoqildi", "success");
    }
  };

  const toggleCyberNight = () => {
    const newVal = !cyberNightEnabled;
    setCyberNightEnabled(newVal);
    localStorage.setItem('cyber_night_enabled', newVal ? 'true' : 'false');
    if (newVal) {
      // Remove any explicit manual theme override to let scheduler control it immediately
      localStorage.removeItem('anime_theme');
      triggerToast("Cyber-Night faollashtirildi (19:00 - 07:00 avto-qorong'u)", "success");
    } else {
      triggerToast("Cyber-Night o'chirildi, joriy rejim saqlandi", "info");
    }
  };

  // Selected Genre Filter state
  const [selectedGenre, setSelectedGenre] = useState<string>('Barchasi');
  const [isGenreExpanded, setIsGenreExpanded] = useState(true);

  // Local history state for continue watching
  const [historyItem, setHistoryItem] = useState<{
    animeId: string;
    animeTitle: string;
    coverUrl: string;
    episodeId: string;
    episodeTitle: string;
    neonColor?: string;
  } | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('anime_history');
      if (stored) {
        setHistoryItem(JSON.parse(stored));
      }
    } catch (e) {
      console.error("History could not be loaded", e);
    }
  }, []);

  // Update history when currentAnime and currentEpisode exist
  useEffect(() => {
    if (currentAnime && currentEpisode) {
      const item = {
        animeId: currentAnime.id,
        animeTitle: currentAnime.title,
        coverUrl: currentAnime.coverUrl,
        episodeId: currentEpisode.id,
        episodeTitle: currentEpisode.title,
        neonColor: currentAnime.neonColor
      };
      localStorage.setItem('anime_history', JSON.stringify(item));
      setHistoryItem(item);
    }
  }, [currentAnime?.id, currentAnime?.title, currentAnime?.coverUrl, currentAnime?.neonColor, currentEpisode?.id, currentEpisode?.title]);

  // Scroll to top smoothly when changing episodes, entering video player, or changing active tab
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentEpisode?.id, activeTab]);

  // Window width tracking for responsive 3D design
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;

  // Refs for horizontal scrolling carousels
  const ongoingRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // Smooth scrolling function helper
  const scroll = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const container = ref.current;
      const card = container.firstElementChild as HTMLElement;
      const cardWidth = card ? card.offsetWidth : 208; // fallback to 208px
      const gap = 16; 
      const scrollAmount = cardWidth + gap;
      
      if (direction === 'left') {
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }
  };

  // Fallback data system to ensure the app has immediate layout
  const animes = useMemo(() => {
    const sourceAnimes = firestoreAnimes.length > 0 ? firestoreAnimes : dbAnimes;
    return sourceAnimes.length > 0 ? sourceAnimes : defaultAnimes;
  }, [firestoreAnimes, dbAnimes]);

  const carouselAnimes = useMemo(() => animes.slice(0, 5), [animes]);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const activeAnimeImage = carouselAnimes[carouselIndex]?.coverUrl || '';

  // Calculate dynamic adaptive neon accent color reactively
  const currentNeon = useMemo(() => {
    if (activeTab === 'admin') {
      return '#ef4444'; // Hacker Crimson Red
    }
    if (currentAnime) {
      return currentAnime.neonColor || '#00f0ff';
    }
    return carouselAnimes[carouselIndex]?.neonColor || '#00f0ff';
  }, [currentAnime, carouselAnimes, carouselIndex, activeTab]);

  const [timerTrigger, setTimerTrigger] = useState(0);

  const nextAnime = useCallback(() => {
    if (carouselAnimes.length === 0) return;
    setCarouselIndex((prev) => (prev + 1) % carouselAnimes.length);
  }, [carouselAnimes]);

  const prevAnime = useCallback(() => {
    if (carouselAnimes.length === 0) return;
    setCarouselIndex((prev) => (prev - 1 + carouselAnimes.length) % carouselAnimes.length);
  }, [carouselAnimes]);

  // Auto-rotation 7.5s timer
  useEffect(() => {
    if (carouselAnimes.length === 0) return;
    const interval = setInterval(() => {
      nextAnime();
    }, 7500);
    return () => clearInterval(interval);
  }, [carouselAnimes, timerTrigger, nextAnime]);

  // Swipe and wheel interaction refs & state for "Chirpirak" (fast transition) / Trackpad
  const [isFastTransition, setIsFastTransition] = useState(false);
  const dragStartTimeRef = useRef<number>(0);
  const lastWheelTimeRef = useRef<number>(0);

  // Swipe states & handlers for the 3D banner
  const [startX, setStartX] = useState<number | null>(null);
  const [startY, setStartY] = useState<number | null>(null);
  const [isMoved, setIsMoved] = useState(false);

  const handleDragStart = (clientX: number, clientY: number) => {
    setStartX(clientX);
    setStartY(clientY);
    setIsMoved(false);
    dragStartTimeRef.current = Date.now();
  };

  const handleDragMove = (clientX: number, clientY: number) => {
    if (startX === null || startY === null) return;
    const diffX = clientX - startX;
    const diffY = clientY - startY;
    if (Math.abs(diffX) > 10 || Math.abs(diffY) > 10) {
      setIsMoved(true);
    }
  };

  const handleDragEnd = (clientX: number, clientY: number) => {
    if (startX === null) return;
    const diffX = clientX - startX;
    const duration = Date.now() - dragStartTimeRef.current;
    
    // Calculate swipe velocity (pixels per millisecond)
    const velocity = Math.abs(diffX) / (duration || 1);

    if (Math.abs(diffX) > 50) {
      let steps = 1;
      // If user swipes extremely fast (< 300ms) with high momentum
      if (duration < 300) {
        if (velocity > 2.2) {
          steps = 3; // Fast spin - skip 3 slides
        } else if (velocity > 1.2) {
          steps = 2; // Medium fast spin - skip 2 slides
        }
      }

      // Transition durations: 0.25s for fast inertia rotation, 0.65s for regular
      if (steps > 1) {
        setIsFastTransition(true);
        setTimeout(() => {
          setIsFastTransition(false);
        }, 350);
      } else {
        const isFast = duration < 300;
        setIsFastTransition(isFast);
        if (isFast) {
          setTimeout(() => {
            setIsFastTransition(false);
          }, 350);
        }
      }

      const rotateDirection = diffX > 0 ? -1 : 1;
      const change = rotateDirection * steps;

      if (carouselAnimes.length > 0) {
        setCarouselIndex((prev) => (prev + change + carouselAnimes.length * 10) % carouselAnimes.length);
      }
      setTimerTrigger((prev) => prev + 1); // Reset auto-rotate timer instantly
    }
    
    setStartX(null);
    setStartY(null);
    setTimeout(() => {
      setIsMoved(false);
    }, 150);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > 20) {
      const now = Date.now();
      // Debounce window of 500ms to prevent trackpad multiple instant triggers
      if (now - lastWheelTimeRef.current > 500) {
        setIsFastTransition(true);
        setTimeout(() => {
          setIsFastTransition(false);
        }, 350);

        if (e.deltaX > 0) {
          nextAnime();
        } else {
          prevAnime();
        }
        setTimerTrigger((prev) => prev + 1); // Reset interval timer
        lastWheelTimeRef.current = now;
      }
    }
  };

  // Sync carousel if currentAnime shifts to one of the carousel items
  useEffect(() => {
    if (currentAnime) {
      const idx = carouselAnimes.findIndex(a => a.id === currentAnime.id);
      if (idx !== -1 && idx !== carouselIndex) {
        setCarouselIndex(idx);
      }
    }
  }, [currentAnime?.id, carouselAnimes.map(a => a.id).join(','), carouselIndex]);

  // Activate first anime initially on mount if none is active
  useEffect(() => {
    if (animes.length > 0 && !currentAnime) {
      setCurrentAnime(animes[0]);
    }
  }, [animes.length, currentAnime?.id, setCurrentAnime]);

  // Filtered anime list based on selected genre (for home page carousels)
  const homeFilteredAnimes = useMemo(() => {
    if (selectedGenre === 'Barchasi') return animes;
    const lowerGenre = selectedGenre.toLowerCase();
    return animes.filter(a => {
      const cat = a.category.toLowerCase();
      const title = a.title.toLowerCase();
      if (lowerGenre === 'jangari') {
        return cat.includes('ekshn') || cat.includes('jangovar') || cat.includes('poyga') || cat.includes('jangari') || title.includes('jangari') || title.includes('edgerunners') || title.includes('shinobi') || title.includes('samuray');
      }
      if (lowerGenre === 'isekai') {
        return cat.includes('isekai') || cat.includes('kuzi') || cat.includes('portal') || cat.includes('sci-fi') || cat.includes('kvant') || cat.includes('detektiv') || title.includes('isekai');
      }
      if (lowerGenre === 'romantika') {
        return cat.includes('romantika') || cat.includes('drama') || cat.includes('love') || cat.includes('romantiki') || title.includes('romantika') || title.includes('rebel');
      }
      return cat.includes(lowerGenre) || title.includes(lowerGenre);
    });
  }, [animes, selectedGenre]);

  // Category Filtering Rules for Crunchyroll/Netflix design:
  const ongoingAnimes = useMemo(() => {
    return homeFilteredAnimes.filter(a => a.status === 'Ongoing' || !a.status);
  }, [homeFilteredAnimes]);

  const completedAnimes = useMemo(() => {
    return homeFilteredAnimes.filter(a => a.status === 'Tugallangan' && a.rating <= 7.5);
  }, [homeFilteredAnimes]);

  const topAnimes = useMemo(() => {
    return homeFilteredAnimes.filter(a => a.status === 'Tugallangan' && a.rating > 7.5);
  }, [homeFilteredAnimes]);

  // Bookmarking toggle mechanism
  const toggleBookmark = (animeId: string) => {
    if (bookmarks.includes(animeId)) {
      setBookmarks(bookmarks.filter(id => id !== animeId));
    } else {
      setBookmarks([...bookmarks, animeId]);
    }
  };

  // Helper to match predefined Uzbek categories to tags
  const matchesGenre = (a: any, genre: string) => {
    const cat = a.category ? a.category.toLowerCase() : '';
    const title = a.title ? a.title.toLowerCase() : '';
    const desc = a.description ? a.description.toLowerCase() : '';
    const lowerGenre = genre.toLowerCase().trim();

    if (lowerGenre === 'jangari') {
      return cat.includes('ekshn') || cat.includes('jangovar') || cat.includes('poyga') || cat.includes('jangari') || title.includes('jangari') || title.includes('edgerunners') || title.includes('shinobi') || title.includes('samuray');
    }
    if (lowerGenre === 'isekai') {
      return cat.includes('isekai') || cat.includes('kuzi') || cat.includes('portal') || cat.includes('sci-fi') || cat.includes('kvant') || cat.includes('detektiv') || title.includes('isekai');
    }
    if (lowerGenre === 'romantika') {
      return cat.includes('romantika') || cat.includes('drama') || cat.includes('love') || cat.includes('romantiki') || title.includes('romantika') || title.includes('rebel');
    }
    if (lowerGenre === 'komediya') {
      return cat.includes('komediya') || cat.includes('komedi') || cat.includes('funny') || cat.includes('hazil') || title.includes('komediya');
    }
    if (lowerGenre === 'fantastika') {
      return cat.includes('fantastika') || cat.includes('fantasy') || cat.includes('sehr') || cat.includes('magic') || cat.includes('sci-fi') || title.includes('fantastika');
    }
    if (lowerGenre === 'sarguzasht') {
      return cat.includes('sarguzasht') || cat.includes('adventure') || cat.includes('sayohat') || title.includes('sarguzasht');
    }
    return cat.includes(lowerGenre) || title.includes(lowerGenre) || desc.includes(lowerGenre);
  };

  // Filtered anime list for search tab
  const filteredAnimes = useMemo(() => {
    const query = searchQuery.trim().replace(/^#/, '').toLowerCase();
    
    return animes.filter(a => {
      // If a query exists, it needs to match name, tags, or description
      const matchesQuery = !query ? true : (
        a.title.toLowerCase().includes(query) ||
        a.category.toLowerCase().includes(query) ||
        a.description.toLowerCase().includes(query)
      );

      // If selectedGenres are active, it must match at least one of them
      const matchesSelectedGenres = selectedGenres.length === 0 ? true : (
        selectedGenres.some(g => matchesGenre(a, g))
      );

      return matchesQuery && matchesSelectedGenres;
    });
  }, [animes, searchQuery, selectedGenres]);

  // Library animelist
  const libraryAnimes = useMemo(() => {
    return animes.filter(a => bookmarks.includes(a.id) || likedCards.includes(a.id));
  }, [animes, bookmarks, likedCards]);

  // Start watching active anime
  const handleStartWatch = (anime: Anime) => {
    setActiveTab('home');
    setCurrentAnime(anime);
    if (anime.episodes && anime.episodes.length > 0) {
      setCurrentEpisode(anime.episodes[0]);
    } else {
      alert("Bu anime uchun hozircha epizod yuklanmagan!");
    }
  };

  // Continue watching action click
  const handleContinueWatchingClick = () => {
    if (!historyItem) return;
    const anime = animes.find(a => a.id === historyItem.animeId);
    if (anime) {
      setActiveTab('home');
      setCurrentAnime(anime);
      const episode = anime.episodes?.find(e => e.id === historyItem.episodeId) || anime.episodes?.[0];
      if (episode) {
        setCurrentEpisode(episode);
      } else {
        alert("Bu anime uchun hozircha epizod yuklanmagan!");
      }
    } else {
      alert("Bu anime topilmadi!");
    }
  };

  if (loading) {
    return (
      <div 
        id="app-global-loader"
        className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-6 text-center"
      >
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-cyan-500/20 border-t-cyan-400 animate-spin" />
          <div className="absolute w-24 h-24 rounded-full border border-pink-500/30 animate-ping opacity-35" />
        </div>
        <h2 className="text-sm font-semibold tracking-widest text-cyan-400 font-mono mt-6 [text-shadow:0_0_8px_rgba(34,211,238,0.5)] uppercase">
          ANIVERSE YUKLANMOQDA...
        </h2>
        <p className="text-[10px] text-neutral-500 font-mono mt-2">
          Kvant serverlari va xavfsiz kanallar bog'lanmoqda
        </p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-all duration-500 flex flex-col font-sans relative overflow-x-hidden scrollbar-hide w-full max-w-full pb-28 selection:bg-cyan-500/30 selection:text-cyan-200 ${isDark ? 'bg-neutral-950 text-neutral-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* 🟢 FLOATING TOP-LEVEL GLOBAL BACK BUTTON */}
      {currentEpisode && (
        <button 
          onClick={() => {
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
            }
            setCurrentEpisode(null);
          }}
          className={`fixed top-[15px] left-[15px] z-[9999] w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full border transition-all duration-300 transform hover:scale-110 active:scale-90 cursor-pointer shadow-2xl backdrop-blur-md ${
            isDark 
              ? 'bg-neutral-950/90 border-cyan-500/35 text-cyan-400 hover:text-white hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(6,182,212,0.55)]'
              : 'bg-white/95 border-slate-300 text-slate-800 hover:text-indigo-950 hover:border-indigo-500 hover:shadow-[0_4px_15px_rgba(0,0,0,0.12)]'
          }`}
          title="Orqaga Qaytish"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}
      
      {/* CRT Scanline and Scanner Overlay */}
      {isDark && (
        <>
          <div className="crt-overlay" />
          <div className="crt-scanner" />
        </>
      )}
      
      {/* Cyberpunk Toast alerts display */}
      {toast && (
        <div 
          id="cyber-toast"
          className="fixed top-20 right-4 z-55 max-w-sm p-4 rounded-xl border flex items-center gap-3 shadow-2xl animate-fade-in backdrop-blur-md transition-all duration-350"
          style={{
            backgroundColor: isDark ? 'rgba(10, 10, 10, 0.9)' : 'rgba(255, 255, 255, 0.95)',
            borderColor: toast.type === 'success' ? '#10b981' : toast.type === 'info' ? '#3b82f6' : currentNeon,
            boxShadow: `0 0 20px ${toast.type === 'success' ? '#10b981' : toast.type === 'info' ? '#3b82f6' : currentNeon}33`
          }}
        >
          <div 
            className="w-2 h-2 rounded-full animate-ping shrink-0"
            style={{
              backgroundColor: toast.type === 'success' ? '#10b981' : toast.type === 'info' ? '#3b82f6' : currentNeon
            }}
          />
          <p className="font-mono text-xs font-bold uppercase tracking-wider">
            {toast.message}
          </p>
        </div>
      )}
      
      {/* Background Cyberpunk Ambient Glow Effects */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-pink-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Cyberpunk minimal Header */}
      <header className={`border-b sticky top-0 z-40 px-4 py-3 backdrop-blur-md transition-all duration-500 ${isDark ? 'border-cyan-500/10 bg-neutral-950/80 shadow-[0_4px_15px_rgba(0,0,0,0.5)]' : 'border-slate-200/50 bg-white/80 shadow-[0_4px_15px_rgba(0,0,0,0.03)]'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between relative">
          <div className="flex items-center gap-2.5">
            {/* Logo container with smooth viewport centering transition */}
            <div 
              style={{
                transform: currentEpisode 
                  ? `translate3d(calc(min(50vw, 640px) - 50% - ${windowWidth >= 768 ? '0px' : '16px'}), -50%, 0) scale(1.05)` 
                  : `translate3d(0px, -50%, 0) scale(1)`
              }}
              className="flex items-center gap-2.5 absolute top-1/2 left-4 md:left-0 z-50 transition-transform duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] will-change-transform whitespace-nowrap"
            >
              <Tv className="w-5 h-5 transition-all duration-1000" style={{ color: currentNeon }} />
              <span 
                className={`text-base font-black tracking-widest uppercase cursor-pointer transition-colors duration-500 glitch-text ${isDark ? 'text-neutral-100' : 'text-slate-800'}`} 
                onClick={() => { setActiveTab('home'); setCurrentEpisode(null); }}
              >
                ANI<span className="transition-all duration-1000" style={{ color: currentNeon }}>VERSE</span>
              </span>
            </div>
            {/* Visual Spacer to preserve column layouts when logo is absolute-positioned */}
            <div className="w-28 h-6 pointer-events-none select-none invisible" />
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Cyber-Night Scheduler Indicator Badge */}
            {cyberNightEnabled ? (
              <span 
                onClick={toggleCyberNight}
                className={`text-[8px] font-mono uppercase px-2.5 py-1 rounded-full border tracking-widest leading-none select-none flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-all ${
                  isDark 
                    ? 'bg-purple-950/40 border-purple-500/30 text-purple-100 font-bold' 
                    : 'bg-indigo-55 border-indigo-200 text-indigo-700 font-bold'
                }`}
                title="Cyber-Night jadvali faol (19:00 - 07:00). O'chirish uchun bosing."
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-purple-400' : 'bg-indigo-600'} animate-pulse`} />
                CYBER-NIGHT
              </span>
            ) : (
              !localStorage.getItem('anime_theme') && (
                <span className={`text-[8px] font-mono uppercase px-2 py-0.5 rounded-full border tracking-widest leading-none select-none ${isDark ? 'bg-cyan-950/40 border-cyan-500/20 text-cyan-400' : 'bg-slate-100 border-slate-300 text-slate-600'}`}>
                  AUTO
                </span>
              )
            )}
            


            <button
              onClick={toggleTheme}
              className={`relative p-2 rounded-xl border flex items-center justify-center cursor-pointer transition-all duration-300 ${
                isDark 
                  ? 'bg-neutral-900 border-neutral-800 text-yellow-400 hover:text-yellow-300 hover:shadow-[0_0_15px_rgba(250,204,21,0.25)]' 
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-950 hover:shadow-md'
              }`}
              title={isDark ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"}
            >
              {isDark ? (
                <Sun className="w-4 h-4 animate-[spin_12s_linear_infinite]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Dynamic View Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-8 flex flex-col gap-8 z-10 box-border">
        
        {/* TAB 1: HOME PANEL */}
        {currentPage === 'home' && (
          <div className="flex flex-col gap-10 animate-fade-in">

            {/* If there IS an active episode being watched (VIEW PLAYER MODE), show VideoPlayer & metadata */}
            {currentEpisode ? (
              <div className="max-w-5xl w-full mx-auto flex flex-col gap-6 md:gap-8">
                
                {/* Left Column: Player & Active Details */}
                <div className="w-full flex flex-col gap-6">
                  
                  {/* Visual Video Player Core Card */}
                  <VideoPlayer isDark={isDark} />

                  {/* Anime Meta Details Card */}
                  {currentAnime && (
                    <div 
                      id="active-anime-details-card"
                      className={`border rounded-xl p-5 md:p-6 relative overflow-hidden transition-all duration-500 ${isDark ? 'bg-neutral-950/85 border-neutral-900 shadow-[inset_0_0_15px_rgba(0,0,0,0.6)]' : 'bg-white border-slate-200 shadow-md'}`}
                      style={{ borderLeft: `3px solid ${currentNeon}` }}
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

                      <div className="flex items-start justify-between gap-4 mb-3 relative z-10">
                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap text-xs">
                            <span 
                              className="text-[10px] uppercase font-mono tracking-widest border px-2.5 py-0.5 rounded-full transition-all duration-1000"
                              style={{ color: currentNeon, borderColor: `${currentNeon}44`, backgroundColor: `${currentNeon}10` }}
                            >
                              {currentAnime.category}
                            </span>
                            <div className={`flex items-center gap-1 border px-2 py-0.5 rounded-full text-[10px] font-mono ${isDark ? 'bg-yellow-950/40 text-yellow-500 border-yellow-500/15' : 'bg-yellow-50 text-yellow-700 border-yellow-400/30'}`}>
                              <Star className="w-3 text-yellow-500" fill="currentColor" />
                              <span>{currentAnime.rating}</span>
                            </div>
                          </div>
                          <h1 className={`text-lg md:text-xl font-black mt-2 uppercase tracking-tight transition-colors duration-500 ${isDark ? 'text-neutral-100' : 'text-slate-850'}`}>
                            {currentAnime.title}
                          </h1>
                        </div>

                        {/* Top-Right Action Row (Edit Button & Saved Heart) */}
                        <div className="flex items-center gap-2 select-none shrink-0">
                          {/* EDIT TUGMASI (Faqat user.role === 'admin' uchun) */}
                          {user && user.role === 'admin' && (
                            <button
                              onClick={() => setEditingAnime(currentAnime)}
                              className="p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer bg-violet-950/30 border-violet-500/40 text-violet-400 hover:bg-violet-600 hover:text-white hover:border-violet-550 hover:shadow-[0_0_15px_rgba(139,92,246,0.4)] active:scale-95"
                              title="Tahrirlash"
                            >
                              <Edit className="w-4 h-4" />
                              <span className="hidden sm:inline text-[10px] font-mono font-bold uppercase tracking-wider">Tahrirlash</span>
                            </button>
                          )}

                          {/* Bookmark Toggle Button with Explosive Pop Animation */}
                          <HeartPopButton
                            animeId={currentAnime.id}
                            isBookmarked={bookmarks.includes(currentAnime.id)}
                            onToggle={() => toggleBookmark(currentAnime.id)}
                            className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer active:scale-95 ${
                              bookmarks.includes(currentAnime.id) 
                                ? 'bg-pink-950/25 border-pink-500/40 text-pink-500 shadow-[0_0_10px_rgba(244,63,94,0.15)]'
                                : isDark 
                                  ? 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-neutral-300' 
                                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                            }`}
                            iconClassName="w-4 h-4 text-pink-500"
                            title="Kutubxonaga saqlash"
                          />
                        </div>
                      </div>

                      {/* Metadata Row based on Screenshot 2026-05-28 */}
                      <div className="flex flex-wrap items-center gap-x-2 md:gap-x-3 gap-y-1 mb-4 text-[9px] md:text-xs font-mono font-bold tracking-wide uppercase opacity-95 select-none text-neutral-400 border-b border-t py-2 md:py-2.5 border-neutral-800/10 dark:border-neutral-900/60 mt-4">
                        <span>Chiqarilgan: <span className="text-cyan-400">{currentAnime.year || '2026'}</span></span>
                        <span className="text-neutral-700">•</span>
                        <span>Davlat: <span className="text-emerald-400">{currentAnime.country || 'Yaponiya'}</span></span>
                        <span className="text-neutral-700">•</span>
                        <span>Studio: <span className="text-violet-400">{currentAnime.studio || 'Trigger'}</span></span>
                        <span className="text-neutral-700">•</span>
                        <span>Ovoz: <span className="text-pink-400">{currentAnime.dubStudio || 'Anibro'}</span></span>
                        {currentAnime.season && (
                          <>
                            <span className="text-neutral-700">•</span>
                            <span>Fasl: <span className="text-amber-400">{currentAnime.season}</span></span>
                          </>
                        )}
                      </div>

                      {/* Description text */}
                      <CollapsibleDescription description={currentAnime.description} isDark={isDark} />
                    </div>
                  )}

                  {/* Collapsible Episode List Card (ABOVE COMMENTS) */}
                  {currentAnime && (
                    <div className={`border rounded-xl p-4 transition-all duration-500 ${isDark ? 'bg-neutral-950/50 border-neutral-900 shadow-[0_4px_10px_rgba(0,0,0,0.3)]' : 'bg-white border-slate-200 shadow-md'}`}>
                      <EpisodeList isDark={isDark} onEpisodeClick={() => setActiveTab('home')} />
                    </div>
                  )}

                  {/* Cyber-Comments Discussions Section */}
                  {currentAnime && (
                    <CyberComments animeId={currentAnime.id} isDark={isDark} />
                  )}
                </div>

              </div>
            ) : (
              /* If there is NO active episode, show Netflix-style Hero and 3 CAROUSELS (ONGOING, COMPLETED, TOP) */
              <div className="flex flex-col gap-10 animate-fade-in">
                
                {/* 3D Auto-Rotating Carousel Container with Adaptive Glow */}
                <div 
                  id="cyber-3d-carousel-section"
                  className="w-full flex flex-col gap-6 items-center py-6 md:py-10 bg-neutral-950/40 rounded-2xl relative overflow-hidden transition-all duration-1000 ease-in-out select-none cursor-grab active:cursor-grabbing overscroll-x-none touch-pan-y"
                  style={{
                    border: `1px solid ${currentNeon}20`,
                    boxShadow: `inset 0 0 35px rgba(0,0,0,0.95), 0 0 25px ${currentNeon}18`
                  }}
                  onWheel={handleWheel}
                  onTouchStart={(e) => {
                    if (e.touches && e.touches[0]) {
                      handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
                    }
                  }}
                  onTouchMove={(e) => {
                    if (e.touches && e.touches[0]) {
                      handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
                    }
                  }}
                  onTouchEnd={(e) => {
                    if (e.changedTouches && e.changedTouches[0]) {
                      handleDragEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
                    } else {
                      setStartX(null);
                      setStartY(null);
                      setTimeout(() => setIsMoved(false), 150);
                    }
                  }}
                  onMouseDown={(e) => {
                    handleDragStart(e.clientX, e.clientY);
                  }}
                  onMouseMove={(e) => {
                    handleDragMove(e.clientX, e.clientY);
                  }}
                  onMouseUp={(e) => {
                    handleDragEnd(e.clientX, e.clientY);
                  }}
                  onMouseLeave={() => {
                    setStartX(null);
                    setStartY(null);
                    setTimeout(() => setIsMoved(false), 150);
                  }}
                >
                  {/* Dynamic Blurred Background Layer (Absolute Bottom Layer) */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center blur-[40px] opacity-40 transition-all duration-1000 ease-in-out pointer-events-none select-none" 
                    style={{ backgroundImage: `url(${activeAnimeImage})` }} 
                  />

                  {/* Adaptive Glow shadow layer inside banner */}
                  <div 
                    className="absolute inset-0 transition-all duration-1000 ease-in-out pointer-events-none select-none opacity-20" 
                    style={{ 
                      background: `radial-gradient(circle at 50% 50%, ${currentNeon}cc, transparent 75%)` 
                    }} 
                  />

                  {/* Dark overlay for contrast */}
                  <div className="absolute inset-0 bg-black/30 pointer-events-none" />

                  {/* 3D Carousel Cards Cylinder wrap */}
                  <div 
                    className="relative z-10 w-full max-w-4xl h-[200px] md:h-[240px] flex items-center justify-center select-none overflow-visible flex-shrink-0"
                    style={{ transformStyle: 'preserve-3d', perspective: '1200px' }}
                  >
                    {carouselAnimes.map((a, idx) => {
                      let diff = idx - carouselIndex;
                      
                      // Handle circular offsets for 5 items
                      if (diff < -2) diff += 5;
                      if (diff > 2) diff -= 5;
  
                      // Calculate 3D transformation values
                      let rotateY = 0;
                      let translateZ = 0;
                      let translateX = 0;
                      let scale = 1;
                      let opacity = 1;
                      let zIndex = 30;
  
                      if (diff === 0) {
                        rotateY = 0;
                        translateZ = 120; // active card pop-out in 3D
                        translateX = 0;
                        scale = 1;
                        opacity = 1;
                        zIndex = 30;
                      } else if (diff === 1) {
                        rotateY = -35;
                        translateZ = -40;
                        translateX = isMobile ? 120 : 250;
                        scale = 0.82;
                        opacity = 0.55;
                        zIndex = 20;
                      } else if (diff === -1) {
                        rotateY = 35;
                        translateZ = -40;
                        translateX = isMobile ? -120 : -250;
                        scale = 0.82;
                        opacity = 0.55;
                        zIndex = 20;
                      } else if (diff === 2) {
                        rotateY = -55;
                        translateZ = -120;
                        translateX = isMobile ? 220 : 440;
                        scale = 0.65;
                        opacity = 0.25;
                        zIndex = 10;
                      } else if (diff === -2) {
                        rotateY = 55;
                        translateZ = -120;
                        translateX = isMobile ? -220 : -440;
                        scale = 0.65;
                        opacity = 0.25;
                        zIndex = 10;
                      } else {
                        opacity = 0;
                        zIndex = 0;
                      }
  
                      const transformStyle = {
                        transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                        zIndex: zIndex,
                        opacity: opacity,
                        transition: isFastTransition 
                          ? 'all 0.25s cubic-bezier(0.1, 0.9, 0.2, 1)' 
                          : 'all 0.65s cubic-bezier(0.25, 1, 0.5, 1)',
                        transformStyle: 'preserve-3d' as const,
                        backfaceVisibility: 'hidden' as const,
                        WebkitBackfaceVisibility: 'hidden' as const,
                        willChange: 'transform',
                      };
  
                      const isCenter = diff === 0;
                      const cardNeon = a.neonColor || '#00f0ff';
  
                      return (
                        <div
                          key={`3d-carousel-${a.id}`}
                          onClick={(e) => {
                            if (isMoved) {
                              e.preventDefault();
                              e.stopPropagation();
                              return;
                            }
                            handleStartWatch(a);
                          }}
                          className={`absolute w-52 h-[180px] md:w-64 md:h-[220px] flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer shadow-[0_15px_30px_rgba(0,0,0,0.65)] border transition-all duration-500 hover:scale-[1.06] group ${
                            isCenter 
                              ? '' 
                              : 'border-neutral-800 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                          }`}
                          style={{
                            ...transformStyle,
                            ...(isCenter ? {
                              borderColor: cardNeon,
                              boxShadow: `0 0 25px ${cardNeon}44, 0 15px 30px rgba(0,0,0,0.65)`
                            } : {})
                          }}
                        >
                          <div className="relative w-full h-full select-none">
                            <img 
                              src={a.coverUrl} 
                              alt={a.title} 
                              className="w-full h-full object-cover select-none pointer-events-none filter brightness-95 group-hover:scale-105 group-hover:brightness-100 transition-all duration-500 animate-fade-in"
                              style={{
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                transform: 'translateZ(0)',
                                willChange: 'transform',
                                imageRendering: 'auto'
                              }}
                              referrerPolicy="no-referrer"
                            />
                            
                            {/* Glassmorphic Like Heart Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const isLiked = likedCards.includes(a.id);
                                let updated;
                                if (isLiked) {
                                  updated = likedCards.filter(id => id !== a.id);
                                  triggerToast && triggerToast("Sevimli ro'yxatidan o'chirildi", "info");
                                } else {
                                  updated = [...likedCards, a.id];
                                  triggerToast && triggerToast("Sevimli ro'yxatiga qo'shildi!", "success");
                                }
                                setLikedCards(updated);
                              }}
                              className={`absolute top-2 right-2 p-2 rounded-full border shadow-lg backdrop-blur-md transition-all duration-300 z-30 cursor-pointer flex items-center justify-center ${
                                likedCards.includes(a.id)
                                  ? 'bg-red-500/20 border-red-500/40 text-red-500 scale-110 animate-[bounce_0.5s_ease-in-out_1]'
                                  : 'bg-white/5 border-white/20 text-white/70 hover:text-white hover:scale-110 active:scale-95'
                              }`}
                              style={{ transform: 'translateZ(10px)' }}
                              title={likedCards.includes(a.id) ? "Yoqtirishni bekor qilish" : "Yoqtirish"}
                            >
                              <Heart className={`w-3.5 h-3.5 transition-transform duration-300 ${likedCards.includes(a.id) ? 'fill-current scale-110' : ''}`} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bullet Navigation indicator dots */}
                  <div className="flex items-center gap-1.5 relative z-10">
                    {carouselAnimes.map((_, idx) => (
                      <button
                        key={`bullet-${idx}`}
                        className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                        style={idx === carouselIndex ? {
                          width: '24px',
                          backgroundColor: currentNeon,
                          boxShadow: `0 0 12px ${currentNeon}`
                        } : {
                          width: '6px',
                          backgroundColor: '#262626'
                        }}
                        onClick={() => {
                          setCarouselIndex(idx);
                          setCurrentAnime(carouselAnimes[idx]);
                        }}
                        title={`Karusel sahifasi ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* 🕒 KO'RISHNI DAVOM ETTIRISH Bo'limi */}
                {historyItem && (
                  <div 
                    id="continue-watching-section" 
                    className="flex flex-col gap-4 animate-fade-in"
                  >
                    <div className="flex items-center gap-3 border-b border-cyan-500/10 pb-2">
                      <span className="text-xs tracking-widest font-mono animate-pulse" style={{ color: currentNeon }}>🕒</span>
                      <h3 
                        className="text-xs md:text-sm font-mono font-black tracking-wider uppercase transition-all duration-1000"
                        style={{ color: currentNeon, textShadow: `0 0 10px ${currentNeon}40` }}
                      >
                        KO'RISHNI DAVOM ETTIRISH
                      </h3>
                    </div>

                    <div className="flex">
                      <div
                        onClick={handleContinueWatchingClick}
                        className={`relative flex items-center gap-4 rounded-xl p-3 md:p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 group w-full md:max-w-md shadow-lg border ${
                          isDark 
                            ? 'bg-neutral-900/60 border-neutral-800 hover:border-cyan-500/30' 
                            : 'bg-white border-slate-200 hover:border-cyan-500/30'
                        }`}
                        style={{
                          boxShadow: isDark 
                            ? `0 4px 20px rgba(0, 0, 0, 0.4), inset 0 0 10px rgba(0, 0, 0, 0.5)`
                            : `0 4px 15px rgba(0, 0, 0, 0.05)`
                        }}
                      >
                        <div 
                          className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-xl pointer-events-none"
                          style={{
                            backgroundImage: `linear-gradient(to right, ${historyItem.neonColor || currentNeon}, transparent)`
                          }}
                        />

                        {/* Image Cover */}
                        <div className="relative aspect-video w-24 h-16 md:w-32 md:h-20 rounded-lg overflow-hidden shrink-0 border border-neutral-800">
                          <img
                            src={historyItem.coverUrl}
                            alt={historyItem.animeTitle}
                            className="w-full h-full object-cover group-hover:scale-105 duration-500 filter brightness-95"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center group-hover:bg-black/30 transition-colors">
                            <Play className="w-6 h-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.6)] group-hover:scale-110 duration-300" fill="currentColor" />
                          </div>
                        </div>

                        {/* Text Info */}
                        <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <div className="flex items-center gap-2">
                            <span 
                              className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded transition-all duration-1000 animate-pulse border"
                              style={{ 
                                color: historyItem.neonColor || currentNeon,
                                borderColor: `${historyItem.neonColor || currentNeon}33`,
                                backgroundColor: `${historyItem.neonColor || currentNeon}10`
                              }}
                            >
                              EPISOD: {historyItem.episodeTitle.split(':')[0].replace(/[^0-9]/g, '') || '1'}
                            </span>
                          </div>
                          
                          <h4 className={`text-xs md:text-sm font-black mt-1.5 uppercase truncate tracking-tight transition-colors duration-500 ${isDark ? 'text-neutral-100 group-hover:text-white' : 'text-slate-800 group-hover:text-black'}`}>
                            {historyItem.animeTitle}
                          </h4>
                          
                          <p className={`text-[10px] font-mono mt-0.5 uppercase truncate ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                            {historyItem.episodeTitle}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 🏷️ JANR FILTERI */}
                <div id="home-genre-filters" className="flex flex-col gap-3">
                  <div className={`flex items-center gap-2 border-b pb-2 transition-colors duration-500 ${isDark ? 'border-cyan-500/15' : 'border-slate-200'}`}>
                    <Sparkles className="w-4 h-4 text-xs animate-pulse" style={{ color: currentNeon }} />
                    <span 
                      className={`text-xs font-mono font-black tracking-widest uppercase transition-all duration-1000 ${isDark ? '' : 'text-slate-700'}`}
                      style={{ color: isDark ? currentNeon : undefined, textShadow: isDark ? `0 0 10px ${currentNeon}30` : undefined }}
                    >
                      Janrlar Bo'yicha Saralash
                    </span>
                  </div>
                  <div className="flex flex-col w-full mt-2 select-none relative">
                    
                    {/* Barchasi Button (Alohida tepada) */}
                    <div className="w-full mb-3">
                      <button
                        onClick={() => {
                          setSelectedGenre('Barchasi');
                          setIsGenreExpanded(prev => !prev);
                        }}
                        className={`w-full px-5 py-3 rounded-xl font-mono text-[11px] sm:text-xs font-black uppercase border tracking-widest transition-all duration-300 transform active:scale-[0.99] cursor-pointer flex items-center justify-between shadow-sm ${
                          selectedGenre === 'Barchasi'
                            ? 'text-neutral-900 border-transparent shadow-lg font-black bg-yellow-400'
                            : isDark 
                              ? 'bg-neutral-900/40 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                              : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-350'
                        }`}
                        style={{
                          backgroundColor: selectedGenre === 'Barchasi' ? currentNeon : undefined,
                          boxShadow: selectedGenre === 'Barchasi' ? `0 0 15px ${currentNeon}80` : undefined,
                        }}
                      >
                        <span className="tracking-wider">BARCHASI FILTRI</span>
                        <span className={`text-[9px] transition-transform duration-300 transform font-bold ${isGenreExpanded ? 'rotate-180' : 'rotate-0'}`}>
                          ▼
                        </span>
                      </button>
                    </div>
 
                    {/* Animated Expandable Container with Neon Trailing Effect (Mutlaqo pastida) */}
                    <AnimatePresence initial={false}>
                      {isGenreExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                          className="flex flex-wrap w-full gap-2 mt-2 relative pb-2 overflow-hidden"
                          style={{ willChange: 'height, opacity' }}
                        >
                          {/* Silliq harakatlanuvchi neon trailing (sweeping laser line) */}
                          <div 
                            className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-400 to-yellow-400 animate-laser opacity-80"
                            style={{
                              boxShadow: `0 0 10px ${currentNeon}, 0 0 5px ${currentNeon}`
                            }}
                          />
  
                          {['Jangari', 'Isekai', 'Romantika'].map((genre) => {
                            const isSelected = selectedGenre === genre;
                            return (
                              <button
                                key={`genre-filter-${genre}`}
                                onClick={() => setSelectedGenre(genre)}
                                className={`flex-1 text-center py-3 px-2 text-sm font-medium tracking-wide rounded-xl font-mono uppercase border transition-all duration-300 transform active:scale-[0.96] cursor-pointer whitespace-nowrap ${
                                  isSelected
                                    ? 'text-neutral-900 border-transparent shadow-lg font-black'
                                    : isDark 
                                      ? 'bg-neutral-900/40 border-neutral-800 text-yellow-500 hover:text-yellow-400 hover:border-neutral-700 hover:shadow-[0_0_10px_rgba(234,179,8,0.2)]'
                                      : 'bg-white border-slate-200 text-yellow-600 hover:text-yellow-700 hover:border-slate-300 font-bold'
                                }`}
                                style={isSelected ? {
                                  backgroundColor: '#facc15', // Neon Yellow/Sariq
                                  boxShadow: `0 0 15px #facc1580`,
                                } : {}}
                              >
                                {genre.toUpperCase()}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                </div>

                {homeFilteredAnimes.length === 0 ? (
                  <div className={`border rounded-xl p-12 text-center my-6 animate-fade-in flex flex-col items-center justify-center transition-colors duration-500 ${isDark ? 'border-neutral-900/60 bg-neutral-950/20' : 'border-slate-200 bg-white shadow-sm'}`}>
                    <ShieldAlert className="w-12 h-12 text-neutral-600 mb-3 animate-bounce" />
                    <p className={`text-xs font-mono uppercase font-black ${isDark ? 'text-neutral-500' : 'text-slate-700'}`}>Ushbu janrda animelar topilmadi</p>
                    <p className="text-[10px] text-neutral-500 font-mono mt-1 max-w-xs">
                      Tizimda boshqa munosib variantlarni topish uchun filter sozlamasini o'zgartiring.
                    </p>
                    <button 
                      onClick={() => setSelectedGenre('Barchasi')}
                      className={`mt-4 px-4 py-2 border rounded-lg text-xs font-mono font-bold uppercase transition-all select-none cursor-pointer ${isDark ? 'bg-neutral-900 border-neutral-800 hover:border-cyan-500/30' : 'bg-white border-slate-200 hover:border-cyan-500/30'}`}
                      style={{ color: currentNeon }}
                    >
                      BARCHASINI KO'RSATISH
                    </button>
                  </div>
                ) : currentPage === 'home' ? (
                  <>
                    {/* CAROUSEL 1: 🔥 ONGOING */}
                    <div id="ongoing-row-carousel" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-cyan-500/10 pb-2">
                    <div className="flex items-center gap-3">
                      <Flame className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <h3 className={`text-xs md:text-sm font-mono font-black tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-cyan-400 [text-shadow:0_0_10px_rgba(34,211,238,0.3)]' : 'text-slate-850'}`}>
                        ONGOING — DAVOM ETAYOTGAN ANIMELAR
                      </h3>
                    </div>
                    
                    {/* Modern cyberpunk scroll controls */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => scroll(ongoingRef, 'left')}
                        className={`p-1 rounded border transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${isDark ? 'bg-neutral-900 border-cyan-500/20 text-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(34,211,238,0.7)]' : 'bg-white border-slate-200 text-cyan-500 hover:text-cyan-400 hover:shadow-md'}`}
                        title="Chapga surish"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => scroll(ongoingRef, 'right')}
                        className={`p-1 rounded border transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${isDark ? 'bg-neutral-900 border-cyan-500/20 text-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(34,211,238,0.7)]' : 'bg-white border-slate-200 text-cyan-500 hover:text-cyan-400 hover:shadow-md'}`}
                        title="O'ngga surish"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Horizontal slider WITHOUT scrollbar */}
                  <div 
                    ref={ongoingRef}
                    className="flex gap-4 overflow-x-auto pb-2 pt-1 snap-x custom-scrollbar scroll-smooth"
                  >
                    {ongoingAnimes.map((a) => (
                      <AnimeCard
                        key={`carousel-ongoing-${a.id}`}
                        a={a}
                        isDark={isDark}
                        likedCards={likedCards}
                        setLikedCards={setLikedCards}
                        isAdmin={isAdmin}
                        setEditingAnime={setEditingAnime}
                        deleteAnime={deleteAnime}
                        onSelect={() => handleStartWatch(a)}
                        triggerToast={triggerToast}
                      />
                    ))}
                  </div>
                </div>


                {/* CAROUSEL 2: ✅ TUGALLANGAN */}
                <div id="completed-row-carousel" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-cyan-500/10 pb-2">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <h3 className={`text-xs md:text-sm font-mono font-black tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-emerald-400 [text-shadow:0_0_10px_rgba(52,211,153,0.3)]' : 'text-slate-850'}`}>
                        TUGALLANGAN — BARCHA QISMLARI YUKLANGAN
                      </h3>
                    </div>

                    {/* Cyberpunk pink/purple scroll controls */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => scroll(completedRef, 'left')}
                        className={`p-1 rounded border transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${isDark ? 'bg-neutral-900 border-pink-500/20 text-pink-500 hover:text-pink-400 hover:shadow-[0_0_15px_rgba(244,63,94,0.7)]' : 'bg-white border-slate-200 text-pink-600 hover:text-pink-500 hover:shadow-md'}`}
                        title="Chapga surish"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => scroll(completedRef, 'right')}
                        className={`p-1 rounded border transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${isDark ? 'bg-neutral-900 border-pink-500/20 text-pink-500 hover:text-pink-400 hover:shadow-[0_0_15px_rgba(244,63,94,0.7)]' : 'bg-white border-slate-200 text-pink-600 hover:text-pink-500 hover:shadow-md'}`}
                        title="O'ngga surish"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Horizontal slider WITHOUT scrollbar */}
                  <div 
                    ref={completedRef}
                    className="flex gap-4 overflow-x-auto pb-2 pt-1 snap-x custom-scrollbar scroll-smooth"
                  >
                    {completedAnimes.map((a) => (
                      <AnimeCard
                        key={`carousel-completed-${a.id}`}
                        a={a}
                        isDark={isDark}
                        likedCards={likedCards}
                        setLikedCards={setLikedCards}
                        isAdmin={isAdmin}
                        setEditingAnime={setEditingAnime}
                        deleteAnime={deleteAnime}
                        onSelect={() => handleStartWatch(a)}
                        triggerToast={triggerToast}
                      />
                    ))}
                  </div>
                </div>


                {/* CAROUSEL 3: ⭐ TOP ANIMELAR */}
                <div id="top-row-carousel" className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-cyan-500/10 pb-2">
                    <div className="flex items-center gap-3">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 animate-pulse" />
                      <h3 className={`text-xs md:text-sm font-mono font-black tracking-wider uppercase transition-colors duration-300 ${isDark ? 'text-yellow-400 [text-shadow:0_0_10px_rgba(234,179,8,0.3)]' : 'text-slate-850'}`}>
                        TOP ANIMELAR — REYTINGI ENG YUQORI BO'LGANLAR
                      </h3>
                    </div>

                    {/* Cyberpunk cyan/yellow scroll controls */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => scroll(topRef, 'left')}
                        className={`p-1 rounded border transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${isDark ? 'bg-neutral-900 border-cyan-500/20 text-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(34,211,238,0.7)]' : 'bg-white border-slate-200 text-cyan-500 hover:text-cyan-400 hover:shadow-md'}`}
                        title="Chapga surish"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => scroll(topRef, 'right')}
                        className={`p-1 rounded border transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${isDark ? 'bg-neutral-900 border-cyan-500/20 text-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(34,211,238,0.7)]' : 'bg-white border-slate-200 text-cyan-500 hover:text-cyan-400 hover:shadow-md'}`}
                        title="O'ngga surish"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Horizontal slider WITHOUT scrollbar */}
                  <div 
                    ref={topRef}
                    className="flex gap-4 overflow-x-auto pb-2 pt-1 snap-x custom-scrollbar scroll-smooth"
                  >
                    {topAnimes.map((a) => (
                      <AnimeCard
                        key={`carousel-top-${a.id}`}
                        a={a}
                        isDark={isDark}
                        likedCards={likedCards}
                        setLikedCards={setLikedCards}
                        isAdmin={isAdmin}
                        setEditingAnime={setEditingAnime}
                        deleteAnime={deleteAnime}
                        onSelect={() => handleStartWatch(a)}
                        triggerToast={triggerToast}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>
    )}

      {/* TAB 2: INTERACTIVE SEARCH BLOCK */}
      {activeTab === 'search' && (
          <div className="flex flex-col gap-8 animate-fade-in w-full max-w-7xl mx-auto px-1">
            
            {/* Cyberpunk Custom Glowing Search Block */}
            <div 
              className={`border rounded-2xl p-6 md:p-8 relative overflow-hidden transition-all duration-500 ${
                isDark 
                  ? 'bg-neutral-950/80 border-neutral-900 shadow-[0_10px_40px_rgba(0,0,0,0.8)]' 
                  : 'bg-white border-slate-200/80 shadow-lg'
              }`}
              style={{
                borderColor: isDark ? `${currentNeon}30` : undefined,
                boxShadow: isDark 
                  ? `0 10px 40px rgba(0,0,0,0.8), inset 0 0 35px ${currentNeon}0d, 0 0 25px ${currentNeon}10` 
                  : `0 10px 30px rgba(0,0,0,0.03)`
              }}
            >
              <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/5 rounded-full blur-[60px] pointer-events-none" />
              
              <div className="flex flex-col gap-2 mb-6 relative z-10">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4" style={{ color: currentNeon }} />
                  <h2 className={`text-xs font-mono font-black uppercase tracking-widest ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                    AQLLI INTERAKTIV QIDIRUV
                  </h2>
                </div>
                <h3 className={`text-xl md:text-2xl font-black uppercase tracking-tight transition-colors duration-500 ${isDark ? 'text-white' : 'text-slate-850'}`}>
                  SEVIMLI KIBER-OLAMINGIZNI <span className="transition-all duration-1000" style={{ color: currentNeon, textShadow: isDark ? `0 0 10px ${currentNeon}50` : undefined }}>TASHXIS QILING</span>
                </h3>
                <p className={`text-xs ${isDark ? 'text-neutral-500' : 'text-slate-500'}`}>
                  Anime sarlavhalari, janrlari va bayonotlari bo'yicha tezkor, jonli tahlil tizimi ishga tushirildi.
                </p>
              </div>

              {/* Glowing Interactive Cyber-Input */}
              <div className="relative z-10">
                <div 
                  className={`relative flex items-center border rounded-2xl overflow-hidden transition-all duration-300 ${
                    isDark 
                      ? 'bg-neutral-900/90 border-neutral-800 focus-within:border-cyan-500/50' 
                      : 'bg-slate-50 border-slate-250 focus-within:border-cyan-500/50 shadow-inner'
                  }`}
                  style={isDark ? {
                    boxShadow: `0 0 25px ${currentNeon}1a`
                  } : {}}
                >
                  <Search className="absolute left-5 w-5 h-5 text-neutral-500 pointer-events-none" />
                  <input
                    id="search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        addToRecentSearches(searchQuery);
                      }
                    }}
                    placeholder="Anime nomi, janri yoki tavsifini kiriting..."
                    className={`w-full bg-transparent py-4 pl-14 pr-24 text-sm outline-none font-mono ${
                      isDark ? 'text-neutral-200 placeholder:text-neutral-600' : 'text-slate-800 placeholder:text-slate-400'
                    }`}
                  />
                  <div className="absolute right-3 flex items-center gap-1.5">
                    {searchQuery.trim() !== '' && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className={`p-1.5 rounded-xl text-neutral-400 hover:text-white transition-all cursor-pointer ${
                          isDark ? 'hover:bg-neutral-800' : 'hover:bg-slate-200 hover:text-black'
                        }`}
                        title="Tozalash"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleVoiceSearch}
                      className={`p-2 rounded-xl transition-all duration-300 relative cursor-pointer flex items-center justify-center border`}
                      style={{
                        color: isListening ? '#f43f5e' : (isDark ? '#9ca3af' : '#4b5563'),
                        backgroundColor: isListening ? 'rgba(244, 63, 94, 0.15)' : 'transparent',
                        borderColor: isListening ? 'rgba(244, 63, 94, 0.4)' : 'transparent',
                        boxShadow: isListening ? '0 0 15px rgba(244, 63, 94, 0.35)' : 'none'
                      }}
                      title={isListening ? "Ovozli qidiruvni to'xtatish" : "Ovozli qidiruvni boshlash"}
                    >
                      {isListening ? (
                        <>
                          <span className="absolute inset-0 rounded-xl bg-rose-500/20 animate-ping" />
                          <Mic className="w-4 h-4 animate-pulse relative z-10 text-rose-500" />
                        </>
                      ) : (
                        <Mic className="w-4 h-4 hover:scale-110 hover:text-cyan-400 transition-all" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Searches Block */}
              {recentSearches.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-mono relative z-10 select-none pb-4 border-b border-dashed border-cyan-500/10">
                  <span className="text-neutral-500 uppercase font-black text-[10px] tracking-wider shrink-0 mr-1 flex items-center gap-1">
                    <History className="w-3.5 h-3.5" style={{ color: currentNeon }} />
                    OXIRGI QIDIRUVLAR:
                  </span>
                  {recentSearches.map((sq, idx) => (
                    <div 
                      key={`recent-item-${sq}-${idx}`}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border transition-all duration-300 text-[10px] tracking-wider font-bold ${
                        isDark 
                          ? 'bg-neutral-900/40 border-neutral-800 text-neutral-300 hover:text-white hover:border-violet-500/30 hover:shadow-[0_0_8px_rgba(139,92,246,0.15)]' 
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-indigo-505/30 hover:shadow-sm'
                      }`}
                    >
                      <button
                        onClick={() => setSearchQuery(sq)}
                        className="cursor-pointer font-bold uppercase"
                      >
                        {sq}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const updated = recentSearches.filter((_, i) => i !== idx);
                          setRecentSearches(updated);
                          localStorage.setItem('recent_searches', JSON.stringify(updated));
                        }}
                        className={`text-neutral-500 hover:text-rose-500 p-0.5 rounded transition-colors cursor-pointer shrink-0`}
                        title="Olib tashlash"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      setRecentSearches([]);
                      localStorage.removeItem('recent_searches');
                    }}
                    className={`ml-1.5 text-[9px] uppercase tracking-wider font-black text-rose-500 hover:text-rose-600 transition-colors cursor-pointer`}
                  >
                    Tozalash
                  </button>
                </div>
              )}

              {/* Fast Tags - Quick Tags Block */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-mono relative z-10 select-none">
                <span className="text-neutral-500 uppercase font-black text-[10px] tracking-wider shrink-0 mr-1">JANRLAR FILTRI (Ko'p tanlovli):</span>
                {['Jangari', 'Romantika', 'Isekai', 'Komediya', 'Fantastika', 'Sarguzasht'].map((tag) => {
                  const isTagActive = selectedGenres.includes(tag);
                  const tagNeon = isDark ? currentNeon : '#06b6d4';
                  
                  return (
                    <button
                      key={`search-tag-${tag}`}
                      onClick={() => {
                        if (selectedGenres.includes(tag)) {
                          setSelectedGenres(selectedGenres.filter(g => g !== tag));
                        } else {
                          setSelectedGenres([...selectedGenres, tag]);
                          addToRecentSearches(tag);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl border font-bold uppercase transition-all duration-300 text-[10px] tracking-wider cursor-pointer ${
                        isTagActive
                          ? 'text-neutral-900 border-transparent shadow-lg font-black scale-105'
                          : isDark
                            ? 'bg-neutral-900/60 border-neutral-800 hover:border-cyan-500/30 text-neutral-400 hover:text-neutral-200 hover:scale-[1.03]'
                            : 'bg-slate-100 border-slate-200 hover:border-cyan-400/30 text-slate-600 hover:text-slate-900 hover:scale-[1.03]'
                      }`}
                      style={isTagActive ? {
                        backgroundColor: tagNeon,
                        boxShadow: `0 0 15px ${tagNeon}80`,
                      } : {}}
                    >
                      #{tag.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results Grid Row */}
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between border-b pb-2 transition-colors duration-500 border-cyan-500/10">
                <h3 className={`text-xs font-mono font-black tracking-widest uppercase ${isDark ? 'text-cyan-400' : 'text-slate-600'}`}>
                  JONLI NATIJALAR ({filteredAnimes.length})
                </h3>
                {(searchQuery.trim() !== '' || selectedGenres.length > 0) && (
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedGenres([]);
                    }}
                    className="text-[9px] font-mono hover:underline uppercase text-neutral-500 hover:text-neutral-300 pointer-events-auto cursor-pointer"
                  >
                    Filtrlarni tozalash
                  </button>
                )}
              </div>

              {filteredAnimes.length === 0 ? (
                <div className={`border rounded-2xl p-16 text-center shadow-inner flex flex-col items-center justify-center transition-colors duration-500 ${
                  isDark ? 'border-neutral-900/60 bg-neutral-950/20' : 'border-slate-200 bg-white shadow-sm'
                }`}>
                  <ShieldAlert className="w-12 h-12 text-neutral-600 mb-4 animate-[bounce_2s_infinite]" />
                  <p className={`text-sm font-mono uppercase font-black ${isDark ? 'text-neutral-400' : 'text-slate-800'}`}>
                    QIDIRUV NATIJALARI TOPSHILMADI
                  </p>
                  <p className="text-xs text-neutral-500 font-mono mt-1.5 max-w-sm">
                    Kiritilgan so'rov yoki tanlangan teg bo'yicha hech qanday anime topilmadi. Boshqa kalit so'zni kiriting.
                  </p>
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedGenres([]);
                    }}
                    className={`mt-4 px-4 py-2 border rounded-xl text-xs font-mono font-bold uppercase transition-all hover:scale-105 select-none cursor-pointer ${
                      isDark ? 'bg-neutral-900 border-neutral-800 hover:border-cyan-500/30' : 'bg-white border-slate-200 hover:border-cyan-400/30'
                    }`}
                    style={{ color: currentNeon }}
                  >
                    Barcha ro'yxatni ko'rish
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 w-full">
                  {filteredAnimes.map((a) => (
                    <AnimeCard
                      key={`cyber-search-card-${a.id}`}
                      className="w-full"
                      a={a}
                      isDark={isDark}
                      likedCards={likedCards}
                      setLikedCards={setLikedCards}
                      isAdmin={isAdmin}
                      setEditingAnime={setEditingAnime}
                      deleteAnime={deleteAnime}
                      onSelect={() => {
                        handleStartWatch(a);
                        setActiveTab('home');
                      }}
                      triggerToast={triggerToast}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: USER LIBRARY COLLECTION */}
        {currentPage === 'library' && (
          <div className="flex flex-col gap-8 animate-fade-in w-full max-w-7xl mx-auto px-1">
            
            {/* Saved Animes Grid Panel */}
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between border-b pb-2 transition-colors duration-500 border-cyan-500/10">
                <h3 className={`text-sm font-mono font-black tracking-widest uppercase flex items-center gap-2 ${isDark ? 'text-cyan-400' : 'text-slate-600'}`}>
                  <Heart className="w-4 h-4 text-pink-500" fill="currentColor" />
                  <span>SIZNING SEVIMLI ANIMELARINGIZ ({libraryAnimes.length})</span>
                </h3>
              </div>

              {libraryAnimes.length === 0 ? (
                <div className={`border rounded-2xl p-16 text-center shadow-inner flex flex-col items-center justify-center transition-colors duration-500 ${
                  isDark ? 'border-neutral-900/60 bg-neutral-950/20' : 'border-slate-200 bg-white shadow-sm'
                }`}>
                  <Heart className="w-12 h-12 text-neutral-600 mb-4 animate-[pulse_1.5s_infinite]" />
                  <p className={`text-sm font-mono uppercase font-black ${isDark ? 'text-neutral-400' : 'text-slate-800'}`}>
                    KUTUBXONANGIZ BO'SH
                  </p>
                  <p className="text-xs text-neutral-500 font-mono mt-1.5 max-w-sm">
                    Siz saqlagan animelar bu yerda ko'rinadi. Sayr qiling va sevimli animelaringizga yurakcha bosing!
                  </p>
                  <button 
                    onClick={() => setActiveTab('home')}
                    className={`mt-4 px-4 py-2 border rounded-xl text-xs font-mono font-bold uppercase transition-all hover:scale-105 select-none cursor-pointer ${
                      isDark ? 'bg-neutral-900 border-neutral-800 hover:border-cyan-500/30' : 'bg-white border-slate-200 hover:border-cyan-500/30'
                    }`}
                    style={{ color: currentNeon }}
                  >
                    BOSH SAHIFAGA QAYTISH
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 w-full">
                  {libraryAnimes.map((a) => (
                    <AnimeCard
                      key={`cyber-lib-card-${a.id}`}
                      className="w-full"
                      a={a}
                      isDark={isDark}
                      likedCards={likedCards}
                      setLikedCards={setLikedCards}
                      isAdmin={isAdmin}
                      setEditingAnime={setEditingAnime}
                      deleteAnime={deleteAnime}
                      onSelect={() => {
                        handleStartWatch(a);
                        setActiveTab('home');
                      }}
                      triggerToast={triggerToast}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE INTEGRATION */}
        {activeTab === 'profile' && (
          <UserProfile
            isDark={isDark}
            bookmarks={bookmarks}
            triggerToast={triggerToast}
            setActiveTab={setActiveTab}
          />
        )}

        {/* TAB 5: ADMIN/ROOT ACCESS CONTROL PANEL */}
        {activeTab === 'admin' && (
          !isAdmin ? (
            <div className={`p-8 md:p-12 border max-w-xl mx-auto rounded-3xl text-center flex flex-col items-center justify-center transition-all ${
              isDark 
                ? 'border-red-500/30 bg-neutral-950 text-white shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                : 'border-rose-200 bg-white text-slate-850 shadow-lg'
            }`}>
              <ShieldAlert className="w-12 h-12 text-rose-500 animate-[bounce_2s_infinite] mb-4" />
              <h3 className="text-base font-bold tracking-wider uppercase text-rose-500">
                🔒 KIRISH TAQIQLANGAN: CHЕKLANGAN HUDUD
              </h3>
              <p className="text-xs text-neutral-400 mt-2 max-w-sm leading-relaxed">
                Ushbu boshqaruv paneliga faqat administratorlar kira oladi. Tizim sozlamalarini o'zgartirish uchun iltimos, profilingiz orqali Admin rejimini yoqing.
              </p>
              <button 
                onClick={() => setActiveTab('profile')}
                className="mt-6 px-6 py-2.5 rounded-xl border border-rose-500 text-rose-500 hover:bg-rose-500 hover:text-white text-xs font-semibold cursor-pointer transition-all duration-300 flex items-center gap-1.5"
              >
                <span>← Profil sahifasiga o'tish</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6 animate-fade-in w-full max-w-3xl mx-auto px-2 pb-24">
              
              {/* Simple Back button with Unicode Arrow */}
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800/20">
                <button 
                  onClick={() => setActiveTab('home')}
                  className="flex items-center gap-1 text-xs opacity-70 hover:opacity-100 transition-opacity font-mono cursor-pointer"
                  style={{ color: currentNeon }}
                >
                  <span className="text-sm font-black">←</span>
                  <span>Asosiy sahifaga qaytish</span>
                </button>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-neutral-800 bg-neutral-900/40 text-neutral-400">
                  ADMIN REJIMI
                </span>
              </div>

              {/* Crunchyroll styled Admin sub-tab switchers */}
              <div className={`flex w-full p-1 rounded-2xl border ${isDark ? 'bg-neutral-950 border-neutral-850/50' : 'bg-slate-100 border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setAdminSubTab('add_anime')}
                  className={`flex-1 py-3 text-center rounded-xl font-mono text-[11px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                    adminSubTab === 'add_anime'
                      ? isDark 
                        ? 'bg-violet-950 text-violet-400 border border-violet-500/35 shadow-[0_0_15px_rgba(139,92,246,0.25)]' 
                        : 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                      : isDark ? 'text-neutral-500 hover:text-neutral-350' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  🎬 YANGI ANIME QO'SHISH
                </button>
                <button
                  type="button"
                  onClick={() => setAdminSubTab('manage_episodes')}
                  className={`flex-1 py-3 text-center rounded-xl font-mono text-[11px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                    adminSubTab === 'manage_episodes'
                      ? isDark 
                        ? 'bg-violet-950 text-violet-400 border border-violet-500/35 shadow-[0_0_15px_rgba(139,92,246,0.25)]' 
                        : 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                      : isDark ? 'text-neutral-500 hover:text-neutral-350' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  📼 EPIZOD QO'SHISH
                </button>
              </div>

              {/* Main Clean Uzbek Add Anime Form */}
              {adminSubTab === 'add_anime' && (
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newAnimeTitle.trim() || !newAnimeDesc.trim() || !newAnimeCategory.trim() || !newAnimeCover.trim()) {
                      triggerToast("Iltimos, barcha majburiy maydonlarni to'ldiring!", "info");
                      return;
                    }
                    
                    setAdminIsSubmitting(true);
                    try {
                    const cleanId = newAnimeTitle.trim()
                      .toLowerCase()
                      .replace(/[^a-z0-9_\-]/g, '_')
                      .substring(0, 100) || `anime_${Date.now()}`;
                      
                    const parsedRating = parseFloat(newAnimeRating) || 8.5;

                    const validEpisodes = newAnimeEpisodes
                      .filter(ep => ep.title.trim() && ep.videoUrl.trim())
                      .map((ep, idx) => ({
                        id: ep.id.startsWith('initial_') ? `ep_${Date.now()}_${idx}` : ep.id,
                        title: ep.title.trim(),
                        videoUrl: ep.videoUrl.trim(),
                        duration: ep.duration?.trim() || '24:00'
                      }));
                    
                    try {
                      await supabase.from('animes').insert([{
                        id: cleanId,
                        title: newAnimeTitle.trim(),
                        description: newAnimeDesc.trim(),
                        image_url: newAnimeCover.trim(),
                        genre: newAnimeCategory.trim(),
                        rating: parsedRating
                      }]);
                    } catch (err) {
                      console.warn("Supabase insert bypassed:", err);
                    }
 
                    const animeData = {
                      title: newAnimeTitle.trim(),
                      description: newAnimeDesc.trim(),
                      coverUrl: newAnimeCover.trim(),
                      category: newAnimeCategory.trim(),
                      rating: parsedRating,
                      episodes: validEpisodes,
                      status: newAnimeStatus,
                      studio: studioInput.trim() || '',
                      country: newAnimeCountry.trim() || 'Yaponiya',
                      neonColor: ['#facc15', '#ef4444', '#06b6d4', '#22c55e', '#a855f7', '#ec4899', '#3b82f6'][Math.floor(Math.random() * 7)]
                    };

                    await addDoc(collection(db, 'animes'), animeData);
                    
                    triggerToast("Yangi anime muvaffaqiyatli saqlandi!", "success");
                    setNewAnimeTitle('');
                    setNewAnimeDesc('');
                    setNewAnimeCategory('');
                    setNewAnimeCover('');
                    setNewAnimeStudio('');
                    setStudioInput('');
                    setNewAnimeCountry('Yaponiya');
                    setNewAnimeRating('8.5');
                    setNewAnimeStatus('Ongoing');
                    setNewAnimeEpisodes([
                      { id: 'initial_0', title: '1-Qism', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', duration: '24:00' }
                    ]);
                    setActiveTab('home');
                  } catch (err: any) {
                    console.error(err);
                    triggerToast("Xatolik yuz berdi: " + err.message, "info");
                  } finally {
                    setAdminIsSubmitting(false);
                  }
                }}
                className={`border p-6 md:p-8 rounded-3xl flex flex-col gap-5 transition-all ${
                  isDark 
                    ? 'border-violet-500/10 bg-neutral-950 shadow-[0_10px_35px_rgba(0,0,0,0.4)]' 
                    : 'border-slate-205 bg-white shadow-md'
                }`}
              >
                <div>
                  <h3 className="text-base font-bold text-neutral-200">
                    🎬 YANGI ANIME QO'SHISH
                  </h3>
                  <p className="text-[10px] text-neutral-400 mt-0.5">
                    Tizimga yangi anime tafsilotlari va video ma'lumotlarini kiritish
                  </p>
                </div>

                {/* Anime Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                    Anime Nomi (Sarlavha) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAnimeTitle}
                    onChange={(e) => setNewAnimeTitle(e.target.value)}
                    placeholder="Masalan: Naruto, Attack on Titan..."
                    className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50"
                  />
                </div>

                {/* $ INPUT_STUDIO_QUERY : */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-yellow-400 uppercase">
                    $ INPUT_STUDIO_QUERY :
                  </label>
                  <input
                    type="text"
                    value={studioInput}
                    onChange={(e) => setStudioInput(e.target.value)}
                    placeholder="e.g. Ufotable, Mappa"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50 font-mono"
                  />
                </div>

                {/* $ INPUT_COUNTRY_QUERY : */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-yellow-400 uppercase">
                    $ INPUT_COUNTRY_QUERY :
                  </label>
                  <input
                    type="text"
                    value={newAnimeCountry}
                    onChange={(e) => setNewAnimeCountry(e.target.value)}
                    placeholder="e.g. Yaponiya, AQSH... (default: Yaponiya)"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50 font-mono"
                  />
                </div>

                {/* Studio Information */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                    Studio (Ovoz beruvchi, Masalan: Ovoz, Anibro, Milliy)
                  </label>
                  <input
                    type="text"
                    value={newAnimeStudio}
                    onChange={(e) => setNewAnimeStudio(e.target.value)}
                    placeholder="Masalan: Ovoz, Anibro..."
                    className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                    Tavsif / Synopsis *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={newAnimeDesc}
                    onChange={(e) => setNewAnimeDesc(e.target.value)}
                    placeholder="Anime qisqacha syujeti haqida ma'lumot yozing..."
                    className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50 resize-none"
                  />
                </div>

                {/* Category / Genre & Rating */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                      Janrlar (Bo'sh joy bilan ajrating) *
                    </label>
                    <input
                      type="text"
                      required
                      value={newAnimeCategory}
                      onChange={(e) => setNewAnimeCategory(e.target.value)}
                      placeholder="Masalan: Ekshn, Sarguzasht, Fantastika"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                      Reyting (0.0 - 10.0) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      required
                      value={newAnimeRating}
                      onChange={(e) => setNewAnimeRating(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50 font-mono"
                    />
                  </div>
                </div>

                {/* Status Selection (Ongoing vs Tugallangan) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                    Anime Holati (Status)
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewAnimeStatus('Ongoing')}
                      className={`py-2 rounded-xl font-mono text-[11px] font-bold border transition-all cursor-pointer ${
                        newAnimeStatus === 'Ongoing'
                          ? 'bg-cyan-950/25 border-cyan-500 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.15)]'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      Ongoing (Davom etmoqda)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewAnimeStatus('Tugallangan')}
                      className={`py-2 rounded-xl font-mono text-[11px] font-bold border transition-all cursor-pointer ${
                        newAnimeStatus === 'Tugallangan'
                          ? 'bg-emerald-950/25 border-emerald-500 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)]'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      Tugallangan
                    </button>
                  </div>
                </div>

                {/* Initial Episode link */}
                <div className="border border-neutral-800/40 bg-neutral-900/40 p-4 rounded-2xl flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <span className="text-[10px] font-mono font-bold text-neutral-300 uppercase tracking-wider">
                      BOSHLANG'ICH EPIZODLAR ({newAnimeEpisodes.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewAnimeEpisodes(prev => [
                          ...prev,
                          {
                            id: `ep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                            title: `${prev.length + 1}-Qism`,
                            videoUrl: '',
                            duration: '24:00'
                          }
                        ]);
                        triggerToast("Yangi epizod maydoni qo'shildi!", "success");
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 border border-violet-500/35 hover:bg-violet-600 hover:text-white rounded-lg text-[10px] font-mono duration-150 transition-all font-bold cursor-pointer text-violet-400"
                    >
                      + Epizod qo'shish (+)
                    </button>
                  </div>

                  <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
                    {newAnimeEpisodes.map((ep, idx) => (
                      <div key={ep.id} className="border border-neutral-800 bg-neutral-950/60 p-3 rounded-xl flex flex-col gap-2 relative">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-neutral-550 uppercase">Navbat #{idx + 1}</span>
                          {newAnimeEpisodes.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setNewAnimeEpisodes(prev => prev.filter(item => item.id !== ep.id));
                              }}
                              className="text-[9px] font-mono font-bold text-rose-450 hover:text-rose-400 cursor-pointer"
                            >
                              Olib tashlash
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          {/* Episode Title input */}
                          <div className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 px-2 py-1.5 rounded-lg focus-within:border-violet-500/50">
                            <span className="text-neutral-500 font-mono text-[9px] select-none uppercase font-bold">Nomi:</span>
                            <input
                              type="text"
                              required
                              value={ep.title}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNewAnimeEpisodes(prev => prev.map(item => item.id === ep.id ? { ...item, title: val } : item));
                              }}
                              placeholder="Masalan, 1-Qism"
                              className="bg-transparent text-xs text-white outline-none w-full border-0 font-sans"
                            />
                          </div>

                          {/* Episode MP4 Url input */}
                          <div className="md:col-span-2 flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 px-2 py-1.5 rounded-lg focus-within:border-violet-500/50">
                            <span className="text-neutral-500 font-mono text-[9px] select-none uppercase font-bold">Havola:</span>
                            <input
                              type="url"
                              required
                              value={ep.videoUrl}
                              onChange={(e) => {
                                const val = e.target.value;
                                setNewAnimeEpisodes(prev => prev.map(item => item.id === ep.id ? { ...item, videoUrl: val } : item));
                              }}
                              placeholder="https://...mp4 yoki m3u8 link"
                              className="bg-transparent text-xs text-white outline-none w-full border-0 font-sans"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Banner/Muqova rasmi */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                    Muqova Rasmi havolasi (Banner Cover URL) *
                  </label>
                  <input
                    type="url"
                    required
                    value={newAnimeCover}
                    onChange={(e) => setNewAnimeCover(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-violet-500/50"
                  />
                  
                  {/* Random cover selection helper */}
                  <div className="flex flex-wrap gap-2 mt-1 items-center">
                    <button
                      type="button"
                      onClick={() => {
                        const randoms = [
                          'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
                          'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
                          'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
                          'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80'
                        ];
                        const chosen = randoms[Math.floor(Math.random() * randoms.length)];
                        setNewAnimeCover(chosen);
                        triggerToast("Kiber-pank rasm avtomatik tanlandi!", "success");
                      }}
                      className="px-3 py-1.5 border border-cyan-500/25 bg-cyan-950/10 text-cyan-400 hover:bg-cyan-500 hover:text-black rounded-lg text-[9px] font-sans tracking-wider font-bold uppercase transition-all cursor-pointer"
                    >
                      Tasodifiy Muqova Tanlash
                    </button>
                    
                    <span className="text-[10px] text-neutral-500">yoki</span>

                    <input
                      type="file"
                      id="anime-cover-file-upload"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            setAdminIsSubmitting(true);
                            triggerToast("ImgBB'ga rasm yuklanmoqda...", "info");
                            
                            const formData = new FormData();
                            formData.append('image', file);
                            
                            const res = await fetch('https://api.imgbb.com/1/upload?key=8ea8329bf53d8ee669c4c322864d7588', {
                              method: 'POST',
                              body: formData
                            });
                            
                            if (!res.ok) throw new Error("ImgBB yuklashda xatolik yuz berdi");
                            const resJSON = await res.json();
                            if (resJSON?.success && resJSON?.data?.url) {
                              setNewAnimeCover(resJSON.data.url);
                              triggerToast("Rasm ImgBB'ga muvaffaqiyatli yuklandi!", "success");
                            } else {
                              throw new Error("ImgBB javob xatosi");
                            }
                          } catch (err: any) {
                            console.error(err);
                            triggerToast("Yuklashda xatolik: " + err.message, "info");
                          } finally {
                            setAdminIsSubmitting(false);
                          }
                        }
                      }}
                      className="text-[10px] text-neutral-400 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[9px] file:font-mono file:font-semibold file:bg-violet-950/50 file:text-violet-400 hover:file:bg-violet-900 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={adminIsSubmitting}
                  className="w-full mt-2 font-mono text-xs font-bold py-3.5 px-6 rounded-xl transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 bg-violet-600 border border-violet-500 text-white hover:bg-violet-550 active:scale-98 shadow-[0_4px_15px_rgba(139,92,246,0.3)] disabled:opacity-50"
                >
                  {adminIsSubmitting ? (
                    <span className="animate-pulse">Anime Ma'lumotlari saqlanmoqda...</span>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      <span>ANIMЕNI SAQLASH VA CHOP ЕTISH</span>
                    </>
                  )}
                </button>
              </form>
              )}

              {/* Episode addition form */}
              {adminSubTab === 'manage_episodes' && (
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!adminAnimeId) {
                      triggerToast("Iltimos, animeni tanlang!", "info");
                      return;
                    }
                    if (!adminEpTitle.trim() || !adminEpVideoUrl.trim()) {
                      triggerToast("Iltimos, epizod nomi va video havolasini kiriting!", "info");
                      return;
                    }
                    
                    setAdminIsSubmitting(true);
                    try {
                      await addEpisode(
                        adminAnimeId,
                        adminEpTitle.trim(),
                        adminEpVideoUrl.trim(),
                        adminEpDuration.trim() || '24:00'
                      );
                      
                      triggerToast("Yangi epizod muvaffaqiyatli qo'shildi!", "success");
                      setAdminEpTitle('');
                      setAdminEpVideoUrl('');
                      setAdminEpDuration('24:00');
                    } catch (err: any) {
                      console.error(err);
                      triggerToast("Epizod qo'shishda xatolik: " + err.message, "info");
                    } finally {
                      setAdminIsSubmitting(false);
                    }
                  }}
                  className={`border p-6 md:p-8 rounded-3xl flex flex-col gap-5 transition-all ${
                    isDark 
                      ? 'border-violet-500/10 bg-neutral-950 shadow-[0_10px_35px_rgba(0,0,0,0.4)]' 
                      : 'border-slate-200 bg-white shadow-md'
                  }`}
                >
                  <div>
                    <h3 className="text-base font-bold text-neutral-200">
                      📼 MEGAPOLIS EPIZOD QO'SHISH MARKAZI
                    </h3>
                    <p className="text-[10px] text-neutral-400 mt-0.5">
                      Mavjud anime ro'yxatiga yangi qismlarni va videolarni (Telegram file_id yoki video link) osongina biriktiring
                    </p>
                  </div>

                  {/* Select Anime */}
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                      Animeni Tanlang *
                    </label>
                    <select
                      required
                      value={adminAnimeId}
                      onChange={(e) => setAdminAnimeId(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl bg-neutral-900 border border-neutral-850 text-white outline-none focus:border-violet-500/50 cursor-pointer"
                    >
                      <option value="">-- Tanlang --</option>
                      {animes.map((anime) => (
                        <option key={anime.id} value={anime.id} className="bg-neutral-950 text-white">
                          {anime.title} ({anime.episodes?.length || 0} ta qism)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Episode Number/Title */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                      Qism Nomi yoki Raqami (masalan: 12-Qism) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="masalan: 12-Qism: Kiber dunyo yuklanishi"
                      value={adminEpTitle}
                      onChange={(e) => setAdminEpTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-850 text-white outline-none focus:border-violet-500/50"
                    />
                  </div>

                  {/* Telegram File ID or Video URL */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                      Video Havolasi (URL) yoki Telegram Bot file_id *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="https://... yoki videoning to'g'ridan-to'g'ri havolasi"
                      value={adminEpVideoUrl}
                      onChange={(e) => setAdminEpVideoUrl(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-850 text-white outline-none focus:border-violet-500/50 font-mono"
                    />
                  </div>

                  {/* Duration */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono font-bold text-neutral-300 uppercase">
                      Davomiyligi (Duration)
                    </label>
                    <input
                      type="text"
                      placeholder="masalan: 24:00"
                      value={adminEpDuration}
                      onChange={(e) => setAdminEpDuration(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-900 border border-neutral-850 text-white outline-none focus:border-violet-500/50 font-mono"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={adminIsSubmitting}
                    className="w-full mt-2 font-mono text-xs font-bold py-3.5 px-6 rounded-xl transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 bg-violet-600 border border-violet-500 text-white hover:bg-violet-550 active:scale-98 shadow-[0_4px_15px_rgba(139,92,246,0.3)] disabled:opacity-50"
                  >
                    {adminIsSubmitting ? (
                      <span className="animate-pulse">Epizod saqlanmoqda...</span>
                    ) : (
                      <>
                        <PlusCircle className="w-4 h-4" />
                        <span>EPIZODNI BIRIKTIRISH VA SAQLASH</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )
        )}

      </main>
 
      {/* Floating neon style Fixed bottom menu dock bar */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 p-4 pb-6 bg-gradient-to-t to-transparent pointer-events-none flex justify-center transition-all duration-500 ${isDark ? 'from-neutral-950 via-neutral-950/90' : 'from-slate-100/90 via-slate-100/70'}`}>
        <div 
          className={`pointer-events-auto backdrop-blur-md border rounded-2xl px-6 py-3 flex items-center justify-around gap-6 sm:gap-10 max-w-sm w-[90%] sm:w-full transition-all duration-500 ${isDark ? 'bg-neutral-950/90' : 'bg-white/95 shadow-xl'}`}
          style={{ 
            borderColor: isDark ? `${currentNeon}40` : '#e2e8f0', 
            boxShadow: isDark ? `0 -5px 25px ${currentNeon}1a` : `0 4px 20px rgba(0,0,0,0.06)` 
          }}
        >
          <button 
            onClick={() => { setActiveTab('home'); setCurrentEpisode(null); }}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 ${activeTab === 'home' ? 'scale-105' : 'text-neutral-500 hover:text-neutral-300'}`}
            style={activeTab === 'home' ? { color: currentNeon, filter: `drop-shadow(0 0 6px ${currentNeon}aa)` } : {}}
          >
            <Home className="w-5 h-5" />
            <span className="text-[8px] font-mono font-bold tracking-wider uppercase">ASOSIY</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('search')}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 ${activeTab === 'search' ? 'scale-105' : 'text-neutral-500 hover:text-neutral-300'}`}
            style={activeTab === 'search' ? { color: currentNeon, filter: `drop-shadow(0 0 6px ${currentNeon}aa)` } : {}}
          >
            <Search className="w-5 h-5" />
            <span className="text-[8px] font-mono font-bold tracking-wider uppercase">QIDIRUV</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('library')}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 ${activeTab === 'library' ? 'scale-105' : 'text-neutral-500 hover:text-neutral-300'}`}
            style={activeTab === 'library' ? { color: currentNeon, filter: `drop-shadow(0 0 6px ${currentNeon}aa)` } : {}}
          >
            <Library className="w-5 h-5" />
            <span className="text-[8px] font-mono font-bold tracking-wider uppercase">KUTUBXONA</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 ${activeTab === 'profile' ? 'scale-105 relative' : 'text-neutral-500 hover:text-neutral-300'}`}
            style={activeTab === 'profile' ? { color: currentNeon, filter: `drop-shadow(0 0 6px ${currentNeon}aa)` } : {}}
          >
            <User className="w-5 h-5" />
            <span className="text-[8px] font-mono font-bold tracking-wider uppercase">PROFIL</span>
          </button>

          {isAdmin && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 ${activeTab === 'admin' ? 'scale-[1.08] relative' : 'text-red-600/60 hover:text-red-400'}`}
              style={activeTab === 'admin' ? { color: '#ef4444', filter: `drop-shadow(0 0 8px rgba(239,68,68,0.85))` } : {}}
            >
              <ShieldAlert className="w-5 h-5 animate-pulse text-red-500" />
              <span className="text-[8px] font-mono font-bold tracking-wider uppercase text-red-500">ADMIN</span>
            </button>
          )}
        </div>
      </div>


      {/* Anime Edit Modal */}
      {editingAnime && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div 
            className={`w-full max-w-2xl border p-6 rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh] transition-all duration-300 ${
              isDark ? 'bg-neutral-950 border-cyan-500/20 text-neutral-100' : 'bg-white border-slate-200 text-slate-800'
            }`}
            style={{ boxShadow: isDark ? `0 0 35px rgba(6,182,212,0.15)` : undefined }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/10 mb-4">
              <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-1.5" style={{ color: currentNeon }}>
                <Edit className="w-4 h-4" />
                <span>Animeni tahrirlash</span>
              </h3>
              <button 
                onClick={() => setEditingAnime(null)}
                className="p-1 rounded-full hover:bg-neutral-800/20 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                updateAnime(editingAnime);
                triggerToast("Anime tafsilotlari muvaffaqiyatli yangilandi!", "success");
                setEditingAnime(null);
              }}
              className="flex flex-col gap-4 text-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold uppercase tracking-wider text-[10px] opacity-70">Anime nomi (Sarlavha)</label>
                  <input 
                    type="text"
                    value={editingAnime.title}
                    onChange={(e) => setEditingAnime({ ...editingAnime, title: e.target.value })}
                    className={`p-2.5 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold uppercase tracking-wider text-[10px] opacity-70">Kategoriya / Janr</label>
                  <input 
                    type="text"
                    value={editingAnime.category}
                    onChange={(e) => setEditingAnime({ ...editingAnime, category: e.target.value })}
                    className={`p-2.5 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold uppercase tracking-wider text-[10px] opacity-70">Rasm URL manzili</label>
                  <div className="flex flex-col gap-1 w-full">
                    <input 
                      type="text"
                      value={editingAnime.coverUrl}
                      onChange={(e) => setEditingAnime({ ...editingAnime, coverUrl: e.target.value })}
                      className={`p-2.5 rounded-lg border font-semibold outline-none transition-all w-full ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                      required
                    />
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[9px] opacity-50 font-mono">Yuklash:</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              triggerToast("Rasm yuklanmoqda...", "info");
                              const storageRef = ref(storage, `covers/${Date.now()}_${file.name}`);
                              await uploadBytes(storageRef, file);
                              const downloadUrl = await getDownloadURL(storageRef);
                              setEditingAnime({ ...editingAnime, coverUrl: downloadUrl });
                              triggerToast("Rasm muvaffaqiyatli yuklandi!", "success");
                            } catch (err: any) {
                              console.error(err);
                              triggerToast("Yuklashda xatolik: " + err.message, "info");
                            }
                          }
                        }}
                        className="text-[10px] text-neutral-400 file:mr-1.5 file:py-0.5 file:px-1.5 file:rounded file:border-0 file:text-[9px] file:font-mono file:bg-violet-950 file:text-violet-400 hover:file:bg-violet-900 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold uppercase tracking-wider text-[10px] opacity-70">Reyting (Masalan: 9.3)</label>
                  <input 
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={editingAnime.rating || ''}
                    onChange={(e) => setEditingAnime({ ...editingAnime, rating: parseFloat(e.target.value) || 0 })}
                    className={`p-2.5 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                    required
                  />
                </div>
              </div>

              {/* Advanced fields metadata grid */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="font-bold uppercase tracking-wider text-[9px] opacity-70">Chiqarilgan yil</label>
                  <input 
                    type="text"
                    value={editingAnime.year || ''}
                    onChange={(e) => setEditingAnime({ ...editingAnime, year: e.target.value })}
                    placeholder="Masalan: 2024"
                    className={`p-2 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="font-bold uppercase tracking-wider text-[9px] opacity-70">Davlat (Mamlakat)</label>
                  <input 
                    type="text"
                    value={editingAnime.country || ''}
                    onChange={(e) => setEditingAnime({ ...editingAnime, country: e.target.value })}
                    placeholder="Yaponiya"
                    className={`p-2 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="font-bold uppercase tracking-wider text-[9px] opacity-70">Studio</label>
                  <input 
                    type="text"
                    value={editingAnime.studio || ''}
                    onChange={(e) => setEditingAnime({ ...editingAnime, studio: e.target.value })}
                    placeholder="MAPPA"
                    className={`p-2 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="font-bold uppercase tracking-wider text-[9px] opacity-70">Ovoz Bergan Studio</label>
                  <input 
                    type="text"
                    value={editingAnime.dubStudio || ''}
                    onChange={(e) => setEditingAnime({ ...editingAnime, dubStudio: e.target.value })}
                    placeholder="Anibro"
                    className={`p-2 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="font-bold uppercase tracking-wider text-[9px] opacity-70">Fasl</label>
                  <input 
                    type="text"
                    value={editingAnime.season || ''}
                    onChange={(e) => setEditingAnime({ ...editingAnime, season: e.target.value })}
                    placeholder="1-Fasl"
                    className={`p-2 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  />
                </div>

                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="font-bold uppercase tracking-wider text-[9px] opacity-70">Status</label>
                  <select 
                    value={editingAnime.status || 'Ongoing'}
                    onChange={(e) => setEditingAnime({ ...editingAnime, status: e.target.value as any })}
                    className={`p-2 rounded-lg border font-semibold outline-none transition-all ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  >
                    <option value="Ongoing" className={isDark ? 'bg-neutral-950 text-white' : 'bg-white text-slate-800'}>Ongoing</option>
                    <option value="Tugallangan" className={isDark ? 'bg-neutral-950 text-white' : 'bg-white text-slate-800'}>Tugallangan</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold uppercase tracking-wider text-[10px] opacity-70">Anime tavsifi (Description)</label>
                <textarea 
                  value={editingAnime.description}
                  onChange={(e) => setEditingAnime({ ...editingAnime, description: e.target.value })}
                  rows={4}
                  className={`p-2.5 rounded-lg border font-semibold outline-none transition-all resize-none ${isDark ? 'bg-neutral-900 border-neutral-800 focus:border-cyan-500 text-white' : 'bg-slate-50 border-slate-200 focus:border-indigo-500 text-slate-800'}`}
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-neutral-800/10">
                <button 
                  type="button"
                  onClick={() => setEditingAnime(null)}
                  className="px-4 py-2 border border-neutral-500/30 font-semibold hover:bg-neutral-800/10 transition-colors uppercase cursor-pointer rounded-xl text-neutral-400"
                >
                  Bekor qilish
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 rounded-xl font-bold uppercase transition-all shadow-md cursor-pointer hover:shadow-cyan-500/20 text-white bg-gradient-to-r from-cyan-500 to-emerald-500"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
