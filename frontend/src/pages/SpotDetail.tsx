import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { spotsAPI } from '../api';
import { Spot } from '../types';

export default function SpotDetail() {
  const { id } = useParams<{ id: string }>();
  const [spot, setSpot] = useState<Spot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      spotsAPI.getOne(Number(id))
        .then(res => setSpot(res.data.spot))
        .catch(() => setSpot(null))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!spot) {
    return (
      <div className="text-center py-20 text-gray-400">
        <span className="text-5xl block mb-4">😕</span>
        <p>景点未找到</p>
        <Link to="/spots" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">返回景点列表</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/spots" className="text-blue-600 hover:text-blue-700 text-sm mb-4 inline-block">← 返回景点列表</Link>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="h-72 bg-gray-200">
          <img
            src={spot.image_url}
            alt={spot.name}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><rect fill="%23e2e8f0" width="800" height="400"/><text fill="%2394a3b8" x="400" y="200" text-anchor="middle" dy=".3em" font-size="30">景点图片</text></svg>' }}
          />
        </div>
        <div className="p-8">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-800">{spot.name}</h1>
            <span className="text-yellow-500 text-lg">⭐ {spot.rating}</span>
          </div>
          <div className="flex items-center space-x-4 mb-6">
            <span className="text-gray-500">📍 {spot.location}</span>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-sm rounded-full">{spot.category}</span>
          </div>
          <div className="prose text-gray-600 leading-relaxed">
            <p>{spot.description}</p>
          </div>
          <div className="mt-6 flex space-x-3">
            <Link
              to="/create-route"
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              加入路线
            </Link>
            <Link
              to="/routes"
              className="px-5 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              查看相关路线
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
