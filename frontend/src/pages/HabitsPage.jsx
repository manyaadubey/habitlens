import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, CheckSquare } from 'lucide-react';
import HabitCard from '../components/HabitCard';
import HabitFormModal from '../components/HabitFormModal';
import HabitLogModal from '../components/HabitLogModal';
import FailureLogModal from '../components/FailureLogModal';
import RiskAssessmentModal from '../components/RiskAssessmentModal';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { habitService, trackingService } from '../services/api';

const CATEGORIES = ['All', 'Study', 'Fitness', 'Health', 'Productivity', 'Personal Development', 'Other'];

const HabitsPage = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, paused

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deletingHabit, setDeletingHabit] = useState(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isFailureModalOpen, setIsFailureModalOpen] = useState(false);
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchHabits = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const res = await habitService.getHabits(params);
      setHabits(res.data.data);
    } catch (err) {
      console.error('Error fetching habits:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, [category, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHabits();
  };

  const handleCreateOrEditSubmit = async (habitData) => {
    try {
      if (editingHabit) {
        await habitService.updateHabit(editingHabit.id, habitData);
      } else {
        await habitService.createHabit(habitData);
      }
      setIsFormModalOpen(false);
      setEditingHabit(null);
      fetchHabits();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving habit');
    }
  };

  const handleToggle = async (habit) => {
    try {
      await habitService.toggleHabit(habit.id);
      fetchHabits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingHabit) return;
    try {
      await habitService.deleteHabit(deletingHabit.id);
      setDeletingHabit(null);
      fetchHabits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenLogModal = (habit) => {
    setSelectedHabit(habit);
    setLogDate(new Date().toISOString().split('T')[0]);
    setIsLogModalOpen(true);
  };

  const handleOpenFailureModal = (habit, date) => {
    setIsLogModalOpen(false);
    setSelectedHabit(habit);
    setLogDate(date || new Date().toISOString().split('T')[0]);
    setIsFailureModalOpen(true);
  };

  const handleSaveStandardLog = async (logPayload) => {
    try {
      await trackingService.logHabit(selectedHabit.id, logPayload);
      setIsLogModalOpen(false);
      fetchHabits();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save log');
    }
  };

  const handleSaveFailureLog = async (logPayload) => {
    try {
      await trackingService.logHabit(selectedHabit.id, logPayload);
      setIsFailureModalOpen(false);
      fetchHabits();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save failure record');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            My Habits
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your personal development goals and track daily execution.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingHabit(null);
            setIsFormModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search habits by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-200 pl-9 pr-3 py-2 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
          />
        </form>

        {/* Categories & Status */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="text-xs rounded-xl border border-slate-200 px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs rounded-xl border border-slate-200 px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="paused">Paused Only</option>
          </select>
        </div>
      </div>

      {/* Habits Grid */}
      {loading ? (
        <LoadingSpinner message="Loading habit configurations..." />
      ) : habits.length === 0 ? (
        <EmptyState
          title="No habits match your filters"
          description="Adjust your search criteria or create a new habit to begin tracking."
          actionLabel="Create New Habit"
          onAction={() => {
            setEditingHabit(null);
            setIsFormModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onLogToday={(h) => handleOpenLogModal(h)}
              onAssessRisk={(h) => {
                setSelectedHabit(h);
                setIsRiskModalOpen(true);
              }}
              onEdit={(h) => {
                setEditingHabit(h);
                setIsFormModalOpen(true);
              }}
              onToggle={handleToggle}
              onDelete={(h) => {
                setDeletingHabit(h);
                setIsConfirmDeleteOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <HabitFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingHabit(null);
        }}
        initialData={editingHabit}
        onSubmit={handleCreateOrEditSubmit}
      />

      <HabitLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        habit={selectedHabit}
        logDate={logDate}
        onSave={handleSaveStandardLog}
        onOpenFailureModal={handleOpenFailureModal}
      />

      <FailureLogModal
        isOpen={isFailureModalOpen}
        onClose={() => setIsFailureModalOpen(false)}
        habit={selectedHabit}
        logDate={logDate}
        onSubmit={handleSaveFailureLog}
      />

      <RiskAssessmentModal
        isOpen={isRiskModalOpen}
        onClose={() => setIsRiskModalOpen(false)}
        habit={selectedHabit}
      />

      <ConfirmModal
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Habit & History?"
        message={`Are you sure you want to permanently delete "${deletingHabit?.name}"? All associated daily logs and failure diagnostics will be erased.`}
      />

    </div>
  );
};

export default HabitsPage;
