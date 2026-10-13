import React, { useState } from 'react';
import { X, CheckCircle, Clock, AlertCircle, FastForward } from 'lucide-react';

const STATUS_OPTIONS = [
  {
    id: 'completed',
    label: 'Completed',
    desc: 'Met or exceeded target session',
    color: 'border-emerald-500 bg-emerald-50 text-emerald-900',
    icon: CheckCircle,
    iconColor: 'text-emerald-600',
  },
  {
    id: 'partially_completed',
    label: 'Partial',
    desc: 'Completed part of the target',
    color: 'border-amber-500 bg-amber-50 text-amber-900',
    icon: Clock,
    iconColor: 'text-amber-600',
  },
  {
    id: 'failed',
    label: 'Failed',
    desc: 'Missed or interrupted session',
    color: 'border-rose-500 bg-rose-50 text-rose-900',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  {
    id: 'skipped',
    label: 'Skipped',
    desc: 'Excused rest day / illness',
    color: 'border-blue-500 bg-blue-50 text-blue-900',
    icon: FastForward,
    iconColor: 'text-blue-600',
  },
];

const HabitLogModal = ({ isOpen, onClose, habit, logDate, existingLog, onSave, onOpenFailureModal }) => {
  if (!isOpen || !habit) return null;

  const [status, setStatus] = useState(existingLog?.status || 'completed');
  const [actualDuration, setActualDuration] = useState(
    existingLog?.actual_duration !== undefined ? existingLog.actual_duration : habit.target_duration
  );
  const [notes, setNotes] = useState(existingLog?.notes || '');

  const handleStatusSelect = (newStatus) => {
    setStatus(newStatus);
    if (newStatus === 'failed') {
      // If user marks as failed, route directly to rich failure diagnostic modal
      onOpenFailureModal(habit, logDate);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (status === 'failed') {
      onOpenFailureModal(habit, logDate);
      return;
    }

    onSave({
      status,
      log_date: logDate,
      actual_duration: actualDuration !== '' ? parseInt(actualDuration, 10) : null,
      notes,
    });
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Record Habit Outcome</h3>
            <p className="text-xs text-slate-500">
              {habit.name} &bull; <span className="font-medium text-slate-700">{logDate}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSave} className="p-6 space-y-5">
          {/* Status selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Outcome
            </label>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const isSelected = status === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => handleStatusSelect(opt.id)}
                    className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                      isSelected
                        ? `${opt.color} shadow-sm ring-1 ring-slate-400/20`
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-xs">
                      <Icon className={`w-4 h-4 ${opt.iconColor}`} />
                      <span>{opt.label}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 leading-tight">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration (if not failed/skipped) */}
          {status !== 'failed' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Actual Duration (Minutes)
              </label>
              <input
                type="number"
                min="0"
                max="600"
                value={actualDuration}
                onChange={(e) => setActualDuration(e.target.value)}
                className="w-full text-sm rounded-xl border border-slate-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notes / Context (Optional)
            </label>
            <textarea
              rows="2"
              placeholder="Any details about this session..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition-all"
            >
              {status === 'failed' ? 'Continue to Failure Log →' : 'Save Record'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default HabitLogModal;
