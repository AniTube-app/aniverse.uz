/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { Anime, Episode } from '../types';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc, 
  getDoc
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firebase';

export interface AppContextType {
  animes: Anime[];
  currentAnime: Anime | null;
  currentEpisode: Episode | null;
  user: any; // { uid: string; displayName: string; email: string; role: 'admin' | 'user'; photoURL?: string } | null
  loading: boolean;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  setCurrentAnime: (anime: Anime | null) => void;
  setCurrentEpisode: (episode: Episode | null) => void;
  addEpisode: (animeId: string, title: string, videoUrl: string, duration?: string) => Promise<void>;
  editEpisode: (animeId: string, episodeId: string, newTitle: string, newVideoUrl: string) => Promise<void>;
  deleteEpisode: (animeId: string, episodeId: string) => Promise<void>;
  addAnime: (newAnime: Anime) => void;
  updateAnime: (updatedAnime: Anime) => void;
  deleteAnime: (animeId: string) => void;
  updateAnimeStatus: (animeId: string, status: 'Ongoing' | 'Tugallangan') => void;
  resetToDefault: () => void;
  loginWithGoogle: (emailOrRole: string) => void;
  registerWithEmail: (email: string, password: string, name: string, username: string) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultMOCK_DATABASE: Anime[] = [
  {
    id: 'cyberpunk_edgerunners',
    title: 'Cyberpunk Edgerunners',
    description: 'Texnologiyalar va tana modifikatsiyasi bilan to\'lib-toshgan kelajak megapolisida, ko\'chada yashovchi yosh yigit edgerunner - kiber-yollanma qonunbuzarga aylanadi.',
    coverUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    category: 'Kiberpank / Ekshn',
    rating: 9.2,
    neonColor: '#facc15',
    status: 'Tugallangan',
    studio: 'Studio Trigger',
    dubStudio: 'Anibro',
    year: '2022',
    country: 'Yaponiya',
    season: '1-Fasl',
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
    id: 'cyber_samuray',
    title: 'Kiber Samuray',
    description: 'Qadimgi samuray imperiyasi kelajak shahrida kiber-mexanik zirhlar va ultra-modern yapon jang san\'atlari bilan qayta tug\'iladi.',
    coverUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    category: 'Texno / Jangovar',
    rating: 9.5,
    neonColor: '#ef4444',
    status: 'Tugallangan',
    studio: 'Production I.G',
    dubStudio: 'Ovoz',
    year: '2024',
    country: 'Yaponiya',
    season: '1-Fasl',
    episodes: [
      {
        id: 'cs1',
        title: '1-Qism: Bushido Kiber-kodlari',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        duration: '15:10'
      }
    ]
  },
  {
    id: 'sintetika_2099',
    title: 'Sintetika 2099',
    description: 'Past darajadagi kiber-pank shahrida sun\'iy ong va androitlar o\'zlarining insoniy haq-huquqlarini himoya qilish uchun kurash boshlaydi, ammo tizim o\'ta qudratli.',
    coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    category: 'Sci-Fi / Drama',
    rating: 7.2,
    neonColor: '#22c55e',
    status: 'Tugallangan',
    studio: 'Studio Milliy',
    dubStudio: 'Milliy',
    year: '2023',
    country: 'O\'zbekiston',
    season: '1-Fasl',
    episodes: [
      {
        id: 'syn1',
        title: '1-Qism: Replikant litsenziyasi',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration: '22:15'
      }
    ]
  },
  {
    id: 'neon_shinobi',
    title: 'Neon Shinobi',
    description: 'Kvant yorug\'lik tezligida harakatlanuvchi futuristik klan a\'zolari mega-korporatsiyalar sirlarini o\'g\'irlash bilan shug\'ullanadi.',
    coverUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    category: 'Kiberpank / Arena',
    rating: 8.8,
    neonColor: '#06b6d4',
    status: 'Ongoing',
    studio: 'Ufotable',
    dubStudio: 'Anibro',
    year: '2025',
    country: 'Yaponiya',
    season: '2-Fasl',
    episodes: [
      {
        id: 'ns1',
        title: '1-Qism: Neon soyasi ostida',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        duration: '24:00'
      }
    ]
  },
  {
    id: 'rebel_horizon',
    title: 'Qarshilik Ufqi (Rebel Horizon)',
    description: 'Dunyoning eng chekka, kiber-chiqindixonasidan boshlanib butun boshli kosmik stansiyani qamrab olgan isyon hikoyasi.',
    coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    category: 'Kosmos / Ekshn',
    rating: 7.9,
    neonColor: '#a855f7',
    status: 'Ongoing',
    studio: 'Sunrise',
    dubStudio: 'Ovoz',
    year: '2024',
    country: 'Yaponiya',
    season: '1-Fasl',
    episodes: [
      {
        id: 'rh1',
        title: '1-Qism: Chiqindidagi signal',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        duration: '20:12'
      }
    ]
  }
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [currentAnime, setCurrentAnimeState] = useState<Anime | null>(null);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        let displayName = firebaseUser.displayName || 'Mehmon Foydalanuvchi';
        let username = firebaseUser.email ? `@${firebaseUser.email.split('@')[0]}` : '@user';
        let role: 'admin' | 'user' = firebaseUser.email === 'm7515386@gmail.com' ? 'admin' : 'user';

        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.displayName) displayName = data.displayName;
            if (data.username) username = data.username;
            if (data.role) role = data.role;
          }
        } catch (e) {
          console.warn("Could not fetch user document:", e);
        }

        const finalAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username.replace(/^@/, ''))}`;
        localStorage.setItem('cyber_profile_name', displayName);
        localStorage.setItem('cyber_profile_username', username);
        localStorage.setItem('cyber_profile_avatar', finalAvatar);

        setUser({
          uid: firebaseUser.uid,
          displayName,
          email: firebaseUser.email || '',
          photoURL: finalAvatar,
          role
        });
        setIsAdmin(role === 'admin');
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen to Firestore 'animes' collection in real-time
  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(collection(db, 'animes'), (snapshot) => {
      const animeList: Anime[] = [];
      snapshot.forEach((doc) => {
        animeList.push({ id: doc.id, ...doc.data() } as Anime);
      });

      if (animeList.length === 0) {
        // Bootstrap Firestore with default shows if empty (only if user is logged in to avoid guest write block)
        if (auth.currentUser) {
          defaultMOCK_DATABASE.forEach(async (anime) => {
            try {
              await setDoc(doc(db, 'animes', anime.id), anime);
            } catch (e) {
              console.error("Failed to bootstrap anime:", anime.id, e);
            }
          });
        }
        setAnimes(defaultMOCK_DATABASE);
      } else {
        setAnimes(animeList);
      }
      setLoading(false);
    }, (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'animes');
      } catch (err) {
        console.error("onSnapshot failed:", err);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const setCurrentAnime = (anime: Anime | null) => {
    setCurrentAnimeState(anime);
    setCurrentEpisode(null);
  };

  // Sync currentAnime with actual collection updates
  useEffect(() => {
    if (!currentAnime) return;
    
    const match = animes.find(a => a.id === currentAnime.id);
    if (!match) {
      setCurrentAnimeState(null);
      setCurrentEpisode(null);
      return;
    }

    // Only update currentAnimeState if the actual value has changed structurally
    // to prevent infinite re-renders from object reference mismatches
    const currentAnimeStr = JSON.stringify(currentAnime);
    const matchedAnimeStr = JSON.stringify(match);
    if (currentAnimeStr !== matchedAnimeStr) {
      setCurrentAnimeState(match);
    }

    if (currentEpisode) {
      const epMatch = (match.episodes || []).find(e => e.id === currentEpisode.id);
      if (epMatch) {
        if (JSON.stringify(currentEpisode) !== JSON.stringify(epMatch)) {
          setCurrentEpisode(epMatch);
        }
      } else if (match.episodes && match.episodes.length > 0) {
        if (JSON.stringify(currentEpisode) !== JSON.stringify(match.episodes[0])) {
          setCurrentEpisode(match.episodes[0]);
        }
      } else {
        setCurrentEpisode(null);
      }
    }
  }, [animes, currentAnime, currentEpisode]);

  const addAnime = async (newAnime: Anime) => {
    try {
      await setDoc(doc(db, 'animes', newAnime.id), newAnime);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `animes/${newAnime.id}`);
    }
  };

  const updateAnime = async (updatedAnime: Anime) => {
    try {
      await setDoc(doc(db, 'animes', updatedAnime.id), updatedAnime);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `animes/${updatedAnime.id}`);
    }
  };

  const deleteAnime = async (animeId: string) => {
    try {
      await deleteDoc(doc(db, 'animes', animeId));
      if (currentAnime && currentAnime.id === animeId) {
        setCurrentAnimeState(null);
        setCurrentEpisode(null);
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `animes/${animeId}`);
    }
  };

  const updateAnimeStatus = async (animeId: string, status: 'Ongoing' | 'Tugallangan') => {
    try {
      const match = animes.find(a => a.id === animeId);
      if (match) {
        await setDoc(doc(db, 'animes', animeId), { ...match, status });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `animes/${animeId}`);
    }
  };

  const addEpisode = async (animeId: string, title: string, videoUrl: string, duration?: string) => {
    try {
      const match = animes.find(a => a.id === animeId);
      if (!match) return;
      const newEpId = `ep_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const newEp: Episode = {
        id: newEpId,
        title,
        videoUrl,
        duration: duration || '24:00'
      };
      await setDoc(doc(db, 'animes', animeId), {
        ...match,
        episodes: [...(match.episodes || []), newEp]
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `animes/${animeId}`);
    }
  };

  const editEpisode = async (animeId: string, episodeId: string, newTitle: string, newVideoUrl: string) => {
    try {
      const match = animes.find(a => a.id === animeId);
      if (!match) return;
      const updatedEpisodes = (match.episodes || []).map(ep => {
        if (ep.id === episodeId) {
          return { ...ep, title: newTitle, videoUrl: newVideoUrl };
        }
        return ep;
      });
      await setDoc(doc(db, 'animes', animeId), {
        ...match,
        episodes: updatedEpisodes
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `animes/${animeId}`);
    }
  };

  const deleteEpisode = async (animeId: string, episodeId: string) => {
    try {
      const match = animes.find(a => a.id === animeId);
      if (!match) return;
      const updatedEpisodes = (match.episodes || []).filter(ep => ep.id !== episodeId);
      await setDoc(doc(db, 'animes', animeId), {
        ...match,
        episodes: updatedEpisodes
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `animes/${animeId}`);
    }
  };

  const resetToDefault = async () => {
    try {
      // Clear Firestore animes collection items
      for (const anime of animes) {
        await deleteDoc(doc(db, 'animes', anime.id));
      }
      // Reload defaults
      for (const anime of defaultMOCK_DATABASE) {
        await setDoc(doc(db, 'animes', anime.id), anime);
      }
      setCurrentAnimeState(null);
      setCurrentEpisode(null);
    } catch (e) {
      console.error("ResetToDefault failed:", e);
    }
  };

  const registerWithEmail = async (email: string, password: string, name: string, username: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    await updateProfile(firebaseUser, { displayName: name });

    const cleanUsername = username.startsWith('@') ? username : `@${username}`;
    const generatedAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanUsername.replace(/^@/, ''))}`;
    const role = email === 'm7515386@gmail.com' ? 'admin' : 'user';

    await setDoc(doc(db, 'users', firebaseUser.uid), {
      displayName: name,
      username: cleanUsername,
      email: email,
      role: role
    });

    localStorage.setItem('cyber_profile_name', name);
    localStorage.setItem('cyber_profile_username', cleanUsername);
    localStorage.setItem('cyber_profile_avatar', generatedAvatar);

    setUser({
      uid: firebaseUser.uid,
      displayName: name,
      email: email,
      photoURL: generatedAvatar,
      role: role
    });
    setIsAdmin(role === 'admin');
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = (emailOrRole: string) => {
    // Left as legacy wrapper
    console.log("loginWithGoogle mock wrapping:", emailOrRole);
  };

  const logout = async () => {
    await signOut(auth);
    localStorage.removeItem('cyber_profile_name');
    localStorage.removeItem('cyber_profile_username');
    localStorage.removeItem('cyber_profile_avatar');
    setUser(null);
    setIsAdmin(false);
  };

  // Memoize context value to prevent unnecessary re-render propagation
  const contextValue = useMemo(() => ({
    animes,
    currentAnime,
    currentEpisode,
    user,
    loading,
    isAdmin,
    setIsAdmin,
    setCurrentAnime,
    setCurrentEpisode,
    addEpisode,
    editEpisode,
    deleteEpisode,
    addAnime,
    updateAnime,
    deleteAnime,
    updateAnimeStatus,
    resetToDefault,
    loginWithGoogle,
    registerWithEmail,
    loginWithEmail,
    logout
  }), [
    animes,
    currentAnime,
    currentEpisode,
    user,
    loading,
    isAdmin
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
