import React, { useState, useEffect } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  FastForward,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import HabitLogModal from '../components/HabitLogModal';
import FailureLogModal from '../components/FailureLogModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { trackingService, habitService } from '../services/api';

const TrackingPage = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [habits, setHabits] = useState([]);
  const [logsMap, setLogsMap] = useState({});
  const [loading, setLoading] = useState(true);

  // Modals
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(false);
  const [activeHabit, setActiveHabit] = useState(null);

  const fetchTrackingData = async () => {
    setLoading(true);
    try {
      // 1. Get active habits
      const hRes = await habitService.getHabits({ status: 'active' });
      const activeList = hRes.data.data;
      setHabits(activeList);

      // 2. Fetch logs for these habits on selected date
      const newMap = {};
      for (const h of activeList) {
        try {
          const lRes = await trackingService.getHabitLogs(h.id);
          const foundLog = lRes.data.data.find((l) => l.log_date === selectedDate);
          if (foundLog) {
            newMap[h.id] = foundLog;
          }
        } catch (e) {
          // Ignore individual fetch errors
        }
      }
      setLogsMap(newMap);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackingData();
  }, [selectedDate]);

  const changeDateBy = (days) => {
    const curr = new Date(selectedDate);
    curr.setDate(curr.getDate() + days);
    setSelectedDate(curr.toISOString().split('T')[0]);
  };

  const handleOpenLog = (habit) => {
    setActiveHabit(habit);
    setIsLogModalOpen(true);
  };

  const handleOpenFailure = (habit) => {
    setIsLogModalOpen(false);
    setActiveHabit(habit);
    setIsFailureModalOpen(true);
  };

  const handleSaveStandardLog = async (logPayload) => {
    try {
      await trackingService.logHabit(activeHabit.id, logPayload);
      setIsLogModalOpen(false);
      fetchTrackingData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save log');
    }
  };

  const handleSaveFailureLog = async (logPayload) => {
    try {
      await trackingService.logHabit(activeHabit.id, logPayload);
      setIsFailureModalOpen(false);
      fetchTrackingData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save failure record');
    }
  };

  // Quick 1-click status setter for Completed or Skipped
  const handleQuickStatus = async (habit, status) => {
    if (status === 'failed') {
      handleOpenFailure(habit);
      return;
    }

    try {
      await trackingService.logHabit(habit.id, {
        status,
        log_date: selectedDate,
        actual_duration: habit.target_duration,
        notes: `Quick logged as ${status}`,
      });
      fetchTrackingData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Daily Habit Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Log outcomes, detect friction triggers, and update session records.
          </p>
        </div>

        {/* Date Selector Navigation */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-xs self-start sm:self-auto">
          <button
            onClick={() => changeDateBy(-1)}
            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
          />

          <button
            onClick={() => changeDateBy(1)}
            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Habits Tracking Table */}
      {loading ? (
        <LoadingSpinner message="Loading daily habit schedules..." />
      ) : habits.length === 0 ? (
        <EmptyState
          title="No active habits to track"
          description="Create or reactivate habits to start recording daily results."
          actionLabel="Go to My Habits"
          onAction={() => (window.location.href = '/habits')}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {habits.map((habit) => {
              const currentLog = logsMap[habit.id];
              const status = currentLog?.status;
              const isCompleted = status === 'completed';
              const isFailed = status === 'failed';
              const isPartial = status === 'partially_completed';
              const isSkipped = status === 'skipped';

              return (
                <div
                  key={habit.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 font-bold text-xs mt-0.5">
                      {habit.target_duration}m
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{habit.name}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {habit.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="capitalize">{habit.preferred_time} slot</span>
                        <span>&bull;</span>
                        <span className="capitalize">{habit.frequency}</span>
                        {currentLog?.failure_details && (
                          <span className="text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded">
                            Friction: {currentLog.failure_details.reason}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Status Pill */}
                    {status && (
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-xl capitalize border ${
                          isCompleted
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : isFailed
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : isPartial
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                      >
                        {status.replace('_', ' ')}
                      </span>
                    )}

                    {/* Quick Buttons */}
                    <button
                      onClick={() => handleQuickStatus(habit, 'completed')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 ${
                        isCompleted
                          ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                      title="Mark complete"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </button>

                    <button
                      onClick={() => handleQuickStatus(habit, 'failed')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 ${
                        isFailed
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-white hover:bg-rose-50 text-rose-700 border-slate-200 hover:border-rose-300'
                      }`}
                      title="Log failure friction"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Failed (Diagnose)</span>
                    </button>

                    <button
                      onClick={() => handleQuickStatus(habit, 'skipped')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1 ${
                        isSkipped
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                      title="Excused skip"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      <span>Skip</span>
                    </button>

                    <button
                      onClick={() => handleOpenLog(habit)}
                      className="px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
                      title="Custom entry"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modals */}
      <HabitLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        habit={activeHabit}
        logDate={selectedDate}
        existingLog={activeHabit ? logsMap[activeHabit.id] : null}
        onSave={handleSaveStandardLog}
        onOpenFailureModal={() => handleOpenFailure(activeHabit)}
      />

      <FailureLogModal
        isOpen={isFailureModalOpen}
        onClose={() => setIsFailureModalOpen(false)}
        habit={activeHabit}
        logDate={selectedDate}
        onSubmit={handleSaveFailureLog}
      />

    </div>
  );
};

export default TrackingPage;
