import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { routesAPI } from '../api';
import { Route } from '../types';

export default function Routes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    routesAPI.getAll({ status: 'approved' })
      .then(res => setRoutes(res.data.routes || []))
      .catch(() => setRoutes([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">路线推荐</h1>
        <Link
          to="/create-route"
          className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          + 创建路线
        </Link>
      </div>

      {routes.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <span className="text-5xl block mb-4">🗺️</span>
          <p>暂无路线数据</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {routes.map(route => (
            <Link
              key={route.id}
              to={`/routes/${route.id}`}
              className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow border border-gray-100 overflow-hidden group"
            >
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="px-2.5 py-1 bg-green-50 text-green-600 text-xs rounded-full font-medium">
                    {route.duration}
                  </span>
                  <span className="px-2.5 py-1 bg-orange-50 text-orange-600 text-xs rounded-full font-medium">
                    {route.budget}
                  </span>
                  <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-medium">
                    已审核
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                  {route.title}
                </h3>
                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{route.description}</p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>by {route.author}</span>
                  <span>{route.items?.length || 0} 个行程点</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
