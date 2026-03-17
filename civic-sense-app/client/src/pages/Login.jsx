import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  User, 
  Lock, 
  ArrowRight, 
  Eye, 
  EyeOff,
  Building2
} from 'lucide-react';
import { motion } from 'framer-motion';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or User ID is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    try {
      await login(data.identifier, data.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 md:p-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl bg-white rounded-[40px] overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[600px]"
      >
        {/* Left Side - Image/Branding */}
        <div className="md:w-1/2 relative overflow-hidden group">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" 
            style={{ 
              backgroundImage: 'url("https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&q=80&w=1000")' // Professional city neon night
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <div className="absolute inset-0 p-12 flex flex-col justify-between text-white">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-5xl font-serif italic mb-2 tracking-tight">CivicSense</h2>
              <p className="text-lg text-white/80 font-light tracking-wide">Enhancing community life through technology.</p>
            </motion.div>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-auto"
            >
              <p className="text-2xl font-medium mb-1">connected & smart</p>
              <div className="flex items-center gap-4 text-sm text-white/60">
                <span>Support: +1 800 CIVIC</span>
                <span>•</span>
                <span>www.civicsense.gov</span>
              </div>
            </motion.div>
          </div>
          
          {/* Neon Glow Accent */}
          <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-cyan-400/50 to-transparent blur-[2px]" />
        </div>

        {/* Right Side - Login Form */}
        <div className="md:w-1/2 bg-white p-8 md:p-16 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full">
            <h1 className="text-4xl font-bold text-slate-900 mb-10">Login Here!</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors group-focus-within:text-cyan-500" />
                  <input
                    {...register('identifier')}
                    className={`w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-400 text-slate-700 shadow-inner`}
                    placeholder="username"
                  />
                </div>
                {errors.identifier && <p className="text-red-500 text-xs pl-2">{errors.identifier.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors group-focus-within:text-cyan-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    className={`w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-400 text-slate-700 shadow-inner`}
                    placeholder="password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs pl-2">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between px-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-cyan-500 focus:ring-cyan-500" />
                  <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors font-medium">Remember Password</span>
                </label>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting}
                className="w-full bg-[#1A261F] text-white py-4 px-8 rounded-full font-bold flex items-center justify-center gap-3 shadow-xl hover:shadow-cyan-500/20 transition-all uppercase tracking-widest text-sm"
              >
                {isSubmitting ? 'Verifying...' : 'Login'}
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </form>

            <p className="mt-12 text-center text-slate-500 text-sm">
              Dont have an account? Create your account{' '}
              <Link to="/register" className="text-cyan-600 font-bold hover:underline">
                here!
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
