import { Home, ClipboardList, CalendarDays, User } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  urgentCount?: number;
}

export default function BottomNav({ activeTab, setActiveTab, urgentCount = 0 }: BottomNavProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'tasks', label: 'Tasks', icon: ClipboardList },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#fcfbf7]/95 backdrop-blur-md border-t border-[#f0eee4] py-2.5 px-6 flex justify-around items-center z-40 rounded-t-2xl shadow-[0_-4px_20px_rgba(74,74,64,0.06)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className="flex flex-col items-center justify-center relative py-1 px-3.5 focus:outline-none group"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            {/* Urgent Badge for Tasks Tab */}
            {item.id === 'tasks' && urgentCount > 0 && (
              <span className="absolute top-1 right-2 w-5 h-5 bg-orange-500 border-2 border-[#fcfbf7] rounded-full flex items-center justify-center text-[10px] font-bold text-white animate-pulse">
                {urgentCount}
              </span>
            )}

            {/* Icon container */}
            <div
              className={`p-1.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-[#e9e8de] text-[#5a5a40] scale-110'
                  : 'text-[#7a7a6e]/60 group-hover:text-[#4a4a40] group-active:scale-95'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>

            {/* Label */}
            <span
              className={`text-[10px] font-semibold tracking-tight mt-1 transition-all duration-200 ${
                isActive ? 'text-[#5a5a40] font-bold opacity-100' : 'text-[#7a7a6e]/60 opacity-80'
              }`}
            >
              {item.label}
            </span>

            {/* Active Bottom Indicator Dot */}
            {isActive && (
              <div className="absolute -bottom-1 w-1 h-1 bg-[#5a5a40] rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}

