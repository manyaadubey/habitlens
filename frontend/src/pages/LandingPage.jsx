import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Cpu,
  BarChart3,
  ArrowRight,
  ShieldAlert,
  Clock,
  Sparkles,
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 sm:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm font-bold text-base">
            H
          </div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Habit<span className="text-purple-600">Lens</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded-xl hover:bg-slate-100 transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>Get Started Free</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-16 sm:py-24 max-w-5xl mx-auto text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 border border-purple-200/80 text-purple-700 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>CSE Pre-Final Year Project &bull; Intelligent Habit Failure Analysis</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight max-w-3xl leading-[1.15]">
          Understand Your Habits. <br />
          <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-teal-500 bg-clip-text text-transparent">
            Break Your Failure Patterns.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mt-6 leading-relaxed">
          Traditional habit trackers only tell you <em>that</em> you failed. HabitLens gathers environmental telemetry, analyzes friction factors, and predicts future breakdown risk.
        </p>

        <blockquote className="mt-4 text-xs font-semibold text-purple-700 italic bg-purple-50/60 px-4 py-1.5 rounded-full border border-purple-100">
          "Don't just track your habits. Understand why they fail."
        </blockquote>

        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8">
          <Link
            to="/register"
            className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
          >
            <span>Start Tracking Intelligently</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-all"
          >
            Explore Demo Workspace
          </Link>
        </div>

        {/* Live Example Habit-Insight Card */}
        <div className="w-full max-w-2xl mt-14 text-left">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 text-center">
            Example Telemetry & Pattern Detection
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-lg shadow-purple-500/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100/40 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Identified Pattern &bull; Study Sessions
              </span>
              <span className="text-[11px] font-mono text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                Holdout Test Set F1: 0.84
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Evening Sessions Suffer 3.2x Higher Distraction Risk
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Across 28 recorded attempts, your completion rate was <strong>85% in the morning</strong> vs <strong>42% after 8:00 PM</strong>. Reported fatigue and screen time (&gt;5h) were the primary drivers of evening breakdown.
            </p>
            <div className="p-3 rounded-xl bg-purple-50/80 border border-purple-100 text-xs text-purple-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
              <div>
                <strong>Recommended Action:</strong> Shift high-cognitive DSA study blocks to 7:30 AM. Cap evening reading to 20 minutes with phone in do-not-disturb mode.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white py-16 px-6 sm:px-12 border-y border-slate-200/70">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Workflow</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              From Breakdown to Breakthrough
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              The closed-loop diagnostic framework powering HabitLens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="w-7 h-7 rounded-lg bg-purple-600 text-white font-bold text-xs flex items-center justify-center mb-3">
                1
              </span>
              <h3 className="text-sm font-bold text-slate-900">Habit Scheduling</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Define commitments for studying, exercise, coding, and reading with target duration and preferred time slot.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center mb-3">
                2
              </span>
              <h3 className="text-sm font-bold text-slate-900">Failure Diagnostics</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                When a session misses the mark, log the primary reason (distraction, time, fatigue) and optional sleep/workload context.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold text-xs flex items-center justify-center mb-3">
                3
              </span>
              <h3 className="text-sm font-bold text-slate-900">Pattern Engine</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Python statistical algorithms cross-reference time, weekday, and physiological metrics to expose recurring bottlenecks.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center mb-3">
                4
              </span>
              <h3 className="text-sm font-bold text-slate-900">ML Risk & Action</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Simulate upcoming sessions with Scikit-learn classification models and receive deterministic behavioral adaptations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-16 px-6 sm:px-12 max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Features</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Engineered for Deep Personal Insights
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">10-Point Failure Taxonomy</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Standardized categorization covering distraction, fatigue, planning, friction, and environmental hurdles.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Interactive Visualizations</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Chart.js analytics for day-of-week heatmaps, session duration friction, and sleep vs completion correlations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Scikit-Learn ML Predictor</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Cross-validated Logistic Regression model trained exclusively on your authentic history with strict sample validation.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-8 px-6 sm:px-12 text-center text-xs text-slate-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">HabitLens</span>
            <span>&bull; Pre-Final Year CSE Web & ML Project</span>
          </div>
          <div>
            React &bull; Flask &bull; SQLite &bull; Scikit-Learn &bull; Tailwind CSS
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
