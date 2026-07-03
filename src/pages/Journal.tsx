import { useState } from 'react';
import { useAppStore } from '../store';
import type { JournalEntry } from '../db';
import { getDateString } from '../utils/discipline';
import { Save, BookOpen, Sparkles } from 'lucide-react';

const MOODS: { key: JournalEntry['mood']; icon: string; label: string; color: string }[] = [
  { key: 'excellent', icon: '😄', label: 'Excellent', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { key: 'good', icon: '🙂', label: 'Good', color: 'text-teal-400 bg-teal-500/10 border-teal-500/20' },
  { key: 'meh', icon: '😐', label: 'Neutral', color: 'text-slate-400 bg-slate-500/10 border-slate-500/20' },
  { key: 'bad', icon: '😔', label: 'Bad', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { key: 'awful', icon: '😠', label: 'Awful', color: 'text-red-400 bg-red-500/10 border-red-500/20' }
];

export default function Journal() {
  const { journal, saveJournalEntry } = useAppStore();
  const todayStr = getDateString(0);

  // Check if today already has a journal entry
  const todayEntry = journal.find(j => j.date === todayStr);

  const [entry, setEntry] = useState(todayEntry?.entry || '');
  const [mood, setMood] = useState<JournalEntry['mood']>(todayEntry?.mood || 'good');
  const [rating, setRating] = useState<number>(todayEntry?.productivityRating || 4);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveJournalEntry(todayStr, entry, mood, rating);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Sort journal entries descending (newest first)
  const sortedJournal = [...journal].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Daily Journal</h2>
        <p className="text-slate-400 text-sm mt-1">Capture your thoughts, document blockers, and track how productivity correlates with mood.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reflection Writer */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass space-y-6"
        >
          <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
            <h3 className="font-bold text-white text-lg m-0">Today's Reflection</h3>
            <span className="text-xs text-slate-400">{todayStr}</span>
          </div>

          {/* Mood picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">How do you feel today?</label>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map(m => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMood(m.key)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all cursor-pointer ${
                    mood === m.key
                      ? `${m.color} ring-2 ring-indigo-500 scale-105`
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="text-2xl">{m.icon}</span>
                  <span className="text-[10px] font-bold mt-1.5 hidden md:inline">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Productivity Rating: <span className="text-indigo-400 font-extrabold">{rating} / 5</span>
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRating(val)}
                  className={`w-10 h-10 font-bold border rounded-xl transition-all cursor-pointer ${
                    rating === val
                      ? 'bg-indigo-600 border-indigo-500 text-white scale-105 shadow-md shadow-indigo-600/10'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Entry */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Reflection Notes</label>
            <textarea
              rows={6}
              required
              placeholder="What did you achieve today? Any learnings, breakthroughs, or blockers?"
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-200 rounded-2xl p-4 outline-none text-sm transition-colors"
            />
          </div>

          {/* Action button */}
          <div className="flex justify-between items-center pt-2">
            {savedSuccess ? (
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <Sparkles className="w-4 h-4 animate-bounce" /> Reflection saved successfully!
              </span>
            ) : (
              <span />
            )}
            
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl cursor-pointer transition-all shadow-lg shadow-indigo-600/10"
            >
              <Save className="w-4 h-4" /> Save Entry
            </button>
          </div>
        </form>

        {/* History Column */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-slate-400 font-semibold uppercase tracking-wider text-xs flex items-center gap-2 border-b border-slate-800/60 pb-3">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Past Reflections
            </h3>

            {sortedJournal.length === 0 ? (
              <div className="text-center text-slate-500 py-16 text-sm italic">
                No past logs written.
              </div>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {sortedJournal.map(item => {
                  const moodInfo = MOODS.find(m => m.key === item.mood);
                  return (
                    <div
                      key={item.date}
                      className="bg-slate-950/40 border border-slate-850/60 p-3 rounded-2xl space-y-2 hover:border-slate-800 transition-colors"
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-white">{item.date}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs" title={moodInfo?.label}>
                            {moodInfo?.icon}
                          </span>
                          <span className="text-slate-500">Prod: {item.productivityRating}/5</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 italic line-clamp-3">
                        "{item.entry}"
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="text-[10px] text-slate-500 text-center mt-6 pt-4 border-t border-slate-800/80">
            Self-reflections help track qualitative progress over time.
          </div>
        </div>
      </div>
    </div>
  );
}
