import Dexie, { type Table } from 'dexie';

export interface Habit {
  id?: number;
  name: string;
  icon: string;
  color: string;
  goal: number;
  unit: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  isArchived: number; // 0 or 1
  createdAt: string; // YYYY-MM-DD
  playlistTotal?: number; // Advanced playlist tracker
  playlistCompleted?: number;
}

export interface DailyLog {
  id?: string; // YYYY-MM-DD_habitId
  date: string; // YYYY-MM-DD
  habitId: number;
  progress: number;
  isCompleted: number; // 0 or 1
  valueChangedAfterMidnight?: number; // 0 or 1
  history?: { timestamp: string; amount: number }[]; // For notes/log times
  notes?: string; // Habit-specific daily notes
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt: string | null; // ISO Date String or null
  icon: string;
  requirementType: 'streak' | 'complete' | 'perfect';
  requirementValue: number;
}

export interface JournalEntry {
  date: string; // YYYY-MM-DD
  entry: string;
  mood: 'excellent' | 'good' | 'meh' | 'bad' | 'awful';
  productivityRating: number; // 1-5
}

export interface Setting {
  key: string;
  value: any;
}

class DisciplineDatabase extends Dexie {
  habits!: Table<Habit, number>;
  dailyLogs!: Table<DailyLog, string>;
  achievements!: Table<Achievement, string>;
  journal!: Table<JournalEntry, string>;
  settings!: Table<Setting, string>;

  constructor() {
    super('DisciplineDatabase');
    this.version(1).stores({
      habits: '++id, name, icon, color, goal, unit, category, difficulty, isArchived, createdAt',
      dailyLogs: 'id, date, habitId, isCompleted, [date+habitId]',
      achievements: 'id, title, unlockedAt',
      journal: 'date',
      settings: 'key',
    });
  }
}

export const db = new DisciplineDatabase();

// Initialize defaults if empty
export async function initializeDatabase() {
  const habitCount = await db.habits.count();
  if (habitCount === 0) {
    // Inject default settings
    await db.settings.bulkPut([
      { key: 'userName', value: 'Sagar' },
      { key: 'allowLateEdits', value: false },
      { key: 'theme', value: 'dark' },
      { key: 'notificationsEnabled', value: true }
    ]);

    // Inject default achievements
    await db.achievements.bulkPut([
      {
        id: 'first-step',
        title: 'First Step',
        description: 'Complete your first habit check-in',
        unlockedAt: null,
        icon: '🌱',
        requirementType: 'complete',
        requirementValue: 1
      },
      {
        id: '7-day-streak',
        title: '7 Day Streak',
        description: 'Maintain a 7-day streak on any active habit',
        unlockedAt: null,
        icon: '🔥',
        requirementType: 'streak',
        requirementValue: 7
      },
      {
        id: '30-day-warrior',
        title: '30 Day Warrior',
        description: 'Maintain a 30-day streak on any active habit',
        unlockedAt: null,
        icon: '🛡️',
        requirementType: 'streak',
        requirementValue: 30
      },
      {
        id: '100-days',
        title: '100 Days Warrior',
        description: 'Maintain a 100-day streak on any active habit',
        unlockedAt: null,
        icon: '👑',
        requirementType: 'streak',
        requirementValue: 100
      },
      {
        id: 'discipline-master',
        title: 'Discipline Master',
        description: 'Complete 100% of your habits in a single day',
        unlockedAt: null,
        icon: '⚡',
        requirementType: 'perfect',
        requirementValue: 1
      }
    ]);

    // Inject some default habits as template examples
    const todayStr = new Date().toISOString().split('T')[0];
    await db.habits.bulkAdd([
      {
        name: 'Learn JavaScript',
        icon: '💻',
        color: '#f59e0b', // amber
        goal: 2,
        unit: 'Videos',
        category: 'Learning',
        difficulty: 'medium',
        isArchived: 0,
        createdAt: todayStr,
        playlistTotal: 51,
        playlistCompleted: 32
      },
      {
        name: 'DSA Practice',
        icon: '🧠',
        color: '#3b82f6', // blue
        goal: 2,
        unit: 'Questions',
        category: 'Coding',
        difficulty: 'hard',
        isArchived: 0,
        createdAt: todayStr
      },
      {
        name: 'Gym Session',
        icon: '💪',
        color: '#ef4444', // red
        goal: 1,
        unit: 'Session',
        category: 'Fitness',
        difficulty: 'medium',
        isArchived: 0,
        createdAt: todayStr
      },
      {
        name: 'Meditation',
        icon: '🧘',
        color: '#10b981', // green
        goal: 15,
        unit: 'Minutes',
        category: 'Spiritual',
        difficulty: 'easy',
        isArchived: 0,
        createdAt: todayStr
      }
    ]);
  }
}
