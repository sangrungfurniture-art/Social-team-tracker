import React, { useState } from 'react';
import { 
  Plus, CheckSquare, Clock, AlertCircle, ChevronRight, 
  ChevronLeft, ExternalLink, Calendar, HelpCircle, ArrowUpRight, Zap
} from 'lucide-react';
import { Task, TaskStatus, Member } from '../types';

interface TasksViewProps {
  tasks: Task[];
  members: Member[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onAddTaskClick: () => void;
}

const STATUS_KEYS: TaskStatus[] = ['todo', 'doing', 'review', 'done'];

const STATUS_LABELS: Record<TaskStatus, { label: string; color: string; bg: string; border: string }> = {
  todo: { label: 'To Do', color: 'text-[#7a7a6e]', bg: 'bg-[#f5f4ef]', border: 'border-[#e8e7df]' },
  doing: { label: 'Doing', color: 'text-[#5a5a40]', bg: 'bg-[#e9e8de]', border: 'border-[#5a5a40]/10' },
  review: { label: 'Review', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200/50' },
  done: { label: 'Done', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200/50' },
};

export default function TasksView({
  tasks,
  members,
  onUpdateTaskStatus,
  onEditTask,
  onAddTaskClick,
}: TasksViewProps) {
  const [activeStatusTab, setActiveStatusTab] = useState<TaskStatus>('doing');

  const getAssignee = (id: string) => {
    return members.find(m => m.id === id);
  };

  const cycleStatus = (task: Task, direction: 'forward' | 'backward', e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering card click edit
    const currentIndex = STATUS_KEYS.indexOf(task.status);
    let nextIndex = currentIndex;
    if (direction === 'forward') {
      nextIndex = (currentIndex + 1) % STATUS_KEYS.length;
    } else {
      nextIndex = (currentIndex - 1 + STATUS_KEYS.length) % STATUS_KEYS.length;
    }
    onUpdateTaskStatus(task.id, STATUS_KEYS[nextIndex]);
    
    // Auto-switch tab to the new status to show visual confirmation on mobile
    setActiveStatusTab(STATUS_KEYS[nextIndex]);
  };

  const getFilteredTasks = (status: TaskStatus) => {
    return tasks.filter(t => t.status === status);
  };

  const formatThaiDateShort = (dateStr: string) => {
    const months = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    try {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const day = parseInt(parts[2]);
      const monthIdx = parseInt(parts[1]) - 1;
      return `${day} ${months[monthIdx]}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex-1 pb-10 flex flex-col select-none overflow-hidden h-full bg-[#fcfbf7] text-[#4a4a40]">
      {/* 1. Header and Quick Stats */}
      <div className="px-5 pt-5 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="font-serif text-2xl text-[#5a5a40] font-bold">📋 จัดการงานทีม</h2>
            <p className="text-[#7a7a6e] text-xs font-light mt-0.5">แตะลูกศรเพื่อเลื่อนสถานะ หรือแตะการ์ดเพื่อแก้ไข</p>
          </div>
          <button
            onClick={onAddTaskClick}
            className="p-2.5 bg-[#5a5a40] hover:bg-[#4a4a30] rounded-xl text-white shadow-sm active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Mobile Tabbed Kanban Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#f5f4ef] border border-[#e8e7df] rounded-2xl mb-4">
          {STATUS_KEYS.map((statusKey) => {
            const count = getFilteredTasks(statusKey).length;
            const isTabActive = activeStatusTab === statusKey;
            
            return (
              <button
                key={statusKey}
                onClick={() => setActiveStatusTab(statusKey)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all relative ${
                  isTabActive 
                    ? 'bg-white text-[#5a5a40] shadow-sm border border-[#e8e7df]/60' 
                    : 'text-[#7a7a6e]/70 hover:text-[#4a4a40]'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <span className="block text-[11px] leading-none uppercase">{statusKey}</span>
                <span className={`inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded-full ${
                  isTabActive ? 'bg-[#e9e8de] text-[#5a5a40]' : 'bg-[#e8e7df]/50 text-[#7a7a6e]'
                }`}>
                  {count}
                </span>
                {isTabActive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-0.5 bg-[#5a5a40] rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Task Cards Container */}
      <div className="flex-1 overflow-y-auto px-5 space-y-3 pb-8">
        {getFilteredTasks(activeStatusTab).length === 0 ? (
          <div className="bg-white border border-[#f0eee4] rounded-[24px] p-10 text-center flex flex-col items-center justify-center space-y-3 shadow-sm">
            <CheckSquare className="w-10 h-10 text-[#7a7a6e]/40" />
            <div>
              <p className="text-[#4a4a40] font-bold text-sm">ไม่มีงานในหมวดหมู่นี้</p>
              <p className="text-[#7a7a6e] text-xs mt-1 font-light">สามารถเพิ่มงานใหม่ได้ด้วยปุ่มบวกด้านบน</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 animate-fade-in">
            {getFilteredTasks(activeStatusTab).map((task) => {
              const assignee = getAssignee(task.assigneeId);
              const styling = STATUS_LABELS[task.status];
              
              return (
                <div
                  key={task.id}
                  onClick={() => onEditTask(task)}
                  className="bg-white border border-[#f0eee4] hover:border-[#e2e1d8] rounded-[24px] p-5 shadow-sm hover:shadow-md transition-all relative flex flex-col justify-between cursor-pointer group active:scale-[0.99]"
                >
                  {/* Top line of Card */}
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {task.isUrgent && (
                        <span className="bg-orange-50 text-orange-600 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                          <Zap className="w-2.5 h-2.5 fill-orange-50" /> ด่วน
                        </span>
                      )}
                      <span className="text-[9px] bg-[#f5f4ef] text-[#7a7a6e] border border-[#e8e7df]/60 font-bold px-1.5 py-0.5 rounded">
                        ID: {task.id.replace('t', '#')}
                      </span>
                    </div>

                    {/* Status switcher pills (quick cycle) */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => cycleStatus(task, 'backward', e)}
                        className="p-1 bg-[#f9f8f3] border border-[#f0eee4] text-[#7a7a6e] hover:text-[#4a4a40] rounded-lg active:scale-90 transition-all"
                        title="ย้ายสถานะกลับ"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[9px] font-bold uppercase text-[#7a7a6e] px-1 font-sans">
                        ย้าย
                      </span>
                      <button
                        onClick={(e) => cycleStatus(task, 'forward', e)}
                        className="p-1 bg-[#f9f8f3] border border-[#f0eee4] text-[#7a7a6e] hover:text-[#4a4a40] rounded-lg active:scale-90 transition-all"
                        title="ย้ายสถานะถัดไป"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title and Description */}
                  <div className="mb-4">
                    <h4 className="text-[#4a4a40] font-bold text-sm leading-snug group-hover:text-[#5a5a40] transition-colors">
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="text-[#7a7a6e] text-xs font-light line-clamp-2 mt-1.5 leading-relaxed">
                        {task.description}
                      </p>
                    )}
                  </div>

                  {/* Bottom details line */}
                  <div className="flex justify-between items-center border-t border-[#f0eee4] pt-3 mt-1 gap-2">
                    {/* Assignee Badge */}
                    {assignee ? (
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-lg bg-gradient-to-br ${assignee.avatarColor} flex items-center justify-center text-[10px] font-bold text-white shrink-0`}>
                          {assignee.nickname.substring(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-[#4a4a40] font-bold truncate leading-none">{assignee.nickname}</p>
                          <p className="text-[8px] text-[#7a7a6e] truncate mt-0.5">{assignee.role}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 bg-[#f9f8f3] px-2 py-1 rounded-lg">
                        <HelpCircle className="w-3.5 h-3.5 text-[#7a7a6e]/50" />
                        <span className="text-[9px] text-[#7a7a6e]/70 font-medium">ไม่มีผู้รับผิดชอบ</span>
                      </div>
                    )}

                    {/* Due Date & Attachment icon if exists */}
                    <div className="flex items-center gap-2 shrink-0">
                      {task.link && (
                        <a
                          href={task.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1 bg-[#f9f8f3] hover:bg-[#e9e8de] border border-[#f0eee4] text-[#7a7a6e] hover:text-[#5a5a40] rounded-lg transition-colors"
                          title="ลิงก์ผลงาน"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      
                      <div className="flex items-center gap-1 bg-[#f9f8f3] border border-[#f0eee4] px-2 py-1 rounded-lg text-[#4a4a40]">
                        <Calendar className="w-3 h-3 text-[#5a5a40]" />
                        <span className="text-[9px] font-bold text-[#5a5a40]">
                          {formatThaiDateShort(task.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

