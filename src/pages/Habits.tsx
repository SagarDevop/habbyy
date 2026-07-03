import { useState } from 'react';
import { useAppStore } from '../store';
import type { Habit } from '../db';
import { Plus, Archive, RefreshCw, Layers, Sparkles, Trash2 } from 'lucide-react';

const CATEGORIES = ['Learning', 'Health', 'Career', 'Finance', 'Spiritual', 'Coding', 'Fitness'];
const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899'];
const ICONS = ['💻', '🧠', '💪', '🧘', '📚', '🍏', '💰', '🏃', '💧', '🚭', '🧹', '📈'];

const TEMPLATES = [
  { name: 'DSA Challenge', icon: '🧠', color: '#3b82f6', goal: 2, unit: 'Questions', category: 'Coding', difficulty: 'hard' },
  { name: 'Learn JavaScript', icon: '💻', color: '#f59e0b', goal: 2, unit: 'Videos', category: 'Learning', difficulty: 'medium', playlistTotal: 50, playlistCompleted: 0 },
  { name: 'Gym Workout', icon: '💪', color: '#ef4444', goal: 1, unit: 'Session', category: 'Fitness', difficulty: 'medium' },
  { name: 'Meditation', icon: '🧘', color: '#10b981', goal: 15, unit: 'Minutes', category: 'Spiritual', difficulty: 'easy' },
  { name: 'No Sugar', icon: '🍏', color: '#10b981', goal: 1, unit: 'Day', category: 'Health', difficulty: 'easy' },
  { name: 'Read Book', icon: '📚', color: '#a855f7', goal: 10, unit: 'Pages', category: 'Learning', difficulty: 'easy' }
];

export default function Habits() {
  const { habits, addHabit, archiveHabit, unarchiveHabit, updateHabit, deleteHabit } = useAppStore();

  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💻');
  const [color, setColor] = useState('#3b82f6');
  const [goal, setGoal] = useState(1);
  const [unit, setUnit] = useState('Session');
  const [category, setCategory] = useState('Learning');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  
  // Playlist tracking toggle
  const [isPlaylist, setIsPlaylist] = useState(false);
  const [playlistTotal, setPlaylistTotal] = useState(30);
  const [playlistCompleted, setPlaylistCompleted] = useState(0);

  const activeHabits = habits.filter(h => h.isArchived === 0);
  const archivedHabits = habits.filter(h => h.isArchived === 1);

  const handleSubmit = async (e: React.FormEvent) => {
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
      ...(isPlaylist ? { playlistTotal: Number(playlistTotal), playlistCompleted: Number(playlistCompleted) } : {})
    };

    await addHabit(habitData);
    resetForm();
  };

  const resetForm = () => {
    setName('');
    setIcon('💻');
    setColor('#3b82f6');
    setGoal(1);
    setUnit('Session');
    setCategory('Learning');
    setDifficulty('medium');
    setIsPlaylist(false);
    setPlaylistTotal(30);
    setPlaylistCompleted(0);
    setShowAddForm(false);
  };

  const applyTemplate = (tpl: typeof TEMPLATES[0]) => {
    setName(tpl.name);
    setIcon(tpl.icon);
    setColor(tpl.color);
    setGoal(tpl.goal);
    setUnit(tpl.unit);
    setCategory(tpl.category);
    setDifficulty(tpl.difficulty as any);
    if ('playlistTotal' in tpl) {
      setIsPlaylist(true);
      setPlaylistTotal(tpl.playlistTotal || 50);
      setPlaylistCompleted(0);
    } else {
      setIsPlaylist(false);
    }
    setShowAddForm(true);
  };

  const handleUpdatePlaylist = async (habit: Habit, completedVal: number) => {
    if (habit.id === undefined) return;
    const updated = {
      ...habit,
      playlistCompleted: Math.min(habit.playlistTotal || 0, Math.max(0, completedVal))
    };
    await updateHabit(updated);
  };

  const handleDeleteClick = (id: number, name: string) => {
    setDeleteConfirmId(id);
    setDeleteConfirmName(name);
  };

  const confirmDelete = async () => {
    if (deleteConfirmId !== null) {
      await deleteHabit(deleteConfirmId);
      setDeleteConfirmId(null);
      setDeleteConfirmName('');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white m-0">Habit Studio</h2>
          <p className="text-slate-400 text-sm mt-1">Design your discipline blueprint. Define rules, goals, and difficulty tags.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? 'Close Designer' : 'Design New Habit'}
        </button>
      </div>

      {/* Templates Selector */}
      {!showAddForm && (
        <div className="space-y-3">
          <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Discipline Blueprints (Templates)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {TEMPLATES.map((tpl, idx) => (
              <button
                key={idx}
                onClick={() => applyTemplate(tpl)}
                className="bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800 hover:border-indigo-500/30 text-left p-3.5 rounded-2xl transition-all cursor-pointer bg-glass flex flex-col justify-between h-28"
              >
                <span className="text-2xl">{tpl.icon}</span>
                <div>
                  <div className="text-xs font-bold text-white truncate">{tpl.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {tpl.goal} {tpl.unit}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Habit Creation Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass space-y-6">
          <h3 className="font-bold text-white text-lg m-0">Habit Blueprint Designer</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Habit Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Learn JavaScript, Practice DSA, Daily Cardio"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-3 outline-none text-sm transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Goal Target</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={goal}
                    onChange={(e) => setGoal(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-3 outline-none text-sm transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Unit Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Videos, Questions, Mins"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-3 outline-none text-sm transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-300 rounded-xl p-3 outline-none text-sm transition-colors"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-300 rounded-xl p-3 outline-none text-sm transition-colors"
                  >
                    <option value="easy">Easy (Base score)</option>
                    <option value="medium">Medium (+25% score multiplier)</option>
                    <option value="hard">Hard (+50% score multiplier)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Pick Icon</label>
                <div className="flex gap-2 flex-wrap bg-slate-950/60 p-3 rounded-2xl border border-slate-800/40">
                  {ICONS.map(i => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setIcon(i)}
                      className={`text-xl p-2 rounded-xl transition-all cursor-pointer ${
                        icon === i ? 'bg-indigo-600 scale-110' : 'hover:bg-slate-900'
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Pick Color</label>
                <div className="flex gap-2 flex-wrap bg-slate-950/60 p-3 rounded-2xl border border-slate-800/40">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                        color === c ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Advanced playlist tracking toggle */}
              <div className="bg-slate-950/40 p-4 border border-slate-800/40 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-white">Advanced Playlist Tracker</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Track remaining videos/topics countdown.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPlaylist}
                    onChange={(e) => setIsPlaylist(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-800 rounded focus:ring-indigo-500 focus:ring-offset-slate-900"
                  />
                </div>

                {isPlaylist && (
                  <div className="grid grid-cols-2 gap-4 pt-1 animate-fade-in">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400">Total Playlist Items</label>
                      <input
                        type="number"
                        min="1"
                        value={playlistTotal}
                        onChange={(e) => setPlaylistTotal(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-2.5 outline-none text-xs transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400">Completed So Far</label>
                      <input
                        type="number"
                        min="0"
                        value={playlistCompleted}
                        onChange={(e) => setPlaylistCompleted(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl p-2.5 outline-none text-xs transition-colors"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Construct Habit
            </button>
          </div>
        </form>
      )}

      {/* Active Habits Section */}
      <div className="space-y-4">
        <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          Active Blueprints ({activeHabits.length})
        </h3>
        
        {activeHabits.length === 0 ? (
          <div className="text-center text-slate-500 py-10 bg-slate-900/10 border border-slate-850/60 rounded-3xl bg-glass">
            No active habits designed. Click "Design New Habit" above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeHabits.map(habit => {
              // Estimate playlist completion day countdown
              const isPl = habit.playlistTotal !== undefined && habit.playlistCompleted !== undefined;
              const remaining = isPl ? (habit.playlistTotal! - habit.playlistCompleted!) : 0;
              const estDays = (isPl && habit.goal > 0) ? Math.ceil(remaining / habit.goal) : 0;

              return (
                <div
                  key={habit.id}
                  style={{ borderLeftColor: habit.color }}
                  className="bg-slate-900/40 border border-slate-800 border-l-4 rounded-2xl p-5 flex flex-col justify-between bg-glass"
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
                        <h4 className="font-bold text-white leading-none mt-0.5">{habit.name}</h4>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          Goal: {habit.goal} {habit.unit} | Category: {habit.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => archiveHabit(habit.id!)}
                        className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer"
                        title="Archive Habit"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(habit.id!, habit.name)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer"
                        title="Delete Habit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Playlist Tracker Detail Panel */}
                  {isPl && (
                    <div className="mt-4 pt-3 border-t border-slate-800/40 space-y-2">
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                        <span>Countdown Goal: {habit.playlistCompleted} / {habit.playlistTotal} {habit.unit}</span>
                        <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full">
                          Est. finish: {estDays} Days
                        </span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-900">
                        <div
                          style={{
                            width: `${Math.round(((habit.playlistCompleted || 0) / (habit.playlistTotal || 1)) * 100)}%`,
                            backgroundColor: habit.color
                          }}
                          className="h-full rounded-full"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between gap-2 pt-1.5">
                        <span className="text-[10px] text-slate-500">Quick adjust completed count:</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleUpdatePlaylist(habit, (habit.playlistCompleted || 0) - 1)}
                            className="w-5 h-5 flex items-center justify-center bg-slate-950 text-[10px] border border-slate-850 hover:bg-slate-800 rounded font-black text-slate-400 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-xs font-bold text-white">{habit.playlistCompleted}</span>
                          <button
                            onClick={() => handleUpdatePlaylist(habit, (habit.playlistCompleted || 0) + 1)}
                            className="w-5 h-5 flex items-center justify-center bg-slate-950 text-[10px] border border-slate-850 hover:bg-slate-800 rounded font-black text-slate-400 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Archived Habits Section */}
      {archivedHabits.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-slate-500 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
            <Archive className="w-3.5 h-3.5" />
            Archived Blueprints ({archivedHabits.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 opacity-60 hover:opacity-100 transition-opacity">
            {archivedHabits.map(habit => (
              <div
                key={habit.id}
                className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-4 flex justify-between items-center bg-glass"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{habit.icon}</span>
                  <div>
                    <div className="text-xs font-bold text-slate-400">{habit.name}</div>
                    <div className="text-[9px] text-slate-500">{habit.category}</div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => unarchiveHabit(habit.id!)}
                    className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer"
                    title="Restore Habit"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(habit.id!, habit.name)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-800/80 rounded-lg transition-colors cursor-pointer"
                    title="Delete Habit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              Delete Habit Blueprint?
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-white">"{deleteConfirmName}"</strong>? 
              This action is irreversible and will erase all daily logs and streak progress associated with it.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setDeleteConfirmId(null);
                  setDeleteConfirmName('');
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Delete Habit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
