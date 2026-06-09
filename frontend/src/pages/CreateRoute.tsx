import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { spotsAPI, routesAPI } from '../api';
import { Spot } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface RouteItemForm {
  spot_id: number;
  day_number: number;
  order_index: number;
  start_time: string;
  end_time: string;
  note: string;
}

export default function CreateRoute() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [budget, setBudget] = useState('');
  const [items, setItems] = useState<RouteItemForm[]>([
    { spot_id: 0, day_number: 1, order_index: 1, start_time: '09:00', end_time: '12:00', note: '' }
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    spotsAPI.getAll().then(res => setSpots(res.data.spots || [])).catch(() => {});
  }, []);

  const addItem = () => {
    const lastItem = items[items.length - 1];
    setItems([...items, {
      spot_id: 0,
      day_number: lastItem?.day_number || 1,
      order_index: items.length + 1,
      start_time: '09:00',
      end_time: '12:00',
      note: ''
    }]);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof RouteItemForm, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) { setError('请输入路线标题'); return; }
    if (items.some(item => !item.spot_id)) { setError('请为每个行程点选择景点'); return; }

    setLoading(true);
    try {
      const res = await routesAPI.create({
        title,
        description,
        duration,
        budget,
        items: items.map((item, idx) => ({ ...item, order_index: idx + 1 }))
      });
      navigate(`/routes/${res.data.route.id}`);
    } catch (err: any) {
      setError(err.response?.data?.msg || '创建失败');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">创建路线</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-gray-700">基本信息</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">路线标题 *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="如：北京经典三日游"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">路线描述</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              placeholder="描述这条路线的亮点和特色..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">行程时长</label>
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="如：3天2晚"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">预算范围</label>
              <input
                type="text"
                value={budget}
                onChange={e => setBudget(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="如：3000-5000元"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">行程安排</h2>
            <button
              type="button"
              onClick={addItem}
              className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              + 添加行程点
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-500">行程点 {index + 1}</span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-400 hover:text-red-600 text-sm"
                    >
                      删除
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">选择景点 *</label>
                    <select
                      value={item.spot_id}
                      onChange={e => updateItem(index, 'spot_id', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                    >
                      <option value={0}>请选择景点</option>
                      {spots.map(spot => (
                        <option key={spot.id} value={spot.id}>{spot.name} - {spot.location}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">第几天</label>
                    <input
                      type="number"
                      min={1}
                      value={item.day_number}
                      onChange={e => updateItem(index, 'day_number', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1">开始</label>
                      <input
                        type="time"
                        value={item.start_time}
                        onChange={e => updateItem(index, 'start_time', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1">结束</label>
                      <input
                        type="time"
                        value={item.end_time}
                        onChange={e => updateItem(index, 'end_time', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">备注</label>
                    <input
                      type="text"
                      value={item.note}
                      onChange={e => updateItem(index, 'note', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="游玩建议或注意事项"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? '提交中...' : '提交路线'}
          </button>
        </div>
      </form>
    </div>
  );
}
