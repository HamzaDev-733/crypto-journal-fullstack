// 1. Import React + Router
import React from 'react';
import { Routes, Route } from 'react-router-dom';

// 2. Import Pages
import Dashboard from './pages/Dashboard';
import Trades from './pages/Trades';
import Profile from './pages/Profile';
import AuthPage from './pages/AuthPage';

// 3. Import Admin Pages
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminUsers from './admin/pages/AdminUsers';
import AdminTrades from './admin/pages/AdminTrades';

// 4. Import Route Guards
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

// 5. Routes Component
function RoutesFile() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<AuthPage initialTab="signin" />} />
      <Route path="/register" element={<AuthPage initialTab="signup" />} />

      {/* Authenticated trader routes */}
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/trades" element={<ProtectedRoute><Trades /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      {/* Admin-only routes */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
      <Route path="/admin/trades" element={<AdminRoute><AdminTrades /></AdminRoute>} />
    </Routes>
  );
}

// 6. Export
export default RoutesFile;
