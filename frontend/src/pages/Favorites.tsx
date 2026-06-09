import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { routesAPI } from '../api';
import { Favorite, Route } from '../types';
import { useAuth } from '../contexts/AuthContext';

export default function Favorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      routesAPI.getFavorites()
        .then(res => setFavorites(res.data.favorites || []))
        .catch(() => setFavorites([]))
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleUnfavorite = async (routeId: number) => {
    try {
      await routesAPI.toggleFavorite(routeId);
      setFavorites(favorites.filter(f => f.route_id !== routeId));
    } catch {}
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">我的收藏</h1>
      {favorites.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <span className="text-5xl block mb-4">💝</span>
          <p>还没有收藏任何路线</p>
          <Link to="/routes" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">去浏览路线 →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(fav => (
            <div key={fav.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="px-2.5 py-1 bg-green-50 text-green-600 text-xs rounded-full font-medium">
                    {fav.route?.duration}
                  </span>
                  <span className="px-2.5 py-1 bg-orange-50 text-orange-600 text-xs rounded-full font-medium">
                    {fav.route?.budget}
                  </span>
                </div>
                <Link to={`/routes/${fav.route_id}`}>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 hover:text-blue-600 transition-colors">
                    {fav.route?.title}
                  </h3>
                </Link>
                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{fav.route?.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">收藏于 {new Date(fav.created_at).toLocaleDateString('zh-CN')}</span>
                  <button
                    onClick={() => handleUnfavorite(fav.route_id)}
                    className="text-red-400 hover:text-red-600 text-sm transition-colors"
                  >
                    取消收藏
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
