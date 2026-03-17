import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';
import ReportIssue from './pages/ReportIssue';
import MyIssues from './pages/MyIssues';
import AdminDashboard from './pages/AdminDashboard';
import MunicipalDashboard from './pages/MunicipalDashboard';
import Dashboard from './pages/Dashboard';

const Notifications = () => (
  <div className="glass-card p-8 border border-white/5 max-w-2xl">
    <h2 className="text-xl font-bold text-white mb-4 neon-glow">Notifications</h2>
    <p className="text-slate-400">Your portal is quiet. No new notifications at this time.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="report" element={<ReportIssue />} />
            <Route path="my-issues" element={<MyIssues />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="admin/analytics" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="municipal" element={<ProtectedRoute roles={['MUNICIPAL', 'DEPT_HEAD']}><MunicipalDashboard /></ProtectedRoute>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
