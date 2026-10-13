import React, { useState, useEffect } from 'react';
import { X, Target, Calendar, Clock, Tag, Sparkles } from 'lucide-react';

const CATEGORIES = ['Study', 'Fitness', 'Health', 'Productivity', 'Personal Development', 'Other'];
const FREQUENCIES = [
  { id: 'daily', label: 'Every Day' },
  { id: 'weekdays', label: 'Weekdays Only' },
  { id: 'weekends', label: 'Weekends Only' },
  { id: 'custom', label: 'Custom Days' },
];
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIMES = [
  { id: 'morning', label: 'Morning (6 AM - 12 PM)' },
  { id: 'afternoon', label: 'Afternoon (12 PM - 5 PM)' },
  { id: 'evening', label: 'Evening (5 PM - 9 PM)' },
  { id: 'night', label: 'Night (9 PM+)' },
];

const HabitFormModal = ({ isOpen, onClose, onSubmit, initialData = null, isSubmitting = false }) => {
  if (!isOpen) return null;

  const isEditing = !!initialData;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Study');
  const [frequency, setFrequency] = useState('daily');
  const [targetDays, setTargetDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [targetDuration, setTargetDuration] = useState(30);
  const [preferredTime, setPreferredTime] = useState('morning');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setCategory(initialData.category || 'Study');
      setFrequency(initialData.frequency || 'daily');
      setTargetDays(initialData.target_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setTargetDuration(initialData.target_duration || 30);
      setPreferredTime(initialData.preferred_time || 'morning');
      setStartDate(initialData.start_date || new Date().toISOString().split('T')[0]);
    } else {
      setName('');
      setDescription('');
      setCategory('Study');
      setFrequency('daily');
      setTargetDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setTargetDuration(30);
      setPreferredTime('morning');
      setStartDate(new Date().toISOString().split('T')[0]);
    }
    setErrors({});
  }, [initialData, isOpen]);

  const toggleDay = (day) => {
    if (targetDays.includes(day)) {
      setTargetDays(targetDays.filter((d) => d !== day));
    } else {
      setTargetDays([...targetDays, day]);
    }
  };

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Habit name is required';
    if (targetDuration < 1) errs.targetDuration = 'Target duration must be at least 1 minute';
    if (frequency === 'custom' && targetDays.length === 0) {
      errs.targetDays = 'Select at least one day for custom frequency';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      category,
      frequency,
      target_days: frequency === 'custom' ? targetDays : [],
      target_duration: parseInt(targetDuration, 10),
      preferred_time: preferredTime,
      start_date: startDate,
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-100 text-purple-600">
              <Target className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">
              {isEditing ? 'Edit Habit' : 'Create New Habit'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Habit Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Daily LeetCode Practice, Morning 5K, Reading..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full text-sm rounded-xl border px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 ${
                errors.name ? 'border-rose-400' : 'border-slate-200 focus:border-purple-500'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description & Purpose (Optional)
            </label>
            <textarea
              rows="2"
              placeholder="Why does this habit matter to you? Define your cue or trigger..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>

          {/* Category & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                <Tag className="w-3.5 h-3.5 text-purple-600" />
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                Target Duration (Minutes)
              </label>
              <input
                type="number"
                min="1"
                max="360"
                value={targetDuration}
                onChange={(e) => setTargetDuration(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
              {errors.targetDuration && <p className="text-xs text-rose-500 mt-1">{errors.targetDuration}</p>}
            </div>
          </div>

          {/* Preferred Time */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Preferred Time of Day
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TIMES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setPreferredTime(t.id)}
                  className={`px-3 py-2 text-xs rounded-xl border text-left transition-all ${
                    preferredTime === t.id
                      ? 'border-purple-600 bg-purple-50 text-purple-900 font-medium'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Frequency */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              Frequency
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
              {FREQUENCIES.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => setFrequency(f.id)}
                  className={`px-2.5 py-2 text-xs rounded-xl border text-center transition-all ${
                    frequency === f.id
                      ? 'border-purple-600 bg-purple-50 text-purple-900 font-semibold'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Custom day pills if frequency == custom */}
            {frequency === 'custom' && (
              <div className="pt-2">
                <span className="text-[11px] text-slate-500 block mb-1.5">Select scheduled days:</span>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map((day) => {
                    const isSelected = targetDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`w-9 h-9 text-xs font-medium rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                {errors.targetDays && <p className="text-xs text-rose-500 mt-1">{errors.targetDays}</p>}
              </div>
            )}
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Habit' : 'Create Habit'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default HabitFormModal;
