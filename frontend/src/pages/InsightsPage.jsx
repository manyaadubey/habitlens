import React, { useState, useEffect } from 'react';
import { Lightbulb, AlertTriangle, ShieldCheck, HelpCircle, RefreshCw } from 'lucide-react';
import InsightCard from '../components/InsightCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { insightService } from '../services/api';

const InsightsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await insightService.getInsights();
      setData(res.data.data);
    } catch (err) {
      console.error('Error fetching insights:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  if (loading) return <LoadingSpinner message="Scanning behavioral patterns and correlations..." />;

  const insights = data?.insights || [];
  const sufficientData = data?.sufficient_data;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Failure Patterns & Insights
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Statistical pattern detection engine explaining environmental friction in plain language.
          </p>
        </div>

        <button
          onClick={fetchInsights}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Re-run Analysis</span>
        </button>
      </div>

      {/* Scientific Transparency Notice */}
      <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 flex items-start gap-3">
        <HelpCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
        <div className="text-xs text-purple-900 leading-relaxed">
          <strong>Scientific Notice & CSE Integrity:</strong> Insights reflect empirical correlations observed across {data?.total_observations || 0} tracking observations. HabitLens does not infer clinical or biological causation. Patterns are scored by minimum sample sizes and confidence thresholds.
        </div>
      </div>

      {!sufficientData ? (
        <EmptyState
          icon={Lightbulb}
          title="More tracking data needed for pattern detection"
          description={data?.message || "At least 5 recorded habit attempts are required to detect reliable behavioral patterns. Keep logging your daily habits or load demo data in Settings."}
          actionLabel="Go to Daily Tracker"
          onAction={() => (window.location.href = '/tracking')}
        />
      ) : insights.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No negative failure bottlenecks detected!"
          description="Your habits are progressing smoothly without statistically significant timing or fatigue anomalies."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {insights.map((insight, idx) => (
            <InsightCard key={idx} insight={insight} />
          ))}
        </div>
      )}

    </div>
  );
};

export default InsightsPage;
