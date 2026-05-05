'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Drama, Favorite } from '@/types';
import { useAuth } from '@/lib/auth';
import DramaCard from '@/components/DramaCard';

export default function FavoritesPage() {
  const router = useRouter();
  const { session, isLoading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState<Array<Favorite & { drama: Drama }>>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!authLoading && !session) {
      router.push(`/login?redirect=${encodeURIComponent('/favorites')}`);
      return;
    }
    if (session) {
      loadFavorites();
    }
  }, [session, authLoading, router]);

  const loadFavorites = async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/favorites', {
        headers: {
          'Authorization': `Bearer ${session.token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setFavorites(data.data);
      } else if (data.error === '登录已过期，请重新登录') {
        router.push(`/login?redirect=${encodeURIComponent('/favorites')}`);
      } else {
        setError(data.error || '加载失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (e: React.MouseEvent, dramaId: string) => {
    e.preventDefault();
    if (!session) return;
    try {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.token}`,
        },
        body: JSON.stringify({ dramaId }),
      });
      const data = await response.json();
      if (data.success) {
        loadFavorites();
      }
    } catch (err) {
      console.error('Remove favorite error:', err);
    }
  };

  const formatDate = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;
    if (days < 30) return `${Math.floor(days / 7)}周前`;
    return new Date(date).toLocaleDateString('zh-CN');
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="bg-gray-200 rounded-xl">
                <div className="aspect-[3/4] bg-gray-300"></div>
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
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
          onClick={loadFavorites}
          className="px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
        >
          重试
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">我的收藏</h1>
        <p className="text-gray-500 mt-1">共 {favorites.length} 个收藏</p>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {favorites.map((favorite) => (
            <div key={favorite.id} className="relative group">
              <DramaCard drama={favorite.drama} />
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => handleRemoveFavorite(e, favorite.dramaId)}
                  className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                  title="取消收藏"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="mt-2 px-1">
                <p className="text-xs text-gray-400">
                  收藏于 {formatDate(favorite.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">暂无收藏</h2>
          <p className="text-gray-500 mb-6">去发现喜欢的影视，收藏起来慢慢看</p>
          <button
            onClick={() => router.push('/category')}
            className="px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
          >
            去探索
          </button>
        </div>
      )}
    </div>
  );
}
