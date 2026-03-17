import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  Plus, 
  MapPin, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Zap,
  TrendingUp,
  MessageSquare
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
  });

  useEffect(() => {
    if (user?.role === 'ADMIN') navigate('/admin');
    if (user?.role === 'MUNICIPAL') navigate('/municipal');
  }, [user, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/issues/my`);
        const total = res.data.length;
        const resolved = res.data.filter(i => i.status === 'RESOLVED').length;
        setStats({
          total,
          resolved,
          pending: total - resolved
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Reported', value: stats.total, icon: AlertCircle, color: 'text-cyan-400', glow: 'shadow-cyan-500/10' },
    { label: 'Active Tasks', value: stats.pending, icon: Zap, color: 'text-amber-400', glow: 'shadow-amber-500/10' },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, color: 'text-emerald-400', glow: 'shadow-emerald-500/10' },
  ];

  return (
    <div className="space-y-10">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Welcome back, <span className="gradient-text">{user?.name}</span>
          </h2>
          <p className="text-slate-400">Monitoring your community's pulse and reporting civic needs.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/report')}
          className="neon-btn flex items-center gap-2 group"
        >
          <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
          Report New Issue
        </motion.button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`glass-card p-6 border border-white/5 ${stat.glow}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-white/5 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-500/50" />
            </div>
            <p className="text-4xl font-bold text-white mb-1 tracking-tight">{stat.value}</p>
            <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity / Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <MessageSquare className="w-24 h-24 text-cyan-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            Quick Guidelines
          </h3>
          <ul className="space-y-4">
            {[
              'Always use live location for accuracy.',
              'Capture clear, well-lit photos of the issue.',
              'Check if the issue is already reported nearby.',
              'Details help municipal offices respond faster.'
            ].map((text, i) => (
              <li key={i} className="flex gap-3 text-slate-400">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_#22d3ee]" />
                <span className="text-sm">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-8 border border-white/5 bg-gradient-to-br from-cyan-600/10 to-transparent">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Community Impact
          </h3>
          <p className="text-slate-400 mb-6 leading-relaxed">
            Your contributions help build a smarter, safer, and cleaner city. Total issues resolved in your area this month: <span className="text-white font-bold">142</span>.
          </p>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '75%' }}
              transition={{ duration: 1.5, delay: 0.5 }}
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 shadow-[0_0_15px_#22d3ee]" 
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-3 uppercase tracking-widest font-bold">Community Resilience Progress</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
