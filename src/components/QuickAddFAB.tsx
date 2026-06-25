import { useState, useRef, useEffect } from 'react';
import { Plus, ClipboardList, CalendarDays, Lightbulb } from 'lucide-react';

interface QuickAddFABProps {
  onAddTask: () => void;
  onAddContent: () => void;
  onAddIdea: () => void;
}

export default function QuickAddFAB({ onAddTask, onAddContent, onAddIdea }: QuickAddFABProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when tapping outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleOptionClick = (callback: () => void) => {
    callback();
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="fixed bottom-24 right-5 z-40 flex flex-col items-end gap-3 select-none">
      
      {/* Expanded Quick Options */}
      {isOpen && (
        <div className="flex flex-col items-end gap-2 mb-1 animate-fade-in">
          {/* Add Task option */}
          <button
            onClick={() => handleOptionClick(onAddTask)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-100 text-xs font-bold rounded-2xl shadow-xl transition-all active:scale-95"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <span>งานใหม่</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <ClipboardList className="w-4 h-4" />
            </div>
          </button>

          {/* Add Content plan option */}
          <button
            onClick={() => handleOptionClick(onAddContent)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-100 text-xs font-bold rounded-2xl shadow-xl transition-all active:scale-95"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <span>แพลนโพสต์คอนเทนต์</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" />
            </div>
          </button>

          {/* Add Idea option */}
          <button
            onClick={() => handleOptionClick(onAddIdea)}
            className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-100 text-xs font-bold rounded-2xl shadow-xl transition-all active:scale-95"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <span>ไอเดียคอนเทนต์</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Primary Pulse FAB Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-2xl transition-all active:scale-90 duration-200 ${
          isOpen 
            ? 'bg-rose-600 rotate-45 shadow-rose-600/25' 
            : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25 hover:scale-105'
        }`}
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        <Plus className="w-7 h-7" />
        
        {/* Ambient indicator pulse when closed */}
        {!isOpen && (
          <span className="absolute inset-0 w-full h-full rounded-2xl bg-indigo-600/30 animate-ping opacity-60 pointer-events-none -z-10" />
        )}
      </button>
    </div>
  );
}
