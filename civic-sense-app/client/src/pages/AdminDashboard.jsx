import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  ShieldCheck, 
  AlertCircle, 
  Send,
  Loader2,
  TrendingUp,
  BarChart3,
  Activity,
  MapPin,
  Search,
  Filter,
  X,
  Download,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIssue, setSelectedIssue] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [issuesRes, statsRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/api/issues/all`),
        axios.get(`${import.meta.env.VITE_API_URL}/api/admin/analytics`)
      ]);
      setIssues(issuesRes.data);
      setAnalytics(statsRes.data);
    } catch (err) {
      toast.error('Failed to load system data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (imageUrl, title) => {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error('Network response was not ok');
      
      const blob = await response.blob();
      const extension = imageUrl.split('.').pop().toLowerCase() || 'jpg';
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s+/g, '_')}_evidence.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      toast.error('Failed to download visual evidence. Access might be restricted.');
    }
  };

  const handleVerify = async (id) => {
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/admin/issues/${id}/verify`);
      toast.success('Report Verified');
      fetchData();
    } catch (err) {
      toast.error('Verification failed');
    }
  };

  const filteredIssues = issues.filter(i => 
    i.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const COLORS = ['#22d3ee', '#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899'];

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full"
      />
    </div>
  );

  return (
    <div className="space-y-10">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Administrative <span className="gradient-text">Command</span></h2>
          <p className="text-slate-500 text-sm">System-wide monitoring and incident verification hub.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-6 py-3 border border-white/5 flex items-center gap-4">
            <Activity className="text-cyan-400 w-5 h-5 shadow-[0_0_10px_#22d3ee]" />
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Active Nodes</p>
              <p className="text-xl font-bold text-white tracking-tight">{issues.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel p-8 border border-white/5"
        >
          <div className="flex items-center gap-3 mb-8">
            <BarChart3 className="text-cyan-400 w-5 h-5" />
            <h3 className="font-bold text-white tracking-tight">Deployment Distribution</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.departmental || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="_id" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel p-8 border border-white/5"
        >
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp className="text-indigo-400 w-5 h-5" />
            <h3 className="font-bold text-white tracking-tight">Status Matrix</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.status || []}
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="count"
                  stroke="none"
                >
                  {(analytics?.status || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Verification Controller */}
      <div className="glass-panel border border-white/5 overflow-hidden">
        <div className="p-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Verification Queue</h3>
            <p className="text-slate-500 text-sm">Validating incident reports for departmental dispatch.</p>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search telemetry..."
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-cyan-500/50 transition-all text-sm"
              />
            </div>
            <button className="p-3 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                <th className="px-8 py-5">Incident Payload</th>
                <th className="px-8 py-5">Origin / Class</th>
                <th className="px-8 py-5">Priority Score</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {filteredIssues.map((issue) => (
                  <motion.tr 
                    key={issue._id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white/[0.01] transition-colors group"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="relative h-12 w-12 shrink-0">
                          <img 
                            src={`${import.meta.env.VITE_API_URL}${issue.image}`} 
                            className="w-full h-full rounded-lg object-cover ring-1 ring-white/10 group-hover:ring-cyan-500/50 transition-all"
                          />
                          <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white mb-1 truncate">{issue.title}</p>
                          <p className="text-[11px] text-slate-500 truncate">{issue.reportedBy?.name || 'Citizen Alpha'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1.5">
                        <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-cyan-400 uppercase tracking-widest block w-fit">
                          {issue.category}
                        </span>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
                          <MapPin className="w-3 h-3" />
                          {new Date(issue.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-24 bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(issue.priorityScore * 10, 100)}%` }}
                            className={`h-full ${issue.priorityScore > 5 ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]' : 'bg-cyan-500 shadow-[0_0_10px_#22d3ee]'}`}
                          />
                        </div>
                        <span className="text-xs font-bold text-white">{issue.priorityScore}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button 
                          onClick={() => setSelectedIssue(issue)}
                          className="px-4 py-2 bg-white/5 border border-white/10 text-slate-300 text-[10px] font-bold rounded-lg hover:bg-white/10 transition-all flex items-center gap-2"
                        >
                          <Search className="w-3.5 h-3.5" />
                          VIEW
                        </button>
                        {issue.status === 'REPORTED' ? (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleVerify(issue._id)}
                            className="px-5 py-2.5 bg-cyan-600 text-white text-[10px] font-bold rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:bg-cyan-500 transition-all flex items-center justify-center gap-2"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            VERIFY
                          </motion.button>
                        ) : (
                          <div className="flex items-center gap-2 text-emerald-400 font-bold text-[10px] uppercase tracking-widest px-2">
                            <CheckCircle2 className="w-4 h-4" />
                            AUTH
                          </div>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedIssue && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel border border-white/10 p-8 md:p-10 max-w-2xl w-full relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedIssue(null)}
                className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-1/2">
                  <div className="aspect-video rounded-2xl overflow-hidden ring-1 ring-white/10">
                    <img 
                      src={`${import.meta.env.VITE_API_URL}${selectedIssue.image}`} 
                      className="w-full h-full object-cover"
                      alt="" 
                    />
                  </div>
                </div>

                <div className="flex-1 space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">{selectedIssue.title}</h2>
                    <span className="px-3 py-1 bg-cyan-600/10 border border-cyan-500/20 rounded-full text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
                      {selectedIssue.category}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5" />
                        Location / Address
                      </p>
                      <p className="text-sm text-slate-300 italic">
                        {selectedIssue.location?.address || `${selectedIssue.location?.lat}, ${selectedIssue.location?.lng}`}
                      </p>
                    </div>

                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Incident Log (Description)
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                        {selectedIssue.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/5 flex justify-end gap-4">
                <button 
                  onClick={() => handleDownload(`${import.meta.env.VITE_API_URL}${selectedIssue.image}`, selectedIssue.title)}
                  className="px-6 py-3 bg-white/5 border border-white/10 text-cyan-400 text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Evidence
                </button>
                <button 
                  onClick={() => setSelectedIssue(null)}
                  className="px-8 py-3 bg-white/5 border border-white/10 text-slate-300 text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-white/10 transition-all"
                >
                  Close
                </button>
                {selectedIssue.status === 'REPORTED' && (
                  <button 
                    onClick={() => {
                      handleVerify(selectedIssue._id);
                      setSelectedIssue(null);
                    }}
                    className="px-8 py-3 bg-cyan-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:bg-cyan-500 transition-all"
                  >
                    Verify & Authorize
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;

