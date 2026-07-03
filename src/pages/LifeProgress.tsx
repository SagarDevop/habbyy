import { useState } from 'react';
import { useAppStore } from '../store';
import { calculateLifeProgressTimeline, getDateString } from '../utils/discipline';
import { History, ChevronRight, Award, AlertTriangle, BookOpen } from 'lucide-react';

export default function LifeProgress() {
  const { habits, dailyLogs, journal } = useAppStore();
  const todayStr = getDateString(0);

  // Compute month timeline
  const timelineItems = calculateLifeProgressTimeline(habits, dailyLogs, journal, todayStr);

  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(
    timelineItems.length > 0 ? timelineItems[0].monthKey : null
  );

  const activeMonth = timelineItems.find(t => t.monthKey === selectedMonthKey) || timelineItems[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Life Progress Timeline™</h2>
        <p className="text-slate-400 text-sm mt-1">
          A personal history of your consistency. Observe who you have been becoming month by month.
        </p>
      </div>

      {timelineItems.length === 0 ? (
        <div className="bg-slate-900/10 border border-slate-850/60 rounded-3xl p-12 text-center bg-glass text-slate-500 text-sm">
          Timeline will populate as you create habits and log data over time.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Timeline months selection (Left column) */}
          <div className="space-y-3 lg:col-span-1 max-h-[550px] overflow-y-auto pr-1">
            <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1.5 mb-2">
              <History className="w-3.5 h-3.5 text-indigo-400" />
              Consistency Timeline
            </h3>

            <div className="space-y-2">
              {timelineItems.map(item => {
                const isSelected = item.monthKey === selectedMonthKey;
                return (
                  <button
                    key={item.monthKey}
                    onClick={() => setSelectedMonthKey(item.monthKey)}
                    className={`w-full text-left p-4 border rounded-2xl transition-all flex items-center justify-between cursor-pointer bg-glass ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-900/20'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-white leading-none">{item.monthName}</div>
                      <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-wide">
                        {item.habitsActive.length} Active goals
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className={`text-lg font-black ${
                          item.score >= 90 ? 'text-emerald-400' : item.score >= 70 ? 'text-indigo-400' : 'text-slate-400'
                        }`}>
                          {item.score}%
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Month details panel (Right columns) */}
          <div className="lg:col-span-2 space-y-6">
            {activeMonth ? (
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass space-y-6">
                <div className="border-b border-slate-800/80 pb-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-white text-xl">{activeMonth.monthName} Report</h3>
                    <p className="text-slate-400 text-xs mt-1">Discipline snapshot details for this period.</p>
                  </div>
                  
                  <div className="bg-slate-950/40 border border-slate-850 px-4 py-2 rounded-2xl text-center">
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Score</div>
                    <div className="text-2xl font-black text-indigo-400 leading-none mt-0.5">{activeMonth.score}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Started / Dropped Stats */}
                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-400" /> Habits Started
                    </h4>
                    {activeMonth.habitsStarted.length === 0 ? (
                      <div className="text-[11px] text-slate-500 italic">No new habits started.</div>
                    ) : (
                      <ul className="text-xs space-y-1 text-slate-350 list-disc list-inside pl-1">
                        {activeMonth.habitsStarted.map(hName => (
                          <li key={hName}><strong className="text-white">{hName}</strong></li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500" /> Habits Dropped
                    </h4>
                    {activeMonth.habitsDropped.length === 0 ? (
                      <div className="text-[11px] text-emerald-400 font-semibold">No habits dropped. Excellent consistency!</div>
                    ) : (
                      <ul className="text-xs space-y-1 text-slate-350 list-disc list-inside pl-1">
                        {activeMonth.habitsDropped.map(hName => (
                          <li key={hName} className="text-slate-400">{hName}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Habits list with completion rates */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Active Habit Consistency</h4>
                  <div className="space-y-2">
                    {activeMonth.habitsActive.map(ha => (
                      <div
                        key={ha.name}
                        className="flex justify-between items-center bg-slate-950/20 border border-slate-850/60 px-4 py-3 rounded-2xl"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">{ha.icon}</span>
                          <div>
                            <div className="text-xs font-bold text-white leading-none">{ha.name}</div>
                            <div className="text-[9px] text-slate-500 mt-1">{ha.category}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-950 rounded-full h-1.5 overflow-hidden">
                            <div
                              style={{ width: `${ha.score}%` }}
                              className={`h-full rounded-full ${
                                ha.score >= 90 ? 'bg-emerald-500' : ha.score >= 50 ? 'bg-indigo-500' : 'bg-red-500'
                              }`}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-300 w-8 text-right">{ha.score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Max Streaks this Month */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Max Streaks Reached</h4>
                  {activeMonth.streaks.length === 0 ? (
                    <div className="text-xs text-slate-500 italic">No streaks recorded.</div>
                  ) : (
                    <div className="flex gap-2 flex-wrap">
                      {activeMonth.streaks.map(st => (
                        <div
                          key={st.habitName}
                          className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs px-3 py-1 rounded-xl flex items-center gap-1.5 font-bold"
                        >
                          🔥 {st.habitName}: {st.streak} Days
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Month Reflections */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    Month Notes
                  </h4>
                  {activeMonth.notes.length === 0 ? (
                    <div className="text-xs text-slate-500 italic">No reflections recorded during this month.</div>
                  ) : (
                    <div className="space-y-2.5">
                      {activeMonth.notes.map((note, nIdx) => (
                        <div key={nIdx} className="bg-slate-950/40 p-3 border border-slate-850 rounded-xl text-xs italic text-slate-300">
                          {note}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

        </div>
      )}
    </div>
  );
}
