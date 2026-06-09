import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { routesAPI } from '../api';
import { Route } from '../types';

export default function ShareView() {
  const { code } = useParams<{ code: string }>();
  const [route, setRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (code) {
      routesAPI.getShared(code)
        .then(res => setRoute(res.data.route))
        .catch(() => setRoute(null))
        .finally(() => setLoading(false));
    }
  }, [code]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="text-center py-20 text-gray-400">
        <span className="text-5xl block mb-4">😕</span>
        <p>分享链接无效或已过期</p>
        <Link to="/" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">返回首页</Link>
      </div>
    );
  }

  const itemsByDay: Record<number, typeof route.items> = {};
  (route.items || []).forEach(item => {
    if (!itemsByDay[item.day_number]) itemsByDay[item.day_number] = [];
    itemsByDay[item.day_number]!.push(item);
  });
  const dayNumbers = Object.keys(itemsByDay).map(Number).sort((a, b) => a - b);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-8 mb-6">
        <div className="text-sm opacity-80 mb-2">📤 分享的路线</div>
        <h1 className="text-3xl font-bold mb-2">{route.title}</h1>
        <p className="opacity-90 mb-4">{route.description}</p>
        <div className="flex items-center space-x-4">
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm">{route.duration}</span>
          <span className="px-3 py-1 bg-white/20 rounded-full text-sm">{route.budget}</span>
          <span className="text-sm opacity-80">by {route.author}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6">📍 行程时间线</h2>
        <div className="space-y-8">
          {dayNumbers.map(day => (
            <div key={day}>
              <div className="flex items-center space-x-3 mb-4">
                <div className="px-3 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm rounded-full font-bold">
                  Day {day}
                </div>
                <div className="flex-1 h-px bg-gradient-to-r from-blue-200 to-transparent"></div>
              </div>
              <div className="ml-4 timeline-line space-y-6">
                {(itemsByDay[day] || []).sort((a, b) => a.order_index - b.order_index).map((item, idx) => (
                  <div key={item.id} className="flex items-start space-x-4">
                    <div className="timeline-dot mt-1">{idx + 1}</div>
                    <div className="flex-1 bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-800">{item.spot?.name}</h4>
                        <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                          {item.start_time} - {item.end_time}
                        </span>
                      </div>
                      {item.spot?.location && <p className="text-sm text-gray-500 mb-1">📍 {item.spot.location}</p>}
                      {item.note && (
                        <p className="text-sm text-gray-600 bg-white rounded-lg px-3 py-2 mt-2 border border-gray-100">
                          💡 {item.note}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center mt-8">
        <Link
          to="/"
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          开始规划我的旅程
        </Link>
      </div>
    </div>
  );
}
