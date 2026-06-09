import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import { User } from '../../types';

export default function ManageUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    adminAPI.getUsers()
      .then(res => setUsers(res.data.users || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (userId: number, role: string) => {
    try {
      await adminAPI.updateUser(userId, { role });
      fetchUsers();
    } catch {}
  };

  const handleDelete = async (userId: number) => {
    if (!confirm('确定删除此用户？')) return;
    try {
      await adminAPI.deleteUser(userId);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.msg || '删除失败');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">用户管理</h2>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">ID</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">用户名</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">邮箱</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">角色</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">注册时间</th>
              <th className="px-4 py-3 text-left text-gray-500 font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-400">{user.id}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                      {user.username[0].toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-700">{user.username}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{user.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={e => handleRoleChange(user.id, e.target.value)}
                    className={`px-2 py-1 text-xs rounded-full border-0 font-medium ${
                      user.role === 'admin' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <option value="user">普通用户</option>
                    <option value="admin">管理员</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {new Date(user.created_at).toLocaleDateString('zh-CN')}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="text-red-500 hover:text-red-700 text-xs disabled:opacity-30"
                    disabled={user.role === 'admin'}
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <div className="text-center py-8 text-gray-400">暂无用户</div>}
      </div>
    </div>
  );
}
