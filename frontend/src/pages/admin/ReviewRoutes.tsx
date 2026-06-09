import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api';
import { Route } from '../../types';

export default function ReviewRoutes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = () => {
    adminAPI.getPendingRoutes()
      .then(res => setRoutes(res.data.routes || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const handleReview = async (id: number, status: string) => {
    try {
      await adminAPI.reviewRoute(id, status);
      setRoutes(routes.filter(r => r.id !== id));
    } catch {}
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">路线审核</h2>
      {routes.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
          <span className="text-4xl block mb-3">✅</span>
          <p>暂无待审核路线</p>
        </div>
      ) : (
        <div className="space-y-4">
          {routes.map(route => (
            <div key={route.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-800">{route.title}</h3>
                    <span className="px-2 py-0.5 bg-yellow-50 text-yellow-600 text-xs rounded-full">待审核</span>
                  </div>
                  <p className="text-gray-500 text-sm mb-3">{route.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span>👤 {route.author}</span>
                    <span>⏱ {route.duration}</span>
                    <span>💰 {route.budget}</span>
                    <span>{route.items?.length || 0} 个行程点</span>
                  </div>
                  {route.items && route.items.length > 0 && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-2">行程概览：</p>
                      <div className="flex flex-wrap gap-2">
                        {route.items.map(item => (
                          <span key={item.id} className="text-xs bg-white px-2 py-1 rounded border border-gray-200">
                            Day{item.day_number} {item.spot?.name} ({item.start_time}-{item.end_time})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleReview(route.id, 'approved')}
                    className="px-4 py-2 bg-green-50 text-green-600 border border-green-200 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
                  >
                    ✓ 通过
                  </button>
                  <button
                    onClick={() => handleReview(route.id, 'rejected')}
                    className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    ✕ 拒绝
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
