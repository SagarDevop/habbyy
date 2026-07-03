import type { Habit, DailyLog, JournalEntry } from '../db';

// Helper to get date string for any offset from today
export function getDateString(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

// Get array of dates between start and end (inclusive)
export function getDatesInRange(startStr: string, endStr: string): string[] {
  const dates: string[] = [];
  const start = new Date(startStr);
  const end = new Date(endStr);
  const current = new Date(start);
  
  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

// Calculate streaks for a single habit
export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  completedCount: number;
  missedCount: number;
  totalDays: number;
}

export function calculateHabitStreaks(
  habit: Habit,
  logs: DailyLog[],
  todayStr: string = getDateString(0)
): StreakInfo {
  const createdDate = habit.createdAt;
  if (createdDate > todayStr) {
    return { currentStreak: 0, longestStreak: 0, completionRate: 0, completedCount: 0, missedCount: 0, totalDays: 0 };
  }

  // Create set of completed dates for quick lookup
  const completedDates = new Set<string>();
  const habitLogs = logs.filter(l => l.habitId === habit.id);
  
  habitLogs.forEach(l => {
    if (l.isCompleted === 1) {
      completedDates.add(l.date);
    }
  });

  const rangeDates = getDatesInRange(createdDate, todayStr);
  let currentStreak = 0;
  let longestStreak = 0;
  let runningStreak = 0;
  let completedCount = 0;
  let missedCount = 0;

  // Track longest streak
  for (const date of rangeDates) {
    if (completedDates.has(date)) {
      runningStreak++;
      completedCount++;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    } else {
      if (date !== todayStr) {
        missedCount++;
      }
      runningStreak = 0;
    }
  }

  // Calculate current streak
  // If today is completed, current streak includes today
  // If today is not completed, current streak includes up to yesterday (as they can still complete it today)
  let checkDate = new Date(todayStr);
  const todayCompleted = completedDates.has(todayStr);
  
  if (todayCompleted) {
    currentStreak = 0;
    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (dStr < createdDate) break;
      if (completedDates.has(dStr)) {
        currentStreak++;
      } else {
        break;
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }
  } else {
    // Check starting from yesterday
    const yesterday = new Date(todayStr);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (yesterdayStr >= createdDate && completedDates.has(yesterdayStr)) {
      currentStreak = 0;
      checkDate = yesterday;
      while (true) {
        const dStr = checkDate.toISOString().split('T')[0];
        if (dStr < createdDate) break;
        if (completedDates.has(dStr)) {
          currentStreak++;
        } else {
          break;
        }
        checkDate.setDate(checkDate.getDate() - 1);
      }
    } else {
      currentStreak = 0;
    }
  }

  const totalDays = rangeDates.length;
  const completionRate = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  return {
    currentStreak,
    longestStreak,
    completionRate,
    completedCount,
    missedCount,
    totalDays
  };
}

// Discipline Score calculations
export interface DisciplineStats {
  todayScore: number;
  weeklyScore: number;
  monthlyScore: number;
  scoreDescription: string;
}

export function calculateDisciplineStats(
  habits: Habit[],
  logs: DailyLog[],
  todayStr: string = getDateString(0)
): DisciplineStats {
  const activeHabits = habits.filter(h => h.isArchived === 0);
  if (activeHabits.length === 0) {
    return { todayScore: 100, weeklyScore: 100, monthlyScore: 100, scoreDescription: 'No Active Habits' };
  }

  // Helper to calculate score for a specific date
  const getScoreForDate = (dateStr: string): number | null => {
    // Only calculate for habits that were created on or before this date
    const eligibleHabits = activeHabits.filter(h => h.createdAt <= dateStr);
    if (eligibleHabits.length === 0) return null;

    let completedCount = 0;
    eligibleHabits.forEach(h => {
      const log = logs.find(l => l.date === dateStr && l.habitId === h.id);
      if (log && log.isCompleted === 1) {
        completedCount++;
      }
    });

    return (completedCount / eligibleHabits.length) * 100;
  };

  // Today's score
  const todayRaw = getScoreForDate(todayStr);
  const todayScore = todayRaw !== null ? Math.round(todayRaw) : 0;

  // Weekly score (last 7 days average, excluding days before any habits existed)
  let weeklySum = 0;
  let weeklyDays = 0;
  for (let i = 0; i < 7; i++) {
    const dStr = getDateString(-i);
    const score = getScoreForDate(dStr);
    if (score !== null) {
      weeklySum += score;
      weeklyDays++;
    }
  }
  const weeklyScore = weeklyDays > 0 ? Math.round(weeklySum / weeklyDays) : 0;

  // Monthly score (last 30 days average)
  let monthlySum = 0;
  let monthlyDays = 0;
  for (let i = 0; i < 30; i++) {
    const dStr = getDateString(-i);
    const score = getScoreForDate(dStr);
    if (score !== null) {
      monthlySum += score;
      monthlyDays++;
    }
  }
  const monthlyScore = monthlyDays > 0 ? Math.round(monthlySum / monthlyDays) : 0;

  // Score description text
  let scoreDescription = 'Needs Work';
  if (todayScore >= 95) scoreDescription = 'Excellent';
  else if (todayScore >= 85) scoreDescription = 'Great consistency';
  else if (todayScore >= 70) scoreDescription = 'On Track';
  else if (todayScore >= 50) scoreDescription = 'Building Habits';
  
  return {
    todayScore,
    weeklyScore,
    monthlyScore,
    scoreDescription
  };
}

// Calculate the weekly analytics
export interface WeeklyAnalytics {
  dailyScores: { name: string; score: number; completed: number; total: number }[];
  completionRate: number;
  bestDay: string;
  worstDay: string;
  averageStreak: number;
  missedHabitsCount: number;
}

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function calculateWeeklyAnalytics(
  habits: Habit[],
  logs: DailyLog[],
  todayStr: string = getDateString(0)
): WeeklyAnalytics {
  const activeHabits = habits.filter(h => h.isArchived === 0);
  
  // 1. Daily scores for last 7 days (Monday to Sunday, or last 7 days trailing)
  // Let's do last 7 days trailing for simplicity, starting 6 days ago up to today
  const dailyScores: { name: string; score: number; completed: number; total: number; dateStr: string }[] = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(todayStr);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayName = DAYS_SHORT[date.getDay()];

    const eligibleHabits = activeHabits.filter(h => h.createdAt <= dateStr);
    let completed = 0;
    
    eligibleHabits.forEach(h => {
      const log = logs.find(l => l.date === dateStr && l.habitId === h.id);
      if (log && log.isCompleted === 1) {
        completed++;
      }
    });

    const total = eligibleHabits.length;
    const score = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    dailyScores.push({
      name: dayName,
      score,
      completed,
      total,
      dateStr
    });
  }

  // 2. Statistics
  let totalScoreSum = 0;
  let bestScore = -1;
  let worstScore = 101;
  let bestDay = 'N/A';
  let worstDay = 'N/A';
  let missedHabitsCount = 0;

  dailyScores.forEach(ds => {
    totalScoreSum += ds.score;
    
    // Track missed habits in the last 7 days
    const eligibleHabits = activeHabits.filter(h => h.createdAt <= ds.dateStr);
    eligibleHabits.forEach(h => {
      const log = logs.find(l => l.date === ds.dateStr && l.habitId === h.id);
      if (!log || log.isCompleted === 0) {
        missedHabitsCount++;
      }
    });

    if (ds.total > 0) {
      if (ds.score > bestScore) {
        bestScore = ds.score;
        bestDay = ds.name;
      }
      if (ds.score < worstScore) {
        worstScore = ds.score;
        worstDay = ds.name;
      }
    }
  });

  const completionRate = dailyScores.length > 0 ? Math.round(totalScoreSum / dailyScores.length) : 0;

  // Average streak
  let totalStreak = 0;
  let habitCount = 0;
  activeHabits.forEach(h => {
    const streakInfo = calculateHabitStreaks(h, logs, todayStr);
    totalStreak += streakInfo.currentStreak;
    habitCount++;
  });
  const averageStreak = habitCount > 0 ? Math.round(totalStreak / habitCount) : 0;

  return {
    dailyScores,
    completionRate,
    bestDay: bestScore >= 0 ? `${bestDay} (${bestScore}%)` : 'N/A',
    worstDay: worstScore <= 100 ? `${worstDay} (${worstScore}%)` : 'N/A',
    averageStreak,
    missedHabitsCount
  };
}

// Life Progress Timeline
export interface MonthTimelineItem {
  monthKey: string; // "YYYY-MM"
  monthName: string; // "January 2026"
  score: number; // Discipline Score for that month
  habitsActive: { name: string; category: string; icon: string; score: number }[];
  habitsDropped: string[];
  habitsStarted: string[];
  streaks: { habitName: string; streak: number }[];
  notes: string[];
}

export function calculateLifeProgressTimeline(
  habits: Habit[],
  logs: DailyLog[],
  journal: JournalEntry[],
  todayStr: string = getDateString(0)
): MonthTimelineItem[] {
  // Find start date from oldest habit or default to 6 months ago
  let oldestDateStr = getDateString(-180);
  habits.forEach(h => {
    if (h.createdAt < oldestDateStr) {
      oldestDateStr = h.createdAt;
    }
  });

  const startDate = new Date(oldestDateStr);
  const endDate = new Date(todayStr);
  
  // Generate list of months from startDate to endDate
  const months: { key: string; name: string }[] = [];
  const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

  while (current <= end) {
    const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
    const name = current.toLocaleDateString('default', { month: 'long', year: 'numeric' });
    months.push({ key, name });
    current.setMonth(current.getMonth() + 1);
  }

  // Reverse so newest months are first
  months.reverse();

  return months.map(m => {
    const [year, month] = m.key.split('-').map(Number);
    const startOfMonthStr = `${m.key}-01`;
    // Last day of month
    const lastDay = new Date(year, month, 0).getDate();
    const endOfMonthStr = `${m.key}-${String(lastDay).padStart(2, '0')}`;
    
    // Filter logs for this month
    const monthLogs = logs.filter(l => l.date >= startOfMonthStr && l.date <= endOfMonthStr && l.date <= todayStr);
    
    // Which habits were active during this month (created on or before the end of this month, and not archived before the start of this month)
    // For simplicity, active habits are those whose createdAt <= endOfMonthStr
    const activeThisMonth = habits.filter(h => h.createdAt <= endOfMonthStr);

    // Calculate monthly score: average of daily scores for the month
    let dailyScoresSum = 0;
    let daysCount = 0;
    
    const datesInMonth = getDatesInRange(startOfMonthStr, endOfMonthStr < todayStr ? endOfMonthStr : todayStr);
    datesInMonth.forEach(dateStr => {
      const eligibleHabits = activeThisMonth.filter(h => h.createdAt <= dateStr);
      if (eligibleHabits.length > 0) {
        let completed = 0;
        eligibleHabits.forEach(h => {
          const log = monthLogs.find(l => l.date === dateStr && l.habitId === h.id);
          if (log && log.isCompleted === 1) {
            completed++;
          }
        });
        dailyScoresSum += (completed / eligibleHabits.length) * 100;
        daysCount++;
      }
    });

    const monthScore = daysCount > 0 ? Math.round(dailyScoresSum / daysCount) : 0;

    // Habits started in this month
    const habitsStarted = habits
      .filter(h => h.createdAt.startsWith(m.key))
      .map(h => h.name);

    // Habits archived in this month (or dropped)
    // Wait, let's treat archived as dropped, or if they had 0 completion rate in the month
    const habitsDropped: string[] = [];
    activeThisMonth.forEach(h => {
      const hLogs = monthLogs.filter(l => l.habitId === h.id);
      const completedInMonth = hLogs.filter(l => l.isCompleted === 1).length;
      if (hLogs.length > 0 && completedInMonth === 0) {
        habitsDropped.push(h.name);
      }
    });

    // Habits completion stats in this month
    const habitsActiveStats = activeThisMonth.map(h => {
      const hLogs = monthLogs.filter(l => l.habitId === h.id);
      const completed = hLogs.filter(l => l.isCompleted === 1).length;
      const total = hLogs.length;
      const score = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        name: h.name,
        category: h.category,
        icon: h.icon,
        score
      };
    });

    // Streaks during this month (max running streak recorded in logs)
    const streaks = activeThisMonth.map(h => {
      const hLogs = monthLogs.filter(l => l.habitId === h.id).sort((a, b) => a.date.localeCompare(b.date));
      let maxStreak = 0;
      let currentRun = 0;
      hLogs.forEach(l => {
        if (l.isCompleted === 1) {
          currentRun++;
          if (currentRun > maxStreak) maxStreak = currentRun;
        } else {
          currentRun = 0;
        }
      });
      return { habitName: h.name, streak: maxStreak };
    }).filter(s => s.streak > 0);

    // Journal entries/notes in this month
    const notes = journal
      .filter(j => j.date.startsWith(m.key))
      .map(j => `[${j.date.split('-')[2]}] ${j.entry.substring(0, 60)}${j.entry.length > 60 ? '...' : ''}`)
      .slice(0, 5); // top 5 notes

    return {
      monthKey: m.key,
      monthName: m.name,
      score: monthScore,
      habitsActive: habitsActiveStats,
      habitsDropped,
      habitsStarted,
      streaks,
      notes
    };
  });
}
