import React, { useState } from 'react';
import { X, AlertCircle, Moon, Zap, Smile, Briefcase, Smartphone, Clock, Sparkles } from 'lucide-react';

const FAILURE_REASONS = [
  'Lack of time',
  'Tiredness',
  'Distraction',
  'Low motivation',
  'Forgetfulness',
  'Stress',
  'Habit was too difficult',
  'Unexpected event',
  'Poor planning',
  'Other',
];

const FailureLogModal = ({ isOpen, onClose, habit, logDate, onSubmit, isSubmitting }) => {
  if (!isOpen || !habit) return null;

  const [selectedReason, setSelectedReason] = useState('Lack of time');
  const [sleepDuration, setSleepDuration] = useState('');
  const [moodRating, setMoodRating] = useState(5);
  const [energyRating, setEnergyRating] = useState(4);
  const [workloadRating, setWorkloadRating] = useState(6);
  const [timeOfDay, setTimeOfDay] = useState(habit.preferred_time || 'morning');
  const [screenTime, setScreenTime] = useState('');
  const [notes, setNotes] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      status: 'failed',
      log_date: logDate,
      notes: notes,
      failure_details: {
        reason: selectedReason,
        sleep_duration: sleepDuration !== '' ? parseFloat(sleepDuration) : null,
        mood_rating: parseInt(moodRating, 10),
        energy_rating: parseInt(energyRating, 10),
        workload_rating: parseInt(workloadRating, 10),
        time_of_day: timeOfDay,
        screen_time: screenTime !== '' ? parseFloat(screenTime) : null,
        notes: notes,
      },
    };
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-purple-50/60 to-rose-50/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-rose-100 text-rose-600">
                <AlertCircle className="w-4 h-4" />
              </span>
              <h3 className="text-lg font-bold text-slate-900">Failure Diagnostic Log</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Analyzing friction for <strong className="text-slate-800">{habit.name}</strong> on {logDate}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          
          {/* Central Question */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              What prevented you from completing this habit?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FAILURE_REASONS.map((reason) => {
                const isSelected = selectedReason === reason;
                return (
                  <button
                    type="button"
                    key={reason}
                    onClick={() => setSelectedReason(reason)}
                    className={`text-left text-xs font-medium px-3 py-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50/80 text-purple-900 shadow-sm ring-1 ring-purple-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Context Collapsible */}
          <div className="border border-slate-200/80 rounded-xl p-4 bg-slate-50/50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Optional Contextual Data
                </span>
              </div>
              <span className="text-[11px] text-slate-400">Enables ML pattern detection</span>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Collecting environmental context helps HabitLens uncover hidden correlations (e.g., sleep debt or peak workload hours).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Sleep Duration */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5">
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  Sleep Duration (hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="16"
                  placeholder="e.g. 6.5"
                  value={sleepDuration}
                  onChange={(e) => setSleepDuration(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              {/* Screen Time */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-sky-500" />
                  Screen Time Estimate (hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  placeholder="e.g. 4.5"
                  value={screenTime}
                  onChange={(e) => setScreenTime(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              {/* Time of Day */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Attempt Time of Day
                </label>
                <select
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                </select>
              </div>

              {/* Workload Rating Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Briefcase className="w-3.5 h-3.5 text-orange-500" />
                    Workload: <span className="font-bold text-slate-900">{workloadRating}/10</span>
                  </label>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={workloadRating}
                  onChange={(e) => setWorkloadRating(e.target.value)}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Mood Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Smile className="w-3.5 h-3.5 text-emerald-500" />
                    Mood: <span className="font-bold text-slate-900">{moodRating}/10</span>
                  </label>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={moodRating}
                  onChange={(e) => setMoodRating(e.target.value)}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Energy Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    Energy Level: <span className="font-bold text-slate-900">{energyRating}/10</span>
                  </label>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={energyRating}
                  onChange={(e) => setEnergyRating(e.target.value)}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

            </div>

            {/* Reflection Notes */}
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reflective Notes (Optional)
              </label>
              <textarea
                rows="2"
                placeholder="What triggered this disruption? Any specific thought or event?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-200 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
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
              {isSubmitting ? 'Analyzing & Saving...' : 'Save Failure Record'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default FailureLogModal;
