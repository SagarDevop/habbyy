import { useAppStore } from '../store';
import { calculateWeeklyAnalytics, getDateString } from '../utils/discipline';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';
import { BarChart3, PieChart as PieIcon, AlertCircle, Award } from 'lucide-react';

export default function Analytics() {
  const { habits, dailyLogs } = useAppStore();
  const todayStr = getDateString(0);

  // Compute weekly analytics
  const weeklyAnalytics = calculateWeeklyAnalytics(habits, dailyLogs, todayStr);

  // Compute category completion distribution
  const getCategoryBreakdown = () => {
    const categoryData: { [key: string]: { completed: number; total: number } } = {};
    const activeHabits = habits.filter(h => h.isArchived === 0);

    // Look back at last 30 days to get a statistically significant category breakdown
    for (let i = 29; i >= 0; i--) {
      const dateStr = getDateString(-i);
      const eligible = activeHabits.filter(h => h.createdAt <= dateStr);
      eligible.forEach(h => {
        if (!categoryData[h.category]) {
          categoryData[h.category] = { completed: 0, total: 0 };
        }
        categoryData[h.category].total++;
        
        const log = dailyLogs.find(l => l.date === dateStr && l.habitId === h.id);
        if (log && log.isCompleted === 1) {
          categoryData[h.category].completed++;
        }
      });
    }

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#ec4899', '#06b6d4'];

    return Object.keys(categoryData).map((cat, idx) => {
      const item = categoryData[cat];
      const rate = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;
      return {
        name: cat,
        value: rate,
        color: COLORS[idx % COLORS.length]
      };
    }).filter(item => item.value > 0);
  };

  const pieData = getCategoryBreakdown();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Weekly Analytics</h2>
        <p className="text-slate-400 text-sm mt-1">Review consistency, identify weaknesses, and track performance trends.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 bg-glass space-y-1">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Completion Rate</div>
          <div className="text-2xl font-black text-white">{weeklyAnalytics.completionRate}%</div>
          <p className="text-slate-500 text-xs mt-1">Avg score (last 7 days)</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 bg-glass space-y-1">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Best Day</div>
          <div className="text-lg font-bold text-emerald-400 truncate leading-none py-1">{weeklyAnalytics.bestDay}</div>
          <p className="text-slate-500 text-xs mt-1">Highest consistency day</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 bg-glass space-y-1">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Worst Day</div>
          <div className="text-lg font-bold text-red-400 truncate leading-none py-1">{weeklyAnalytics.worstDay}</div>
          <p className="text-slate-500 text-xs mt-1">Lowest consistency day</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 bg-glass space-y-1">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Average Streak</div>
          <div className="text-2xl font-black text-indigo-400">{weeklyAnalytics.averageStreak} Days</div>
          <p className="text-slate-500 text-xs mt-1">Across all active habits</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Chart */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-slate-300 font-semibold uppercase tracking-wider text-xs flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              Daily Discipline Scores
            </h3>
            <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
              Last 7 Days
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAnalytics.dailyScores} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                  {weeklyAnalytics.dailyScores.map((entry, index) => {
                    const color = entry.score >= 90 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#ef4444';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (Pie) */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-slate-300 font-semibold uppercase tracking-wider text-xs flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-indigo-400" />
              Category Focus (30d)
            </h3>
          </div>

          {pieData.length === 0 ? (
            <div className="text-center text-slate-500 py-16 text-sm">
              Not enough logs to map category distribution.
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center flex-grow">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 w-full mt-4 border-t border-slate-800/60 pt-4 text-xs">
                {pieData.map(item => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-300 truncate">{item.name}</span>
                    <span className="text-slate-500 font-bold ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Secondary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Habits details / Weak points */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass">
          <h3 className="text-slate-300 font-semibold uppercase tracking-wider text-xs mb-4 flex items-center gap-2">
            <AlertCircle className="w-4.5 h-4.5 text-red-400" />
            Missed Consistency Checks
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            You missed completing habits <span className="font-semibold text-slate-300">{weeklyAnalytics.missedHabitsCount} times</span> in the last 7 days.
          </p>
          <div className="bg-slate-950/40 border border-slate-800/40 rounded-2xl p-4 text-xs text-slate-400 leading-relaxed">
            {weeklyAnalytics.missedHabitsCount === 0 ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                🛡️ Zero misses! You have perfect discipline this week. Outstanding job!
              </span>
            ) : (
              <span>
                Consistent habits form faster. Use <strong className="text-indigo-400">Recovery Prompts</strong> on the Today page or set realistic goals. 
                Keep a look out on the <strong className="text-red-400">Worst Day</strong> to double your focus then.
              </span>
            )}
          </div>
        </div>

        {/* Motivational / Discipline rating */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div>
            <h3 className="text-slate-300 font-semibold uppercase tracking-wider text-xs mb-4 flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-indigo-400" />
              Discipline Grade
            </h3>
            
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">
                {weeklyAnalytics.completionRate >= 95 ? 'A+' : 
                 weeklyAnalytics.completionRate >= 85 ? 'A' : 
                 weeklyAnalytics.completionRate >= 70 ? 'B' : 
                 weeklyAnalytics.completionRate >= 50 ? 'C' : 'D'}
              </span>
              <span className="text-sm font-semibold text-slate-400">
                {weeklyAnalytics.completionRate >= 95 ? 'Master Level Consistency' : 
                 weeklyAnalytics.completionRate >= 85 ? 'Highly Disciplined' : 
                 weeklyAnalytics.completionRate >= 70 ? 'Good Commitment' : 
                 weeklyAnalytics.completionRate >= 50 ? 'Building Track' : 'Needs Focus'}
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 mt-4 border-t border-slate-800/80 pt-4">
            Grade represents aggregate consistency scores across all habits.
          </div>
        </div>
      </div>

    </div>
  );
}
