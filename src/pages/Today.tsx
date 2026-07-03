import { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { getDateString } from '../utils/discipline';
import { Plus, Clock, Search, BookOpen, Ban } from 'lucide-react';

export default function Today() {
  const {
    habits,
    dailyLogs,
    logHabitProgress,
    pomodoroActive,
    startPomodoro,
    stopPomodoro,
    tickPomodoro
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [selectedHabitForNote, setSelectedHabitForNote] = useState<number | null>(null);
  const [noteText, setNoteText] = useState('');
  const [pomodoroSelectedHabit, setPomodoroSelectedHabit] = useState<number | null>(null);
  const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todayStr = getDateString(0);

  // Filter out archived habits and habits created in the future
  const activeHabits = habits.filter(h => h.isArchived === 0 && h.createdAt <= todayStr);

  // Filter based on search query
  const filteredHabits = activeHabits.filter(h =>
    h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter based on focus mode (only show incomplete habits today)
  const displayHabits = focusMode
    ? filteredHabits.filter(h => {
        const log = dailyLogs.find(l => l.date === todayStr && l.habitId === h.id);
        return !log || log.isCompleted === 0;
      })
    : filteredHabits;

  // Sound and ticking for Pomodoro
  useEffect(() => {
    let interval: any;
    if (pomodoroActive && pomodoroActive.isRunning) {
      interval = setInterval(() => {
        tickPomodoro();
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pomodoroActive]);

  const handleIncrement = async (habitId: number, amount: number) => {
    setErrorMsg(null);
    const success = await logHabitProgress(todayStr, habitId, amount);
    if (!success) {
      setErrorMsg("Editing past dates is locked after midnight. Turn on 'Allow Late Edits' in Settings to unlock.");
      setTimeout(() => setErrorMsg(null), 5000);
    }
  };

  const openNoteModal = (habitId: number) => {
    const logId = `${todayStr}_${habitId}`;
    const log = dailyLogs.find(l => l.id === logId);
    setSelectedHabitForNote(habitId);
    setNoteText(log?.notes || '');
  };

  const saveNote = async () => {
    if (selectedHabitForNote === null) return;
    await logHabitProgress(todayStr, selectedHabitForNote, 0, noteText);
    setSelectedHabitForNote(null);
    setNoteText('');
  };

  // Helper to format Pomodoro time MM:SS
  const formatPomodoroTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Toast Alert for Blocked Midnight Edit */}
      {errorMsg && (
        <div className="fixed top-6 right-6 z-50 bg-red-950 border border-red-500 text-red-200 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3">
          <Ban className="w-5 h-5 text-red-400" />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Title & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white m-0">Today's Discipline</h2>
          <p className="text-slate-400 text-sm mt-1">Make today count. Check off your habits.</p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search habits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900/60 border border-slate-800 focus:border-indigo-500 text-white rounded-xl py-1.5 pl-10 pr-4 text-sm w-48 outline-none transition-colors"
            />
          </div>
          
          <button
            onClick={() => setFocusMode(!focusMode)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              focusMode
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-300'
            }`}
          >
            {focusMode ? 'Focus: Active' : 'Focus Mode'}
          </button>
        </div>
      </div>

      {/* Pomodoro Panel Widget */}
      {pomodoroActive && (
        <div className="bg-gradient-to-r from-red-950/40 to-slate-900/40 border border-red-500/20 rounded-3xl p-5 flex items-center justify-between gap-6 bg-glass">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full flex items-center justify-center text-xl animate-pulse">
              ⏱️
            </div>
            <div>
              <div className="text-xs text-red-400 font-bold uppercase tracking-wider">
                Pomodoro Focus Session Active
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">
                For: "{habits.find(h => h.id === pomodoroActive.habitId)?.name}"
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-3xl font-mono font-black text-red-400">
              {formatPomodoroTime(pomodoroActive.secondsLeft)}
            </div>
            <button
              onClick={stopPomodoro}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Habits Checklist Grid */}
      {displayHabits.length === 0 ? (
        <div className="bg-slate-900/20 border border-slate-800/40 rounded-3xl p-12 text-center bg-glass">
          <div className="text-4xl">🎉</div>
          <h3 className="text-white mt-4 font-semibold">All clean!</h3>
          <p className="text-slate-400 text-sm mt-1">
            {focusMode ? 'No remaining incomplete habits.' : 'Add some habits to start tracking your discipline!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayHabits.map(habit => {
            const logId = `${todayStr}_${habit.id!}`;
            const log = dailyLogs.find(l => l.id === logId);
            const currentProgress = log ? log.progress : 0;
            
            // Parse custom recovery goal if noted
            let customGoal = habit.goal;
            if (log?.notes) {
              const match = log.notes.match(/\[RECOVERY_GOAL:(\d+)\]/);
              if (match) {
                customGoal = parseInt(match[1], 10);
              }
            }

            const percent = Math.min(100, Math.round((currentProgress / customGoal) * 100));
            const isCompleted = currentProgress >= customGoal;

            // Difficulty tag style
            const diffColors = {
              easy: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
              medium: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
              hard: 'bg-red-500/10 border-red-500/20 text-red-400'
            };

            return (
              <div
                key={habit.id}
                style={{ borderLeftColor: habit.color }}
                className={`bg-slate-900/40 border border-slate-800 border-l-4 rounded-2xl p-5 flex flex-col justify-between bg-glass transition-all hover:translate-x-1 duration-200 ${
                  isCompleted ? 'bg-emerald-950/10 border-emerald-950/40' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div
                      style={{ backgroundColor: `${habit.color}15`, color: habit.color }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold"
                    >
                      {habit.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-white flex items-center gap-2">
                        {habit.name}
                        {isCompleted && (
                          <span className="text-xs bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                            ✓ Completed
                          </span>
                        )}
                      </h4>
                      <p className="text-slate-400 text-xs mt-0.5">
                        Goal: {customGoal} {habit.unit} | Category: {habit.category}
                      </p>
                    </div>
                  </div>
                  
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${diffColors[habit.difficulty]}`}>
                    {habit.difficulty}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-5 space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-400">
                    <span>Progress: {percent}%</span>
                    <span>
                      {currentProgress} / {customGoal} {habit.unit}
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800/40">
                    <div
                      style={{
                        width: `${percent}%`,
                        backgroundColor: isCompleted ? '#10b981' : habit.color
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Logged Notes preview */}
                {log?.notes && (
                  <div className="mt-3 bg-slate-950/50 rounded-xl p-2.5 border border-slate-800/50 flex gap-2 items-start text-xs text-slate-300 font-medium">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <p className="italic">"{log.notes.replace(/\[RECOVERY_GOAL:\d+\]/, '').trim()}"</p>
                  </div>
                )}

                {/* Bottom Actions */}
                <div className="flex items-center justify-between border-t border-slate-800/60 mt-4 pt-3.5 gap-2">
                  <div className="flex items-center gap-1.5">
                    {/* Add Note Button */}
                    <button
                      onClick={() => openNoteModal(habit.id!)}
                      className="p-2 bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-xl transition-colors cursor-pointer"
                      title="Add note"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>

                    {/* Pomodoro Button */}
                    <button
                      onClick={() => {
                        setPomodoroSelectedHabit(habit.id!);
                        setPomodoroMinutes(25);
                      }}
                      className="p-2 bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-800 rounded-xl transition-colors cursor-pointer"
                      title="Start Pomodoro"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Increment Actions */}
                    <button
                      onClick={() => handleIncrement(habit.id!, 1)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold border border-slate-800 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> 1
                    </button>
                    
                    {/* Done Action */}
                    <button
                      onClick={() => handleIncrement(habit.id!, customGoal - currentProgress)}
                      disabled={isCompleted}
                      className={`px-4 py-1.5 font-bold rounded-xl text-xs transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 opacity-60 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-md shadow-indigo-600/10'
                      }`}
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Note modal */}
      {selectedHabitForNote !== null && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Daily Note</h3>
            <p className="text-xs text-slate-400">
              Record details or learnings for "{habits.find(h => h.id === selectedHabitForNote)?.name}" today.
            </p>
            
            <textarea
              rows={4}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="e.g. Understood closure scope and closures in JavaScript loops today..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-200 rounded-xl p-3 outline-none transition-colors text-sm"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSelectedHabitForNote(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={saveNote}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pomodoro Configuration Modal */}
      {pomodoroSelectedHabit !== null && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              Start Pomodoro Focus
            </h3>
            <p className="text-xs text-slate-400">
              Focus on "{habits.find(h => h.id === pomodoroSelectedHabit)?.name}" without distractions.
            </p>

            <div className="space-y-2">
              <label className="text-xs text-slate-300 font-semibold block">Duration (Minutes)</label>
              <div className="grid grid-cols-3 gap-2">
                {[15, 25, 45].map(mins => (
                  <button
                    key={mins}
                    onClick={() => setPomodoroMinutes(mins)}
                    className={`py-2 text-xs font-bold border rounded-xl transition-all cursor-pointer ${
                      pomodoroMinutes === mins
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    {mins} Mins
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPomodoroSelectedHabit(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  startPomodoro(pomodoroSelectedHabit, pomodoroMinutes);
                  setPomodoroSelectedHabit(null);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Start focus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
