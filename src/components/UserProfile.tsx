/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Heart, 
  LogOut,
  Pencil,
  Lock,
  ShieldAlert,
  LogIn,
  Eye,
  EyeOff
} from 'lucide-react';
import { Anime } from '../types';
import { useApp } from '../context/AppContext';

interface UserProfileProps {
  isDark: boolean;
  bookmarks: string[];
  triggerToast: (msg: string, type?: 'success' | 'info' | 'cyber') => void;
  setActiveTab: (tab: 'home' | 'search' | 'library' | 'profile' | 'admin') => void;
}

export default function UserProfile({
  isDark,
  bookmarks,
  triggerToast,
  setActiveTab
}: UserProfileProps) {
  const { user, registerWithEmail, loginWithEmail, logout, isAdmin, setIsAdmin } = useApp();

  // Customizable profile states
  const [name, setName] = useState<string>('Mehmon Foydalanuvchi');
  const [username, setUsername] = useState<string>('@mehmon_kiber');
  const [avatar, setAvatar] = useState<string>('https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=180&auto=format&fit=crop&q=80');

  // Login inputs
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [loginName, setLoginName] = useState<string>('');
  const [loginUsername, setLoginUsername] = useState<string>('');
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string>('');

  // Edit mode states
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [tempName, setTempName] = useState<string>('');
  const [tempUsername, setTempUsername] = useState<string>('');
  const [tempAvatar, setTempAvatar] = useState<string>('');

  useEffect(() => {
    const savedAvatar = localStorage.getItem('cyber_profile_avatar');
    const savedName = localStorage.getItem('cyber_profile_name');
    const savedUsername = localStorage.getItem('cyber_profile_username');

    if (user) {
      setName(savedName || user.displayName || 'Mehmon Foydalanuvchi');
      setUsername(savedUsername || (user.email ? `@${user.email.split('@')[0]}` : '@user'));
      if (savedAvatar) {
        setAvatar(savedAvatar);
      } else if (user.photoURL) {
        setAvatar(user.photoURL);
      }
    } else {
      setName('Mehmon Foydalanuvchi');
      setUsername('@mehmon_kiber');
      setAvatar('https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=180&auto=format&fit=crop&q=80');
    }
  }, [user]);

  const handleLogOut = () => {
    logout();
    triggerToast("Tizimdan muvaffaqiyatli chiqildi. Seans yakunlandi!", "info");
    setActiveTab('home');
  };

  // If user is not logged in, render simulated Sign-In / Sign-Up tabbed Screen
  if (!user) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in max-w-xl mx-auto w-full px-4 pb-16 pt-6">
        <div className={`border rounded-3xl p-8 relative overflow-hidden transition-all duration-500 text-center ${
          isDark 
            ? 'border-violet-500/25 bg-neutral-950/80 shadow-[0_0_50px_rgba(139,92,246,0.15)] backdrop-blur-md' 
            : 'border-slate-200 bg-white shadow-lg'
        }`}>
          <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col items-center gap-5 relative z-10 py-4">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/35 flex items-center justify-center text-violet-400">
              <LogIn className="w-8 h-8 animate-pulse text-violet-400" />
            </div>

            {/* Custom Interactive Tab Switchers */}
            <div className={`flex w-full p-1 rounded-2xl border ${isDark ? 'bg-neutral-900/60 border-neutral-800' : 'bg-slate-100 border-slate-200'}`}>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signin');
                  setEmailError('');
                }}
                className={`flex-1 py-3 text-center rounded-xl font-mono text-[11px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                  authTab === 'signin'
                    ? isDark 
                      ? 'bg-violet-950 text-violet-400 border border-violet-500/35 shadow-[0_0_15px_rgba(139,92,246,0.25)]' 
                      : 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                    : isDark ? 'text-neutral-500 hover:text-neutral-300' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                KIRISH
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setEmailError('');
                }}
                className={`flex-1 py-3 text-center rounded-xl font-mono text-[11px] font-bold uppercase transition-all duration-300 cursor-pointer ${
                  authTab === 'signup'
                    ? isDark 
                      ? 'bg-violet-950 text-violet-400 border border-violet-500/35 shadow-[0_0_15px_rgba(139,92,246,0.25)]' 
                      : 'bg-white text-indigo-650 shadow-sm border border-slate-200/50'
                    : isDark ? 'text-neutral-500 hover:text-neutral-300' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                RO'YXATDAN O'TISH
              </button>
            </div>

            <div className="flex flex-col gap-1 mt-1 text-center">
              <h2 className={`text-lg font-black tracking-tight font-sans uppercase ${isDark ? 'text-white' : 'text-slate-800'}`}>
                {authTab === 'signin' ? 'Xush Kelibsiz' : 'Yangi hisob yaratish'}
              </h2>
              <p className={`text-[11px] font-mono leading-relaxed max-w-sm ${isDark ? 'text-neutral-400' : 'text-slate-600'}`}>
                {authTab === 'signin' 
                  ? "Tizimga kirish uchun elektron pochta manzili va parolingizni kiriting."
                  : "Janr saralashlari va sevimli animelaringizni saqlash uchun profilingizni yarating."
                }
              </p>
            </div>

            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                const emailRegex = /\S+@\S+\.\S+/;
                const trimmedEmail = loginEmail.trim();

                if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
                  setEmailError("Iltimos, to'g'ri email manzilini kiriting!");
                  return;
                }

                if (!loginPassword || loginPassword.length < 4) {
                  triggerToast("Iltimos, eng kamida 4 xonali parol kiriting!", "info");
                  return;
                }

                setEmailError('');

                let finalName = '';
                let finalUsername = '';

                if (authTab === 'signup') {
                  const trimmedName = loginName.trim();
                  let trimmedUsername = loginUsername.trim();

                  if (!trimmedName) {
                    triggerToast("Iltimos, ismingizni kiriting!", "info");
                    return;
                  }
                  if (!trimmedUsername) {
                    triggerToast("Iltimos, foydalanuvchi nomini kiriting!", "info");
                    return;
                  }

                  if (!trimmedUsername.startsWith('@')) {
                    trimmedUsername = '@' + trimmedUsername;
                  }

                  finalName = trimmedName;
                  finalUsername = trimmedUsername;
                } else {
                  // Sign In fallback checks or default creations from email prefix
                  const savedName = localStorage.getItem('cyber_profile_name');
                  const savedUsername = localStorage.getItem('cyber_profile_username');

                  if (savedName && savedUsername) {
                    finalName = savedName;
                    finalUsername = savedUsername;
                  } else {
                    const emailPrefix = trimmedEmail.split('@')[0];
                    finalName = emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1);
                    finalUsername = '@' + emailPrefix;
                  }
                }

                const generatedAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(finalUsername.replace(/^@/, ''))}`;
                
                try {
                  if (authTab === 'signup') {
                    await registerWithEmail(trimmedEmail, loginPassword, finalName, finalUsername);
                    triggerToast("Hisobingiz muvaffaqiyatli yaratildi!", "success");
                  } else {
                    await loginWithEmail(trimmedEmail, loginPassword);
                    triggerToast("Tizimga muvaffaqiyatli kirildi!", "success");
                  }
                } catch (err: any) {
                  console.error(err);
                  let message = "Avtorizatsiyada xatolik yuz berdi.";
                  if (err.code === "auth/email-already-in-use") {
                    message = "Ushbu email manzil allaqachon ro'yxatdan o'tgan!";
                  } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
                    message = "Email yoki parol noto'g'ri kiritildi!";
                  } else if (err.code === "auth/invalid-email") {
                    message = "Noto'g'ri email formati!";
                  } else if (err.message) {
                    message = err.message;
                  }
                  triggerToast(message, "info");
                }
              }}
              className="w-full flex flex-col gap-4 mt-2"
            >
              {/* Dynamic sign-up fields */}
              {authTab === 'signup' && (
                <>
                  {/* Field 1: Ism */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                      Ismingiz:
                    </label>
                    <input 
                      type="text"
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                      className={`w-full px-4 py-3 rounded-2xl border font-mono text-xs outline-none transition-all ${
                        isDark 
                          ? 'bg-neutral-900/50 border-neutral-850 text-white focus:border-violet-500' 
                          : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                      }`}
                      placeholder="Ismingizni kiriting"
                      required
                    />
                  </div>

                  {/* Field 2: Username */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                      Foydalanuvchi nomi (Username):
                    </label>
                    <input 
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className={`w-full px-4 py-3 rounded-2xl border font-mono text-xs outline-none transition-all ${
                        isDark 
                          ? 'bg-neutral-900/50 border-neutral-850 text-white focus:border-violet-500' 
                          : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                      }`}
                      placeholder="Foydalanuvchi nomingizni kiriting"
                      required
                    />
                  </div>
                </>
              )}

              {/* Field 3: Email */}
              <div className="flex flex-col gap-1.5 text-left">
                <label className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                  Email manzilingiz:
                </label>
                <input 
                  type="email"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  className={`w-full px-4 py-3 rounded-2xl border font-mono text-xs outline-none transition-all ${
                    isDark 
                      ? `bg-neutral-900/50 ${emailError ? 'border-red-500/80 focus:border-red-500' : 'border-neutral-850 focus:border-violet-500'} text-white`
                      : `bg-slate-50 ${emailError ? 'border-red-550 focus:border-red-550' : 'border-slate-200 focus:border-indigo-500'} text-slate-800`
                  }`}
                  placeholder="Emailingizni kiriting"
                  required
                />
                {emailError && (
                  <span className="text-[10px] font-mono text-red-500 font-bold mt-1 text-left flex items-center gap-1">
                    ⚠️ {emailError}
                  </span>
                )}
              </div>

              {/* Field 4: Password with View Toggle */}
              <div className="flex flex-col gap-1.5 text-left">
                <label className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                  Parolingiz:
                </label>
                <div className="relative w-full">
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className={`w-full pl-4 pr-11 py-3 rounded-2xl border font-mono text-xs outline-none transition-all ${
                      isDark 
                        ? 'bg-neutral-900/50 border-neutral-850 text-white focus:border-violet-500' 
                        : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                    }`}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 cursor-pointer ${
                      isDark ? 'text-neutral-500 hover:text-neutral-300' : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Sign In/Up Button */}
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-3 mt-2 py-3.5 px-4 rounded-2xl font-mono text-xs font-bold uppercase transition-all duration-300 hover:scale-[1.01] border border-violet-500 bg-violet-950/20 text-violet-400 hover:bg-violet-500 hover:text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] cursor-pointer"
              >
                <span>{authTab === 'signin' ? "Tizimga Kirish" : "Hisobni yaratish"}</span>
              </button>
            </form>

            <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-500 mt-2">
              Xavfsiz va tezkor kirish simulyatsiyasi
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in max-w-xl mx-auto w-full px-2 pb-16">
      
      {/* 🏆 USER PROFILE CARD - SAPPHIRE-AMETHYST GLOWING GLASS */}
      <div className={`border rounded-3xl p-8 relative overflow-hidden transition-all duration-500 ${
        isDark 
          ? 'border-violet-500/30 bg-neutral-950/80 shadow-[0_0_50px_rgba(139,92,246,0.15)] backdrop-blur-md' 
          : 'border-slate-200 bg-white shadow-lg'
      }`}>
        <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col items-center gap-6 relative z-10 text-center">
          
          <span className="inline-block px-3 py-1 rounded-full border font-mono text-[9px] font-bold tracking-wider bg-neutral-900 border-neutral-800 text-cyan-400">
            {user.role === 'admin' ? "🔒 TIZIM ADMINI" : "👤 ODDIY FOYDALANUVCHI"}
          </span>

          {/* Pulsing Avatar Sphere */}
          <label className="relative shrink-0 cursor-pointer group block" title="Rasm yuklash (Avatar)">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    const base64 = reader.result as string;
                    setAvatar(base64);
                    localStorage.setItem('cyber_profile_avatar', base64);
                    triggerToast("Profil rasmi muvaffaqiyatli yangilandi!", "success");
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            <div className={`absolute -inset-2.5 rounded-full opacity-60 blur-md animate-[spin_12s_linear_infinite] group-hover:opacity-90 transition-opacity ${
              user.role === 'admin' 
                ? 'bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500' 
                : 'bg-gradient-to-tr from-cyan-400 via-violet-500 to-blue-500'
            }`} />
            <div className="relative w-32 h-32 rounded-full border-2 p-1 bg-neutral-950 flex items-center justify-center overflow-hidden shadow-2xl">
              <img 
                src={avatar} 
                alt="UserProfile Avatar" 
                className="w-full h-full rounded-full object-cover filter saturate-120 transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white text-[10px] font-mono font-bold uppercase tracking-widest text-center p-1">
                <Sparkles className="w-4 h-4 mb-1 text-cyan-400 animate-bounce" />
                <span>Rasm Yuklash</span>
              </div>
            </div>
          </label>

          {/* Beautiful Human Name and Username Showcase with pencil edit */}
          <div className="flex flex-col items-center gap-2">
            <h2 className={`text-2xl font-black tracking-tight font-sans ${isDark ? 'text-white' : 'text-slate-800'}`}>
              {name}
            </h2>
            <span className="text-xs font-mono text-neutral-500 tracking-widest lowercase">
              {username}
            </span>

            {/* Glowing Pencil/Edit Button */}
            <button 
              onClick={() => {
                setTempName(name);
                setTempUsername(username);
                setTempAvatar(avatar);
                setIsEditing(true);
              }}
              className="mt-3 flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-violet-950/40 text-violet-400 hover:text-cyan-400 hover:border-cyan-500/40 hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all duration-300 cursor-pointer text-xs font-mono font-bold"
              title="Profilni tahrirlash"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>TAHRIRLASH</span>
            </button>
          </div>
          
          <div className="text-[10px] font-mono text-neutral-500 uppercase tracking-wide">
            {user.email} • TIZIM FOYDALANUVCHISI
          </div>

          {/* ⚡ REJIMNI ALMASHTIRISH (ADMIN vs USER MODE) - Only visible if user has 'admin' role */}
          {user.role === 'admin' && (
            <div className="w-full flex flex-col gap-2 mt-2 bg-neutral-900/60 p-4 rounded-2xl border border-neutral-800 shadow-inner select-none">
              <span className="text-neutral-500 font-mono uppercase tracking-widest text-[8px] block">
                TIZIM REJIMI / RUXSAT HUQUQLARI
              </span>
              <div className="flex items-center justify-between gap-4 mt-1">
                <span className={`text-xs font-mono font-bold ${isAdmin ? 'text-red-500 animate-pulse font-black' : 'text-cyan-400'}`}>
                  {isAdmin ? "🔒 To'liq ruxsat (Admin rejimi faol)" : "👤 Vaqtinchalik foydalanuvchi rejimi"}
                </span>
                <button
                  onClick={() => {
                    const nextState = !isAdmin;
                    setIsAdmin(nextState);
                    if (nextState) {
                      triggerToast("Root admin huquqlari faollashtirildi!", "cyber");
                    } else {
                      triggerToast("Foydalanuvchi rejimiga qaytildi.", "info");
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border font-mono text-[9px] font-bold uppercase transition-all duration-300 pointer-events-auto cursor-pointer ${
                    isAdmin 
                      ? 'border-red-500/80 bg-red-950/40 text-red-400 hover:bg-neutral-900 hover:text-white' 
                      : 'border-cyan-500/80 bg-cyan-950/40 text-cyan-400 hover:bg-neutral-900 hover:text-white'
                  }`}
                >
                  Admin rejimni o'zgartirish
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Dynamic mini saved counters bar */}
        <div className={`mt-8 pt-5 border-t grid grid-cols-2 gap-3 text-center duration-500 ${isDark ? 'border-neutral-900/60' : 'border-slate-100'}`}>
          <div className="flex flex-col border-r border-neutral-900/30 animate-pulse">
            <span className="text-neutral-500 font-mono uppercase tracking-widest text-[8px]">TIZIM RO'LI</span>
            <span className={`font-mono font-black text-xs mt-0.5 uppercase ${user.role === 'admin' ? 'text-red-500' : 'text-cyan-400'}`}>
              {user.role === 'admin' ? 'admin' : 'user'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-neutral-500 font-mono uppercase tracking-widest text-[8px]">Kutubxona</span>
            <span className="font-mono font-bold text-xs text-cyan-400 mt-0.5">
              {bookmarks.length} ta
            </span>
          </div>
        </div>
      </div>

      {/* 🚪 HIGHLY GLOWING NEON LOGOUT BUTTON */}
      <button 
        onClick={handleLogOut}
        className="mt-4 w-full flex items-center justify-center gap-2 py-4 rounded-3xl font-mono text-xs font-black uppercase tracking-widest cursor-pointer select-none transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] border border-red-500 bg-red-950/25 text-red-500 hover:bg-red-950/40 hover:text-white hover:shadow-[0_0_20px_rgba(239,68,68,0.35)]"
      >
        <LogOut className="w-4 h-4 animate-pulse text-red-500" />
        <span>Tizimdan chiqish</span>
      </button>

      {/* 🔐 SYSTEM ACCESS (ADMIN) TRIGGER - Dynamic based on active Mode and role */}
      {isAdmin ? (
        <button 
          onClick={() => {
            setActiveTab('admin');
            triggerToast("Boshqaruv markaziga xush kelibsiz!", "cyber");
          }}
          className="mt-2 w-full flex items-center justify-center gap-2 py-3.5 rounded-3xl font-mono text-xs font-black uppercase tracking-widest cursor-pointer select-none transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] border border-green-500 bg-green-950/20 text-green-400 hover:bg-green-500 hover:text-black hover:shadow-[0_0_20px_rgba(34,197,94,0.35)] shadow-[0_0_15px_rgba(34,197,94,0.15)]"
        >
          <Lock className="w-4 h-4 text-green-400" />
          <span>Boshqaruv Terminali (Admin Panel)</span>
        </button>
      ) : user.role === 'admin' ? (
        <div className="mt-2 p-3 text-center rounded-2xl border border-dashed border-red-500/20 text-red-400 font-mono text-[9px] uppercase tracking-wider bg-red-950/5">
          💡 Admin o'zgarishlarini boshqarish uchun yuqoridagi "Admin rejimni o'zgartirish" tugmasini bosing
        </div>
      ) : null}

      {/* 🔮 CYBER-GLASS EDITING MODAL OVERLAY */}
      {isEditing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md px-4">
          <div 
            className={`relative w-full max-w-md border rounded-3xl p-6 md:p-8 flex flex-col gap-6 shadow-[0_0_50px_rgba(139,92,246,0.25)] ${
              isDark ? 'border-violet-500/30 bg-neutral-950/95' : 'border-slate-300 bg-white'
            }`}
          >
            <div className="flex flex-col gap-1 border-b pb-3 border-neutral-800/10">
              <h3 className={`text-md font-mono font-black tracking-widest uppercase ${isDark ? 'text-violet-400' : 'text-slate-800'}`}>
                PROFILNI TAHRIRLASH
              </h3>
              <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-wide">FOYDALANUVCHI MA'LUMOTLARINI TAHRIRLASH</p>
            </div>

            {/* Avatar upload section inside edit modal */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-pink-500 opacity-60 blur animate-pulse" />
                <div className="relative w-24 h-24 rounded-full border bg-neutral-950 flex items-center justify-center overflow-hidden">
                  <img src={tempAvatar || avatar} alt="Preview" className="w-full h-full object-cover" />
                </div>
              </div>
              
              <label className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border font-mono text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                isDark ? 'bg-neutral-900 border-cyan-500/30 text-cyan-400' : 'bg-slate-100 border-slate-300 text-slate-800'
              }`}>
                <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span>Rasm yuklash</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setTempAvatar(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>

            {/* Inputs */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  To'liq ism
                </label>
                <input 
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border font-mono text-xs outline-none bg-neutral-900/50 border-neutral-800 text-white focus:border-violet-500/50"
                  placeholder="Ismingiz"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  Foydalanuvchi nomi (@)
                </label>
                <input 
                  type="text"
                  value={tempUsername}
                  onChange={(e) => {
                    let val = e.target.value;
                    if (val && !val.startsWith('@')) {
                      val = '@' + val;
                    }
                    setTempUsername(val);
                  }}
                  className="w-full px-4 py-3 rounded-xl border font-mono text-xs outline-none bg-neutral-900/50 border-neutral-800 text-white focus:border-cyan-500/50"
                  placeholder="@username"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-3 justify-end mt-4">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-neutral-800 rounded-xl bg-neutral-900 text-neutral-400 font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-neutral-800 transition-all cursor-pointer"
              >
                Bekor qilish
              </button>
              <button 
                onClick={() => {
                  setName(tempName);
                  let finalUsername = tempUsername;
                  if (finalUsername && !finalUsername.startsWith('@')) {
                    finalUsername = '@' + finalUsername;
                  }
                  setUsername(finalUsername || '@user');
                  if (tempAvatar) {
                    setAvatar(tempAvatar);
                    localStorage.setItem('cyber_profile_avatar', tempAvatar);
                  }
                  localStorage.setItem('cyber_profile_name', tempName);
                  localStorage.setItem('cyber_profile_username', finalUsername || '@user');
                  setIsEditing(false);
                  triggerToast("Profil ma'lumotlari muvaffaqiyatli saqlandi!", "success");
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
