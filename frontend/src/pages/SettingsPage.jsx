import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Settings as SettingsIcon,
  Sparkles,
  Trash2,
  Lock,
  Bell,
  Globe,
  Save,
  CheckCircle2,
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { settingsService, authService, demoService } from '../services/api';

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
];

const SettingsPage = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [preferredName, setPreferredName] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [theme, setTheme] = useState('light');
  const [notifications, setNotifications] = useState({
    daily_reminder: true,
    weekly_digest: true,
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState({ text: '', isError: false });
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Success message for profile save
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Demo status
  const [demoMessage, setDemoMessage] = useState('');
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  // Modals
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await settingsService.getSettings();
      const s = res.data.data.settings;
      setPreferredName(s.preferred_name || user?.name || '');
      setTimezone(s.timezone || 'UTC');
      setTheme(s.theme || 'light');
      setNotifications(s.notification_preferences || { daily_reminder: true, weekly_digest: true });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveSuccess(false);
    try {
      const res = await settingsService.updateSettings({
        preferred_name: preferredName,
        timezone,
        theme,
        notification_preferences: notifications,
      });
      updateUser({ name: preferredName, timezone });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving settings');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ text: '', isError: false });

    if (newPassword.length < 6) {
      setPasswordMsg({ text: 'New password must be at least 6 characters.', isError: true });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ text: 'New passwords do not match.', isError: true });
      return;
    }

    setIsChangingPass(true);
    try {
      await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordMsg({ text: 'Password successfully updated!', isError: false });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPasswordMsg({ text: err.response?.data?.message || 'Password change failed.', isError: true });
    } finally {
      setIsChangingPass(false);
    }
  };

  const handleSeedDemo = async () => {
    setIsDemoLoading(true);
    setDemoMessage('');
    try {
      const res = await demoService.seedData();
      setDemoMessage(res.data.message);
    } catch (err) {
      setDemoMessage('Failed to seed demonstration data.');
    } finally {
      setIsDemoLoading(false);
    }
  };

  const handleClearDemo = async () => {
    setIsDemoLoading(true);
    setDemoMessage('');
    try {
      const res = await demoService.clearData();
      setDemoMessage(res.data.message);
    } catch (err) {
      setDemoMessage('Failed to clear demonstration data.');
    } finally {
      setIsDemoLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await settingsService.deleteAccount();
      await logout();
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Account deletion failed');
    }
  };

  if (loading) return <LoadingSpinner message="Loading preferences..." />;

  return (
    <div className="space-y-8 max-w-4xl">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Settings & Workspace Preferences
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure personal details, notifications, demonstration datasets, and security.
        </p>
      </div>

      {/* Demonstration / Presentation Dataset Manager */}
      <div className="bg-white rounded-2xl border border-purple-200/90 p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100/50 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <h2 className="text-base font-bold text-slate-900">
            Faculty Presentation & Demo Dataset Manager
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed max-w-2xl mb-4">
          Instantly seed or purge 28 days of realistic student habit history (DSA practice, morning workouts, evening reading) with genuine contextual failure records (distraction, sleep debt, workload friction). Perfect for live evaluator demonstration without fabricated ML claims.
        </p>

        {demoMessage && (
          <div className="mb-4 p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-900 font-medium">
            {demoMessage}
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleSeedDemo}
            disabled={isDemoLoading}
            className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isDemoLoading ? 'Generating...' : 'Seed 28-Day Realistic Demo History'}</span>
          </button>

          <button
            onClick={handleClearDemo}
            disabled={isDemoLoading}
            className="px-4 py-2 text-xs font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge All Demo Records</span>
          </button>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-purple-600" />
          <h2 className="text-base font-bold text-slate-900">Profile Information</h2>
        </div>

        {saveSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Settings saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Preferred Display Name
            </label>
            <input
              type="text"
              value={preferredName}
              onChange={(e) => setPreferredName(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registered Email (Account ID)
            </label>
            <input
              type="text"
              disabled
              value={user?.email || ''}
              className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2.5 bg-slate-100 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                <Globe className="w-3.5 h-3.5 text-indigo-500" />
                Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dashboard Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              >
                <option value="light">Light Theme (Default)</option>
                <option value="dark">Dark Theme (Preview)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </form>
      </div>

      {/* Security: Change Password */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-purple-600" />
          <h2 className="text-base font-bold text-slate-900">Security & Password</h2>
        </div>

        {passwordMsg.text && (
          <div
            className={`mb-4 p-3 rounded-xl border text-xs font-medium ${
              passwordMsg.isError
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {passwordMsg.text}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Current Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isChangingPass}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors disabled:opacity-50"
          >
            {isChangingPass ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Danger Zone: Account Deletion */}
      <div className="bg-rose-50/50 rounded-2xl border border-rose-200/80 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-rose-900">Danger Zone: Account Deletion</h3>
          <p className="text-xs text-rose-700 mt-0.5">
            Permanently delete your profile, habits, daily logs, and failure telemetry.
          </p>
        </div>
        <button
          onClick={() => setIsDeleteAccountOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
        >
          Delete Account
        </button>
      </div>

      <ConfirmModal
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Entire HabitLens Account?"
        message="This action will permanently erase your user profile, habits, tracking records, and failure data from the database. It cannot be recovered."
        confirmLabel="Permanently Delete Account"
      />

    </div>
  );
};

export default SettingsPage;
