import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Camera, 
  MapPin, 
  Send, 
  RefreshCw, 
  X, 
  CheckCircle2, 
  Zap,
  ShieldCheck,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const issueSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Please provide more details'),
  category: z.string().min(1, 'Category is required'),
  address: z.string().min(10, 'Please provide a full address for precise location'),
});

const ReportIssue = () => {
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(issueSchema)
  });

  useEffect(() => {
    // Automatically get GPS location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => toast.error('Location access denied. Please enable GPS.')
      );
    }
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCapturing(true);
      }
    } catch (err) {
      toast.error('Could not access camera');
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    stream?.getTracks().forEach(track => track.stop());
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvasRef.current.toDataURL('image/jpeg');
    setImage(dataUrl);
    stopCamera();
    
    // Refresh location on capture
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => console.log('Location refresh failed')
    );
  };

  const handleGalleryUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    if (!image) return toast.error('Incident evidence (image) is required');

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('address', data.address);
    if (location) {
      formData.append('lat', location.lat);
      formData.append('lng', location.lng);
    }
    
    try {
      const res = await fetch(image);
      const blob = await res.blob();
      formData.append('image', blob, 'capture.jpg');

      await axios.post(`${import.meta.env.VITE_API_URL}/api/issues/report`, formData);
      toast.success('Issue reported successfully!');
      reset();
      setImage(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to report issue');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 bg-cyan-600/20 border border-cyan-500/30 rounded-2xl shadow-[0_0_15px_rgba(6,182,212,0.2)]">
          <Zap className="w-6 h-6 text-cyan-400 neon-glow" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Report Incident</h2>
          <p className="text-slate-400 text-sm">Real-time civic reporting with verified visual evidence.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Media Capture */}
        <div className="space-y-6">
          <div className="glass-panel rounded-[32px] overflow-hidden border border-white/5 relative bg-black">
            <AnimatePresence mode="wait">
              {!isCapturing && !image ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="aspect-square flex flex-col items-center justify-center p-12 text-center"
                >
                  <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 group cursor-pointer hover:bg-white/10 transition-all" onClick={startCamera}>
                    <Camera className="w-10 h-10 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <h4 className="text-lg font-bold text-white mb-2">Initialize Visual Evidence</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">System requires a photograph to process verified reports.</p>
                  <div className="flex flex-wrap gap-4 mt-8 justify-center">
                    <button 
                      onClick={startCamera}
                      className="px-8 py-3 bg-cyan-600/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-widest rounded-full hover:bg-cyan-600 transition-all hover:text-white flex items-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      Live Capture
                    </button>
                    <button 
                      onClick={() => fileInputRef.current.click()}
                      className="px-8 py-3 bg-white/5 border border-white/10 text-slate-300 text-xs font-bold uppercase tracking-widest rounded-full hover:bg-white/10 transition-all flex items-center gap-2"
                    >
                      <Zap className="w-4 h-4 text-amber-400" />
                      Gallery Upload
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleGalleryUpload}
                    />
                  </div>
                </motion.div>
              ) : isCapturing ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="relative aspect-square"
                >
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale-[0.3]" />
                  <div className="absolute inset-0 border-[20px] border-black/20 pointer-events-none" />
                  <div className="absolute top-1/2 left-0 w-full h-[1px] bg-cyan-500/30 shadow-[0_0_10px_#22d3ee] animate-pulse" />
                  <div className="absolute left-1/2 top-0 h-full w-[1px] bg-cyan-500/30 shadow-[0_0_10px_#22d3ee] animate-pulse" />
                  
                  <div className="absolute bottom-10 left-0 w-full flex justify-center gap-4">
                    <button onClick={stopCamera} className="p-4 bg-red-600/20 border border-red-500/30 rounded-full text-red-500 hover:bg-red-600 hover:text-white transition-all">
                      <X className="w-6 h-6" />
                    </button>
                    <button onClick={capturePhoto} className="p-6 bg-cyan-600 rounded-full text-white shadow-[0_0_20px_rgba(6,182,212,0.5)] active:scale-90 transition-all">
                      <Camera className="w-8 h-8" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ scale: 1.1, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative aspect-square"
                >
                  <img src={image} className="w-full h-full object-cover" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button onClick={() => { setImage(null); startCamera(); }} className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-white hover:text-cyan-400 transition-all">
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6 p-4 glass-panel rounded-2xl border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      <span className="text-[10px] font-bold text-white uppercase tracking-widest">Image Verified</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="glass-card p-6 border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl transition-colors ${location ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-500'}`}>
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Geolocation Data</p>
                <p className="text-sm font-bold text-white">
                  {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Awaiting sync...'}
                </p>
              </div>
            </div>
            {location && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="glass-card p-8 md:p-12 border border-white/5 space-y-8">
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Incident Parameters</h3>
            <p className="text-slate-500 text-sm">Fill in the technical specifications of the issue.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Incident Title</label>
              <input 
                {...register('title')}
                placeholder="e.g., Main Street Pothole"
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
              />
              {errors.title && <p className="text-red-400 text-[10px] font-bold uppercase tracking-wider pl-1">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Category / Department</label>
              <select 
                {...register('category')}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:border-cyan-500/50 outline-none transition-all"
              >
                <option value="" className="bg-[#0a0a0c]">Select Classification</option>
                <option value="Potholes" className="bg-[#0a0a0c]">Potholes</option>
                <option value="Garbage accumulation" className="bg-[#0a0a0c]">Garbage accumulation</option>
                <option value="Broken streetlights" className="bg-[#0a0a0c]">Broken streetlights</option>
                <option value="Water leakage" className="bg-[#0a0a0c]">Water leakage</option>
                <option value="Drainage blockage" className="bg-[#0a0a0c]">Drainage blockage</option>
                <option value="Other" className="bg-[#0a0a0c]">General / Other</option>
              </select>
              {errors.category && <p className="text-red-400 text-[10px] font-bold uppercase tracking-wider pl-1">{errors.category.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Precise Address / Location</label>
              <textarea 
                {...register('address')}
                rows={2}
                placeholder="Enter the exact street, landmark, or area..."
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600 resize-none"
              />
              {errors.address && <p className="text-red-400 text-[10px] font-bold uppercase tracking-wider pl-1">{errors.address.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Detailed Log</label>
              <textarea 
                {...register('description')}
                rows={4}
                placeholder="Provide specific technical markers or details..."
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600 resize-none"
              />
              {errors.description && <p className="text-red-400 text-[10px] font-bold uppercase tracking-wider pl-1">{errors.description.message}</p>}
            </div>

            <div className="p-4 bg-cyan-600/5 border border-cyan-500/10 rounded-2xl flex gap-4">
              <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-400 leading-relaxed">
                By submitting, you verify that this report is accurate and captured live. False reporting may result in account restriction.
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isSubmitting}
              className="w-full neon-btn flex items-center justify-center gap-3 mt-4"
            >
              {isSubmitting ? 'Transmitting Data...' : 'Submit System Report'}
              <Send className="w-5 h-5" />
            </motion.button>
          </form>
        </div>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ReportIssue;

