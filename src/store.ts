import { create } from 'zustand';
import { db, initializeDatabase } from './db';
import type { Habit, DailyLog, Achievement, JournalEntry } from './db';
import { getDateString, calculateHabitStreaks } from './utils/discipline';

interface AppState {
  loading: boolean;
  habits: Habit[];
  dailyLogs: DailyLog[];
  achievements: Achievement[];
  journal: JournalEntry[];
  settings: {
    userName: string;
    allowLateEdits: boolean;
    theme: 'dark' | 'light';
    notificationsEnabled: boolean;
    [key: string]: any;
  };
  activeTab: string;
  selectedDate: string; // for Calendar view detail pane
  recoverySuggestion: { yesterdayLog: DailyLog; habit: Habit; suggestedGoal: number } | null;
  pomodoroActive: { habitId: number; secondsLeft: number; isRunning: boolean; originalTime: number } | null;

  // Actions
  init: () => Promise<void>;
  fetchData: () => Promise<void>;
  addHabit: (habit: Omit<Habit, 'createdAt' | 'isArchived'>) => Promise<void>;
  updateHabit: (habit: Habit) => Promise<void>;
  archiveHabit: (id: number) => Promise<void>;
  unarchiveHabit: (id: number) => Promise<void>;
  deleteHabit: (id: number) => Promise<void>;
  logHabitProgress: (date: string, habitId: number, amount: number, note?: string) => Promise<boolean>;
  saveJournalEntry: (date: string, entry: string, mood: JournalEntry['mood'], rating: number) => Promise<void>;
  updateSetting: (key: string, value: any) => Promise<void>;
  setActiveTab: (tab: string) => void;
  setSelectedDate: (date: string) => void;
  checkRecoverySuggestion: () => Promise<void>;
  acceptRecovery: () => Promise<void>;
  dismissRecovery: () => void;
  checkAndUnlockAchievements: () => Promise<void>;
  
  // Pomodoro
  startPomodoro: (habitId: number, minutes: number) => void;
  stopPomodoro: () => void;
  tickPomodoro: () => void;
  
  // Database backup/restore
  exportData: () => Promise<string>;
  importData: (jsonStr: string) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => ({
  loading: true,
  habits: [],
  dailyLogs: [],
  achievements: [],
  journal: [],
  settings: {
    userName: 'Sagar',
    allowLateEdits: false,
    theme: 'dark',
    notificationsEnabled: true,
  },
  activeTab: 'dashboard',
  selectedDate: getDateString(0),
  recoverySuggestion: null,
  pomodoroActive: null,

  init: async () => {
    set({ loading: true });
    await initializeDatabase();
    await get().fetchData();
    await get().checkRecoverySuggestion();
    set({ loading: false });
  },

  fetchData: async () => {
    const habits = await db.habits.toArray();
    const dailyLogs = await db.dailyLogs.toArray();
    const achievements = await db.achievements.toArray();
    const journal = await db.journal.toArray();
    const rawSettings = await db.settings.toArray();

    const settingsObj = get().settings;
    rawSettings.forEach(s => {
      settingsObj[s.key] = s.value;
    });

    set({
      habits,
      dailyLogs,
      achievements,
      journal,
      settings: { ...settingsObj },
    });
  },

  addHabit: async (habitData) => {
    const todayStr = getDateString(0);
    const newHabit: Habit = {
      ...habitData,
      isArchived: 0,
      createdAt: todayStr,
    };
    await db.habits.add(newHabit);
    await get().fetchData();
  },

  updateHabit: async (habit) => {
    if (habit.id === undefined) return;
    await db.habits.put(habit);
    await get().fetchData();
  },

  archiveHabit: async (id) => {
    await db.habits.update(id, { isArchived: 1 });
    await get().fetchData();
  },

  unarchiveHabit: async (id) => {
    await db.habits.update(id, { isArchived: 0 });
    await get().fetchData();
  },

  deleteHabit: async (id) => {
    await db.habits.delete(id);
    await db.dailyLogs.where('habitId').equals(id).delete();
    await get().fetchData();
  },

  logHabitProgress: async (date, habitId, amount, note) => {
    // 1. Midnight check rule
    const todayStr = getDateString(0);
    const isPastDay = date < todayStr;
    const allowLateEdits = get().settings.allowLateEdits;

    if (isPastDay && !allowLateEdits) {
      // Return false to signify update blocked
      return false;
    }

    const habit = get().habits.find(h => h.id === habitId);
    if (!habit) return false;

    const logId = `${date}_${habitId}`;
    let log = await db.dailyLogs.get(logId);

    if (!log) {
      log = {
        id: logId,
        date,
        habitId,
        progress: 0,
        isCompleted: 0,
        valueChangedAfterMidnight: isPastDay ? 1 : 0,
        notes: note || '',
      };
    }

    log.progress = Math.max(0, log.progress + amount);
    // Support custom goal modifier if present
    const goalTarget = habit.goal; // Check if custom target exists or just default habit.goal
    log.isCompleted = log.progress >= goalTarget ? 1 : 0;
    if (note !== undefined) {
      log.notes = note;
    }

    await db.dailyLogs.put(log);
    await get().fetchData();

    // Check achievement unlocks
    await get().checkAndUnlockAchievements();
    return true;
  },

  saveJournalEntry: async (date, entry, mood, rating) => {
    const journalEntry: JournalEntry = {
      date,
      entry,
      mood,
      productivityRating: rating,
    };
    await db.journal.put(journalEntry);
    await get().fetchData();
  },

  updateSetting: async (key, value) => {
    await db.settings.put({ key, value });
    set(state => ({
      settings: {
        ...state.settings,
        [key]: value,
      },
    }));
    // Trigger theme class update
    if (key === 'theme') {
      if (value === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedDate: (date) => set({ selectedDate: date }),

  checkRecoverySuggestion: async () => {
    const yesterdayStr = getDateString(-1);
    const todayStr = getDateString(0);
    const activeHabits = get().habits.filter(h => h.isArchived === 0);

    for (const habit of activeHabits) {
      // Check if habit existed yesterday
      if (habit.createdAt > yesterdayStr) continue;

      const yesterdayLogId = `${yesterdayStr}_${habit.id!}`;
      const yesterdayLog = await db.dailyLogs.get(yesterdayLogId);

      // Missed means either no log existed or progress < goal
      const missed = !yesterdayLog || yesterdayLog.isCompleted === 0;

      if (missed) {
        // Check if today already has progress or already completed recovery.
        // We suggest: do normal goal + yesterday's remaining goal today.
        const yesterdayProgress = yesterdayLog ? yesterdayLog.progress : 0;
        const remaining = Math.max(0, habit.goal - yesterdayProgress);
        
        if (remaining > 0) {
          // Check if user already accepted recovery for today
          const todayLogId = `${todayStr}_${habit.id!}`;
          const todayLog = await db.dailyLogs.get(todayLogId);

          // If today's log hasn't been recovered or boosted yet, prompt:
          if (!todayLog || !todayLog.valueChangedAfterMidnight) {
            set({
              recoverySuggestion: {
                yesterdayLog: yesterdayLog || { date: yesterdayStr, habitId: habit.id!, progress: 0, isCompleted: 0 },
                habit,
                suggestedGoal: habit.goal + remaining
              }
            });
            break; // show one suggestion at a time
          }
        }
      }
    }
  },

  acceptRecovery: async () => {
    const suggestion = get().recoverySuggestion;
    if (!suggestion) return;

    const todayStr = getDateString(0);
    const habitId = suggestion.habit.id!;
    const logId = `${todayStr}_${habitId}`;
    
    // We adjust today's progress target or goal. We can save a customized log target
    let log = await db.dailyLogs.get(logId);
    if (!log) {
      log = {
        id: logId,
        date: todayStr,
        habitId,
        progress: 0,
        isCompleted: 0,
        notes: `Missed recovery from ${suggestion.yesterdayLog.date}`
      };
    }
    
    // We update the habit's playlist target or store it.
    // For simplicity, we double the goal target by saving it in our journal or note
    // and log.progress target is compared dynamically.
    // Let's modify the habit goal for today or store a custom recovery goal in db or log.
    // Since log has `notes`, let's also tag it so the UI knows the goal is boosted
    log.notes = `${log.notes || ''} [RECOVERY_GOAL:${suggestion.suggestedGoal}]`;
    
    await db.dailyLogs.put(log);
    set({ recoverySuggestion: null });
    await get().fetchData();
  },

  dismissRecovery: () => {
    set({ recoverySuggestion: null });
  },

  // Pomodoro timer logic
  startPomodoro: (habitId, minutes) => {
    set({
      pomodoroActive: {
        habitId,
        secondsLeft: minutes * 60,
        isRunning: true,
        originalTime: minutes
      }
    });
  },

  stopPomodoro: () => {
    set({ pomodoroActive: null });
  },

  tickPomodoro: async () => {
    const pomodoro = get().pomodoroActive;
    if (!pomodoro || !pomodoro.isRunning) return;

    if (pomodoro.secondsLeft <= 1) {
      // Completed! Log it.
      const habit = get().habits.find(h => h.id === pomodoro.habitId);
      if (habit) {
        // Complete or increment 1 session/unit
        const todayStr = getDateString(0);
        await get().logHabitProgress(todayStr, habit.id!, 1, `Completed Pomodoro: ${pomodoro.originalTime} min`);
        
        // Show browser Web Notification if enabled & supported
        if (get().settings.notificationsEnabled && Notification.permission === 'granted') {
          new Notification('Pomodoro Finished!', {
            body: `You completed a session for "${habit.name}"! +1 logged.`,
            icon: '/icon-192.png'
          });
        }
      }
      set({ pomodoroActive: null });
    } else {
      set(state => ({
        pomodoroActive: state.pomodoroActive ? {
          ...state.pomodoroActive,
          secondsLeft: state.pomodoroActive.secondsLeft - 1
        } : null
      }));
    }
  },

  checkAndUnlockAchievements: async () => {
    const activeHabits = get().habits.filter(h => h.isArchived === 0);
    const logs = get().dailyLogs;
    const achievements = get().achievements;
    const todayStr = getDateString(0);

    let updated = false;

    // 1. First step check-in (Complete your first habit check-in)
    const firstStep = achievements.find(a => a.id === 'first-step');
    if (firstStep && !firstStep.unlockedAt) {
      const totalCompletions = logs.filter(l => l.isCompleted === 1).length;
      if (totalCompletions >= 1) {
        await db.achievements.update('first-step', { unlockedAt: new Date().toISOString() });
        updated = true;
      }
    }

    // 2. Streaks (7-day, 30-day, 100-day)
    let maxStreak = 0;
    activeHabits.forEach(h => {
      const streakInfo = calculateHabitStreaks(h, logs, todayStr);
      if (streakInfo.currentStreak > maxStreak) {
        maxStreak = streakInfo.currentStreak;
      }
    });

    const checkStreakAchievement = async (id: string, reqDays: number) => {
      const ach = achievements.find(a => a.id === id);
      if (ach && !ach.unlockedAt && maxStreak >= reqDays) {
        await db.achievements.update(id, { unlockedAt: new Date().toISOString() });
        updated = true;
      }
    };

    await checkStreakAchievement('7-day-streak', 7);
    await checkStreakAchievement('30-day-warrior', 30);
    await checkStreakAchievement('100-days', 100);

    // 3. Discipline Master (100% completed today)
    const disciplineMaster = achievements.find(a => a.id === 'discipline-master');
    if (disciplineMaster && !disciplineMaster.unlockedAt) {
      const eligibleHabits = activeHabits.filter(h => h.createdAt <= todayStr);
      if (eligibleHabits.length > 0) {
        let completedToday = 0;
        eligibleHabits.forEach(h => {
          const log = logs.find(l => l.date === todayStr && l.habitId === h.id);
          if (log && log.isCompleted === 1) {
            completedToday++;
          }
        });
        if (completedToday === eligibleHabits.length) {
          await db.achievements.update('discipline-master', { unlockedAt: new Date().toISOString() });
          updated = true;
        }
      }
    }

    if (updated) {
      await get().fetchData();
    }
  },

  exportData: async () => {
    const habits = await db.habits.toArray();
    const dailyLogs = await db.dailyLogs.toArray();
    const achievements = await db.achievements.toArray();
    const journal = await db.journal.toArray();
    const settings = await db.settings.toArray();

    return JSON.stringify({ habits, dailyLogs, achievements, journal, settings }, null, 2);
  },

  importData: async (jsonStr) => {
    try {
      const data = JSON.parse(jsonStr);
      if (!data.habits || !data.dailyLogs || !data.achievements || !data.journal || !data.settings) {
        return false;
      }

      await db.transaction('rw', [db.habits, db.dailyLogs, db.achievements, db.journal, db.settings], async () => {
        await db.habits.clear();
        await db.dailyLogs.clear();
        await db.achievements.clear();
        await db.journal.clear();
        await db.settings.clear();

        await db.habits.bulkAdd(data.habits);
        await db.dailyLogs.bulkAdd(data.dailyLogs);
        await db.achievements.bulkAdd(data.achievements);
        await db.journal.bulkAdd(data.journal);
        await db.settings.bulkAdd(data.settings);
      });

      await get().fetchData();
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }
}));
