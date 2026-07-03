import { useState } from 'react';
import { useAppStore } from '../store';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Plus, 
  Trash2, 
  Flame, 
  Info,
  Archive,
  Award,
  Sparkles
} from 'lucide-react';
import type { Habit } from '../db';

const CATEGORIES = ['Learning', 'Health', 'Career', 'Finance', 'Spiritual', 'Coding', 'Fitness'];
const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899'];
const ICONS = ['💻', '🧠', '💪', '🧘', '📚', '🍏', '💰', '🏃', '💧', '🚭', '🧹', '📈'];

export default function OnboardingGuide() {
  const { habits, addHabit, updateSetting, settings } = useAppStore();
  const [step, setStep] = useState(0);
  
  // Habit Form State for step 1
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💻');
  const [color, setColor] = useState('#3b82f6');
  const [goal, setGoal] = useState(1);
  const [unit, setUnit] = useState('Hours');
  const [category, setCategory] = useState('Coding');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [successMsg, setSuccessMsg] = useState('');

  // Simulation State for Step 2
  const [simProgress, setSimProgress] = useState(0);
  
  // Simulation State for Step 3
  const [mockHabits, setMockHabits] = useState([
    { id: 101, name: 'Drink Water', icon: '💧', color: '#06b6d4', goal: 8, unit: 'Glasses', visible: true },
    { id: 102, name: 'Social Media Limit', icon: '🚭', color: '#ef4444', goal: 1, unit: 'Hour', visible: true }
  ]);

  const activeHabits = habits.filter(h => h.isArchived === 0);

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const habitData: Omit<Habit, 'createdAt' | 'isArchived'> = {
      name,
      icon,
      color,
      goal: Number(goal),
      unit,
      category,
      difficulty,
    };

    await addHabit(habitData);
    setSuccessMsg(`"${name}" constructed successfully!`);
    
    // Reset inputs but keep open for more creations
    setName('');
    setGoal(1);
    
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  const handleCompleteOnboarding = async () => {
    await updateSetting('hasSeenOnboarding', true);
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  return (
    <div className="fixed inset-0 bg-[#030712]/95 backdrop-blur-md z-50 overflow-y-auto flex items-center justify-center p-4 md:p-8 select-none">
      <div className="w-full max-w-3xl bg-slate-900/60 border border-slate-800 rounded-[32px] overflow-hidden shadow-2xl bg-glass flex flex-col min-h-[550px] transition-all duration-300">
        
        {/* Onboarding Header */}
        <div className="bg-slate-950/40 p-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-lg font-black text-white shadow-md shadow-indigo-600/20">
              D
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-tight">Discipline Setup Wizard</h2>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Step {step + 1} of 5</span>
            </div>
          </div>

          {/* Stepper Progress Indicator */}
          <div className="flex gap-1.5">
            {[0, 1, 2, 3, 4].map(idx => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === idx ? 'w-6 bg-indigo-500' : 'w-2 bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content Viewport */}
        <div className="flex-grow p-6 md:p-8 flex flex-col justify-center">
          
          {/* STEP 0: Welcome */}
          {step === 0 && (
            <div className="space-y-6 text-center max-w-xl mx-auto py-4 animate-fade-in">
              <div className="w-20 h-20 bg-indigo-600/10 border border-indigo-500/20 rounded-3xl flex items-center justify-center text-4xl mx-auto shadow-inner animate-pulse-soft">
                🚀
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                  Welcome to the Grind, {settings.userName || 'Sagar'}!
                </h1>
                <p className="text-slate-400 text-sm md:text-base leading-relaxed">
                  We've cleared out all pre-made habits. No default templates, no clutter. Starting today, you build your own blueprint from absolute scratch.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left pt-2">
                <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl flex gap-3 items-start bg-glass">
                  <Flame className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Discipline Score™</h4>
                    <p className="text-[10.5px] text-slate-400 mt-1 leading-snug">
                      Your daily consistency maps to a score from 0% to 100%. Stay consistent to maintain your status.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl flex gap-3 items-start bg-glass">
                  <Award className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Unforgiving Streaks</h4>
                    <p className="text-[10.5px] text-slate-400 mt-1 leading-snug">
                      If you miss a day, the app suggests a Recovery Goal tomorrow to save your streak. Otherwise, it resets.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Define First Habit */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div className="text-center max-w-lg mx-auto">
                <h3 className="text-xl font-bold text-white">1. Design Your First Habit Blueprint</h3>
                <p className="text-slate-400 text-xs mt-1">
                  Let's launch your first active challenge. Define the metrics below to construct it.
                </p>
              </div>

              <form onSubmit={handleCreateHabit} className="bg-slate-950/40 p-5 rounded-2xl border border-slate-855 bg-glass space-y-4">
                {successMsg && (
                  <div className="bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-bounce">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Habit Name</label>
                      <input 
                        type="text"
                        required
                        placeholder="e.g. Learn JavaScript, Gym session, Read 10 pages"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-2.5 outline-none text-xs transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Daily Goal</label>
                        <input 
                          type="number"
                          min="1"
                          required
                          value={goal}
                          onChange={(e) => setGoal(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-2.5 outline-none text-xs transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Unit</label>
                        <input 
                          type="text"
                          required
                          placeholder="Hours, Pages, Liters"
                          value={unit}
                          onChange={(e) => setUnit(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-2.5 outline-none text-xs transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-300 rounded-xl p-2.5 outline-none text-xs transition-colors"
                        >
                          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Difficulty</label>
                        <select
                          value={difficulty}
                          onChange={(e) => setDifficulty(e.target.value as any)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 text-slate-300 rounded-xl p-2.5 outline-none text-xs transition-colors"
                        >
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 flex flex-col justify-between">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Select Icon</label>
                      <div className="grid grid-cols-6 gap-1 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        {ICONS.map(i => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setIcon(i)}
                            className={`p-1.5 rounded-lg text-lg transition-all cursor-pointer ${
                              icon === i ? 'bg-indigo-600 scale-110' : 'hover:bg-slate-805'
                            }`}
                          >
                            {i}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Select Theme Color</label>
                      <div className="flex gap-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        {COLORS.map(c => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            style={{ backgroundColor: c }}
                            className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                              color === c ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Construct & Add Habit
                    </button>
                  </div>
                </div>
              </form>

              {activeHabits.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Blueprints Constructed ({activeHabits.length})</div>
                  <div className="flex gap-2 flex-wrap max-h-[100px] overflow-y-auto">
                    {activeHabits.map(h => (
                      <span 
                        key={h.id} 
                        style={{ borderLeftColor: h.color }} 
                        className="bg-slate-950/80 border border-slate-850 border-l-4 rounded-xl px-3 py-1.5 text-xs text-white flex items-center gap-2"
                      >
                        <span>{h.icon}</span>
                        <span className="font-bold text-slate-200">{h.name}</span>
                        <span className="text-[10px] text-slate-400">({h.goal} {h.unit})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Grinding & Tracking (Simulation) */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in max-w-xl mx-auto">
              <div className="text-center">
                <h3 className="text-xl font-bold text-white">2. Grinding & Daily Check-in</h3>
                <p className="text-slate-400 text-xs mt-1">
                  Once your habits are set, go to the <strong className="text-indigo-400">Daily Check-in</strong> tab. Log your updates daily to trigger your Discipline Score.
                </p>
              </div>

              <div className="bg-slate-950/40 p-5 border border-slate-850 rounded-2xl space-y-4 bg-glass">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Live Sim: Try Checking Off a Habit</div>
                
                {/* Mock Habit Card */}
                <div className="border border-slate-800 border-l-4 border-l-emerald-400 bg-slate-900/60 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-lg">
                        🧠
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          Practice DSA
                          {simProgress >= 2 && (
                            <span className="bg-emerald-500/20 text-emerald-400 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">
                              ✓ Completed
                            </span>
                          )}
                        </h4>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Goal: 2 Questions</span>
                      </div>
                    </div>
                    <span className="bg-red-500/10 text-red-400 text-[8px] font-bold uppercase px-2 py-0.5 rounded-full border border-red-500/20">Hard</span>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                      <span>Progress: {simProgress >= 2 ? '100%' : simProgress === 1 ? '50%' : '0%'}</span>
                      <span>{simProgress} / 2 Questions</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-850">
                      <div 
                        style={{ width: `${Math.min(100, (simProgress / 2) * 100)}%` }} 
                        className={`h-full rounded-full transition-all duration-300 ${simProgress >= 2 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      />
                    </div>
                  </div>

                  {/* Simulation Controllers */}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-800/40">
                    <span className="text-[9px] text-slate-500 italic">Click simulator buttons on the right:</span>
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => setSimProgress(prev => Math.max(0, prev - 1))}
                        className="px-2 py-1 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg text-[10px] font-black cursor-pointer"
                      >
                        -
                      </button>
                      <button 
                        onClick={() => setSimProgress(prev => Math.min(2, prev + 1))}
                        className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-300 hover:text-white rounded-lg text-[10px] font-bold cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-2.5 h-2.5" /> 1
                      </button>
                      <button 
                        onClick={() => setSimProgress(2)}
                        disabled={simProgress >= 2}
                        className={`px-3 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                          simProgress >= 2 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3.5 border border-slate-850 rounded-xl flex gap-2.5 items-start">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-[10.5px] text-slate-400 leading-normal">
                    Completing habits raises your daily score. If all active habits are completed, you unlock the <strong className="text-white">Discipline Master</strong> achievement! Log notes or run focus Pomodoros directly from the cards.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Add & Delete Habits (Habit Studio Simulation) */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in max-w-xl mx-auto">
              <div className="text-center">
                <h3 className="text-xl font-bold text-white">3. Adding & Deleting Habits</h3>
                <p className="text-slate-400 text-xs mt-1">
                  You are never locked in. Go to <strong className="text-indigo-400">Habit Studio</strong> to expand or clean up your blueprints anytime.
                </p>
              </div>

              <div className="bg-slate-950/40 p-5 border border-slate-850 rounded-2xl space-y-4 bg-glass">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sim: Manage Mock Blueprints</span>
                  <button 
                    onClick={() => {
                      setMockHabits(mockHabits.map(h => ({ ...h, visible: true })));
                    }}
                    className="text-[9px] text-indigo-400 hover:underline cursor-pointer"
                  >
                    Reset Simulation
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {mockHabits.map(mh => mh.visible && (
                    <div 
                      key={mh.id} 
                      style={{ borderLeftColor: mh.color }}
                      className="bg-slate-900/60 border border-slate-800 border-l-4 rounded-xl p-3.5 flex justify-between items-center transition-all animate-fade-in"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{mh.icon}</span>
                        <div>
                          <h5 className="text-xs font-bold text-white">{mh.name}</h5>
                          <span className="text-[9px] text-slate-400">{mh.goal} {mh.unit}</span>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <button 
                          type="button"
                          onClick={() => {
                            alert(`Mock Archive: "${mh.name}" archived! It hides from check-in but retains statistics.`);
                          }}
                          className="p-1 text-slate-400 hover:text-amber-500 hover:bg-slate-850 rounded cursor-pointer transition-colors"
                          title="Archive"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          type="button"
                          onClick={() => {
                            setMockHabits(mockHabits.map(h => h.id === mh.id ? { ...h, visible: false } : h));
                          }}
                          className="p-1 text-slate-400 hover:text-red-500 hover:bg-slate-850 rounded cursor-pointer transition-colors"
                          title="Delete Permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {mockHabits.filter(h => h.visible).length === 0 && (
                    <div className="col-span-2 text-center py-6 text-[10px] text-slate-500 italic">
                      All mock habits deleted. Use the trash 🗑️ button in Habit Studio to clean up your dashboard later!
                    </div>
                  )}
                </div>

                <div className="bg-slate-950/60 p-3.5 border border-slate-855 rounded-xl flex gap-2.5 items-start">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-[10.5px] text-slate-400 leading-normal">
                    <strong>Warning:</strong> Deleting a habit permanently destroys its configuration and cleans up all its check-in history. Archiving preserves streaks and data but takes it off today's dashboard.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Ready to Start! */}
          {step === 4 && (
            <div className="space-y-6 text-center max-w-xl mx-auto py-4 animate-fade-in">
              <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-3xl flex items-center justify-center text-4xl mx-auto animate-bounce">
                ⚔️
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold text-white">System Activated. Grind On.</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Your profile is configured. You have created {activeHabits.length} start habit(s). Remember: consistency is the only currency. Let's make today count.
                </p>
              </div>

              <div className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl max-w-md mx-auto text-left flex items-start gap-3 bg-glass">
                <Sparkles className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-white">First step check-in</h4>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                    Go log your progress under <strong>Daily Check-in</strong> immediately to score your first percentage points and unlock your first achievement!
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Wizard Navigation Footer */}
        <div className="bg-slate-950/40 p-6 border-t border-slate-800/80 flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={step === 0}
            className={`flex items-center gap-1.5 px-4 py-2 border border-slate-800 hover:border-slate-705 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer select-none ${
              step === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-900'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {step < 4 ? (
            <button
              onClick={nextStep}
              disabled={step === 1 && activeHabits.length === 0}
              className={`flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 disabled:border disabled:border-slate-800 disabled:text-slate-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer select-none ${
                step === 1 && activeHabits.length === 0 ? 'opacity-55 cursor-not-allowed' : ''
              }`}
            >
              Next {step === 1 && activeHabits.length === 0 ? '(Create 1 habit first)' : ''} <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCompleteOnboarding}
              className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer select-none shadow-lg shadow-emerald-600/10"
            >
              Start Grind 🚀
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
