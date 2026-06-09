import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Spots from './pages/Spots';
import SpotDetail from './pages/SpotDetail';
import RoutesPage from './pages/Routes';
import RouteDetail from './pages/RouteDetail';
import CreateRoute from './pages/CreateRoute';
import Favorites from './pages/Favorites';
import ShareView from './pages/ShareView';
import AdminLayout from './pages/admin/AdminLayout';
import ManageSpots from './pages/admin/ManageSpots';
import ReviewRoutes from './pages/admin/ReviewRoutes';
import ManageUsers from './pages/admin/ManageUsers';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/spots" element={<Spots />} />
            <Route path="/spots/:id" element={<SpotDetail />} />
            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/routes/:id" element={<RouteDetail />} />
            <Route path="/create-route" element={<ProtectedRoute><CreateRoute /></ProtectedRoute>} />
            <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
            <Route path="/share/:code" element={<ShareView />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="spots" element={<ManageSpots />} />
              <Route path="review" element={<ReviewRoutes />} />
              <Route path="users" element={<ManageUsers />} />
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
