import React from 'react';
import { Sparkles, Check, ThumbsUp, X, CheckCircle2 } from 'lucide-react';

const RecommendationCard = ({ recommendation, onStatusChange }) => {
  const isHelpful = recommendation.status === 'helpful';
  const isCompleted = recommendation.status === 'completed';
  const isDismissed = recommendation.status === 'dismissed';

  return (
    <div className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
      isCompleted
        ? 'border-emerald-200 bg-emerald-50/20'
        : isDismissed
        ? 'border-slate-200 opacity-60 bg-slate-50'
        : 'border-slate-200/90'
    }`}>
      <div>
        {/* Header Tags */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
            {recommendation.identified_pattern || 'Adaptive Strategy'}
          </span>
          {recommendation.habit_name && (
            <span className="text-[11px] text-slate-500 font-medium">
              Target: {recommendation.habit_name}
            </span>
          )}
        </div>

        {/* Title */}
        <div className="flex items-start gap-2.5 mb-2 mt-1">
          <div className="p-1.5 rounded-lg bg-teal-50 text-teal-600 mt-0.5 flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900 leading-snug">
            {recommendation.title}
          </h3>
        </div>

        {/* Why generated */}
        <p className="text-xs text-slate-500 pl-8 mb-3">
          <strong>Why this was suggested:</strong> {recommendation.explanation}
        </p>

        {/* Suggested Action Box */}
        <div className="ml-8 p-3.5 rounded-xl bg-purple-50/70 border border-purple-100 text-xs text-purple-900 leading-relaxed font-medium">
          <span className="font-bold text-purple-950 block mb-1">Recommended Action:</span>
          {recommendation.suggested_action}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
        <span className="text-[11px] text-slate-400">
          Status: <strong className="capitalize text-slate-600">{recommendation.status}</strong>
        </span>

        <div className="flex items-center gap-1.5">
          {recommendation.status === 'active' && (
            <>
              <button
                onClick={() => onStatusChange(recommendation.id, 'helpful')}
                className="px-2.5 py-1 text-xs font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors flex items-center gap-1"
                title="Mark this recommendation as helpful"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Helpful</span>
              </button>

              <button
                onClick={() => onStatusChange(recommendation.id, 'completed')}
                className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-1"
                title="Mark as executed"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Applied</span>
              </button>

              <button
                onClick={() => onStatusChange(recommendation.id, 'dismissed')}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Dismiss recommendation"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}

          {recommendation.status !== 'active' && (
            <button
              onClick={() => onStatusChange(recommendation.id, 'active')}
              className="text-xs text-slate-500 hover:text-purple-600 underline font-medium"
            >
              Reset to Active
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecommendationCard;
