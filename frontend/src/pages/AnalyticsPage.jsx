import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  BarChart3,
  PieChart,
  Calendar,
  Clock,
  Moon,
  Zap,
  Smile,
  Briefcase,
  AlertCircle,
  Filter,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { analyticsService } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AnalyticsPage = () => {
  const [timeframe, setTimeframe] = useState('30d'); // 7d, 30d, 90d
  const [loading, setLoading] = useState(true);

  // Data states
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState(null);
  const [reasons, setReasons] = useState(null);
  const [timePatterns, setTimePatterns] = useState(null);
  const [correlations, setCorrelations] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
      const [ovRes, trRes, reRes, tpRes, coRes] = await Promise.all([
        analyticsService.getOverview(timeframe),
        analyticsService.getTrends(days),
        analyticsService.getFailureReasons(),
        analyticsService.getTimePatterns(),
        analyticsService.getCorrelations(),
      ]);

      setOverview(ovRes.data.data);
      setTrends(trRes.data.data);
      setReasons(reRes.data.data);
      setTimePatterns(tpRes.data.data);
      setCorrelations(coRes.data.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeframe]);

  if (loading) return <LoadingSpinner message="Aggregating habit telemetry..." />;

  const hasData = overview && overview.total_records > 0;

  // Chart 1: Daily Trends Line Chart
  const trendLineData = {
    labels: trends?.labels?.map((l) => l.slice(5)) || [],
    datasets: [
      {
        label: 'Success Rate (%)',
        data: trends?.rates || [],
        borderColor: '#7C3AED',
        backgroundColor: 'rgba(124, 58, 237, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  // Chart 2: Outcome Doughnut
  const outcomeDoughnutData = {
    labels: ['Completed', 'Failed', 'Partial', 'Skipped'],
    datasets: [
      {
        data: [
          overview?.completed || 0,
          overview?.failed || 0,
          overview?.partially_completed || 0,
          overview?.skipped || 0,
        ],
        backgroundColor: ['#10B981', '#F43F5E', '#F59E0B', '#3B82F6'],
        borderWidth: 0,
      },
    ],
  };

  // Chart 3: Top Failure Reasons Horizontal Bar
  const failureReasonsData = {
    labels: reasons?.labels?.slice(0, 6) || [],
    datasets: [
      {
        label: 'Failures Logged',
        data: reasons?.counts?.slice(0, 6) || [],
        backgroundColor: '#F43F5E',
        borderRadius: 6,
      },
    ],
  };

  // Chart 4: Weekday Completion Rate
  const weekdayData = {
    labels: timePatterns?.day_of_week?.map((d) => d.day.slice(0, 3)) || [],
    datasets: [
      {
        label: 'Success %',
        data: timePatterns?.day_of_week?.map((d) => d.completion_rate) || [],
        backgroundColor: '#8B5CF6',
        borderRadius: 6,
      },
    ],
  };

  // Chart 5: Time of Day Breakdown
  const timeOfDayData = {
    labels: timePatterns?.time_of_day?.map((t) => t.time_of_day) || [],
    datasets: [
      {
        label: 'Completed',
        data: timePatterns?.time_of_day?.map((t) => t.completed) || [],
        backgroundColor: '#7C3AED',
        borderRadius: 6,
      },
      {
        label: 'Failed',
        data: timePatterns?.time_of_day?.map((t) => t.failed) || [],
        backgroundColor: '#FDA4AF',
        borderRadius: 6,
      },
    ],
  };

  const chartDefaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { size: 11, family: 'Inter' } } },
    },
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Analytics & Failure Telemetry
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Empirical metrics computed directly from your habit execution database.
          </p>
        </div>

        {/* Timeframe Filter */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200/90 shadow-xs self-start sm:self-auto">
          {['7d', '30d', '90d'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                timeframe === tf
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tf.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <EmptyState
          title="Insufficient analytics telemetry"
          description="Log daily habit sessions to unlock completion trendlines, time-of-day heatmaps, and failure reason distributions."
          actionLabel="Log a Habit Now"
          onAction={() => (window.location.href = '/tracking')}
        />
      ) : (
        <>
          {/* Top High-Level Overview Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Completion Rate
              </span>
              <span className="text-2xl font-bold text-slate-900 mt-1 block">
                {overview?.completion_rate}%
              </span>
              <span className="text-[11px] text-slate-500">
                {overview?.completed} completed of {overview?.valid_attempts} attempts
              </span>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Logged Failures
              </span>
              <span className="text-2xl font-bold text-rose-600 mt-1 block">
                {overview?.failed}
              </span>
              <span className="text-[11px] text-slate-500">
                {reasons?.total_failures || 0} with failure diagnostics
              </span>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Partial Sessions
              </span>
              <span className="text-2xl font-bold text-amber-600 mt-1 block">
                {overview?.partially_completed}
              </span>
              <span className="text-[11px] text-slate-500">Session started but interrupted</span>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Excused Skips
              </span>
              <span className="text-2xl font-bold text-blue-600 mt-1 block">
                {overview?.skipped}
              </span>
              <span className="text-[11px] text-slate-500">Rest days / illness excused</span>
            </div>
          </div>

          {/* Row 1: Trendline & Outcomes Doughnut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Success Rate Trend Over Time</h3>
                  <p className="text-xs text-slate-500">Daily completion percentage over {timeframe}</p>
                </div>
              </div>
              <div className="h-64">
                <Line
                  data={trendLineData}
                  options={{
                    ...chartDefaultOptions,
                    scales: {
                      y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } },
                      x: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Outcomes Distribution</h3>
                <p className="text-xs text-slate-500 mb-4">Proportion of recorded statuses</p>
                <div className="h-52 flex items-center justify-center">
                  <Doughnut data={outcomeDoughnutData} options={chartDefaultOptions} />
                </div>
              </div>
              <div className="text-[11px] text-slate-400 text-center pt-2 border-t border-slate-100">
                Total Logs: {overview?.total_records}
              </div>
            </div>
          </div>

          {/* Row 2: Failure Reasons & Day-of-Week */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Failure Reasons Bar Chart */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">Top Reported Failure Reasons</h3>
              <p className="text-xs text-slate-500 mb-4">Primary friction causes identified by user</p>
              {reasons?.counts?.length > 0 ? (
                <div className="h-64">
                  <Bar
                    data={failureReasonsData}
                    options={{
                      ...chartDefaultOptions,
                      indexAxis: 'y',
                      scales: {
                        x: { ticks: { stepSize: 1, precision: 0 } },
                        y: { grid: { display: false } },
                      },
                    }}
                  />
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                  No failure reasons logged yet.
                </div>
              )}
            </div>

            {/* Day of Week Success Rate */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">Consistency by Day of the Week</h3>
              <p className="text-xs text-slate-500 mb-4">Success percentage from Monday to Sunday</p>
              <div className="h-64">
                <Bar
                  data={weekdayData}
                  options={{
                    ...chartDefaultOptions,
                    scales: {
                      y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } },
                      x: { grid: { display: false } },
                    },
                  }}
                />
              </div>
            </div>

          </div>

          {/* Row 3: Time of Day & Contextual Correlation Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Time of Day Comparison */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">Performance by Time of Day</h3>
              <p className="text-xs text-slate-500 mb-4">Morning vs Afternoon vs Evening vs Night</p>
              <div className="h-60">
                <Bar data={timeOfDayData} options={chartDefaultOptions} />
              </div>
            </div>

            {/* Environmental / Physiological Correlation Summary */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Friction Telemetry Averages</h3>
                <p className="text-xs text-slate-500 mb-4">Values recorded during habit breakdowns</p>

                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Moon className="w-4 h-4 text-indigo-500" />
                      <span className="text-xs text-slate-700 font-medium">Avg Sleep Prior to Misses</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {correlations?.averages?.avg_sleep_hours ? `${correlations.averages.avg_sleep_hours} hrs` : 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-slate-700 font-medium">Avg Energy Level</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {correlations?.averages?.avg_energy_rating ? `${correlations.averages.avg_energy_rating}/10` : 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-orange-500" />
                      <span className="text-xs text-slate-700 font-medium">Avg Workload Pressure</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {correlations?.averages?.avg_workload_rating ? `${correlations.averages.avg_workload_rating}/10` : 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Smile className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs text-slate-700 font-medium">Avg Mood Score</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {correlations?.averages?.avg_mood_rating ? `${correlations.averages.avg_mood_rating}/10` : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 mt-4 pt-2 border-t border-slate-100">
                Correlations calculated from {correlations?.sleep_counts || 0} contextual failure logs.
              </p>
            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default AnalyticsPage;
