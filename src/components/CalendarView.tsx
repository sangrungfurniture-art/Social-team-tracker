import { useState } from 'react';
import { 
  CalendarDays, Lightbulb, Plus, ThumbsUp, ChevronRight, 
  ExternalLink, Sparkles, AlertCircle, Bookmark, Eye, CheckCircle2, Zap
} from 'lucide-react';
import { Content, Idea, ContentStatus } from '../types';

interface CalendarViewProps {
  contents: Content[];
  ideas: Idea[];
  onAddContentClick: () => void;
  onAddIdeaClick: () => void;
  onEditContent: (content: Content) => void;
  onEditIdea: (idea: Idea) => void;
  onVoteIdea: (ideaId: string) => void;
}

export default function CalendarView({
  contents,
  ideas,
  onAddContentClick,
  onAddIdeaClick,
  onEditContent,
  onEditIdea,
  onVoteIdea,
}: CalendarViewProps) {
  const [activeTab, setActiveTab] = useState<'calendar' | 'ideas'>('calendar');

  const todayStr = '2026-06-24'; // Anchored relative local mock date

  // Helper to get formatted relative dates
  const getRelativeDateStr = (offsetDays: number): string => {
    const d = new Date('2026-06-24T20:41:59-07:00');
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  const tomorrowStr = getRelativeDateStr(1);
  const weekStartStr = getRelativeDateStr(2);
  const weekEndStr = getRelativeDateStr(6);

  // Grouping Contents
  const todayContents = contents.filter(c => c.postDate === todayStr);
  const tomorrowContents = contents.filter(c => c.postDate === tomorrowStr);
  const thisWeekContents = contents.filter(c => c.postDate >= weekStartStr && c.postDate <= weekEndStr);

  const formatThaiDateShort = (dateStr: string) => {
    const months = [
      'ม.ย.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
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
      {/* 1. Header with Tab selection */}
      <div className="px-5 pt-5 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="font-serif text-2xl text-[#5a5a40] font-bold">
              {activeTab === 'calendar' ? '📅 ตารางโพสต์คอนเทนต์' : '💡 คลังไอเดียใหม่ๆ'}
            </h2>
            <p className="text-[#7a7a6e] text-xs font-light mt-0.5">
              {activeTab === 'calendar' 
                ? 'ติดตามแพลนโพสต์วิดีโอและรูปภาพของช่อง' 
                : 'ระดมไอเดียแนวคอนเทนต์เพื่อนำไปสร้างโพสต์จริง'
              }
            </p>
          </div>
          <button
            onClick={activeTab === 'calendar' ? onAddContentClick : onAddIdeaClick}
            className="p-2.5 bg-[#5a5a40] hover:bg-[#4a4a30] rounded-xl text-white shadow-sm active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Calendar vs Ideas Tab Switcher */}
        <div className="flex p-1 bg-[#f5f4ef] border border-[#e8e7df] rounded-2xl mb-4">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'calendar'
                ? 'bg-white text-[#5a5a40] shadow-sm border border-[#e8e7df]/60'
                : 'text-[#7a7a6e]/70 hover:text-[#4a4a40]'
            }`}
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <CalendarDays className="w-4 h-4 text-[#5a5a40]" />
            <span>ตารางคอนเทนต์</span>
          </button>
          <button
            onClick={() => setActiveTab('ideas')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'ideas'
                ? 'bg-white text-[#5a5a40] shadow-sm border border-[#e8e7df]/60'
                : 'text-[#7a7a6e]/70 hover:text-[#4a4a40]'
            }`}
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <Lightbulb className="w-4 h-4 text-[#5a5a40]" />
            <span>Idea Box</span>
          </button>
        </div>
      </div>

      {/* 3. List Content Scrollable container */}
      <div className="flex-1 overflow-y-auto px-5 pb-8">
        {activeTab === 'calendar' ? (
          /* ==================== CONTENT CALENDAR TAB ==================== */
          <div className="space-y-6">
            {/* Today Group */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                <h3 className="font-serif text-sm font-bold text-[#5a5a40]">
                  วันนี้ ({formatThaiDateShort(todayStr)})
                </h3>
              </div>
              {todayContents.length === 0 ? (
                <div className="bg-white border border-[#f0eee4] rounded-[24px] p-5 text-center text-[#7a7a6e] text-xs shadow-sm">
                  📭 ไม่มีตารางโพสต์สำหรับวันนี้
                </div>
              ) : (
                <div className="space-y-2.5">
                  {todayContents.map(item => (
                    <ContentCard key={item.id} item={item} onEdit={onEditContent} />
                  ))}
                </div>
              )}
            </div>

            {/* Tomorrow Group */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="w-2 h-2 rounded-full bg-orange-300" />
                <h3 className="font-serif text-sm font-bold text-[#5a5a40]">
                  พรุ่งนี้ ({formatThaiDateShort(tomorrowStr)})
                </h3>
              </div>
              {tomorrowContents.length === 0 ? (
                <div className="bg-white border border-[#f0eee4] rounded-[24px] p-5 text-center text-[#7a7a6e] text-xs shadow-sm">
                  📭 ไม่มีตารางโพสต์สำหรับพรุ่งนี้
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tomorrowContents.map(item => (
                    <ContentCard key={item.id} item={item} onEdit={onEditContent} />
                  ))}
                </div>
              )}
            </div>

            {/* This Week Group */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="w-2 h-2 rounded-full bg-[#5a5a40]" />
                <h3 className="font-serif text-sm font-bold text-[#5a5a40]">
                  สัปดาห์นี้ ({formatThaiDateShort(weekStartStr)} - {formatThaiDateShort(weekEndStr)})
                </h3>
              </div>
              {thisWeekContents.length === 0 ? (
                <div className="bg-white border border-[#f0eee4] rounded-[24px] p-5 text-center text-[#7a7a6e] text-xs shadow-sm">
                  📭 ไม่มีตารางโพสต์เพิ่มเติมในสัปดาห์นี้
                </div>
              ) : (
                <div className="space-y-2.5">
                  {thisWeekContents.map(item => (
                    <ContentCard key={item.id} item={item} onEdit={onEditContent} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ==================== IDEA BOX TAB ==================== */
          <div className="space-y-3">
            {ideas.length === 0 ? (
              <div className="bg-white border border-[#f0eee4] rounded-[24px] p-10 text-center flex flex-col items-center justify-center space-y-3 shadow-sm">
                <Lightbulb className="w-10 h-10 text-[#5a5a40]/40 animate-pulse" />
                <div>
                  <p className="text-[#4a4a40] font-bold text-sm">กล่องไอเดียว่างเปล่า</p>
                  <p className="text-[#7a7a6e] text-xs mt-1 font-light">เริ่มเสนอไอเดียแรกด้วยปุ่มบวกด้านบนได้เลย!</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {ideas
                  .sort((a, b) => b.votes - a.votes)
                  .map((idea) => (
                    <div
                      key={idea.id}
                      onClick={() => onEditIdea(idea)}
                      className="bg-white border border-[#f0eee4] hover:border-[#e2e1d8] rounded-[24px] p-5 flex flex-col justify-between transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-99 group"
                    >
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#e9e8de] text-[#5a5a40] border border-[#e8e7df]/60">
                          {idea.category}
                        </span>
                        <span className="text-[9px] text-[#7a7a6e] font-bold">
                          ID: {idea.id.replace('i', '#')}
                        </span>
                      </div>

                      <div className="mb-4">
                        <h4 className="text-[#4a4a40] font-bold text-sm leading-snug group-hover:text-[#5a5a40] transition-colors">
                          {idea.title}
                        </h4>
                        {idea.description && (
                          <p className="text-[#7a7a6e] text-xs font-light mt-1.5 leading-relaxed">
                            {idea.description}
                          </p>
                        )}
                      </div>

                      <div className="flex justify-between items-center border-t border-[#f0eee4] pt-3 mt-1">
                        <span className="text-[9px] text-[#7a7a6e] font-medium">
                          เสนอโดย: <strong className="text-[#4a4a40] font-bold">{idea.creatorName}</strong>
                        </span>

                        {/* Vote Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Avoid triggering card edit form
                            onVoteIdea(idea.id);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1 bg-[#e9e8de] hover:bg-[#dcdbc8] border border-[#e8e7df]/60 rounded-xl text-[#5a5a40] transition-all text-[11px] font-bold active:scale-90"
                        >
                          <ThumbsUp className="w-3.5 h-3.5 text-[#5a5a40] fill-[#5a5a40]/10" />
                          <span>โหวต</span>
                          <span className="bg-[#5a5a40] text-white px-1.5 py-0.2 rounded-md font-bold ml-0.5 text-[10px]">
                            {idea.votes}
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Inner sub-component for Content Cards
interface ContentCardProps {
  key?: string;
  item: Content;
  onEdit: (content: Content) => void;
}

function ContentCard({ item, onEdit }: ContentCardProps) {
  const getStatusStyles = (status: ContentStatus) => {
    switch (status) {
      case 'posted':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
      case 'scheduled':
        return 'bg-blue-50 text-blue-700 border border-blue-100';
      default:
        return 'bg-amber-50 text-amber-700 border border-amber-100';
    }
  };

  return (
    <div
      onClick={() => onEdit(item)}
      className="bg-white border border-[#f0eee4] hover:border-[#e2e1d8] p-4 rounded-[24px] flex items-center justify-between gap-3 active:scale-99 transition-all cursor-pointer group shadow-sm hover:shadow-md"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-serif font-bold text-xs bg-[#f9f8f3] border border-[#e8e7df] text-[#5a5a40]">
          {item.platform.substring(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h4 className="text-[#4a4a40] font-semibold text-xs truncate leading-snug group-hover:text-[#5a5a40] transition-colors">
            {item.title}
          </h4>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${getStatusStyles(item.status)}`}>
              {item.status}
            </span>
          </div>
        </div>
      </div>
      
      {item.link ? (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="p-1.5 bg-[#f9f8f3] border border-[#f0eee4] hover:border-[#5a5a40] rounded-lg text-[#7a7a6e] hover:text-[#5a5a40] transition-colors shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      ) : (
        <ChevronRight className="w-4 h-4 text-[#7a7a6e]/50 shrink-0 group-hover:text-[#5a5a40] transition-colors" />
      )}
    </div>
  );
}

