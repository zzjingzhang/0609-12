import React, { useState, useEffect } from 'react';
import { spotsAPI } from '../../api';
import { Spot } from '../../types';

const EMPTY_SPOT = { name: '', description: '', location: '', category: '', image_url: '', rating: 0, latitude: 0, longitude: 0 };

export default function ManageSpots() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Spot | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_SPOT);

  const fetchSpots = () => {
    spotsAPI.getAll()
      .then(res => setSpots(res.data.spots || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSpots(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await spotsAPI.create(form);
      setCreating(false);
      setForm(EMPTY_SPOT);
      fetchSpots();
    } catch {}
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await spotsAPI.update(editing.id, form);
      setEditing(null);
      setForm(EMPTY_SPOT);
      fetchSpots();
    } catch {}
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除此景点？')) return;
    try {
      await spotsAPI.delete(id);
      fetchSpots();
    } catch {}
  };

  const startEdit = (spot: Spot) => {
    setEditing(spot);
    setCreating(false);
    setForm({
      name: spot.name,
      description: spot.description,
      location: spot.location,
      category: spot.category,
      image_url: spot.image_url,
      rating: spot.rating,
      latitude: spot.latitude,
      longitude: spot.longitude
    });
  };

  const cancelForm = () => {
    setEditing(null);
    setCreating(false);
    setForm(EMPTY_SPOT);
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">景点管理</h2>
        {!creating && !editing && (
          <button onClick={() => { setCreating(true); setForm(EMPTY_SPOT); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
            + 新增景点
          </button>
        )}
      </div>

      {(creating || editing) && (
        <form onSubmit={creating ? handleCreate : handleUpdate} className="bg-white rounded-xl p-6 shadow-sm mb-6 space-y-4">
          <h3 className="font-medium text-gray-700">{creating ? '新增景点' : `编辑: ${editing?.name}`}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">名称 *</label>
              <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">地点 *</label>
              <input type="text" value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">分类</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">选择分类</option>
                <option value="历史古迹">历史古迹</option>
                <option value="自然风光">自然风光</option>
                <option value="古镇风情">古镇风情</option>
                <option value="海岛风光">海岛风光</option>
                <option value="城市地标">城市地标</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">评分</label>
              <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={e => setForm({...form, rating: Number(e.target.value)})} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 mb-1">图片URL</label>
              <input type="text" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-500 mb-1">描述</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={cancelForm} className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50">取消</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">{creating ? '创建' : '保存'}</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">ID</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">名称</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">地点</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">分类</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">评分</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {spots.map(spot => (
              <tr key={spot.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-400">{spot.id}</td>
                <td className="px-4 py-3 font-medium text-gray-700">{spot.name}</td>
                <td className="px-4 py-3 text-gray-500">{spot.location}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">{spot.category}</span></td>
                <td className="px-4 py-3 text-yellow-500">⭐ {spot.rating}</td>
                <td className="px-4 py-3 space-x-2">
                  <button onClick={() => startEdit(spot)} className="text-blue-600 hover:text-blue-700 text-xs">编辑</button>
                  <button onClick={() => handleDelete(spot.id)} className="text-red-500 hover:text-red-700 text-xs">删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {spots.length === 0 && <div className="text-center py-8 text-gray-400">暂无景点</div>}
      </div>
    </div>
  );
}
