import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { spotsAPI } from '../api';
import { Spot } from '../types';

const CATEGORIES = ['全部', '历史古迹', '自然风光', '古镇风情', '海岛风光', '城市地标'];

export default function Spots() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('全部');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    setLoading(true);
    const params: any = {};
    if (category !== '全部') params.category = category;
    if (keyword) params.keyword = keyword;
    spotsAPI.getAll(params)
      .then(res => setSpots(res.data.spots || []))
      .catch(() => setSpots([]))
      .finally(() => setLoading(false));
  }, [category, keyword]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">景点浏览</h1>
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  category === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="md:ml-auto">
            <input
              type="text"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="搜索景点..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-64"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : spots.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <span className="text-5xl block mb-4">🏔️</span>
          <p>暂无景点数据</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {spots.map(spot => (
            <Link
              key={spot.id}
              to={`/spots/${spot.id}`}
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow group"
            >
              <div className="h-44 bg-gray-200 overflow-hidden">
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
                <p className="text-gray-400 text-sm line-clamp-2">{spot.description}</p>
                <span className="inline-block mt-2 px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">
                  {spot.category}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
