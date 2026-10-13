import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = "Loading HabitLens data..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-3">
      <Loader2 className="w-7 h-7 text-purple-600 animate-spin" />
      <span className="text-xs font-medium text-slate-500">{message}</span>
    </div>
  );
};

export default LoadingSpinner;
