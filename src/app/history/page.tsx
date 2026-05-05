'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Episode, PlayHistory } from '@/types';
import { useAuth } from '@/lib/auth';

export default function HistoryPage() {
  const router = useRouter();
  const { session, isLoading: authLoading } = useAuth();
  const [history, setHistory] = useState<Array<PlayHistory & { drama?: Drama; episode?: Episode }>>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!authLoading && !session) {
      router.push(`/login?redirect=${encodeURIComponent('/history')}`);
      return;
    }
    if (session) {
      loadHistory();
    }
  }, [session, authLoading, router]);

  const loadHistory = async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/history', {
        headers: {
          'Authorization': `Bearer ${session.token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setHistory(data.data);
      } else if (data.error === '登录已过期，请重新登录') {
        router.push(`/login?redirect=${encodeURIComponent('/history')}`);
      } else {
        setError(data.error || '加载失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    if (days < 30) return `${Math.floor(days / 7)}周前`;
    if (days < 365) return `${Math.floor(days / 30)}个月前`;
    return new Date(date).toLocaleDateString('zh-CN');
  };

  const handleContinueWatch = (dramaId: string, episodeNumber: number) => {
    router.push(`/play/${dramaId}?ep=${episodeNumber}`);
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex gap-4 p-4 bg-white rounded-xl">
                <div className="w-40 h-24 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-700 mb-2">加载失败</h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <button
          onClick={loadHistory}
          className="px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">观看历史</h1>
          <p className="text-gray-500 mt-1">共 {history.length} 条记录</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={() => {
              if (confirm('确定要清空所有观看历史吗？')) {
                alert('历史记录已清空（演示功能）');
              }
            }}
            className="text-sm text-red-500 hover:text-red-600"
          >
            清空历史
          </button>
        )}
      </div>

      {history.length > 0 ? (
        <div className="space-y-4">
          {history.map((item, index) => {
            if (!item.drama || !item.episode) return null;
            
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-4"
              >
                <div
                  className="relative w-full sm:w-48 aspect-video sm:aspect-auto sm:h-27 rounded-lg overflow-hidden cursor-pointer group"
                  onClick={() => handleContinueWatch(item.dramaId, item.episode!.episodeNumber)}
                >
                  <img
                    src={item.drama.coverImage}
                    alt={item.drama.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                      </svg>
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs text-white">
                    {item.episode.title}
                  </div>
                  {item.progress > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600">
                      <div
                        className="h-full bg-primary-500"
                        style={{ width: `${Math.min(item.progress, 100)}%` }}
                      ></div>
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3
                        className="text-lg font-semibold text-gray-800 hover:text-primary-500 cursor-pointer"
                        onClick={() => router.push(`/drama/${item.dramaId}`)}
                      >
                        {item.drama.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-1">
                        看到第 {item.episode.episodeNumber} 集
                      </p>
                    </div>
                    <span className="text-sm text-gray-400">
                      {formatTime(item.watchedAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span className="text-sm font-semibold text-gray-700">{item.drama.rating}</span>
                    </div>
                    <span className="text-sm text-gray-500">{item.drama.year}</span>
                    <span className="text-sm text-gray-500">{item.drama.region}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${item.drama.status === 'ongoing' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                      {item.drama.status === 'ongoing' ? `更新至${item.drama.currentEpisodes}集` : '已完结'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => handleContinueWatch(item.dramaId, item.episode!.episodeNumber)}
                      className="px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                      </svg>
                      继续观看
                    </button>
                    <button
                      onClick={() => router.push(`/drama/${item.dramaId}`)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                    >
                      查看详情
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">暂无观看记录</h2>
          <p className="text-gray-500 mb-6">开始探索精彩内容吧</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
          >
            去首页
          </button>
        </div>
      )}
    </div>
  );
}
