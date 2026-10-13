import React from 'react';
import { Clock, Calendar, CheckCircle2, AlertCircle, Play, Pause, Edit3, Trash2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const CATEGORY_COLORS = {
  Study: 'bg-blue-50 text-blue-700 border-blue-200',
  Fitness: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Health: 'bg-teal-50 text-teal-700 border-teal-200',
  Productivity: 'bg-purple-50 text-purple-700 border-purple-200',
  'Personal Development': 'bg-amber-50 text-amber-700 border-amber-200',
  Other: 'bg-slate-50 text-slate-700 border-slate-200',
};

const HabitCard = ({ habit, onLogToday, onAssessRisk, onEdit, onToggle, onDelete }) => {
  const categoryStyle = CATEGORY_COLORS[habit.category] || CATEGORY_COLORS.Other;

  return (
    <div className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
      habit.is_active ? 'border-slate-200/90' : 'border-slate-200/60 opacity-75 bg-slate-50/50'
    }`}>
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${categoryStyle}`}>
              {habit.category}
            </span>
            {habit.is_demo && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Demo
              </span>
            )}
            {!habit.is_active && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                Paused
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            <button
              onClick={() => onToggle(habit)}
              title={habit.is_active ? 'Pause Habit' : 'Resume Habit'}
              className="p-1 hover:text-slate-600 rounded hover:bg-slate-100"
            >
              {habit.is_active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => onEdit(habit)}
              title="Edit Habit"
              className="p-1 hover:text-slate-600 rounded hover:bg-slate-100"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(habit)}
              title="Delete Habit"
              className="p-1 hover:text-rose-600 rounded hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Description */}
        <Link to={`/habits/${habit.id}`} className="block group">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
            {habit.name}
          </h3>
          {habit.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {habit.description}
            </p>
          )}
        </Link>

        {/* Schedule metadata */}
        <div className="flex items-center gap-4 text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{habit.target_duration} mins</span>
          </div>
          <div className="flex items-center gap-1 capitalize">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{habit.preferred_time}</span>
          </div>
          <div className="capitalize text-slate-400">
            &bull; {habit.frequency}
          </div>
        </div>

        {/* Metrics Bar */}
        {habit.total_logs !== undefined && habit.total_logs > 0 && (
          <div className="mt-3">
            <div className="flex justify-between items-center text-[11px] mb-1">
              <span className="text-slate-500">Success Rate</span>
              <span className="font-bold text-slate-800">{habit.completion_rate}% ({habit.completed_logs}/{habit.total_logs})</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-purple-600 h-1.5 rounded-full"
                style={{ width: `${habit.completion_rate}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => onAssessRisk(habit)}
          className="text-xs font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100/80 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Failure Risk</span>
        </button>

        <button
          onClick={() => onLogToday(habit)}
          className="text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-lg shadow-sm transition-colors flex items-center gap-1"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Log Outcome</span>
        </button>
      </div>
    </div>
  );
};

export default HabitCard;
