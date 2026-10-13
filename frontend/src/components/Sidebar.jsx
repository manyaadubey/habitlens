import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  BarChart3,
  Lightbulb,
  Sparkles,
  Cpu,
  Settings,
  HelpCircle,
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/habits', label: 'My Habits', icon: CheckSquare },
  { path: '/tracking', label: 'Daily Tracking', icon: CalendarDays },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/insights', label: 'Failure Insights', icon: Lightbulb },
  { path: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { path: '/ml-risk', label: 'ML Risk Engine', icon: Cpu },
  { path: '/settings', label: 'Settings', icon: Settings },
];

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden backdrop-blur-sm"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo */}
          <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm font-bold text-base">
              H
            </div>
            <div>
              <span className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-1">
                Habit<span className="text-purple-600">Lens</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-mono">CSE Analytics</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Workspace
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-purple-50 text-purple-700 shadow-xs font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer info box */}
        <div className="p-4 m-4 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
            <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
            <span>Academic CSE Project</span>
          </div>
          <p className="leading-tight text-slate-500">
            Intelligent habit failure analysis using genuine user telemetry & scikit-learn.
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
