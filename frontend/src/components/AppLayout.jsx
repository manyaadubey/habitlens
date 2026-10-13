import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import HabitFormModal from './HabitFormModal';
import { habitService } from '../services/api';

const AppLayout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isNewHabitModalOpen, setIsNewHabitModalOpen] = useState(false);
  const [isSubmittingHabit, setIsSubmittingHabit] = useState(false);

  const handleCreateHabit = async (habitData) => {
    setIsSubmittingHabit(true);
    try {
      await habitService.createHabit(habitData);
      setIsNewHabitModalOpen(false);
      // Trigger a page refresh / custom event so listening components update
      window.dispatchEvent(new Event('habit-created'));
    } catch (err) {
      console.error('Failed to create habit:', err);
      alert(err.response?.data?.message || 'Failed to create habit');
    } finally {
      setIsSubmittingHabit(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onOpenMobileSidebar={() => setIsMobileOpen(true)}
          onOpenNewHabitModal={() => setIsNewHabitModalOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Quick Add Habit Modal */}
      <HabitFormModal
        isOpen={isNewHabitModalOpen}
        onClose={() => setIsNewHabitModalOpen(false)}
        onSubmit={handleCreateHabit}
        isSubmitting={isSubmittingHabit}
      />
    </div>
  );
};

export default AppLayout;
