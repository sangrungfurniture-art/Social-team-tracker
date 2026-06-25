import React, { useState } from 'react';
import { 
  User, Shield, ClipboardCheck, Trophy, Sparkles, Database, 
  Copy, Check, RefreshCw, Plus, Users, UserPlus, Info, ExternalLink, Trash2 
} from 'lucide-react';
import { Member, Task, Content, SyncConfig, Idea } from '../types';
import { APPS_SCRIPT_CODE } from '../utils/sync';

interface ProfileViewProps {
  currentUser: Member;
  members: Member[];
  tasks: Task[];
  contents: Content[];
  ideas: Idea[];
  syncConfig: SyncConfig;
  onUpdateSyncConfig: (config: SyncConfig) => void;
  onTriggerSync: () => Promise<void>;
  onAddMember: (nickname: string, role: string, avatarColor: string) => void;
  onDeleteMember: (memberId: string) => void;
  isSyncing: boolean;
}

const AVATAR_COLORS = [
  'from-[#a8a79d] to-[#7c7b71]',
  'from-[#8d9984] to-[#5d6954]',
  'from-[#c9b29a] to-[#a38c74]',
  'from-[#b89a84] to-[#8c6e58]',
  'from-[#9caaa4] to-[#6d7b75]',
  'from-[#879ea6] to-[#586f77]',
];

export default function ProfileView({
  currentUser,
  members,
  tasks,
  contents,
  ideas,
  syncConfig,
  onUpdateSyncConfig,
  onTriggerSync,
  onAddMember,
  onDeleteMember,
  isSyncing,
}: ProfileViewProps) {
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);
  const [copied, setCopied] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [syncUrlInput, setSyncUrlInput] = useState(syncConfig.scriptUrl);
  const [syncEnabled, setSyncEnabled] = useState(syncConfig.isEnabled);
  const [memberError, setMemberError] = useState('');
  const [syncStatusMsg, setSyncStatusMsg] = useState('');

  // 1. Calculations
  const userTasks = tasks.filter(t => t.assigneeId === currentUser.id);
  const userCompletedTasks = userTasks.filter(t => t.status === 'done');
  
  // Gamified Score logic
  const completedCount = userCompletedTasks.length;
  const postedCount = contents.filter(c => c.status === 'posted').length; 
  const totalScore = (completedCount * 10) + (postedCount * 20) + (ideas.length * 5);

  const getRankName = (score: number) => {
    if (score >= 100) return '🏆 Social Media Legend';
    if (score >= 60) return '⭐ Pro Content Creator';
    if (score >= 30) return '🔥 Rising Star Editor';
    return '🌱 Content Novice';
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      alert('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลากคลุมและคัดลอกด้วยตนเอง');
    }
  };

  const handleSaveSyncSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSyncConfig({
      scriptUrl: syncUrlInput.trim(),
      isEnabled: syncEnabled && syncUrlInput.trim().length > 0,
    });
    setSyncStatusMsg('บันทึกการตั้งค่าซิงก์สำเร็จ! 🎉');
    setTimeout(() => setSyncStatusMsg(''), 3000);
  };

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) {
      setMemberError('กรุณากรอกชื่อเล่น');
      return;
    }
    if (!newMemberRole.trim()) {
      setMemberError('กรุณากรอกตำแหน่ง');
      return;
    }
    
    onAddMember(
      newMemberName.trim(),
      newMemberRole.trim(),
      selectedColor
    );
    
    setNewMemberName('');
    setNewMemberRole('');
    setSelectedColor(AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);
    setMemberError('');
  };

  return (
    <div className="flex-1 pb-14 space-y-6 select-none overflow-y-auto px-5 pt-5 bg-[#fcfbf7] text-[#4a4a40]">
      
      {/* 1. Core Profile Card */}
      <div className="bg-white border border-[#f0eee4] rounded-[24px] p-6 relative overflow-hidden text-center shadow-sm">
        {/* Decorative ambient gradients */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-28 h-28 bg-gradient-to-br ${currentUser.avatarColor} opacity-10 rounded-full blur-2xl`} />
        
        {/* Avatar */}
        <div className="inline-flex justify-center mb-3">
          <div className={`w-20 h-20 rounded-[24px] bg-gradient-to-br ${currentUser.avatarColor} p-0.5 shadow-sm`}>
            <div className="w-full h-full bg-[#fcfbf7] rounded-[22px] flex items-center justify-center">
              <span className="text-3xl font-serif font-bold text-[#5a5a40] uppercase">{currentUser.nickname.charAt(0)}</span>
            </div>
          </div>
        </div>

        <h3 className="text-xl font-serif font-bold text-[#4a4a40]">{currentUser.nickname}</h3>
        <p className="text-[#7a7a6e] text-xs font-light mt-0.5">{currentUser.role}</p>

        {/* Level Rank Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#e9e8de] border border-[#e8e7df]/60 text-[#5a5a40] text-[10px] font-bold rounded-full mt-3">
          <Sparkles className="w-3.5 h-3.5 text-[#5a5a40]" />
          <span>{getRankName(totalScore)}</span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mt-6 border-t border-[#f0eee4] pt-5">
          <div className="bg-[#f9f8f3] p-3 rounded-2xl border border-[#f0eee4]">
            <div className="flex items-center justify-center gap-1.5 text-emerald-700">
              <ClipboardCheck className="w-4 h-4" />
              <span className="text-lg font-bold">{completedCount}</span>
            </div>
            <p className="text-[#7a7a6e] text-[9px] font-bold uppercase tracking-wider mt-1">งานที่เสร็จแล้ว</p>
          </div>
          <div className="bg-[#f9f8f3] p-3 rounded-2xl border border-[#f0eee4]">
            <div className="flex items-center justify-center gap-1.5 text-amber-700">
              <Trophy className="w-4 h-4" />
              <span className="text-lg font-bold">{totalScore}</span>
            </div>
            <p className="text-[#7a7a6e] text-[9px] font-bold uppercase tracking-wider mt-1">คะแนนผลงาน</p>
          </div>
        </div>
      </div>

      {/* 2. Team Members Management */}
      <div className="space-y-3">
        <h3 className="font-serif text-sm font-bold text-[#5a5a40] px-1 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#5a5a40]" />
          <span>รายชื่อสมาชิกในทีม ({members.length})</span>
        </h3>

        <div className="bg-white border border-[#f0eee4] rounded-[24px] p-5 space-y-4 shadow-sm">
          {/* Members list */}
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {members.map(member => (
              <div key={member.id} className="flex justify-between items-center bg-[#f9f8f3] p-2.5 rounded-xl border border-[#f0eee4]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${member.avatarColor} flex items-center justify-center text-[11px] font-bold text-white shrink-0 uppercase`}>
                    {member.nickname.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[#4a4a40] font-bold text-xs truncate">
                      {member.nickname} {member.id === currentUser.id && <span className="text-[#5a5a40] text-[9px] bg-[#e9e8de] px-1.5 py-0.2 rounded font-normal ml-1">คุณ</span>}
                    </h4>
                    <p className="text-[#7a7a6e] text-[9px] truncate mt-0.5">{member.role}</p>
                  </div>
                </div>
                {member.id !== currentUser.id && (
                  <button
                    onClick={() => onDeleteMember(member.id)}
                    className="p-1.5 text-[#7a7a6e]/50 hover:text-rose-600 active:scale-90 transition-colors shrink-0"
                    title="ลบสมาชิก"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add member form */}
          <form onSubmit={handleAddMemberSubmit} className="border-t border-[#f0eee4] pt-4 space-y-3">
            <h4 className="text-[10px] font-bold text-[#5a5a40] uppercase tracking-widest flex items-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5" />
              <span>เพิ่มเพื่อนร่วมทีมใหม่</span>
            </h4>
            
            {memberError && (
              <p className="text-[10px] text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100 text-center">
                {memberError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="ชื่อเล่นเพื่อน"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                className="bg-white border border-[#e8e7df] rounded-xl px-3 py-2 text-xs text-[#4a4a40] focus:outline-none focus:ring-1 focus:ring-[#5a5a40] placeholder-[#7a7a6e]/40"
              />
              <input
                type="text"
                placeholder="ตำแหน่ง / หน้าที่"
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
                className="bg-white border border-[#e8e7df] rounded-xl px-3 py-2 text-xs text-[#4a4a40] focus:outline-none focus:ring-1 focus:ring-[#5a5a40] placeholder-[#7a7a6e]/40"
              />
            </div>

            {/* Color select for new member */}
            <div className="flex items-center justify-between gap-2 p-2 bg-[#f9f8f3] rounded-xl border border-[#f0eee4]">
              <span className="text-[9px] text-[#7a7a6e] font-bold shrink-0 pl-1">สีประจำตัว:</span>
              <div className="flex gap-1 overflow-x-auto py-0.5">
                {AVATAR_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`w-5 h-5 rounded-full bg-gradient-to-br ${color} shrink-0 transition-all ${
                      selectedColor === color ? 'ring-2 ring-[#5a5a40] scale-105' : 'opacity-70'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#5a5a40] hover:bg-[#4a4a30] active:scale-98 text-white text-xs font-bold py-2 px-3 rounded-xl transition-all"
            >
              + บันทึกสมาชิกใหม่
            </button>
          </form>
        </div>
      </div>

      {/* 3. Google Sheets Database Sync Integration */}
      <div className="space-y-3">
        <h3 className="font-serif text-sm font-bold text-[#5a5a40] px-1 flex items-center gap-2">
          <Database className="w-4 h-4 text-[#5a5a40]" />
          <span>เชื่อมต่อ Google Sheets Database</span>
        </h3>

        <div className="bg-white border border-[#f0eee4] rounded-[24px] p-5 space-y-4 shadow-sm">
          <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 flex gap-2.5">
            <Info className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <p className="text-[10px] text-[#7a7a6e] font-light leading-relaxed">
              คุณสามารถเปลี่ยนแอปพลิเคชันนี้ให้ทำงานร่วมกับ <strong>Google Sheets</strong> ของคุณจริงได้ฟรี! เพียงทำตามขั้นตอนและคัดลอก Apps Script ไปวางในกูเกิลชีต
            </p>
          </div>

          {syncStatusMsg && (
            <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs text-center p-2.5 rounded-xl">
              {syncStatusMsg}
            </div>
          )}

          {/* Configuration Form */}
          <form onSubmit={handleSaveSyncSettings} className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#7a7a6e] uppercase tracking-wider block">
                Google Apps Script Deployment Web App URL
              </label>
              <input
                type="url"
                value={syncUrlInput}
                onChange={(e) => setSyncUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full bg-white border border-[#e8e7df] rounded-xl px-3 py-2.5 text-xs text-[#4a4a40] placeholder-[#7a7a6e]/40 focus:outline-none focus:ring-1 focus:ring-[#5a5a40]"
              />
            </div>

            <div className="flex items-center justify-between py-1 px-1 bg-[#f9f8f3] p-2 rounded-xl border border-[#f0eee4]">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-[#4a4a40]">เปิดใช้งานการซิงก์ข้อมูล</span>
                <span className="text-[8px] text-[#7a7a6e] font-light">ใช้กูเกิลชีตแทน LocalStorage ทันที</span>
              </div>
              <input
                type="checkbox"
                checked={syncEnabled}
                onChange={(e) => setSyncEnabled(e.target.checked)}
                className="w-4.5 h-4.5 accent-[#5a5a40] rounded cursor-pointer"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-[#5a5a40] hover:bg-[#4a4a30] active:scale-95 text-white text-xs font-bold py-2.5 rounded-xl transition-all"
              >
                บันทึกการเชื่อมต่อ
              </button>

              {syncConfig.isEnabled && (
                <button
                  type="button"
                  onClick={onTriggerSync}
                  disabled={isSyncing}
                  className="px-3.5 bg-[#5a5a40] hover:bg-[#4a4a30] disabled:bg-slate-200 text-white rounded-xl active:scale-95 transition-all flex items-center justify-center"
                  title="ซิงก์ข้อมูลเดี๋ยวนี้"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                </button>
              )}
            </div>
          </form>

          {syncConfig.lastSyncedAt && (
            <p className="text-[9px] text-[#7a7a6e] text-center font-bold">
              ซิงก์ล่าสุด: {new Date(syncConfig.lastSyncedAt).toLocaleString('th-TH')}
            </p>
          )}

          {/* Instructions and code block */}
          <div className="border-t border-[#f0eee4] pt-4 space-y-3">
            <button
              type="button"
              onClick={() => setShowScriptCode(!showScriptCode)}
              className="w-full bg-white hover:bg-[#f9f8f3] text-[#4a4a40] border border-[#e8e7df] text-[10px] font-bold py-2.5 px-3 rounded-xl flex items-center justify-between"
            >
              <span>{showScriptCode ? '▲ ซ่อน' : '▼ แสดง'} วิธีติดตั้งและ Apps Script Code</span>
              <Database className="w-3.5 h-3.5 text-[#5a5a40]" />
            </button>

            {showScriptCode && (
              <div className="space-y-3 pt-1 text-[11px] leading-relaxed text-[#7a7a6e] font-light">
                <p className="font-bold text-[#4a4a40]">ขั้นตอนการติดตั้ง Google Sheets Database:</p>
                <ol className="list-decimal pl-4.5 space-y-1.5 text-[10px]">
                  <li>สร้าง Google Sheets ใหม่บน Google Drive</li>
                  <li>ไปที่เมนู <strong>ส่วนขยาย (Extensions)</strong> &gt; <strong>Apps Script</strong></li>
                  <li>ลบโค้ดที่มีอยู่ทั้งหมดออก</li>
                  <li>กดปุ่มด้านล่างเพื่อคัดลอกโค้ด Apps Script แล้วนำไปวาง</li>
                  <li>กดบันทึกโครงการ (รูปแผ่นดิสก์)</li>
                  <li>คลิก <strong>ทำให้ใช้งานได้ (Deploy)</strong> &gt; <strong>การทำให้ใช้งานได้ใหม่ (New deployment)</strong></li>
                  <li>เลือกประเภทเป็น <strong>เว็บแอป (Web app)</strong></li>
                  <li>ตั้งค่า ผู้ใช้ที่เข้าถึงได้: <strong>ทุกคน (Anyone)</strong> และ เรียกใช้งานเป็น: <strong>ฉัน (Me)</strong> แล้วกด Deploy</li>
                  <li>อนุญาตสิทธิ์ (Grant access) ให้บัญชีคุณ</li>
                  <li>คัดลอก URL ของเว็บแอปที่ได้มาใส่ในช่องเชื่อมต่อด้านบนแล้วบันทึก</li>
                </ol>

                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="w-full bg-[#5a5a40] hover:bg-[#4a4a30] text-white text-[10px] font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 mt-2 transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>คัดลอกลงคลิปบอร์ดแล้ว!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>คัดลอกรหัส Apps Script</span>
                    </>
                  )}
                </button>

                <pre className="text-[8px] text-[#7a7a6e] bg-white border border-[#f0eee4] p-2.5 rounded-lg overflow-x-auto max-h-36 font-mono leading-relaxed mt-2 select-text">
                  {APPS_SCRIPT_CODE}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
