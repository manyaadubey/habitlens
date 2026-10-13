import React, { useState, useEffect } from 'react';
import { Sparkles, ThumbsUp, Check, X, Filter, RefreshCw } from 'lucide-react';
import RecommendationCard from '../components/RecommendationCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { recommendationService } from '../services/api';

const STATUS_FILTERS = [
  { id: 'all', label: 'All Recommendations' },
  { id: 'active', label: 'Active Suggestions' },
  { id: 'helpful', label: 'Marked Helpful' },
  { id: 'completed', label: 'Applied' },
  { id: 'dismissed', label: 'Dismissed' },
];

const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('active');

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await recommendationService.getRecommendations(
        statusFilter === 'all' ? undefined : statusFilter
      );
      setRecommendations(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [statusFilter]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await recommendationService.updateStatus(id, newStatus);
      fetchRecommendations();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Personalized Action Recommendations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Deterministic behavioral strategies derived directly from detected failure patterns.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 bg-white p-1 rounded-xl border border-slate-200/90 shadow-xs self-start sm:self-auto">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                statusFilter === f.id
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Generating tailored habit recommendations..." />
      ) : recommendations.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations in this view"
          description="Continue tracking your habits to generate new adaptive recommendations."
          actionLabel="View All Recommendations"
          onAction={() => setStatusFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recommendations.map((rec) => (
            <RecommendationCard
              key={rec.id}
              recommendation={rec}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

    </div>
  );
};

export default RecommendationsPage;
