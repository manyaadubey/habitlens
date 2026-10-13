import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Cpu, CheckCircle2, AlertTriangle, ArrowRight, Activity } from 'lucide-react';
import { riskService } from '../services/api';

const RiskAssessmentModal = ({ isOpen, onClose, habit }) => {
  if (!isOpen || !habit) return null;

  const [sleepDuration, setSleepDuration] = useState(7.0);
  const [workloadRating, setWorkloadRating] = useState(6);
  const [energyRating, setEnergyRating] = useState(6);
  const [timeOfDay, setTimeOfDay] = useState(habit.preferred_time || 'morning');
  const [loading, setLoading] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);

  const runAssessment = async () => {
    setLoading(true);
    try {
      const res = await riskService.assessRisk(habit.id, {
        sleep_duration: parseFloat(sleepDuration),
        workload_rating: parseInt(workloadRating, 10),
        energy_rating: parseInt(energyRating, 10),
        time_of_day: timeOfDay,
      });
      setAssessmentResult(res.data.data);
    } catch (err) {
      console.error('Error assessing risk:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && habit) {
      runAssessment();
    }
  }, [isOpen, habit]);

  const baseline = assessmentResult?.baseline_assessment;
  const ml = assessmentResult?.ml_assessment;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-purple-50/60 to-teal-50/50">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
              <Activity className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Failure Risk Simulator</h3>
              <p className="text-xs text-slate-500">Estimating friction probability for {habit.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Controls */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Simulate Your Session Environment
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">
                  Sleep Duration: <strong className="text-slate-900">{sleepDuration} hrs</strong>
                </label>
                <input
                  type="range"
                  min="4"
                  max="10"
                  step="0.5"
                  value={sleepDuration}
                  onChange={(e) => setSleepDuration(e.target.value)}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">
                  Workload Pressure: <strong className="text-slate-900">{workloadRating}/10</strong>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={workloadRating}
                  onChange={(e) => setWorkloadRating(e.target.value)}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">
                  Physical / Mental Energy: <strong className="text-slate-900">{energyRating}/10</strong>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={energyRating}
                  onChange={(e) => setEnergyRating(e.target.value)}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">Attempt Time Slot</label>
                <select
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 p-1.5 bg-white"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                </select>
              </div>
            </div>

            <button
              onClick={runAssessment}
              disabled={loading}
              className="mt-2 w-full text-xs font-semibold py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              {loading ? 'Evaluating...' : 'Recalculate Risk Score'}
            </button>
          </div>

          {/* Assessment Output */}
          {baseline && (
            <div className="space-y-4">
              
              {/* Score Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Statistical / Heuristic Card */}
                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-medium capitalize">{baseline.assessment_type.replace('_', ' ')} Score</span>
                    <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                      {baseline.confidence} Confidence
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-slate-900">{baseline.risk_score}/100</span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        baseline.risk_category === 'High'
                          ? 'bg-rose-100 text-rose-700'
                          : baseline.risk_category === 'Medium'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {baseline.risk_category} Risk
                    </span>
                  </div>
                </div>

                {/* Scikit-Learn ML Model Card */}
                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="flex items-center gap-1 font-medium">
                      <Cpu className="w-3.5 h-3.5 text-purple-600" />
                      Logistic Regression ML
                    </span>
                    <span className="text-[11px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-mono">
                      {ml?.ml_available ? 'Holdout Validated' : 'Heuristic Fallback'}
                    </span>
                  </div>
                  {ml?.ml_available ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-purple-700">
                        {ml.predicted_failure_percent}%
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        Failure probability (F1: {ml.confidence_score})
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-1">
                      {ml?.reason || 'Requires 20+ authentic training attempts to unlock ML prediction.'}
                    </div>
                  )}
                </div>

              </div>

              {/* Contributing Factors */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Contributing Factors Breakdown
                </h4>
                <div className="space-y-1.5">
                  {baseline.contributing_factors?.map((f, i) => (
                    <div key={i} className="flex items-start justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200/60">
                      <div>
                        <span className="font-semibold text-slate-800">{f.factor}</span>
                        <p className="text-slate-500 text-[11px] mt-0.5">{f.detail}</p>
                      </div>
                      <span className="font-mono font-medium text-slate-700 text-[11px] px-1.5 py-0.5 bg-white rounded border border-slate-200">
                        {f.impact}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Mitigation */}
              <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-purple-900 block">Recommended Session Action</span>
                  <p className="text-xs text-purple-800 mt-0.5">{baseline.suggested_mitigation}</p>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default RiskAssessmentModal;
