import { 
  ClipboardList, CheckCircle2, AlertCircle, Clock, Calendar, 
  ArrowUpRight, Plus, Eye, CheckCircle, ExternalLink, Zap
} from 'lucide-react';
import { Task, Content, Activity, Member } from '../types';

interface HomeViewProps {
  tasks: Task[];
  contents: Content[];
  activities: Activity[];
  members: Member[];
  onAddTaskClick: () => void;
  onEditTask: (task: Task) => void;
  onEditContent: (content: Content) => void;
  currentUser: Member;
}

export default function HomeView({
  tasks,
  contents,
  activities,
  members,
  onAddTaskClick,
  onEditTask,
  onEditContent,
  currentUser,
}: HomeViewProps) {
  const todayStr = '2026-06-24'; // Fixed relative local mock date matching mock clock

  // Date formatter helper (e.g. "24 มิ.ย. 2026")
  const formatThaiDate = (dateStr: string) => {
    const months = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    try {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const day = parseInt(parts[2]);
      const monthIdx = parseInt(parts[1]) - 1;
      const year = parseInt(parts[0]) + 543; // Thai Buddhist Era
      return `${day} ${months[monthIdx]} ${year}`;
    } catch {
      return dateStr;
    }
  };

  // 1. Calculations for Dashboard Cards
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const todayContents = contents.filter(c => c.postDate === todayStr);
  const allTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const overdueTasks = tasks.filter(t => t.dueDate < todayStr && t.status !== 'done');
  const urgentTasks = tasks.filter(t => t.isUrgent && t.status !== 'done');

  // Today's total items count (tasks + contents due today)
  const todayItemsCount = todayTasks.length + todayContents.length;

  // 2. Classifications
  const todayPendingTasks = todayTasks.filter(t => t.status !== 'done');
  const recentActivities = [...activities].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  ).slice(0, 5);

  const getAssigneeNickname = (id: string) => {
    const member = members.find(m => m.id === id);
    return member ? member.nickname : 'ไม่ระบุ';
  };

  const getAssigneeColor = (id: string) => {
    const member = members.find(m => m.id === id);
    return member ? member.avatarColor : 'from-[#7a7a6e] to-[#4a4a40]';
  };

  return (
    <div className="flex-1 pb-10 space-y-6 select-none overflow-y-auto px-5 pt-5 bg-[#fcfbf7] text-[#4a4a40]">
      {/* 1. Header with greeting and Date (Styled precisely from Design HTML) */}
      <header className="py-2 flex justify-between items-end">
        <div className="space-y-0.5">
          <p className="text-[14px] text-[#7a7a6e] italic">Good morning,</p>
          <h1 className="font-serif text-3xl text-[#5a5a40] font-bold">
            {currentUser.nickname} 🍑
          </h1>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="w-12 h-12 rounded-full bg-[#dcdbc8] border-2 border-white shadow-sm overflow-hidden">
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.nickname}`} 
              alt="Profile" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      {/* Date badge */}
      <div className="flex items-center justify-between bg-[#f5f4ef] px-4 py-2.5 rounded-2xl border border-[#e8e7df]/60">
        <span className="text-[11px] uppercase tracking-wider font-bold text-[#7a7a6e]">ตารางงานวันนี้</span>
        <div className="flex items-center gap-1.5 text-[#5a5a40] font-bold text-xs bg-white px-2.5 py-1 rounded-xl border border-[#f0eee4] shadow-sm">
          <Calendar className="w-3.5 h-3.5 text-[#5a5a40]" />
          <span>24 มิ.ย. 69</span>
        </div>
      </div>

      {/* 2. Dashboard Cards (Grid Layout match requested theme colors) */}
      <div className="space-y-3">
        <h3 className="font-serif text-lg text-[#5a5a40]">สรุปงานภาพรวม</h3>
        <div className="grid grid-cols-2 gap-3">
          {/* Urgent Count (Olive Green Card) */}
          <div className="bg-[#5a5a40] text-white p-4 rounded-[24px] shadow-sm flex flex-col justify-between h-24">
            <span className="text-[11px] uppercase tracking-wider font-bold opacity-80">งานด่วน (Urgent)</span>
            <div className="flex justify-between items-end">
              <span className="text-3xl font-light">
                {String(urgentTasks.length).padStart(2, '0')}
              </span>
              <Zap className="w-4 h-4 text-orange-300 animate-pulse" />
            </div>
          </div>

          {/* Today Count (Warm Light Beige Card) */}
          <div className="bg-[#e9e8de] text-[#4a4a40] p-4 rounded-[24px] flex flex-col justify-between h-24 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold opacity-60">ส่งวันนี้ (Today)</span>
            <div className="flex justify-between items-end">
              <span className="text-3xl font-light">
                {String(todayItemsCount).padStart(2, '0')}
              </span>
              <Calendar className="w-4 h-4 text-[#7a7a6e]" />
            </div>
          </div>

          {/* All Tasks (White Soft Border Card) */}
          <div className="bg-white p-4 rounded-[24px] border border-[#f0eee4] flex flex-col justify-between h-24 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#7a7a6e]/70">งานทั้งหมด</span>
            <div className="flex justify-between items-end">
              <span className="text-3xl font-light text-[#4a4a40]">
                {String(allTasksCount).padStart(2, '0')}
              </span>
              <ClipboardList className="w-4 h-4 text-[#7a7a6e]/50" />
            </div>
          </div>

          {/* Completed (White Soft Border Card) */}
          <div className="bg-white p-4 rounded-[24px] border border-[#f0eee4] flex flex-col justify-between h-24 shadow-sm">
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#7a7a6e]/70">เสร็จแล้ว</span>
            <div className="flex justify-between items-end">
              <span className="text-3xl font-light text-emerald-600">
                {String(completedTasksCount).padStart(2, '0')}
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500/70" />
            </div>
          </div>
        </div>

        {/* Overdue Banner if exists */}
        {overdueTasks.length > 0 && (
          <div className="bg-orange-50 border border-orange-200/60 rounded-[20px] p-3.5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-orange-100 rounded-xl text-orange-600">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#4a4a40]">มีงานค้างกำหนดส่ง!</h4>
                <p className="text-[10px] text-[#7a7a6e] mt-0.5">คุณมี {overdueTasks.length} งานที่ล่าช้ากว่ากำหนด</p>
              </div>
            </div>
            <span className="text-[9px] bg-orange-100 text-orange-700 font-bold px-2 py-0.5 rounded-lg uppercase">
              ล่าช้า
            </span>
          </div>
        )}
      </div>

      {/* 3. Action Buttons */}
      <div>
        <button
          onClick={onAddTaskClick}
          className="w-full bg-[#5a5a40] hover:bg-[#4a4a30] active:scale-98 text-white font-semibold py-3.5 px-4 rounded-[20px] shadow-sm flex items-center justify-center gap-2 transition-all duration-150"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm">เพิ่มงานใหม่ (Add Task)</span>
        </button>
      </div>

      {/* 4. Today Agenda: วันนี้ต้องทำอะไร */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h2 className="font-serif text-xl text-[#5a5a40]">วันนี้ต้องทำอะไร</h2>
          <span className="text-[10px] font-bold text-[#5a5a40] bg-[#e9e8de] px-2.5 py-0.5 rounded-full">
            ค้าง {todayPendingTasks.length} งาน
          </span>
        </div>

        {todayPendingTasks.length === 0 ? (
          <div className="bg-white border border-[#f0eee4] rounded-[20px] p-6 text-center text-[#7a7a6e] text-xs shadow-sm">
            🎉 ไม่มีงานค้างส่งสำหรับวันนี้! สบายใจได้
          </div>
        ) : (
          <div className="space-y-2">
            {todayPendingTasks.map(task => (
              <div
                key={task.id}
                onClick={() => onEditTask(task)}
                className="bg-white border border-[#f0eee4] hover:border-[#e2e1d8] p-4 rounded-[20px] shadow-sm flex items-center gap-4 active:scale-99 transition-all cursor-pointer"
              >
                {/* Visual identity letters indicator */}
                <div className="w-10 h-10 bg-[#f9f8f3] rounded-full flex items-center justify-center font-serif text-[#5a5a40] font-bold shrink-0 text-sm border border-[#e8e7df]">
                  {task.title.substring(0, 2).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {task.isUrgent && (
                      <span className="bg-orange-50 text-orange-600 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                        ด่วน
                      </span>
                    )}
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#7a7a6e] bg-[#f5f4ef] px-1.5 py-0.5 rounded border border-[#e8e7df]/50">
                      {task.status}
                    </span>
                  </div>
                  <h4 className="text-[#4a4a40] font-semibold text-sm truncate mt-1">{task.title}</h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    {/* Assignee pill */}
                    <div className="flex items-center gap-1 bg-[#f9f8f3] border border-[#f0eee4] px-2 py-0.5 rounded-lg">
                      <div className={`w-3.5 h-3.5 rounded-full bg-gradient-to-br ${getAssigneeColor(task.assigneeId)} flex items-center justify-center text-[7px] font-bold text-white`}>
                        {getAssigneeNickname(task.assigneeId).charAt(0)}
                      </div>
                      <span className="text-[9px] text-[#7a7a6e] font-medium">{getAssigneeNickname(task.assigneeId)}</span>
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#7a7a6e]/50 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Today's Contents: คอนเทนต์ที่จะโพสต์วันนี้ */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h2 className="font-serif text-xl text-[#5a5a40]">คอนเทนต์โพสต์วันนี้</h2>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
            {todayContents.length} โพสต์
          </span>
        </div>

        {todayContents.length === 0 ? (
          <div className="bg-white border border-[#f0eee4] rounded-[20px] p-6 text-center text-[#7a7a6e] text-xs shadow-sm">
            📅 ไม่มีคอนเทนต์ลงตารางโพสต์ในวันนี้
          </div>
        ) : (
          <div className="space-y-2">
            {todayContents.map(content => (
              <div
                key={content.id}
                onClick={() => onEditContent(content)}
                className="bg-white border border-[#f0eee4] hover:border-[#e2e1d8] p-4 rounded-[20px] shadow-sm flex justify-between items-center active:scale-99 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[#5a5a40] font-serif font-bold text-xs bg-[#f9f8f3] border border-[#e8e7df]`}>
                    {content.platform.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[#4a4a40] font-semibold text-sm truncate">{content.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                        content.status === 'posted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        content.status === 'scheduled' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {content.status}
                      </span>
                    </div>
                  </div>
                </div>
                {content.link ? (
                  <a
                    href={content.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 bg-[#f9f8f3] border border-[#f0eee4] rounded-lg hover:border-[#5a5a40] text-[#7a7a6e] hover:text-[#5a5a40] transition-all shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <ArrowUpRight className="w-4 h-4 text-[#7a7a6e]/50 shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. Recent Activity: กิจกรรมล่าสุด */}
      <div className="space-y-3">
        <h3 className="font-serif text-lg text-[#5a5a40] px-1">กิจกรรมล่าสุด</h3>
        <div className="bg-white border border-[#f0eee4] rounded-[24px] p-5 space-y-4 shadow-sm relative overflow-hidden">
          {recentActivities.map((act, index) => (
            <div key={act.id} className="flex gap-3 text-xs relative">
              {/* Timeline Connector Line */}
              {index !== recentActivities.length - 1 && (
                <div className="absolute left-2 top-5 bottom-0 w-[1px] bg-[#f0eee4]" />
              )}
              {/* Event bullet */}
              <div className="z-10 shrink-0 w-4 h-4 rounded-full bg-[#f9f8f3] border border-[#e8e7df] flex items-center justify-center">
                <div className={`w-1.5 h-1.5 rounded-full ${
                  act.type === 'task' ? 'bg-orange-400' :
                  act.type === 'content' ? 'bg-emerald-400' :
                  act.type === 'idea' ? 'bg-blue-400' : 'bg-pink-400'
                }`} />
              </div>
              <div className="flex-1 space-y-0.5">
                <p className="text-[#4a4a40] font-medium leading-relaxed">{act.text}</p>
                <span className="text-[9px] text-[#7a7a6e]/70">
                  {new Date(act.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

