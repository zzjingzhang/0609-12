import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { spotsAPI, routesAPI } from '../api';
import { Spot, Route } from '../types';

export default function Home() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      spotsAPI.getAll().then(res => res.data.spots || []),
      routesAPI.getAll({ status: 'approved' }).then(res => res.data.routes || [])
    ]).then(([spotsData, routesData]) => {
      setSpots(spotsData.slice(0, 6));
      setRoutes(routesData.slice(0, 3));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <section className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              探索美丽中国
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-8">
              规划您的完美旅程，发现令人心动的旅游路线，记录每一段精彩旅途
            </p>
            <div className="flex space-x-4">
              <Link
                to="/spots"
                className="px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
              >
                浏览景点
              </Link>
              <Link
                to="/routes"
                className="px-6 py-3 bg-transparent border-2 border-white text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
              >
                查看路线
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">热门景点</h2>
          <Link to="/spots" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            查看全部 →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spots.map(spot => (
            <Link
              key={spot.id}
              to={`/spots/${spot.id}`}
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow group"
            >
              <div className="h-48 bg-gray-200 overflow-hidden">
                <img
                  src={spot.image_url}
                  alt={spot.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect fill="%23e2e8f0" width="400" height="200"/><text fill="%2394a3b8" x="200" y="100" text-anchor="middle" dy=".3em" font-size="20">景点图片</text></svg>' }}
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">{spot.name}</h3>
                  <span className="text-yellow-500 text-sm">⭐ {spot.rating}</span>
                </div>
                <p className="text-gray-500 text-sm mb-2">📍 {spot.location}</p>
                <span className="inline-block px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full">
                  {spot.category}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">精选路线</h2>
          <Link to="/routes" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            查看全部 →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {routes.map(route => (
            <Link
              key={route.id}
              to={`/routes/${route.id}`}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-shadow border border-gray-100"
            >
              <div className="flex items-center space-x-2 mb-3">
                <span className="px-2 py-1 bg-green-50 text-green-600 text-xs rounded-full">
                  {route.duration}
                </span>
                <span className="px-2 py-1 bg-orange-50 text-orange-600 text-xs rounded-full">
                  {route.budget}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{route.title}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 mb-3">{route.description}</p>
              <div className="flex items-center text-xs text-gray-400">
                <span>by {route.author}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
