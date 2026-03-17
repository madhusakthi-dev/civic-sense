import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  MapPin, 
  Bell, 
  Users, 
  LogOut, 
  Menu, 
  X,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const citizenLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/report', icon: MapPin, label: 'Report Issue' },
    { to: '/my-issues', icon: ClipboardList, label: 'My Issues' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
  ];

  const adminLinks = [
    { to: '/admin', icon: ShieldCheck, label: 'Verification' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const municipalLinks = [
    { to: '/municipal', icon: LayoutDashboard, label: 'My Tasks' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
  ];

  let links = citizenLinks;
  if (user?.role === 'ADMIN') links = adminLinks;
  if (user?.role === 'MUNICIPAL') links = municipalLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0a0a0c] border-r border-white/5 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col`}>
        {/* Logo Section */}
        <div className="p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <MapPin className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">CivicSense</h1>
              <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest neon-glow">Smart Governance</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 py-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `
                flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group
                ${isActive 
                  ? 'bg-cyan-600/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.05)]' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <link.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-cyan-400 neon-glow' : ''}`} />
                    <span className="font-medium">{link.label}</span>
                  </div>
                  {isActive && <motion.div layoutId="active-pill" className="w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_8px_#22d3ee]" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-6 mt-auto">
          <div className="glass-card p-4 border border-white/5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-white/10">
                <UserIcon className="w-5 h-5 text-slate-300" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{user?.role}</p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="w-full mt-4 flex items-center justify-center gap-2 py-2 text-xs font-bold text-red-400 hover:text-red-300 transition-colors uppercase tracking-widest relative z-20"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
