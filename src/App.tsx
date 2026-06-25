import { useState, useEffect } from 'react';
import { Member, Task, Content, Idea, Activity, SyncConfig, TaskStatus } from './types';
import { 
  sampleMembers, 
  sampleTasks, 
  sampleContents, 
  sampleIdeas, 
  sampleActivities 
} from './data/sampleData';
import { fetchFromGoogleSheets, syncToGoogleSheets } from './utils/sync';

import Onboarding from './components/Onboarding';
import BottomNav from './components/BottomNav';
import HomeView from './components/HomeView';
import TasksView from './components/TasksView';
import CalendarView from './components/CalendarView';
import ProfileView from './components/ProfileView';
import QuickAddFAB from './components/QuickAddFAB';
import FormModals from './components/FormModals';

export default function App() {
  // 1. Core State
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [contents, setContents] = useState<Content[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [syncConfig, setSyncConfig] = useState<SyncConfig>({ scriptUrl: '', isEnabled: false });

  // UI Navigation / Overlay States
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'task' | 'content' | 'idea' | null>(null);
  const [editItem, setEditItem] = useState<Task | Content | Idea | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 2. Load Initial Data
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('social_tracker_user');
      const storedMembers = localStorage.getItem('social_tracker_members');
      const storedTasks = localStorage.getItem('social_tracker_tasks');
      const storedContents = localStorage.getItem('social_tracker_contents');
      const storedIdeas = localStorage.getItem('social_tracker_ideas');
      const storedActivities = localStorage.getItem('social_tracker_activities');
      const storedSync = localStorage.getItem('social_tracker_sync');

      // Sync Config
      if (storedSync) {
        setSyncConfig(JSON.parse(storedSync));
      }

      // Member/User states
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setCurrentUser(parsedUser);
        
        // Load members, falling back to sampleMembers with user appended
        if (storedMembers) {
          setMembers(JSON.parse(storedMembers));
        } else {
          const initialMembers = [...sampleMembers];
          if (!initialMembers.some(m => m.id === parsedUser.id)) {
            initialMembers.push(parsedUser);
          }
          setMembers(initialMembers);
          localStorage.setItem('social_tracker_members', JSON.stringify(initialMembers));
        }

        // Load tasks
        if (storedTasks) {
          setTasks(JSON.parse(storedTasks));
        } else {
          const initTasks = sampleTasks(parsedUser.id);
          setTasks(initTasks);
          localStorage.setItem('social_tracker_tasks', JSON.stringify(initTasks));
        }

        // Load contents
        if (storedContents) {
          setContents(JSON.parse(storedContents));
        } else {
          setContents(sampleContents);
          localStorage.setItem('social_tracker_contents', JSON.stringify(sampleContents));
        }

        // Load ideas
        if (storedIdeas) {
          setIdeas(JSON.parse(storedIdeas));
        } else {
          setIdeas(sampleIdeas);
          localStorage.setItem('social_tracker_ideas', JSON.stringify(sampleIdeas));
        }

        // Load activities
        if (storedActivities) {
          setActivities(JSON.parse(storedActivities));
        } else {
          setActivities(sampleActivities);
          localStorage.setItem('social_tracker_activities', JSON.stringify(sampleActivities));
        }
      }
    } catch (e) {
      console.error('Failed to load storage state', e);
    }
  }, []);

  // Helper to show custom micro-toasts
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 3. Automated Activity logger
  const logActivity = (text: string, type: 'task' | 'content' | 'idea' | 'member', currentMembers: Member[], currentActivities: Activity[]) => {
    const newAct: Activity = {
      id: 'a_' + Date.now(),
      text,
      timestamp: new Date().toISOString(),
      type,
    };
    const updatedActivities = [newAct, ...currentActivities].slice(0, 50); // limit to last 50
    setActivities(updatedActivities);
    localStorage.setItem('social_tracker_activities', JSON.stringify(updatedActivities));

    // Auto-upload if Sync is enabled
    if (syncConfig.isEnabled && syncConfig.scriptUrl) {
      triggerSilentSync({
        members: currentMembers,
        tasks,
        contents,
        ideas,
        activities: updatedActivities
      });
    }
  };

  // 4. Onboarding Complete
  const handleOnboardingComplete = (newUser: Member) => {
    setCurrentUser(newUser);
    localStorage.setItem('social_tracker_user', JSON.stringify(newUser));

    const updatedMembers = [...members];
    if (!updatedMembers.some(m => m.id === newUser.id)) {
      updatedMembers.push(newUser);
    }
    setMembers(updatedMembers);
    localStorage.setItem('social_tracker_members', JSON.stringify(updatedMembers));

    // Setup defaults if empty
    const initTasks = sampleTasks(newUser.id);
    setTasks(initTasks);
    localStorage.setItem('social_tracker_tasks', JSON.stringify(initTasks));
    setContents(sampleContents);
    localStorage.setItem('social_tracker_contents', JSON.stringify(sampleContents));
    setIdeas(sampleIdeas);
    localStorage.setItem('social_tracker_ideas', JSON.stringify(sampleIdeas));
    setActivities(sampleActivities);
    localStorage.setItem('social_tracker_activities', JSON.stringify(sampleActivities));

    showToast(`ลงทะเบียนชื่อเล่น "${newUser.nickname}" เรียบร้อยแล้ว! ✨`);
  };

  // 5. Silent Backgroud Sync Handler
  const triggerSilentSync = async (overrides?: {
    members: Member[];
    tasks: Task[];
    contents: Content[];
    ideas: Idea[];
    activities: Activity[];
  }) => {
    const payload = overrides || { members, tasks, contents, ideas, activities };
    try {
      await syncToGoogleSheets(syncConfig.scriptUrl, payload);
      const updatedConfig = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
      setSyncConfig(updatedConfig);
      localStorage.setItem('social_tracker_sync', JSON.stringify(updatedConfig));
    } catch (err) {
      console.warn('Silent sync failed (offline or CORS)', err);
    }
  };

  // 6. Manual Interactive Sync Trigger
  const handleManualSync = async () => {
    if (!syncConfig.scriptUrl) {
      showToast('❌ กรุณากรอก URL ของ Apps Script ก่อนซิงก์');
      return;
    }
    setIsSyncing(true);
    showToast('🔄 กำลังเชื่อมต่อและอัปโหลดข้อมูลไปยัง Google Sheets...');

    try {
      // 1. Upload Current local data
      await syncToGoogleSheets(syncConfig.scriptUrl, {
        members,
        tasks,
        contents,
        ideas,
        activities,
      });

      // 2. Fetch any newly added rows from Sheets database
      const remoteData = await fetchFromGoogleSheets(syncConfig.scriptUrl);
      
      if (remoteData) {
        if (remoteData.members && remoteData.members.length > 0) setMembers(remoteData.members);
        if (remoteData.tasks && remoteData.tasks.length > 0) setTasks(remoteData.tasks);
        if (remoteData.contents && remoteData.contents.length > 0) setContents(remoteData.contents);
        if (remoteData.ideas && remoteData.ideas.length > 0) setIdeas(remoteData.ideas);
        if (remoteData.activities && remoteData.activities.length > 0) setActivities(remoteData.activities);
        
        // Cache fetched remote values
        localStorage.setItem('social_tracker_members', JSON.stringify(remoteData.members || members));
        localStorage.setItem('social_tracker_tasks', JSON.stringify(remoteData.tasks || tasks));
        localStorage.setItem('social_tracker_contents', JSON.stringify(remoteData.contents || contents));
        localStorage.setItem('social_tracker_ideas', JSON.stringify(remoteData.ideas || ideas));
        localStorage.setItem('social_tracker_activities', JSON.stringify(remoteData.activities || activities));
      }

      const updatedConfig = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
      setSyncConfig(updatedConfig);
      localStorage.setItem('social_tracker_sync', JSON.stringify(updatedConfig));
      showToast('✅ ซิงก์ข้อมูลกับ Google Sheets สำเร็จเรียบร้อย!');
    } catch (err: any) {
      console.error('Sync failed', err);
      showToast('⚠️ เชื่อมต่อล้มเหลว ตรวจสอบสิทธิ์เข้าถึงหรือ Apps Script URL');
    } finally {
      setIsSyncing(false);
    }
  };

  // 7. Sync Config Change Trigger
  const handleUpdateSyncConfig = (newConfig: SyncConfig) => {
    setSyncConfig(newConfig);
    localStorage.setItem('social_tracker_sync', JSON.stringify(newConfig));
    if (newConfig.isEnabled && newConfig.scriptUrl) {
      // Trigger instant test sync
      triggerSilentSync();
    }
  };

  // 8. CRUD Operators
  // -- Tasks
  const handleSaveTask = (savedTask: Task) => {
    const exists = tasks.some(t => t.id === savedTask.id);
    let updatedTasks: Task[];
    let logMsg = '';

    if (exists) {
      updatedTasks = tasks.map(t => t.id === savedTask.id ? savedTask : t);
      logMsg = `${currentUser?.nickname || 'ระบบ'} ได้อัปเดตงาน "${savedTask.title}"`;
    } else {
      updatedTasks = [...tasks, savedTask];
      logMsg = `${currentUser?.nickname || 'ระบบ'} ได้เพิ่มงานใหม่: "${savedTask.title}"`;
    }

    setTasks(updatedTasks);
    localStorage.setItem('social_tracker_tasks', JSON.stringify(updatedTasks));
    showToast(`💾 บันทึกงาน "${savedTask.title.substring(0, 15)}..." เรียบร้อย`);
    
    logActivity(logMsg, 'task', members, activities);
  };

  const handleDeleteTask = (taskId: string) => {
    const target = tasks.find(t => t.id === taskId);
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    setTasks(updatedTasks);
    localStorage.setItem('social_tracker_tasks', JSON.stringify(updatedTasks));
    
    showToast(`🗑️ ลบงานเรียบร้อยแล้ว`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} ลบงาน: "${target?.title || taskId}"`, 'task', members, activities);
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    const target = tasks.find(t => t.id === taskId);
    if (!target) return;
    
    const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
    setTasks(updatedTasks);
    localStorage.setItem('social_tracker_tasks', JSON.stringify(updatedTasks));
    
    showToast(`🔄 ย้ายงาน "${target.title.substring(0, 12)}..." ไปที่ ${newStatus.toUpperCase()}`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} ย้ายสถานะงาน "${target.title}" ไปที่ ${newStatus.toUpperCase()}`, 'task', members, activities);
  };

  // -- Contents
  const handleSaveContent = (savedContent: Content) => {
    const exists = contents.some(c => c.id === savedContent.id);
    let updatedContents: Content[];
    let logMsg = '';

    if (exists) {
      updatedContents = contents.map(c => c.id === savedContent.id ? savedContent : c);
      logMsg = `${currentUser?.nickname || 'ระบบ'} อัปเดตตารางโพสต์ "${savedContent.title}"`;
    } else {
      updatedContents = [...contents, savedContent];
      logMsg = `${currentUser?.nickname || 'ระบบ'} ได้ลงตารางคอนเทนต์ใหม่: "${savedContent.title}"`;
    }

    setContents(updatedContents);
    localStorage.setItem('social_tracker_contents', JSON.stringify(updatedContents));
    showToast(`💾 บันทึกแพลนโพสต์เรียบร้อย`);
    
    logActivity(logMsg, 'content', members, activities);
  };

  const handleDeleteContent = (contentId: string) => {
    const target = contents.find(c => c.id === contentId);
    const updatedContents = contents.filter(c => c.id !== contentId);
    setContents(updatedContents);
    localStorage.setItem('social_tracker_contents', JSON.stringify(updatedContents));
    
    showToast(`🗑️ ลบตารางโพสต์เรียบร้อย`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} ลบตารางโพสต์: "${target?.title || contentId}"`, 'content', members, activities);
  };

  // -- Ideas (Extra Feature Idea Box)
  const handleSaveIdea = (savedIdea: Idea) => {
    const exists = ideas.some(i => i.id === savedIdea.id);
    let updatedIdeas: Idea[];
    let logMsg = '';

    if (exists) {
      updatedIdeas = ideas.map(i => i.id === savedIdea.id ? savedIdea : i);
      logMsg = `${currentUser?.nickname || 'ระบบ'} แก้ไขไอเดีย "${savedIdea.title}"`;
    } else {
      // For adding, make sure creator name is set to current user!
      savedIdea.creatorName = currentUser?.nickname || 'ไม่ระบุ';
      updatedIdeas = [...ideas, savedIdea];
      logMsg = `${currentUser?.nickname || 'ระบบ'} เสนอไอเดียใหม่: "${savedIdea.title}"`;
    }

    setIdeas(updatedIdeas);
    localStorage.setItem('social_tracker_ideas', JSON.stringify(updatedIdeas));
    showToast(`💡 บันทึกไอเดียเรียบร้อยแล้ว`);
    
    logActivity(logMsg, 'idea', members, activities);
  };

  const handleDeleteIdea = (ideaId: string) => {
    const target = ideas.find(i => i.id === ideaId);
    const updatedIdeas = ideas.filter(i => i.id !== ideaId);
    setIdeas(updatedIdeas);
    localStorage.setItem('social_tracker_ideas', JSON.stringify(updatedIdeas));
    
    showToast(`🗑️ ลบไอเดียเรียบร้อย`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} ลบไอเดียคอนเทนต์: "${target?.title || ideaId}"`, 'idea', members, activities);
  };

  const handleVoteIdea = (ideaId: string) => {
    const target = ideas.find(i => i.id === ideaId);
    if (!target) return;

    const updatedIdeas = ideas.map(i => i.id === ideaId ? { ...i, votes: i.votes + 1 } : i);
    setIdeas(updatedIdeas);
    localStorage.setItem('social_tracker_ideas', JSON.stringify(updatedIdeas));
    
    showToast(`👍 โหวตไอเดีย "${target.title.substring(0, 15)}..." สำเร็จ`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} กดโหวตให้คะแนนไอเดีย "${target.title}"`, 'idea', members, activities);
  };

  // -- Team Members
  const handleAddMember = (nickname: string, role: string, avatarColor: string) => {
    const newM: Member = {
      id: 'm_' + Date.now(),
      nickname,
      role,
      avatarColor,
    };
    const updatedMembers = [...members, newM];
    setMembers(updatedMembers);
    localStorage.setItem('social_tracker_members', JSON.stringify(updatedMembers));
    
    showToast(`👥 เพิ่มเพื่อนร่วมทีม "${nickname}" สำเร็จ`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} ได้เพิ่ม "${nickname}" เข้าสู่ทีม`, 'member', updatedMembers, activities);
  };

  const handleDeleteMember = (memberId: string) => {
    const target = members.find(m => m.id === memberId);
    const updatedMembers = members.filter(m => m.id !== memberId);
    setMembers(updatedMembers);
    localStorage.setItem('social_tracker_members', JSON.stringify(updatedMembers));
    
    showToast(`👥 ลบสมาชิกออกจากทีมสำเร็จ`);
    logActivity(`${currentUser?.nickname || 'ระบบ'} ลบสมาชิก "${target?.nickname || memberId}" ออกจากทีม`, 'member', updatedMembers, activities);
  };

  // 9. Modal triggers
  const openAddModal = (type: 'task' | 'content' | 'idea') => {
    setModalType(type);
    setEditItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (type: 'task' | 'content' | 'idea', item: Task | Content | Idea) => {
    setModalType(type);
    setEditItem(item);
    setIsModalOpen(true);
  };

  const getUrgentCount = () => {
    return tasks.filter(t => t.isUrgent && t.status !== 'done').length;
  };

  // If there's no logged-in nickname, redirect to Onboarding
  if (!currentUser) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center py-0 sm:py-8 font-sans">
      
      {/* 
        ================ SMARTPHONE SCREEN FRAME MOCKUP ================
        Generates a beautiful centered smartphone viewport for realistic mobile design 
        without limiting responsive scale inside direct mobile browsers.
      */}
      <div className="w-full max-w-md min-h-screen sm:min-h-[850px] sm:max-h-[880px] bg-slate-950 sm:rounded-[40px] sm:border-8 sm:border-slate-800 shadow-2xl overflow-hidden relative flex flex-col pb-20 select-none sm:shadow-indigo-500/5">
        
        {/* Mock phone status bar at the top on desktop */}
        <div className="hidden sm:flex justify-between items-center px-6 py-2 bg-slate-950 text-slate-500 text-[10px] font-bold tracking-wider shrink-0 select-none border-b border-slate-900/40">
          <span>09:41 AM</span>
          <div className="w-24 h-4 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800">
            <div className="w-10 h-1.5 bg-slate-950 rounded-full" />
          </div>
          <div className="flex items-center gap-1.5">
            <span>5G</span>
            <span>100%</span>
          </div>
        </div>

        {/* Dynamic Toast Alerts */}
        {toastMessage && (
          <div className="absolute top-4 left-4 right-4 z-50 bg-indigo-900/90 backdrop-blur-md border border-indigo-500/20 text-indigo-200 text-xs py-3 px-4 rounded-2xl shadow-2xl flex items-center gap-2 animate-fade-in font-bold">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 10. Main Tab Views Router */}
        <div className="flex-1 flex flex-col overflow-hidden h-full">
          {activeTab === 'home' && (
            <HomeView
              tasks={tasks}
              contents={contents}
              activities={activities}
              members={members}
              onAddTaskClick={() => openAddModal('task')}
              onEditTask={(task) => openEditModal('task', task)}
              onEditContent={(content) => openEditModal('content', content)}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              members={members}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onEditTask={(task) => openEditModal('task', task)}
              onAddTaskClick={() => openAddModal('task')}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              contents={contents}
              ideas={ideas}
              onAddContentClick={() => openAddModal('content')}
              onAddIdeaClick={() => openAddModal('idea')}
              onEditContent={(content) => openEditModal('content', content)}
              onEditIdea={(idea) => openEditModal('idea', idea)}
              onVoteIdea={handleVoteIdea}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              members={members}
              tasks={tasks}
              contents={contents}
              ideas={ideas}
              syncConfig={syncConfig}
              onUpdateSyncConfig={handleUpdateSyncConfig}
              onTriggerSync={handleManualSync}
              onAddMember={handleAddMember}
              onDeleteMember={handleDeleteMember}
              isSyncing={isSyncing}
            />
          )}
        </div>

        {/* Expandable Quick Add Floating Button */}
        <QuickAddFAB
          onAddTask={() => openAddModal('task')}
          onAddContent={() => openAddModal('content')}
          onAddIdea={() => openAddModal('idea')}
        />

        {/* Thumb-friendly Bottom Navigation */}
        <BottomNav 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          urgentCount={getUrgentCount()}
        />

        {/* Master sheet forms */}
        <FormModals
          isOpen={isModalOpen}
          type={modalType}
          editItem={editItem}
          members={members}
          onSaveTask={handleSaveTask}
          onSaveContent={handleSaveContent}
          onSaveIdea={handleSaveIdea}
          onDeleteTask={handleDeleteTask}
          onDeleteContent={handleDeleteContent}
          onDeleteIdea={handleDeleteIdea}
          onClose={() => {
            setIsModalOpen(false);
            setModalType(null);
            setEditItem(null);
          }}
        />
      </div>
    </div>
  );
}
