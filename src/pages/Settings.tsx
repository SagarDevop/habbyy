import { useState } from 'react';
import { useAppStore } from '../store';
import { Save, Download, Upload, Trash2, CheckCircle2, User } from 'lucide-react';
import Dexie from 'dexie';

export default function Settings() {
  const { settings, updateSetting, exportData, importData } = useAppStore();

  const [userName, setUserName] = useState(settings.userName || 'Sagar');
  const [allowLateEdits, setAllowLateEdits] = useState(settings.allowLateEdits);
  const [theme, setTheme] = useState<'dark' | 'light'>(settings.theme || 'dark');
  const [notificationsEnabled, setNotificationsEnabled] = useState(settings.notificationsEnabled);
  
  // Backup state
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSetting('userName', userName);
    await updateSetting('allowLateEdits', allowLateEdits);
    await updateSetting('theme', theme);
    await updateSetting('notificationsEnabled', notificationsEnabled);

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleExport = async () => {
    const jsonStr = await exportData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `discipline_dashboard_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    setImportSuccess(false);

    if (!importJson.trim()) {
      setImportError('Please paste valid JSON backup data.');
      return;
    }

    const success = await importData(importJson);
    if (success) {
      setImportSuccess(true);
      setImportJson('');
    } else {
      setImportError('Failed to import backup data. Make sure it is a valid backup JSON format.');
    }
  };

  const handleReset = async () => {
    if (window.confirm('WARNING: This will permanently delete all your habits, streaks, history, settings, and journal reflections. Are you sure you want to reset everything?')) {
      localStorage.clear();
      // Dexie database deletion
      await Dexie.delete('DisciplineDatabase');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white m-0">Settings & Terminal</h2>
        <p className="text-slate-400 text-sm mt-1">Configure user parameters, set lock constraints, and download system backups.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings form */}
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass space-y-6"
        >
          <h3 className="font-bold text-white text-lg m-0 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-400" />
            General Settings
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-350">Your Name</label>
              <input
                type="text"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-200 rounded-xl p-3 outline-none text-sm transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-350">Interface Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-300 rounded-xl p-3 outline-none text-sm transition-colors"
              >
                <option value="dark">Deep Space Dark Mode</option>
                <option value="light">Standard Light Mode (experimental)</option>
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-800/60">
            {/* Allow Late Edits */}
            <div className="flex justify-between items-start gap-4">
              <div>
                <label className="text-sm font-semibold text-white">Allow Late Edits</label>
                <p className="text-xs text-slate-400 mt-1">
                  If turned off, habits cannot be edited or modified after midnight, ensuring absolute accountability.
                </p>
              </div>
              <input
                type="checkbox"
                checked={allowLateEdits}
                onChange={(e) => setAllowLateEdits(e.target.checked)}
                className="w-4 h-4 text-indigo-600 border-slate-800 rounded focus:ring-indigo-500 focus:ring-offset-slate-900 mt-1"
              />
            </div>

            {/* Notifications */}
            <div className="flex justify-between items-start gap-4 pt-3 border-t border-slate-900">
              <div>
                <label className="text-sm font-semibold text-white">Browser Notifications</label>
                <p className="text-xs text-slate-400 mt-1">
                  Enable alerts, system reminders, and Pomodoro completion triggers.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => {
                  setNotificationsEnabled(e.target.checked);
                  if (e.target.checked && Notification.permission !== 'granted') {
                    Notification.requestPermission();
                  }
                }}
                className="w-4 h-4 text-indigo-600 border-slate-800 rounded focus:ring-indigo-500 focus:ring-offset-slate-900 mt-1"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-800/60">
            {saveSuccess ? (
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Settings updated successfully!
              </span>
            ) : (
              <span />
            )}

            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl cursor-pointer transition-all shadow-lg shadow-indigo-600/10"
            >
              <Save className="w-4 h-4" /> Save Settings
            </button>
          </div>
        </form>

        {/* Database backup restoration */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 bg-glass flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="font-bold text-white text-lg m-0 flex items-center gap-2">
              <Download className="w-5 h-5 text-indigo-400" />
              Backup & Database
            </h3>
            
            <p className="text-xs text-slate-450 leading-normal">
              Download your consistency logs as a JSON backup to move between devices, or restore past backups.
            </p>

            <button
              onClick={handleExport}
              className="w-full flex items-center justify-center gap-2 py-3 border border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-350 hover:text-white rounded-2xl text-xs font-semibold transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export Backup (.json)
            </button>
          </div>

          {/* Import form */}
          <form onSubmit={handleImport} className="space-y-3 pt-4 border-t border-slate-800/60">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-indigo-400" /> Import Backup
            </h4>
            <textarea
              rows={4}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder="Paste JSON backup text content here..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-slate-200 rounded-xl p-2.5 outline-none text-xs transition-colors"
            />
            
            {importError && <p className="text-[10px] text-red-400 font-medium">{importError}</p>}
            {importSuccess && <p className="text-[10px] text-emerald-400 font-semibold">Database restored successfully!</p>}

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Restore Database
            </button>
          </form>

          {/* Dangerous Reset */}
          <div className="pt-4 border-t border-slate-800/60">
            <button
              type="button"
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-950/40 border border-red-500/20 hover:bg-red-900/40 text-red-400 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Reset All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
