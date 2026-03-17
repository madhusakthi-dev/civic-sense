import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Clock, 
  MapPin, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  Filter,
  Image as ImageIcon,
  MessageSquare,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/issues/my`);
        setIssues(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'REPORTED': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20 shadow-[0_0_10px_rgba(34,211,238,0.2)]';
      case 'VERIFIED': return 'text-blue-400 bg-blue-400/10 border-blue-400/20 shadow-[0_0_10px_rgba(96,165,250,0.2)]';
      case 'IN_PROGRESS': return 'text-amber-400 bg-amber-400/10 border-amber-400/20 shadow-[0_0_10px_rgba(251,191,36,0.2)]';
      case 'RESOLVED': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20 shadow-[0_0_10px_rgba(52,211,153,0.2)]';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  const filteredIssues = filter === 'ALL' 
    ? issues 
    : issues.filter(i => i.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-white tracking-tight">Issue Tracking</h2>
        <div className="flex items-center gap-2 p-1.5 glass-panel rounded-2xl overflow-x-auto">
          {['ALL', 'REPORTED', 'IN_PROGRESS', 'RESOLVED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all uppercase tracking-widest whitespace-nowrap ${
                filter === f ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredIssues.length > 0 ? (
            filteredIssues.map((issue) => (
              <motion.div
                key={issue._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass-card overflow-hidden group border border-white/5"
              >
                {/* Image Section */}
                <div className="h-48 relative overflow-hidden">
                  <img 
                    src={`${import.meta.env.VITE_API_URL}${issue.image}`} 
                    alt={issue.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold border ${getStatusColor(issue.status)}`}>
                      {issue.status}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{issue.title}</h3>
                    <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{issue.description}</p>
                  </div>

                  <div className="pt-4 border-t border-white/5 space-y-2">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium italic">
                      <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                      {issue.location?.lat !== null && issue.location?.lng !== null ? (
                        `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}`
                      ) : (
                        issue.location?.address || 'Location Specified'
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium italic">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(issue.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </div>
                  </div>

                  <button className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 text-slate-300 text-xs font-bold hover:bg-white/10 transition-colors uppercase tracking-widest group/btn">
                    View Full Details
                    <ChevronRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center glass-card border border-white/5">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-slate-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No issues found</h3>
              <p className="text-slate-500">Your reporting history is clear for this filter.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MyIssues;

