import { useAppStore } from '../store';
import { calculateDisciplineStats, calculateHabitStreaks, getDateString } from '../utils/discipline';
import { TrendingUp, Flame, CheckCircle, Clock } from 'lucide-react';

export default function Dashboard() {
  const { habits, dailyLogs, settings, setActiveTab, recoverySuggestion, acceptRecovery, dismissRecovery } = useAppStore();
  const todayStr = getDateString(0);
  const activeHabits = habits.filter(h => h.isArchived === 0);
  const todayHabits = activeHabits.filter(h => h.createdAt <= todayStr);

  // Compute Today's counts
  let completedCount = 0;
  todayHabits.forEach(h => {
    const log = dailyLogs.find(l => l.date === todayStr && l.habitId === h.id);
    if (log && log.isCompleted === 1) {
      completedCount++;
    }
  });
  const totalCount = todayHabits.length;
  const pendingCount = totalCount - completedCount;

  // Compute discipline score stats
  const { todayScore, weeklyScore, monthlyScore, scoreDescription } = calculateDisciplineStats(habits, dailyLogs, todayStr);

  // Calculate Overall Streak (defined as the max current streak of any active habit, or count consecutive days of having overall score >= 75% or similar. Let's do the maximum current streak among active habits as the current overall streak)
  let currentOverallStreak = 0;
  activeHabits.forEach(h => {
    const streak = calculateHabitStreaks(h, dailyLogs, todayStr);
    if (streak.currentStreak > currentOverallStreak) {
      currentOverallStreak = streak.currentStreak;
    }
  });

  // Calculate last 30 days average completion rate
  // This is the motivation timeline.
  let completedDaysCount = 0;
  let totalLogsExpected = 0;
  for (let i = 29; i >= 0; i--) {
    const dStr = getDateString(-i);
    const eligible = activeHabits.filter(h => h.createdAt <= dStr);
    eligible.forEach(h => {
      totalLogsExpected++;
      const log = dailyLogs.find(l => l.date === dStr && l.habitId === h.id);
      if (log && log.isCompleted === 1) {
        completedDaysCount++;
      }
    });
  }
  const last30DaysRate = totalLogsExpected > 0 ? Math.round((completedDaysCount / totalLogsExpected) * 100) : 0;

  // Progress ring variables
  const radius = 80;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (todayScore / 100) * circumference;

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* Recovery Banner */}
      {recoverySuggestion && (
        <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <h4 className="font-semibold text-amber-300">Missed Habit Recovery</h4>
              <p className="text-sm text-amber-200/70">
                Yesterday you missed <span className="font-semibold text-amber-200">"{recoverySuggestion.habit.name}"</span>. 
                Would you like to recover by doing <span className="font-semibold text-amber-400">{recoverySuggestion.suggestedGoal} {recoverySuggestion.habit.unit}</span> today?
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={acceptRecovery}
              className="px-4 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg transition-colors cursor-pointer"
            >
              Recover
            </button>
            <button
              onClick={dismissRecovery}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Greeting Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 md:p-8 bg-glass">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white m-0">
            Hello {settings.userName || 'Sagar'}
          </h1>
          <p className="text-slate-400 mt-2">
            Today is {new Date().toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}. Let's build consistency.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 rounded-2xl">
          <Flame className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div>
            <div className="text-xs text-emerald-400/80 font-medium uppercase tracking-wider">Overall Streak</div>
            <div className="text-xl font-bold text-white leading-none mt-0.5">{currentOverallStreak} Days</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Progress Ring & Discipline Score */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col items-center justify-center text-center">
          <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-xs mb-6">Discipline Score™</h3>
          
          <div className="relative flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg width="200" height="200" className="transform -rotate-90">
              <circle
                cx="100"
                cy="100"
                r={radius}
                className="stroke-slate-800"
                strokeWidth={strokeWidth}
                fill="transparent"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                className="stroke-indigo-500 transition-all duration-500 ease-out"
                strokeWidth={strokeWidth}
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold text-white">{todayScore}%</span>
              <span className="text-xs text-slate-400 mt-1 uppercase font-semibold tracking-wide">
                {scoreDescription}
              </span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 border-t border-slate-800/80 mt-6 pt-4 gap-4">
            <div className="text-center border-r border-slate-800/80">
              <div className="text-xs text-slate-400">Weekly Score</div>
              <div className="text-lg font-bold text-indigo-400 mt-1">{weeklyScore}%</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">Monthly Score</div>
              <div className="text-lg font-bold text-indigo-300 mt-1">{monthlyScore}%</div>
            </div>
          </div>
        </div>

        {/* Middle Column: Quick Stats & Dashboard Action */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div>
            <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-xs mb-6">Today's Mission</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-950/40 p-4 rounded-2xl border border-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-800/60 rounded-xl text-slate-400">
                    <CheckCircle className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Habits Today</div>
                    <div className="text-xs text-slate-400 mt-0.5">{totalCount} Habits active</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-white">{totalCount}</div>
                </div>
              </div>

              <div className="flex justify-between items-center bg-slate-950/40 p-4 rounded-2xl border border-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Completed</div>
                    <div className="text-xs text-slate-400 mt-0.5">Tasks fully completed</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-emerald-400">{completedCount}</div>
                </div>
              </div>

              <div className="flex justify-between items-center bg-slate-950/40 p-4 rounded-2xl border border-slate-800/40">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Pending</div>
                    <div className="text-xs text-slate-400 mt-0.5">Remaining habits</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-amber-400">{pendingCount}</div>
                </div>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => setActiveTab('today')}
            className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium rounded-2xl transition-all shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 cursor-pointer"
          >
            Start Check-in
          </button>
        </div>

        {/* Right Column: Motivation Timeline */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-xs">Motivation Timeline</h3>
              <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                Last 30 Days
              </span>
            </div>
            
            <div className="bg-slate-950/40 border border-slate-800/40 rounded-2xl p-4 text-center space-y-3">
              <TrendingUp className="w-10 h-10 text-indigo-400 mx-auto" />
              <h4 className="text-2xl font-black text-white">{last30DaysRate}%</h4>
              <p className="text-sm text-slate-300 px-2 font-medium">
                You maintained a {last30DaysRate}% consistency score over the last month.
              </p>
              <div className="text-xs text-indigo-300 font-semibold mt-2">
                "Real data &gt; fake motivation."
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 mt-6 border-t border-slate-800/80 pt-4 text-center">
            Every habit check-in improves your score. Stay consistent.
          </div>
        </div>

      </div>
    </div>
  );
}
