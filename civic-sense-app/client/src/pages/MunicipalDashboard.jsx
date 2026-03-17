import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  ClipboardList, 
  CheckCircle, 
  Clock, 
  MessageSquare,
  Loader2,
  Calendar,
  MapPin,
  ChevronRight,
  TrendingUp,
  X,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MunicipalDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: '', comment: '', estimatedCompletion: '' });
  const [stats, setStats] = useState({ totalActionable: 0, active: 0, resolved: 0 });

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/issues/all`);
      const allData = res.data;
      
      // Calculate Stats
      const actionable = allData.filter(i => i.status === 'VERIFIED' || i.status === 'IN_PROGRESS');
      const active = allData.filter(i => i.status === 'IN_PROGRESS');
      const resolved = allData.filter(i => i.status === 'RESOLVED');

      setStats({
        totalActionable: actionable.length,
        active: active.length,
        resolved: resolved.length
      });

      // Filter for list (verified but not resolved)
      setIssues(allData.filter(i => i.status !== 'REPORTED' && i.status !== 'RESOLVED'));
    } catch (err) {
      toast.error('Failed to sync workspace');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/municipal/issues/${selectedIssue._id}/status`, statusUpdate);
      toast.success('Progress node updated');
      setSelectedIssue(null);
      fetchIssues();
    } catch (err) {
      toast.error('Link to system failed');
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'VERIFIED': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      case 'IN_PROGRESS': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'RESOLVED': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Municipal <span className="gradient-text">Operations</span></h2>
          <p className="text-slate-500 text-sm">Dispatch hub for active resolution and infrastructure maintenance.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="glass-card px-5 py-3 border border-white/5 flex items-center gap-4 shadow-cyan-500/5">
            <ClipboardList className="text-cyan-400 w-5 h-5" />
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Total Actionable</p>
              <p className="text-xl font-bold text-white tracking-tight">{stats.totalActionable}</p>
            </div>
          </div>

          <div className="glass-card px-5 py-3 border border-white/5 flex items-center gap-4 shadow-amber-500/5">
            <TrendingUp className="text-amber-400 w-5 h-5 animate-pulse" />
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Active Ops</p>
              <p className="text-xl font-bold text-white tracking-tight">{stats.active}</p>
            </div>
          </div>

          <div className="glass-card px-5 py-3 border border-white/5 flex items-center gap-4 shadow-emerald-500/5">
            <CheckCircle className="text-emerald-400 w-5 h-5 shadow-[0_0_10px_#10b981]" />
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Resolved & Terminated</p>
              <p className="text-xl font-bold text-white tracking-tight">{stats.resolved}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {issues.length > 0 ? (
            issues.map((issue) => (
              <motion.div
                key={issue._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card overflow-hidden group border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent"
              >
                <div className="h-44 relative overflow-hidden">
                  <img src={`${import.meta.env.VITE_API_URL}${issue.image}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                  <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(issue.status)}`}>
                      {issue.status}
                    </span>
                    <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold text-white flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-cyan-400" />
                      Priority: {issue.priorityScore}
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{issue.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{issue.description}</p>
                  </div>

                  <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-t border-white/5 pt-4">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                      Sector Alpha
                    </div>
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setSelectedIssue(issue);
                      setStatusUpdate({ status: issue.status, comment: '', estimatedCompletion: '' });
                    }}
                    className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/10 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <ClipboardList className="w-4 h-4 text-cyan-400" />
                    Transplant Progress
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-24 text-center glass-card border border-white/5">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Workspace Synchronized</h3>
              <p className="text-slate-500">No pending dispatch requirements for your department.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Update Modal */}
      <AnimatePresence>
        {selectedIssue && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-panel border border-white/10 p-8 md:p-12 max-w-lg w-full relative"
            >
              <button 
                onClick={() => setSelectedIssue(null)}
                className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold text-white mb-2">Update Operational <span className="text-cyan-400">Status</span></h2>
              <p className="text-slate-500 text-sm mb-6">Incident: {selectedIssue.title}</p>

              <div className="mb-8 p-5 bg-white/5 border border-white/5 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  Reference Log (User Description)
                </p>
                <p className="text-sm text-slate-300 leading-relaxed italic max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                  "{selectedIssue.description}"
                </p>
                <button 
                  type="button"
                  onClick={() => handleDownload(`${import.meta.env.VITE_API_URL}${selectedIssue.image}`, selectedIssue.title)}
                  className="mt-4 flex items-center gap-2 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-widest"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Visual Evidence
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Target Status</label>
                  <select 
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500/50 transition-all font-bold"
                    value={statusUpdate.status}
                    onChange={e => setStatusUpdate({...statusUpdate, status: e.target.value})}
                  >
                    <option value="VERIFIED" className="bg-[#0a0a0c]">VERIFIED (QUEUED)</option>
                    <option value="IN_PROGRESS" className="bg-[#0a0a0c]">IN PROGRESS (ACTIVE)</option>
                    <option value="RESOLVED" className="bg-[#0a0a0c]">RESOLVED (TERMINATED)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Completion Projection</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                    <input 
                      type="date"
                      className="w-full pl-12 pr-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500/50 transition-all"
                      value={statusUpdate.estimatedCompletion}
                      onChange={e => setStatusUpdate({...statusUpdate, estimatedCompletion: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operational Logs</label>
                  <textarea 
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:border-cyan-500/50 transition-all min-h-[120px] resize-none placeholder:text-slate-700"
                    placeholder="Describe specific field actions or deployment markers..."
                    value={statusUpdate.comment}
                    onChange={e => setStatusUpdate({...statusUpdate, comment: e.target.value})}
                    required
                  />
                </div>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full neon-btn flex items-center justify-center gap-3 mt-4 py-4"
                >
                  Confirm Deployment Update
                  <CheckCircle className="w-5 h-5" />
                </motion.button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MunicipalDashboard;

