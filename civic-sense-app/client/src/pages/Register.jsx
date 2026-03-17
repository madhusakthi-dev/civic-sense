import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  User, 
  Mail, 
  Lock, 
  Calendar, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

const registerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  dob: z.string().refine((date) => {
    const age = new Date().getFullYear() - new Date(date).getFullYear();
    return age >= 18;
  }, 'You must be at least 18 years old'),
});

const Register = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data) => {
    try {
      await signup(data);
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 md:p-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl bg-white rounded-[40px] overflow-hidden shadow-2xl flex flex-col md:flex-row-reverse min-h-[650px]"
      >
        {/* Left Side (Now Right) - Image/Branding */}
        <div className="md:w-1/2 relative overflow-hidden group">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" 
            style={{ 
              backgroundImage: 'url("https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&q=80&w=1000")' // Bright city day/dawn
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/60 via-transparent to-transparent" />
          
          <div className="absolute inset-0 p-12 flex flex-col justify-between text-white">
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-right"
            >
              <h2 className="text-5xl font-serif italic mb-2 tracking-tight">Join Us</h2>
              <p className="text-lg text-white/80 font-light tracking-wide">Be the voice of your city.</p>
            </motion.div>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-auto text-right"
            >
              <ShieldCheck className="w-12 h-12 ml-auto mb-4 text-cyan-400" />
              <p className="text-2xl font-medium mb-1">secure & transparent</p>
              <p className="text-sm text-white/60">Verified reporting powered by local governance.</p>
            </motion.div>
          </div>
          
          {/* Neon Glow Accent */}
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-cyan-400/50 to-transparent blur-[2px]" />
        </div>

        {/* Right Side (Now Left) - Register Form */}
        <div className="md:w-1/2 bg-white p-8 md:p-16 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full">
            <h1 className="text-4xl font-bold text-slate-900 mb-8 font-serif italic">Register Here!</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
                  <input
                    {...register('name')}
                    placeholder="Full Name"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-400 text-slate-700 shadow-inner"
                  />
                </div>
                {errors.name && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider pl-2">{errors.name.message}</p>}
              </div>

              <div className="space-y-1">
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
                  <input
                    {...register('email')}
                    placeholder="Email Address"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-400 text-slate-700 shadow-inner"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider pl-2">{errors.email.message}</p>}
              </div>

              <div className="space-y-1">
                <div className="relative group">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
                  <input
                    type="date"
                    {...register('dob')}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-cyan-500 outline-none transition-all text-slate-700 shadow-inner"
                  />
                </div>
                {errors.dob && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider pl-2">{errors.dob.message}</p>}
              </div>

              <div className="space-y-1">
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
                  <input
                    type="password"
                    {...register('password')}
                    placeholder="Password"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-400 text-slate-700 shadow-inner"
                  />
                </div>
                {errors.password && <p className="text-red-500 text-[10px] uppercase font-bold tracking-wider pl-2">{errors.password.message}</p>}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting}
                className="w-full bg-[#1A261F] text-white py-4 px-8 rounded-full font-bold flex items-center justify-center gap-3 shadow-xl hover:shadow-cyan-500/20 transition-all uppercase tracking-widest text-sm mt-4"
              >
                {isSubmitting ? 'Registering...' : 'Create Account'}
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </form>

            <p className="mt-8 text-center text-slate-500 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-600 font-bold hover:underline font-serif italic">
                Login here!
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
