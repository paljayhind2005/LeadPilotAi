import React from 'react';
import { LeadScoreDetails, LeadPriority } from '../../types';
import { Sparkles, TrendingUp } from 'lucide-react';

interface LeadScoreBadgeProps {
  scoreDetails?: LeadScoreDetails;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'badge' | 'bar';
}

export const LeadScoreBadge: React.FC<LeadScoreBadgeProps> = ({
  scoreDetails,
  showDetails = false,
  size = 'md',
  variant = 'bar'
}) => {
  const score = scoreDetails?.score ?? 50;
  const priority: LeadPriority = scoreDetails?.priority ?? (score >= 85 ? 'CRITICAL' : score >= 65 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW');
  const prob = scoreDetails?.conversionProbability ?? Math.round(score * 0.9);

  let barColor = 'bg-slate-400';
  let badgeColor = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  let pillColor = 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  if (priority === 'CRITICAL' || score >= 85) {
    barColor = 'bg-indigo-600 dark:bg-indigo-500';
    badgeColor = 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-800/60';
    pillColor = 'bg-indigo-50 text-indigo-700 border-indigo-200/60 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60';
  } else if (priority === 'HIGH' || score >= 65) {
    barColor = 'bg-emerald-500';
    badgeColor = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60';
    pillColor = 'bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
  } else if (priority === 'MEDIUM' || score >= 40) {
    barColor = 'bg-amber-500';
    badgeColor = 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60';
    pillColor = 'bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
  } else {
    barColor = 'bg-rose-500';
    badgeColor = 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/60';
    pillColor = 'bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
  }

  // Sleek bar variant matching design
  if (variant === 'bar') {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{score}</span>
        <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className={`h-full ${barColor} rounded-full`} style={{ width: `${Math.min(score, 100)}%` }} />
        </div>
        {showDetails && (
          <span className="text-[10px] font-semibold uppercase text-slate-400">
            {priority}
          </span>
        )}
      </div>
    );
  }

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border ${pillColor}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${barColor}`} />
        <span>{score}/100</span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs font-medium ${pillColor}`}>
      <div className="flex items-center gap-1">
        <Sparkles className="w-3.5 h-3.5 opacity-80" />
        <span className="font-bold text-sm leading-none">{score}</span>
        <span className="opacity-60 text-[10px]">/100</span>
      </div>

      <span className={`px-1.5 py-0.5 rounded font-semibold text-[10px] tracking-wide uppercase border ${badgeColor}`}>
        {priority}
      </span>

      {showDetails && (
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] opacity-90 pl-1 border-l border-current/20">
          <TrendingUp className="w-3 h-3" />
          {prob}% Win
        </span>
      )}
    </div>
  );
};
