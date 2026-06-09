import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { routesAPI, commentsAPI } from '../api';
import { Route, Comment } from '../types';
import { useAuth } from '../contexts/AuthContext';

export default function RouteDetail() {
  const { id } = useParams<{ id: string }>();
  const [route, setRoute] = useState<Route | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [shareCode, setShareCode] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      Promise.all([
        routesAPI.getOne(Number(id)),
        commentsAPI.getAll(Number(id))
      ]).then(([routeRes, commentsRes]) => {
        setRoute(routeRes.data.route);
        setComments(commentsRes.data.comments || []);
      }).catch(() => setRoute(null))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleFavorite = async () => {
    if (!user || !route) return;
    try {
      const res = await routesAPI.toggleFavorite(route.id);
      setIsFavorited(res.data.favorited);
    } catch {}
  };

  const handleShare = async () => {
    if (!user || !route) return;
    try {
      const res = await routesAPI.share(route.id);
      setShareCode(res.data.share_code);
    } catch {}
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !route || !newComment.trim()) return;
    try {
      const res = await commentsAPI.create(route.id, newComment.trim());
      setComments([res.data.comment, ...comments]);
      setNewComment('');
    } catch {}
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await commentsAPI.delete(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch {}
  };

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
        <p>路线未找到</p>
        <Link to="/routes" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">返回路线列表</Link>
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
      <Link to="/routes" className="text-blue-600 hover:text-blue-700 text-sm mb-4 inline-block">← 返回路线列表</Link>

      <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-3xl font-bold text-gray-800">{route.title}</h1>
          {route.status === 'approved' && (
            <span className="px-3 py-1 bg-green-50 text-green-600 text-sm rounded-full">已审核</span>
          )}
        </div>
        <p className="text-gray-600 mb-4">{route.description}</p>
        <div className="flex items-center space-x-4 mb-6">
          <span className="px-3 py-1 bg-green-50 text-green-600 text-sm rounded-full font-medium">{route.duration}</span>
          <span className="px-3 py-1 bg-orange-50 text-orange-600 text-sm rounded-full font-medium">{route.budget}</span>
          <span className="text-gray-400 text-sm">by {route.author}</span>
        </div>

        {user && (
          <div className="flex items-center space-x-3">
            <button
              onClick={handleFavorite}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isFavorited
                  ? 'bg-red-50 text-red-500 border border-red-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-500'
              }`}
            >
              {isFavorited ? '❤️ 已收藏' : '🤍 收藏'}
            </button>
            <button
              onClick={handleShare}
              className="px-4 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              📤 分享
            </button>
            {shareCode && (
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>分享链接：</span>
                <code className="px-2 py-1 bg-gray-100 rounded text-blue-600">
                  {window.location.origin}/share/{shareCode}
                </code>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6">📍 行程时间线</h2>
        {dayNumbers.length === 0 ? (
          <p className="text-gray-400 text-center py-8">暂无行程安排</p>
        ) : (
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
                      <div className="timeline-dot mt-1">
                        {idx + 1}
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-800">
                            {item.spot?.name || `景点 #${item.spot_id}`}
                          </h4>
                          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                            {item.start_time} - {item.end_time}
                          </span>
                        </div>
                        {item.spot?.location && (
                          <p className="text-sm text-gray-500 mb-1">📍 {item.spot.location}</p>
                        )}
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
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6">💬 评论互动</h2>

        {user && (
          <form onSubmit={handleComment} className="mb-6">
            <div className="flex space-x-3">
              <input
                type="text"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="发表评论..."
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                发送
              </button>
            </div>
          </form>
        )}

        {comments.length === 0 ? (
          <p className="text-gray-400 text-center py-6">暂无评论，快来发表第一条吧</p>
        ) : (
          <div className="space-y-4">
            {comments.map(comment => (
              <div key={comment.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {comment.username?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-700">{comment.username}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(comment.created_at).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{comment.content}</p>
                </div>
                {(user?.id === comment.user_id || user?.role === 'admin') && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-gray-300 hover:text-red-500 text-sm transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
