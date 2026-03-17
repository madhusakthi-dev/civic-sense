import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, Bell, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const getTitle = (path) => {
    if (path.includes('dashboard')) return 'Dashboard Overview';
    if (path.includes('report')) return 'New Issue Report';
    if (path.includes('my-issues')) return 'Track Your Issues';
    if (path.includes('admin')) return 'Admin Verification Controller';
    if (path.includes('municipal')) return 'Municipal Task Portal';
    if (path.includes('notifications')) return 'System Notifications';
    return 'CivicSense Portal';
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0c] bg-mesh relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-w-0 relative z-10 lg:pl-72">
        <header className="h-20 glass-panel border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button 
              className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <motion.h1 
              key={location.pathname}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-xl font-bold text-white tracking-tight"
            >
              {getTitle(location.pathname)}
            </motion.h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-slate-400 focus-within:border-cyan-500/50 transition-all">
              <Search className="w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search issues..." 
                className="bg-transparent border-none outline-none text-sm text-slate-200 placeholder:text-slate-500 w-48"
              />
            </div>
            
            <button className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-cyan-400 transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-cyan-500 rounded-full shadow-[0_0_8px_#22d3ee]" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Layout;
