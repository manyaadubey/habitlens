import React, { useState, useEffect } from 'react';
import {
  Cpu,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Layers,
  BarChart,
  HelpCircle,
  RefreshCw,
  Play,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import RiskAssessmentModal from '../components/RiskAssessmentModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { riskService, habitService } from '../services/api';

const RiskPredictionPage = () => {
  const [mlData, setMlData] = useState(null);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHabitForSim, setSelectedHabitForSim] = useState(null);
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [mlRes, hRes] = await Promise.all([
        riskService.getMLStatus(),
        habitService.getHabits({ status: 'active' }),
      ]);
      setMlData(mlRes.data.data);
      setHabits(hRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner message="Checking ML model status and holdout evaluations..." />;

  const isModelTrained = mlData?.available;
  const metrics = mlData?.metrics || {};
  const cm = metrics.confusion_matrix || [[0, 0], [0, 0]];
  const features = mlData?.feature_importance || [];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Machine Learning Risk Engine
            </h1>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                isModelTrained
                  ? 'bg-purple-100 text-purple-800 border-purple-200'
                  : 'bg-amber-100 text-amber-800 border-amber-200'
              }`}
            >
              {isModelTrained ? 'Model Active & Evaluated' : 'Heuristic Baseline Fallback'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Binary classification using scikit-learn trained on authentic user telemetry.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retrain / Evaluate</span>
        </button>
      </div>

      {/* CSE Technical Methodology Box */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
          <Cpu className="w-4 h-4" />
          <span>Technical Architecture & ML Validation Strategy</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          The ML module utilizes <strong>L2-Regularized Logistic Regression</strong> trained on 8 genuine behavioral features (target duration, weekday, weekend indicator, time-of-day code, category, sleep duration, workload rating, energy rating). The pipeline incorporates standard scaling, class weight balancing, and holdout cross-validation. If training records are fewer than 20 or classes are unbalanced, HabitLens falls back to transparent heuristic scoring to maintain scientific credibility.
        </p>
      </div>

      {!isModelTrained ? (
        <EmptyState
          icon={Cpu}
          title="Model training requires more historical samples"
          description={
            mlData?.message ||
            'At least 20 labeled tracking records (with at least 5 completed and 5 failed sessions) are required to train a statistically reliable classification model. You can seed demo data in Settings to inspect the live ML dashboard.'
          }
          actionLabel="Go to Settings to Seed Demo Telemetry"
          onAction={() => (window.location.href = '/settings')}
        />
      ) : (
        <>
          {/* Key ML Evaluation Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Test Accuracy"
              value={`${Math.round(metrics.accuracy * 100)}%`}
              subtitle="Holdout test accuracy"
              icon={ShieldCheck}
              color="purple"
            />
            <StatCard
              title="Precision"
              value={`${Math.round(metrics.precision * 100)}%`}
              subtitle="True positive failure precision"
              icon={Activity}
              color="teal"
            />
            <StatCard
              title="Recall"
              value={`${Math.round(metrics.recall * 100)}%`}
              subtitle="Failure sensitivity rate"
              icon={Layers}
              color="amber"
            />
            <StatCard
              title="F1-Score"
              value={`${Math.round(metrics.f1_score * 100)}%`}
              subtitle="Harmonic mean of precision & recall"
              icon={BarChart}
              color="rose"
            />
          </div>

          {/* Grid: Confusion Matrix & Feature Weights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Confusion Matrix Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Holdout Confusion Matrix (Test Set)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Evaluated on {mlData.test_samples} unseen test records (Stratified 25% holdout)
              </p>

              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-center font-mono my-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 uppercase font-bold block mb-1">
                    True Negatives
                  </span>
                  <span className="text-2xl font-extrabold text-emerald-900">{cm[0]?.[0] || 0}</span>
                  <span className="text-[10px] text-emerald-600 block mt-1">Correctly Completed</span>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] text-amber-800 uppercase font-bold block mb-1">
                    False Positives
                  </span>
                  <span className="text-2xl font-extrabold text-amber-900">{cm[0]?.[1] || 0}</span>
                  <span className="text-[10px] text-amber-600 block mt-1">Type I Error</span>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] text-amber-800 uppercase font-bold block mb-1">
                    False Negatives
                  </span>
                  <span className="text-2xl font-extrabold text-amber-900">{cm[1]?.[0] || 0}</span>
                  <span className="text-[10px] text-amber-600 block mt-1">Type II Error</span>
                </div>

                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="text-[10px] text-rose-800 uppercase font-bold block mb-1">
                    True Positives
                  </span>
                  <span className="text-2xl font-extrabold text-rose-900">{cm[1]?.[1] || 0}</span>
                  <span className="text-[10px] text-rose-600 block mt-1">Correctly Predicted Failures</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 text-center mt-3">
                Total genuine training samples: {mlData.total_samples} ({mlData.train_samples} train, {mlData.test_samples} test)
              </p>
            </div>

            {/* Feature Importance Weights */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Feature Coefficients (Logistic Regression)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Relative influence of features on failure risk (positive weight = increases failure risk)
              </p>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {features.map((feat, i) => {
                  const isPositive = feat.weight > 0;
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 text-xs"
                    >
                      <span className="font-semibold text-slate-800 capitalize">
                        {feat.feature.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded ${
                          isPositive
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isPositive ? `+${feat.weight}` : feat.weight}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Habit Simulator Trigger Section */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Interactive Habit Risk Simulator</h3>
                <p className="text-xs text-slate-500">
                  Select an active habit and simulate upcoming conditions to test ML vs Heuristic output.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {habits.map((h) => (
                <div
                  key={h.id}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-purple-300 bg-slate-50/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">{h.name}</span>
                    <span className="text-[11px] text-slate-400 capitalize">{h.preferred_time} slot &bull; {h.target_duration}m</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedHabitForSim(h);
                      setIsSimModalOpen(true);
                    }}
                    className="p-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-xs transition-colors"
                    title="Simulate Risk"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Simulator Modal */}
      <RiskAssessmentModal
        isOpen={isSimModalOpen}
        onClose={() => setIsSimModalOpen(false)}
        habit={selectedHabitForSim}
      />

    </div>
  );
};

export default RiskPredictionPage;
