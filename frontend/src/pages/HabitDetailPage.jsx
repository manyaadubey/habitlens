import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Target,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  Edit3,
  Trash2,
  ShieldAlert,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import HabitLogModal from '../components/HabitLogModal';
import FailureLogModal from '../components/FailureLogModal';
import HabitFormModal from '../components/HabitFormModal';
import RiskAssessmentModal from '../components/RiskAssessmentModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { habitService, trackingService } from '../services/api';

const HabitDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [habit, setHabit] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(false);
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await habitService.getHabit(id);
      setHabit(res.data.data);
    } catch (err) {
      console.error(err);
      navigate('/habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleToggle = async () => {
    try {
      await habitService.toggleHabit(id);
      fetchDetail();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    try {
      await habitService.deleteHabit(id);
      navigate('/habits');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async (habitData) => {
    try {
      await habitService.updateHabit(id, habitData);
      setIsEditModalOpen(false);
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleSaveStandardLog = async (logPayload) => {
    try {
      await trackingService.logHabit(id, logPayload);
      setIsLogModalOpen(false);
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save log');
    }
  };

  const handleSaveFailureLog = async (logPayload) => {
    try {
      await trackingService.logHabit(id, logPayload);
      setIsFailureModalOpen(false);
      fetchDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save failure record');
    }
  };

  if (loading) return <LoadingSpinner message="Loading habit performance history..." />;
  if (!habit) return null;

  const metrics = habit.metrics || {};
  const recentLogs = metrics.recent_logs || [];

  return (
    <div className="space-y-6">
      
      {/* Back Link & Header */}
      <div>
        <Link
          to="/habits"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Habits</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {habit.name}
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                {habit.category}
              </span>
              {!habit.is_active && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  Paused
                </span>
              )}
            </div>
            {habit.description && (
              <p className="text-xs text-slate-500 mt-1 max-w-xl">{habit.description}</p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsRiskModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-xl border border-purple-200 transition-colors"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Simulate Risk</span>
            </button>
            <button
              onClick={() => setIsLogModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Log Outcome</span>
            </button>
            <button
              onClick={handleToggle}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 bg-white hover:bg-slate-50"
              title={habit.is_active ? 'Pause Habit' : 'Resume Habit'}
            >
              {habit.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-xl border border-slate-200 bg-white hover:bg-slate-50"
              title="Edit Habit"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsConfirmDeleteOpen(true)}
              className="p-2 text-rose-600 hover:text-rose-700 rounded-xl border border-slate-200 bg-white hover:bg-rose-50"
              title="Delete Habit"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Completion Rate"
          value={`${metrics.completion_rate || 0}%`}
          subtitle="Observed ratio"
          icon={CheckCircle2}
          color="purple"
        />
        <StatCard
          title="Total Attempts"
          value={metrics.total_attempts || 0}
          subtitle="Recorded in telemetry"
          icon={Target}
          color="teal"
        />
        <StatCard
          title="Total Completed"
          value={metrics.completed || 0}
          subtitle="Successful executions"
          icon={Calendar}
          color="amber"
        />
        <StatCard
          title="Total Failures"
          value={metrics.failed || 0}
          subtitle="Interrupted sessions"
          icon={AlertTriangle}
          color="rose"
        />
      </div>

      {/* Recent History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-1">Execution History</h2>
        <p className="text-xs text-slate-500 mb-4">Detailed records and contextual diagnostics</p>

        {recentLogs.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No logs recorded yet for this habit.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Failure Reason</th>
                  <th className="pb-3">Context Factors</th>
                  <th className="pb-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentLogs.map((log) => {
                  const fail = log.failure_details;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-semibold text-slate-800">{log.log_date}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold capitalize text-[10px] ${
                            log.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : log.status === 'failed'
                              ? 'bg-rose-50 text-rose-700'
                              : log.status === 'partially_completed'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {log.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600">
                        {log.actual_duration !== null ? `${log.actual_duration} mins` : '-'}
                      </td>
                      <td className="py-3 font-medium text-slate-800">
                        {fail ? fail.reason : '-'}
                      </td>
                      <td className="py-3 text-slate-500 text-[11px]">
                        {fail ? (
                          <div className="space-x-2">
                            {fail.sleep_duration && <span>Sleep: {fail.sleep_duration}h</span>}
                            {fail.energy_rating && <span>Energy: {fail.energy_rating}/10</span>}
                            {fail.workload_rating && <span>Workload: {fail.workload_rating}/10</span>}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 text-slate-500 max-w-xs truncate">{log.notes || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <HabitFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={habit}
        onSubmit={handleUpdate}
      />

      <HabitLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        habit={habit}
        logDate={logDate}
        onSave={handleSaveStandardLog}
        onOpenFailureModal={() => {
          setIsLogModalOpen(false);
          setIsFailureModalOpen(true);
        }}
      />

      <FailureLogModal
        isOpen={isFailureModalOpen}
        onClose={() => setIsFailureModalOpen(false)}
        habit={habit}
        logDate={logDate}
        onSubmit={handleSaveFailureLog}
      />

      <RiskAssessmentModal
        isOpen={isRiskModalOpen}
        onClose={() => setIsRiskModalOpen(false)}
        habit={habit}
      />

      <ConfirmModal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Habit?"
        message="Are you sure you want to delete this habit and all its logged history?"
      />

    </div>
  );
};

export default HabitDetailPage;
