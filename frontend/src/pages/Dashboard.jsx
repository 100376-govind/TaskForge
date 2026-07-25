import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Statistics from '../components/Statistics';
import TaskList from '../components/TaskList';
import TaskModal from '../components/TaskModal';
import DeleteModal from '../components/DeleteModal';

const Dashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Top Header */}
      <Navbar
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      {/* Main App Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          closeSidebar={() => setIsSidebarOpen(false)}
        />

        {/* Core Workspace Main View */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {/* Dashboard Analytics Counter Cards */}
          <Statistics />

          {/* Task Grid / List View */}
          <TaskList />
        </main>
      </div>

      {/* Global Dialog Modals */}
      <TaskModal />
      <DeleteModal />
    </div>
  );
};

export default Dashboard;
