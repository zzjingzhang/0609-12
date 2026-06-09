import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

export default function AdminLayout() {
  const { user, isAdmin } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-red-50 text-red-600' : 'text-gray-600 hover:bg-gray-50'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center space-x-2 mb-6">
        <span className="text-2xl">⚙️</span>
        <h1 className="text-2xl font-bold text-gray-800">后台管理</h1>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        <nav className="w-full md:w-56 flex-shrink-0 bg-white rounded-xl shadow-sm p-4 space-y-1">
          <NavLink to="/admin/spots" className={linkClass}>
            <span>🏛️</span><span>景点管理</span>
          </NavLink>
          <NavLink to="/admin/review" className={linkClass}>
            <span>📋</span><span>路线审核</span>
          </NavLink>
          <NavLink to="/admin/users" className={linkClass}>
            <span>👥</span><span>用户管理</span>
          </NavLink>
        </nav>
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
