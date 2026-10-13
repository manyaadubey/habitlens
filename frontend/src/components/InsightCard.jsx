import React from 'react';
import { Lightbulb, Info, BarChart2, ShieldCheck, HelpCircle } from 'lucide-react';

const InsightCard = ({ insight }) => {
  const isStrong = insight.evidence_label === 'Strong Pattern';
  const isModerate = insight.evidence_label === 'Moderate Evidence';

  const badgeStyle = isStrong
    ? 'bg-purple-100 text-purple-800 border-purple-200'
    : isModerate
    ? 'bg-teal-100 text-teal-800 border-teal-200'
    : 'bg-amber-100 text-amber-800 border-amber-200';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        {/* Header tags */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {insight.category || 'Behavioral Analysis'}
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
              {insight.evidence_label}
            </span>
            <span className="text-[11px] font-mono text-slate-400" title="Statistical confidence factor">
              {Math.round((insight.confidence_score || 0.7) * 100)}% Conf.
            </span>
          </div>
        </div>

        {/* Title & Explanation */}
        <div className="flex items-start gap-2.5 mb-2">
          <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600 mt-0.5 flex-shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 leading-snug">
            {insight.title}
          </h3>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed pl-8">
          {insight.explanation}
        </p>

        {/* Supporting Statistics Pills */}
        {insight.supporting_stats && (
          <div className="mt-4 pt-3 border-t border-slate-100 pl-8 flex flex-wrap gap-2">
            {Object.entries(insight.supporting_stats).map(([k, v]) => (
              <span
                key={k}
                className="text-[11px] bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-mono"
              >
                <span className="text-slate-400 capitalize">{k.replace('_', ' ')}:</span> <strong>{String(v)}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1">
          <Info className="w-3 h-3" /> Empirical user record pattern
        </span>
        <span>HabitLens Analytics Engine</span>
      </div>
    </div>
  );
};

export default InsightCard;
