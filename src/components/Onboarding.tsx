import React, { useState } from 'react';
import { Sparkles, User, Briefcase, ChevronRight } from 'lucide-react';
import { Member } from '../types';

interface OnboardingProps {
  onComplete: (member: Member) => void;
}

const AVATAR_COLORS = [
  'from-pink-500 to-rose-500',
  'from-blue-500 to-indigo-500',
  'from-purple-500 to-violet-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-cyan-500 to-blue-600',
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [nickname, setNickname] = useState('');
  const [role, setRole] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[1]);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setError('กรุณากรอกชื่อเล่นของคุณ');
      return;
    }
    if (!role.trim()) {
      setError('กรุณากรอกตำแหน่งของคุณ');
      return;
    }

    const newMember: Member = {
      id: 'm_' + Date.now(),
      nickname: nickname.trim(),
      role: role.trim(),
      avatarColor: selectedColor,
    };

    onComplete(newMember);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-slate-950 text-white select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-pink-500/10 rounded-full blur-3xl"></div>

        <div className="text-center mb-8 relative">
          <div className="inline-flex items-center justify-center p-3.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl mb-4 animate-bounce">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-200 via-purple-300 to-pink-200 bg-clip-text text-transparent">
            Social Team Tracker
          </h1>
          <p className="text-slate-400 text-sm mt-2 font-light">
            ระบบติดตามงานและคอนเทนต์สำหรับทีมคอนเทนต์ครีเอเตอร์
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs px-4 py-2.5 rounded-xl text-center">
              {error}
            </div>
          )}

          {/* Nickname Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              ชื่อเล่นของคุณ
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setError('');
                }}
                placeholder="เช่น เอ็มมี่, บอส, เจ็ด..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-sm"
              />
            </div>
          </div>

          {/* Role Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              ตำแหน่ง / หน้าที่
            </label>
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setError('');
                }}
                placeholder="เช่น Editor, Host, Designer, Admin..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-sm"
              />
            </div>
          </div>

          {/* Select Avatar Color */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              เลือกสีประจำตัว
            </label>
            <div className="flex justify-between items-center gap-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${color} transition-all duration-200 relative flex items-center justify-center shrink-0 ${
                    selectedColor === color
                      ? 'ring-2 ring-white scale-110 shadow-lg shadow-white/10'
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                  }`}
                >
                  {selectedColor === color && (
                    <div className="w-2.5 h-2.5 rounded-full bg-white shadow-sm" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-medium py-3.5 px-4 rounded-2xl shadow-xl shadow-indigo-600/15 flex items-center justify-center gap-2 transition-all duration-200 mt-8"
          >
            <span>เข้าใช้งานแอปพลิเคชัน</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
