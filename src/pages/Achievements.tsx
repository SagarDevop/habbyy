import { useAppStore } from '../store';
import { Lock, CheckCircle2 } from 'lucide-react';

export default function Achievements() {
  const { achievements } = useAppStore();

  const unlocked = achievements.filter(a => a.unlockedAt !== null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Achievements & Badges</h2>
        <p className="text-slate-400 text-sm mt-1">Unlock badges by staying consistent. Gamify your discipline structure.</p>
      </div>

      {/* Overview Stats */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex items-center justify-between gap-6">
        <div>
          <h3 className="text-white font-bold text-lg m-0">Badges Progress</h3>
          <p className="text-slate-400 text-xs mt-1">Unlock all rewards by maintaining high scores.</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black text-indigo-400">
            {unlocked.length} <span className="text-sm font-semibold text-slate-500">/ {achievements.length}</span>
          </span>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mt-1">Unlocked</div>
        </div>
      </div>

      {/* Achievements Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {achievements.map(ach => {
          const isUnlocked = ach.unlockedAt !== null;
          return (
            <div
              key={ach.id}
              className={`bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex items-start gap-4 bg-glass transition-all duration-300 ${
                isUnlocked ? 'border-indigo-500/30 bg-indigo-500/5' : 'opacity-60'
              }`}
            >
              <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-3xl border ${
                isUnlocked
                  ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
                  : 'bg-slate-950 border-slate-900 text-slate-600'
              }`}>
                {isUnlocked ? ach.icon : <Lock className="w-6 h-6 text-slate-700" />}
              </div>

              <div className="space-y-1.5 flex-grow">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-white text-sm">{ach.title}</h4>
                  {isUnlocked && (
                    <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase">
                      <CheckCircle2 className="w-3 h-3" /> Unlocked
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-xs">{ach.description}</p>
                {isUnlocked && (
                  <div className="text-[9px] text-slate-500 pt-1">
                    Unlocked on: {new Date(ach.unlockedAt!).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
