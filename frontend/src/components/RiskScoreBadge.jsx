import React from 'react';
import { AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

const RiskScoreBadge = ({ category = 'Low', score, size = 'sm', onClick }) => {
  const isHigh = category === 'High';
  const isMed = category === 'Medium';

  const badgeStyles = isHigh
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : isMed
    ? 'bg-amber-50 text-amber-700 border-amber-200'
    : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  const Icon = isHigh ? ShieldAlert : isMed ? AlertTriangle : CheckCircle;

  const sizeStyles = size === 'lg' ? 'px-3 py-1.5 text-sm gap-2' : 'px-2 py-0.5 text-xs gap-1.5';

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center font-medium rounded-full border ${badgeStyles} ${sizeStyles} ${
        onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''
      }`}
      title={score !== undefined ? `Calculated risk: ${score}/100` : undefined}
    >
      <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{category} Failure Risk</span>
      {score !== undefined && <span className="opacity-75 font-mono">({score})</span>}
    </span>
  );
};

export default RiskScoreBadge;
