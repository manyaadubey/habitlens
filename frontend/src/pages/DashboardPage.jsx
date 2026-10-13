import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Flame,
  Target,
  AlertTriangle,
  Calendar,
  Sparkles,
  ArrowRight,
  Plus,
  Clock,
  Lightbulb,
  Check,
  TrendingUp,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

import StatCard from '../components/StatCard';
import HabitLogModal from '../components/HabitLogModal';
import FailureLogModal from '../components/FailureLogModal';
import HabitFormModal from '../components/HabitFormModal';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { dashboardService, trackingService, habitService, recommendationService } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [selectedHabitForLog, setSelectedHabitForLog] = useState(null);
  const [selectedHabitForFailure, setSelectedHabitForFailure] = useState(null);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getSummary();
      setData(res.data.data);
    } catch (err) {
      console.error(err);
      setError('Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();

    const handleCreated = () => fetchDashboard();
    window.addEventListener('habit-created', handleCreated);
    return () => window.removeEventListener('habit-created', handleCreated);
  }, []);

  const handleOpenLogModal = (habit) => {
    setSelectedHabitForLog(habit);
    setLogDate(new Date().toISOString().split('T')[0]);
    setIsLogModalOpen(true);
  };

  const handleOpenFailureModal = (habit, date) => {
    setIsLogModalOpen(false);
    setSelectedHabitForFailure(habit);
    setLogDate(date || new Date().toISOString().split('T')[0]);
    setIsFailureModalOpen(true);
  };

  const handleSaveStandardLog = async (logPayload) => {
    try {
      await trackingService.logHabit(selectedHabitForLog.id, logPayload);
      setIsLogModalOpen(false);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save log');
    }
  };

  const handleSaveFailureLog = async (logPayload) => {
    setIsSubmitting(true);
    try {
      await trackingService.logHabit(selectedHabitForFailure.id, logPayload);
      setIsFailureModalOpen(false);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save failure record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateHabit = async (habitData) => {
    try {
      await habitService.createHabit(habitData);
      setIsCreateModalOpen(false);
      fetchDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create habit');
    }
  };

  const handleUpdateRecommendation = async (id, status) => {
    try {
      await recommendationService.updateStatus(id, status);
      fetchDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner message="Calculating real habit metrics..." />;
  if (error) return <div className="text-rose-600 text-sm p-4">{error}</div>;

  const weeklyChartData = {
    labels: data.weekly_performance?.map((d) => d.day) || [],
    datasets: [
      {
        label: 'Completed',
        data: data.weekly_performance?.map((d) => d.completed) || [],
        backgroundColor: '#7C3AED',
        borderRadius: 6,
      },
      {
        label: 'Failed / Incomplete',
        data: data.weekly_performance?.map((d) => d.failed) || [],
        backgroundColor: '#FDA4AF',
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { font: { size: 11, family: 'Inter' } },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: { ticks: { stepSize: 1, precision: 0 }, grid: { color: '#f1f5f9' } },
    },
  };

  return (
    <div className="space-y-8">
      
      {/* Top Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Good day, {data.user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-purple-600" />
            <span>{data.current_date}</span>
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Empty State when no habits */}
      {data.total_habits === 0 ? (
        <EmptyState
          title="Your habit journey starts here"
          description="HabitLens collects environmental telemetry when you succeed or encounter friction. Create your first habit or head to Settings to seed realistic demo data."
          actionLabel="Create Your First Habit"
          onAction={() => setIsCreateModalOpen(true)}
        />
      ) : (
        <>
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Active Habits"
              value={data.total_active_habits}
              subtitle={`${data.total_habits} total configured`}
              icon={Target}
              color="purple"
            />
            <StatCard
              title="Completion Rate"
              value={`${data.overall_completion_rate}%`}
              subtitle={`${data.total_tracked_logs} tracked logs`}
              icon={CheckCircle2}
              color="teal"
            />
            <StatCard
              title="Current Streak"
              value={`${data.current_streak_days} Days`}
              subtitle="Consecutive daily commitments"
              icon={Flame}
              color="amber"
            />
            <StatCard
              title="Top Friction Bottleneck"
              value={data.top_failure_reason?.reason || 'None Yet'}
              subtitle={
                data.top_failure_reason
                  ? `${data.top_failure_reason.percentage}% of disruptions`
                  : 'Requires failure logs'
              }
              icon={AlertTriangle}
              color="rose"
            />
          </div>

          {/* Main Grid: Today's Habits & Weekly Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Today's Habits List (2 Cols) */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Today's Scheduled Habits</h2>
                  <p className="text-xs text-slate-500">Record outcomes to feed pattern intelligence</p>
                </div>
                <Link
                  to="/tracking"
                  className="text-xs font-semibold text-purple-600 hover:text-purple-800 flex items-center gap-1"
                >
                  <span>Full Tracker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {data.today_habits?.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No habits active for today.</p>
              ) : (
                <div className="space-y-3">
                  {data.today_habits.map((item) => {
                    const h = item.habit;
                    const status = item.status;
                    const isCompleted = status === 'completed';
                    const isFailed = status === 'failed';
                    const isPartial = status === 'partially_completed';
                    const isSkipped = status === 'skipped';

                    return (
                      <div
                        key={h.id}
                        className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleOpenLogModal(h)}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all ${
                              isCompleted
                                ? 'bg-purple-600 text-white border-purple-600'
                                : isFailed
                                ? 'bg-rose-500 text-white border-rose-500'
                                : isPartial
                                ? 'bg-amber-500 text-white border-amber-500'
                                : isSkipped
                                ? 'bg-blue-500 text-white border-blue-500'
                                : 'bg-white text-slate-300 border-slate-300 hover:border-purple-600'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">
                              {h.name}
                            </span>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400">
                              <span className="capitalize">{h.preferred_time}</span>
                              <span>&bull;</span>
                              <span>{h.target_duration} mins</span>
                              <span>&bull;</span>
                              <span className="text-purple-600 font-medium">{h.category}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                              isCompleted
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : isFailed
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : isPartial
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : isSkipped
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {status === 'unlogged' ? 'Pending' : status.replace('_', ' ')}
                          </span>

                          <button
                            onClick={() => handleOpenLogModal(h)}
                            className="text-xs text-purple-600 hover:text-purple-800 font-semibold px-2.5 py-1 rounded-lg hover:bg-purple-50"
                          >
                            Log
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Weekly Performance Chart (1 Col) */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">7-Day Completion Rate</h2>
                <p className="text-xs text-slate-500 mb-4">Completed vs Missed sessions</p>
                <div className="h-56">
                  <Bar data={weeklyChartData} options={chartOptions} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Calculated from live logs</span>
                <Link to="/analytics" className="text-purple-600 font-semibold hover:underline">
                  View Analytics →
                </Link>
              </div>
            </div>

          </div>

          {/* Detected Patterns & Recommendations Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Patterns preview */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-bold text-slate-900">Detected Failure Patterns</h3>
                </div>
                <Link to="/insights" className="text-xs font-semibold text-purple-600 hover:underline">
                  All Insights →
                </Link>
              </div>

              {data.patterns?.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
                  {data.sufficient_data_for_patterns
                    ? 'No significant negative anomalies detected.'
                    : 'Log at least 5 habit attempts to unlock transparent pattern detection.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {data.patterns.map((p, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-purple-100 bg-purple-50/40">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900">{p.title}</span>
                        <span className="text-[10px] font-mono font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                          {p.evidence_label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{p.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommendations preview */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <h3 className="text-sm font-bold text-slate-900">Personalized Recommendations</h3>
                </div>
                <Link to="/recommendations" className="text-xs font-semibold text-purple-600 hover:underline">
                  View All →
                </Link>
              </div>

              {data.recommendations?.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
                  No active recommendations at this moment.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.recommendations.map((rec) => (
                    <div key={rec.id} className="p-3.5 rounded-xl border border-teal-100 bg-teal-50/30">
                      <span className="text-xs font-bold text-slate-900 block mb-1">{rec.title}</span>
                      <p className="text-xs text-slate-600 leading-relaxed mb-2.5">{rec.suggested_action}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-teal-100/60 text-[11px]">
                        <span className="text-teal-800 font-medium">{rec.identified_pattern}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUpdateRecommendation(rec.id, 'helpful')}
                            className="text-xs font-semibold text-teal-700 hover:underline"
                          >
                            Helpful
                          </button>
                          <button
                            onClick={() => handleUpdateRecommendation(rec.id, 'completed')}
                            className="text-xs font-semibold text-purple-700 hover:underline"
                          >
                            Mark Applied
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </>
      )}

      {/* Modals */}
      <HabitLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        habit={selectedHabitForLog}
        logDate={logDate}
        onSave={handleSaveStandardLog}
        onOpenFailureModal={handleOpenFailureModal}
      />

      <FailureLogModal
        isOpen={isFailureModalOpen}
        onClose={() => setIsFailureModalOpen(false)}
        habit={selectedHabitForFailure}
        logDate={logDate}
        onSubmit={handleSaveFailureLog}
        isSubmitting={isSubmitting}
      />

      <HabitFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateHabit}
      />

    </div>
  );
};

export default DashboardPage;
