import { useAppStore } from '../store';
import { getDateString } from '../utils/discipline';
import { CheckCircle2, XCircle, MinusCircle, Calendar, MessageSquare } from 'lucide-react';

export default function CalendarView() {
  const { habits, dailyLogs, selectedDate, setSelectedDate, journal } = useAppStore();

  const todayStr = getDateString(0);

  // Generate 365 days leading up to today
  // Let's align them by day of week (Monday to Sunday) so the layout is nice and grid-ordered
  const generateHeatmapDays = () => {
    const days: { dateStr: string; dayOfWeek: number }[] = [];
    const endDate = new Date(todayStr);
    
    // We want 53 weeks. Let's start 371 days ago to make sure we align properly to a full grid
    // Or simply last 364 days (52 weeks)
    const totalDays = 371; // 53 weeks * 7 days
    const startDate = new Date(todayStr);
    startDate.setDate(startDate.getDate() - totalDays + 1);

    const current = new Date(startDate);
    while (current <= endDate) {
      days.push({
        dateStr: current.toISOString().split('T')[0],
        dayOfWeek: current.getDay() // 0 = Sunday, 1 = Monday, etc.
      });
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  const heatmapDays = generateHeatmapDays();

  // Helper to determine day cell color and state
  const getCellStats = (dateStr: string) => {
    if (dateStr > todayStr) {
      return { status: 'future', colorClass: 'bg-slate-900 border border-slate-950', score: 0 };
    }

    const activeHabits = habits.filter(h => h.isArchived === 0 && h.createdAt <= dateStr);
    if (activeHabits.length === 0) {
      // No active habits on or before this date
      return { status: 'empty', colorClass: 'bg-slate-800/30 border border-slate-800/10', score: 0 };
    }

    let completedCount = 0;
    let partialCount = 0;

    activeHabits.forEach(h => {
      const log = dailyLogs.find(l => l.date === dateStr && l.habitId === h.id);
      if (log) {
        if (log.isCompleted === 1) {
          completedCount++;
        } else if (log.progress > 0) {
          partialCount++;
        }
      }
    });

    const score = (completedCount / activeHabits.length) * 100;

    if (completedCount === activeHabits.length) {
      return { status: 'completed', colorClass: 'bg-emerald-500 hover:scale-110 border border-emerald-400/20', score };
    } else if (completedCount > 0 || partialCount > 0) {
      return { status: 'partial', colorClass: 'bg-amber-500/40 hover:scale-110 border border-amber-400/20', score };
    } else {
      return { status: 'missed', colorClass: 'bg-red-500/20 hover:scale-110 border border-red-500/30', score };
    }
  };

  // Group days by columns (weeks)
  const columns: { dateStr: string; dayOfWeek: number }[][] = [];
  let currentWeek: { dateStr: string; dayOfWeek: number }[] = [];

  heatmapDays.forEach(day => {
    currentWeek.push(day);
    if (day.dayOfWeek === 6 || currentWeek.length === 7) {
      columns.push(currentWeek);
      currentWeek = [];
    }
  });
  if (currentWeek.length > 0) {
    columns.push(currentWeek);
  }

  // Get details for selected day
  const getSelectedDayDetails = () => {
    const activeOnDate = habits.filter(h => h.isArchived === 0 && h.createdAt <= selectedDate);
    const dayJournal = journal.find(j => j.date === selectedDate);

    const habitDetails = activeOnDate.map(h => {
      const log = dailyLogs.find(l => l.date === selectedDate && l.habitId === h.id);
      const progress = log ? log.progress : 0;
      
      // Parse custom recovery goal if noted
      let customGoal = h.goal;
      if (log?.notes) {
        const match = log.notes.match(/\[RECOVERY_GOAL:(\d+)\]/);
        if (match) {
          customGoal = parseInt(match[1], 10);
        }
      }

      const isCompleted = progress >= customGoal;
      let status: 'completed' | 'partial' | 'missed' = 'missed';
      if (isCompleted) status = 'completed';
      else if (progress > 0) status = 'partial';

      return {
        habit: h,
        progress,
        goal: customGoal,
        status,
        notes: log?.notes || ''
      };
    });

    return {
      dateStr: selectedDate,
      habits: habitDetails,
      journal: dayJournal
    };
  };

  const dayDetails = getSelectedDayDetails();
  const formattedSelectedDate = new Date(selectedDate).toLocaleDateString('default', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Consistency Grid</h2>
        <p className="text-slate-400 text-sm mt-1">Visualize your long-term commitment. A representation of your daily discipline.</p>
      </div>

      {/* Heatmap Card */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-indigo-400" />
            365-Day Heatmap
          </span>
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-900 border border-slate-800" />
              <span className="text-slate-500">Future</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-800/30" />
              <span className="text-slate-500">No Habits</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-red-500/20" />
              <span className="text-slate-500">Missed</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-500/40" />
              <span className="text-slate-500">Partial</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
              <span className="text-slate-500">Completed</span>
            </div>
          </div>
        </div>

        {/* Scrollable grid wrapper */}
        <div className="overflow-x-auto pb-2 scrollbar-thin">
          <div className="flex gap-1.5 min-w-[700px] select-none">
            {columns.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1.5">
                {week.map(day => {
                  const cell = getCellStats(day.dateStr);
                  const isSelected = selectedDate === day.dateStr;
                  return (
                    <button
                      key={day.dateStr}
                      onClick={() => setSelectedDate(day.dateStr)}
                      className={`w-3.5 h-3.5 rounded-sm transition-all focus:outline-none cursor-pointer ${cell.colorClass} ${
                        isSelected ? 'ring-2 ring-indigo-400 scale-125 z-10' : ''
                      }`}
                      title={`${day.dateStr}: ${Math.round(cell.score)}%`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        
        <div className="text-[10px] text-slate-500 mt-3 text-right">
          Tip: Click any grid square to see detailed check-in results below.
        </div>
      </div>

      {/* Daily Detail Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Habits details */}
        <div className="md:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="font-bold text-white text-lg">{formattedSelectedDate}</h3>
            <p className="text-xs text-slate-400 mt-1">Status of all active goals for this day.</p>
          </div>

          {dayDetails.habits.length === 0 ? (
            <div className="text-center text-slate-500 py-8 text-sm">
              No habits were active on this day.
            </div>
          ) : (
            <div className="space-y-3">
              {dayDetails.habits.map(hd => (
                <div
                  key={hd.habit.id}
                  className="flex justify-between items-center bg-slate-950/40 p-4 border border-slate-800/60 rounded-2xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{hd.habit.icon}</span>
                    <div>
                      <div className="font-semibold text-white text-sm">{hd.habit.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Logged: {hd.progress} / {hd.goal} {hd.habit.unit}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {hd.status === 'completed' && (
                      <span className="flex items-center gap-1 text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/20">
                        <CheckCircle2 className="w-4 h-4" /> Completed
                      </span>
                    )}
                    {hd.status === 'partial' && (
                      <span className="flex items-center gap-1 text-xs text-amber-400 font-bold bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                        <MinusCircle className="w-4 h-4" /> Partial
                      </span>
                    )}
                    {hd.status === 'missed' && (
                      <span className="flex items-center gap-1 text-xs text-red-400 font-bold bg-red-500/10 px-3 py-1 rounded-xl border border-red-500/20">
                        <XCircle className="w-4 h-4" /> Missed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reflection Note Column */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div>
            <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-xs mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Journal Reflection
            </h3>
            
            {dayDetails.journal ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {dayDetails.journal.mood === 'excellent' && '😄'}
                    {dayDetails.journal.mood === 'good' && '🙂'}
                    {dayDetails.journal.mood === 'meh' && '😐'}
                    {dayDetails.journal.mood === 'bad' && '😔'}
                    {dayDetails.journal.mood === 'awful' && '😠'}
                  </span>
                  <div>
                    <div className="text-xs text-slate-400">Day Rating</div>
                    <div className="text-xs font-bold text-white">
                      Productivity: {dayDetails.journal.productivityRating}/5
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/40 border border-slate-800/40 rounded-2xl p-4 text-xs italic text-slate-300 leading-relaxed">
                  "{dayDetails.journal.entry}"
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 py-12 text-sm italic">
                "No journal notes recorded for this day."
              </div>
            )}
          </div>

          <div className="text-[10px] text-slate-500 text-center border-t border-slate-800/80 pt-4 mt-6">
            Reflections help capture context about your focus.
          </div>
        </div>

      </div>
    </div>
  );
}
