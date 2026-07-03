import { useEffect } from 'react';
import { useAppStore } from './store';
import Dashboard from './pages/Dashboard';
import Today from './pages/Today';
import CalendarView from './pages/CalendarView';
import Analytics from './pages/Analytics';
import Habits from './pages/Habits';
import Achievements from './pages/Achievements';
import Journal from './pages/Journal';
import LifeProgress from './pages/LifeProgress';
import Settings from './pages/Settings';
import OnboardingGuide from './components/OnboardingGuide';

import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BarChart2,
  Layers,
  Award,
  BookOpen,
  History,
  Settings as SettingsIcon
} from 'lucide-react';

export default function App() {
  const {
    loading,
    activeTab,
    setActiveTab,
    init,
    settings,
    habits,
    pomodoroActive,
    tickPomodoro
  } = useAppStore();

  useEffect(() => {
    init();
  }, []);

  // Set html background color based on theme
  useEffect(() => {
    const isDark = settings.theme === 'dark';
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#030712';
      document.body.style.color = '#f3f4f6';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc';
      document.body.style.color = '#0f172a';
    }
  }, [settings.theme]);

  // Handle Pomodoro background ticking
  useEffect(() => {
    let interval: any;
    if (pomodoroActive && pomodoroActive.isRunning) {
      interval = setInterval(() => {
        tickPomodoro();
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pomodoroActive]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-100 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <h2 className="text-xl font-bold tracking-tight text-white font-sans animate-pulse">
          Constructing Discipline...
        </h2>
        <p className="text-xs text-slate-500 font-mono">Personal Discipline Dashboard v1.0</p>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'today', name: 'Daily Check-in', icon: CheckSquare },
    { id: 'calendar', name: 'Consistency Grid', icon: Calendar },
    { id: 'analytics', name: 'Analytics', icon: BarChart2 },
    { id: 'habits', name: 'Habit Studio', icon: Layers },
    { id: 'lifeprogress', name: 'Life Progress', icon: History },
    { id: 'achievements', name: 'Achievements', icon: Award },
    { id: 'journal', name: 'Daily Journal', icon: BookOpen },
    { id: 'settings', name: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className={`min-h-screen font-sans ${settings.theme === 'dark' ? 'dark text-slate-100 bg-[#030712]' : 'text-slate-900 bg-slate-50'}`}>
      
      {/* Container Wrapper */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        
        {/* Sidebar Nav */}
        <aside className="w-full lg:w-80 shrink-0 border-b lg:border-r lg:border-b-0 border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#090d16]/70 backdrop-blur-xl flex flex-col justify-between p-6">
          <div className="space-y-8">
            {/* Brand Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-lg shadow-indigo-600/30">
                D
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight text-slate-950 dark:text-white leading-none">
                  Discipline™
                </h1>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">
                  Dashboard
                </span>
              </div>
            </div>

            {/* Nav Menu */}
            <nav className="space-y-1.5">
              {menuItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer User Info */}
          <div className="mt-8 border-t border-slate-200 dark:border-slate-850 pt-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center font-black">
                {settings.userName?.substring(0, 2).toUpperCase() || 'SA'}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-950 dark:text-white leading-none">
                  {settings.userName || 'Sagar'}
                </div>
                <span className="text-[9px] text-slate-400 font-bold mt-1 block">Accountability mode</span>
              </div>
            </div>
            
            <div className="text-right">
              <span className="text-[8px] bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                Offline Local
              </span>
            </div>
          </div>
        </aside>

        {/* Viewport content */}
        <main className="flex-grow p-6 lg:p-10 max-w-7xl overflow-y-auto">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'today' && <Today />}
          {activeTab === 'calendar' && <CalendarView />}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'habits' && <Habits />}
          {activeTab === 'lifeprogress' && <LifeProgress />}
          {activeTab === 'achievements' && <Achievements />}
          {activeTab === 'journal' && <Journal />}
          {activeTab === 'settings' && <Settings />}
        </main>
      </div>

      {!settings.hasSeenOnboarding && habits.length === 0 && <OnboardingGuide />}
    </div>
  );
}
