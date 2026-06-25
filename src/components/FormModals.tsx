import React, { useState, useEffect } from 'react';
import { 
  X, ClipboardList, Calendar, Link as LinkIcon, User, 
  Tag, Info, AlertTriangle, Trash2, CheckCircle2, ChevronDown, Zap
} from 'lucide-react';
import { Member, Task, Content, Idea, TaskStatus, ContentStatus } from '../types';

interface FormModalsProps {
  isOpen: boolean;
  type: 'task' | 'content' | 'idea' | null;
  editItem: Task | Content | Idea | null;
  members: Member[];
  onSaveTask: (task: Task) => void;
  onSaveContent: (content: Content) => void;
  onSaveIdea: (idea: Idea) => void;
  onDeleteTask?: (id: string) => void;
  onDeleteContent?: (id: string) => void;
  onDeleteIdea?: (id: string) => void;
  onClose: () => void;
}

export default function FormModals({
  isOpen,
  type,
  editItem,
  members,
  onSaveTask,
  onSaveContent,
  onSaveIdea,
  onDeleteTask,
  onDeleteContent,
  onDeleteIdea,
  onClose,
}: FormModalsProps) {
  if (!isOpen || !type) return null;

  // Form states
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('2026-06-24');
  const [taskLink, setTaskLink] = useState('');
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('todo');
  const [taskIsUrgent, setTaskIsUrgent] = useState(false);

  const [contentTitle, setContentTitle] = useState('');
  const [contentPlatform, setContentPlatform] = useState<'TikTok' | 'Facebook' | 'Instagram' | 'YouTube' | 'Twitter' | 'Web'>('TikTok');
  const [contentPostDate, setContentPostDate] = useState('2026-06-24');
  const [contentStatus, setContentStatus] = useState<ContentStatus>('draft');
  const [contentLink, setContentLink] = useState('');

  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaCategory, setIdeaCategory] = useState('ทริคแต่งบ้าน');
  const [ideaDesc, setIdeaDesc] = useState('');

  const [error, setError] = useState('');

  // Pre-fill states on edit item change
  useEffect(() => {
    setError('');
    if (editItem) {
      if (type === 'task') {
        const t = editItem as Task;
        setTaskTitle(t.title || '');
        setTaskDesc(t.description || '');
        setTaskAssignee(t.assigneeId || '');
        setTaskDueDate(t.dueDate || '2026-06-24');
        setTaskLink(t.link || '');
        setTaskStatus(t.status || 'todo');
        setTaskIsUrgent(t.isUrgent || false);
      } else if (type === 'content') {
        const c = editItem as Content;
        setContentTitle(c.title || '');
        setContentPlatform(c.platform || 'TikTok');
        setContentPostDate(c.postDate || '2026-06-24');
        setContentStatus(c.status || 'draft');
        setContentLink(c.link || '');
      } else if (type === 'idea') {
        const id = editItem as Idea;
        setIdeaTitle(id.title || '');
        setIdeaCategory(id.category || 'ทริคแต่งบ้าน');
        setIdeaDesc(id.description || '');
      }
    } else {
      // Default reset for adding mode
      setTaskTitle('');
      setTaskDesc('');
      setTaskAssignee(members[0]?.id || '');
      setTaskDueDate('2026-06-24');
      setTaskLink('');
      setTaskStatus('todo');
      setTaskIsUrgent(false);

      setContentTitle('');
      setContentPlatform('TikTok');
      setContentPostDate('2026-06-24');
      setContentStatus('draft');
      setContentLink('');

      setIdeaTitle('');
      setIdeaCategory('ทริคแต่งบ้าน');
      setIdeaDesc('');
    }
  }, [editItem, type, isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (type === 'task') {
      if (!taskTitle.trim()) {
        setError('กรุณากรอกหัวข้องาน');
        return;
      }
      onSaveTask({
        id: editItem ? editItem.id : 't_' + Date.now(),
        title: taskTitle.trim(),
        description: taskDesc.trim(),
        assigneeId: taskAssignee,
        dueDate: taskDueDate,
        link: taskLink.trim() || undefined,
        status: taskStatus,
        isUrgent: taskIsUrgent,
      });
    } else if (type === 'content') {
      if (!contentTitle.trim()) {
        setError('กรุณากรอกหัวข้อคอนเทนต์');
        return;
      }
      onSaveContent({
        id: editItem ? editItem.id : 'c_' + Date.now(),
        title: contentTitle.trim(),
        platform: contentPlatform,
        postDate: contentPostDate,
        status: contentStatus,
        link: contentLink.trim() || undefined,
      });
    } else if (type === 'idea') {
      if (!ideaTitle.trim()) {
        setError('กรุณากรอกหัวข้อไอเดีย');
        return;
      }
      onSaveIdea({
        id: editItem ? editItem.id : 'i_' + Date.now(),
        title: ideaTitle.trim(),
        category: ideaCategory,
        description: ideaDesc.trim() || undefined,
        creatorName: editItem ? (editItem as Idea).creatorName : 'เอ็มมี่',
        votes: editItem ? (editItem as Idea).votes : 1,
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (!editItem) return;
    const confirmDelete = window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้? การทำรายการนี้จะไม่สามารถกู้คืนได้');
    if (!confirmDelete) return;

    if (type === 'task' && onDeleteTask) {
      onDeleteTask(editItem.id);
    } else if (type === 'content' && onDeleteContent) {
      onDeleteContent(editItem.id);
    } else if (type === 'idea' && onDeleteIdea) {
      onDeleteIdea(editItem.id);
    }
    onClose();
  };

  const isEdit = !!editItem;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 select-none">
      {/* Tap outside backdrop to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Bottom Sheet Modal Container */}
      <div 
        className="relative bg-slate-900 border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 shadow-2xl z-10 max-h-[92vh] sm:max-h-[85vh] overflow-y-auto transform transition-transform animate-slide-up flex flex-col justify-between"
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        <div>
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-800/80 mb-5 shrink-0">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${
                type === 'task' ? 'bg-amber-500/10 text-amber-400' :
                type === 'content' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
              }`}>
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  {isEdit ? 'แก้ไข' : 'เพิ่ม'}
                  {type === 'task' ? 'งานทีม (Task)' : type === 'content' ? 'กำหนดโพสต์ (Content)' : 'ไอเดียคอนเทนต์ (Idea)'}
                </h3>
                <p className="text-[10px] text-slate-500 font-light mt-0.5">กรอกข้อมูลให้ครบถ้วนเพื่ออัปเดตระบบ</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-850 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-2xl mb-4 text-center">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-4">
            {/* ================= TASK FORM ================= */}
            {type === 'task' && (
              <>
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">หัวข้อภารกิจ / งาน</label>
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="เช่น ถ่ายรีวิวโซฟากลางแจ้ง, ตรวจสคริปต์..."
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">รายละเอียดงาน</label>
                  <textarea
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="ระบุสิ่งที่ต้องทำ ลำดับขั้นตอน หรือสเปกงาน..."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                  />
                </div>

                {/* Assignee & Due Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ผู้รับผิดชอบ</label>
                    <div className="relative">
                      <select
                        value={taskAssignee}
                        onChange={(e) => setTaskAssignee(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl pl-3.5 pr-8 py-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                      >
                        {members.map(m => (
                          <option key={m.id} value={m.id}>{m.nickname}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">กำหนดส่งงาน</label>
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Link */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ลิงก์แนบงาน / ลิงก์เอกสาร (ถ้ามี)</label>
                  <input
                    type="url"
                    value={taskLink}
                    onChange={(e) => setTaskLink(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-750 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Status & Urgent */}
                <div className="grid grid-cols-2 gap-3 items-center pt-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">สถานะงาน</label>
                    <div className="relative">
                      <select
                        value={taskStatus}
                        onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                        className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl pl-3.5 pr-8 py-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                      >
                        <option value="todo">To Do</option>
                        <option value="doing">Doing</option>
                        <option value="review">Review</option>
                        <option value="done">Done</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800/80 h-[46px] mt-4.5">
                    <span className="text-[10px] font-bold text-slate-300">🚨 งานด่วนมาก</span>
                    <input
                      type="checkbox"
                      checked={taskIsUrgent}
                      onChange={(e) => setTaskIsUrgent(e.target.checked)}
                      className="w-4.5 h-4.5 accent-rose-500 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </>
            )}

            {/* ================= CONTENT FORM ================= */}
            {type === 'content' && (
              <>
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">หัวข้อคอนเทนต์</label>
                  <input
                    type="text"
                    value={contentTitle}
                    onChange={(e) => setContentTitle(e.target.value)}
                    placeholder="เช่น วิดีโอสั้นรีวิวห้อง WFH, รูปโปรเตียงใหม่..."
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Platform & Post Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">แพลตฟอร์ม</label>
                    <div className="relative">
                      <select
                        value={contentPlatform}
                        onChange={(e) => setContentPlatform(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl pl-3.5 pr-8 py-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                      >
                        <option value="TikTok">TikTok</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Instagram">Instagram</option>
                        <option value="YouTube">YouTube</option>
                        <option value="Twitter">Twitter / X</option>
                        <option value="Web">Website / อื่นๆ</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">วันที่โพสต์ (Post Date)</label>
                    <input
                      type="date"
                      value={contentPostDate}
                      onChange={(e) => setContentPostDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Link */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ลิงก์โพสต์จริง (ถ้าโพสต์แล้ว)</label>
                  <input
                    type="url"
                    value={contentLink}
                    onChange={(e) => setContentLink(e.target.value)}
                    placeholder="https://tiktok.com/@..."
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-750 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">สถานะโพสต์</label>
                  <div className="relative">
                    <select
                      value={contentStatus}
                      onChange={(e) => setContentStatus(e.target.value as ContentStatus)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl pl-3.5 pr-8 py-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                    >
                      <option value="draft">Draft (ร่าง)</option>
                      <option value="scheduled">Scheduled (ตั้งเวลาโพสต์)</option>
                      <option value="posted">Posted (โพสต์เรียบร้อย)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </>
            )}

            {/* ================= IDEA FORM ================= */}
            {type === 'idea' && (
              <>
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">หัวข้อไอเดียคอนเทนต์</label>
                  <input
                    type="text"
                    value={ideaTitle}
                    onChange={(e) => setIdeaTitle(e.target.value)}
                    placeholder="เช่น คลิปพาเปิดดูลิ้นชักซ่อน, สัมภาษณ์คนเดินงาน..."
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">หมวดหมู่ไอเดีย</label>
                  <div className="relative">
                    <select
                      value={ideaCategory}
                      onChange={(e) => setIdeaCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl pl-3.5 pr-8 py-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none"
                    >
                      <option value="ทริคแต่งบ้าน">ทริคแต่งบ้าน</option>
                      <option value="เบื้องหลังโชว์รูม">เบื้องหลังโชว์รูม</option>
                      <option value="ก่อนและหลังจัดห้อง">ก่อนและหลังจัดห้อง</option>
                      <option value="รีวิวเฟอร์นิเจอร์">รีวิวเฟอร์นิเจอร์</option>
                      <option value="โปรโมชัน/แจกโบนัส">โปรโมชัน/แจกโบนัส</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">อธิบายแนวคิดเพิ่มเติม</label>
                  <textarea
                    value={ideaDesc}
                    onChange={(e) => setIdeaDesc(e.target.value)}
                    placeholder="เขียนอธิบายภาพรวม มู้ดแอนด์โทน หรือเทคนิคที่อยากใส่..."
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-2xl px-3.5 py-3 text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                  />
                </div>
              </>
            )}

            {/* Buttons Line */}
            <div className="flex gap-2 pt-6 border-t border-slate-800/80 mt-5 shrink-0">
              {isEdit && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-2xl active:scale-95 transition-all flex items-center justify-center shrink-0"
                  title="ลบข้อมูล"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-2xl shadow-xl shadow-indigo-600/10 transition-all active:scale-95 text-xs text-center flex justify-center items-center gap-1.5"
              >
                <CheckCircle2 className="w-4.5 h-4.5" />
                <span>บันทึกข้อมูล</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
