'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Drama } from '@/types';
import { searchDramas } from '@/lib/data';
import DramaCard from '@/components/DramaCard';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const keyword = searchParams.get('keyword') || '';

  const [dramas, setDramas] = useState<Drama[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setLoading(true);
    if (keyword) {
      const results = searchDramas(keyword);
      setDramas(results);
    } else {
      setDramas([]);
    }
    setLoading(false);
  }, [keyword]);

  const formatNumber = (num: number): string => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toString();
  };

  if (loading) {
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {keyword ? `搜索: "${keyword}"` : '搜索结果'}
        </h1>
        <p className="text-gray-500">
          共找到 <span className="font-semibold text-primary-500">{dramas.length}</span> 个结果
        </p>
      </div>

      {dramas.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {dramas.map((drama) => (
            <DramaCard key={drama.id} drama={drama} />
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">未找到相关影视</h2>
          <p className="text-gray-500 mb-6">
            {keyword ? `没有找到与 "${keyword}" 相关的内容` : '请输入关键词搜索'}
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
            >
              返回首页
            </button>
            <button
              onClick={() => router.push('/category')}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              浏览分类
            </button>
          </div>
        </div>
      )}

      {dramas.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-800 mb-6">热门推荐</h2>
          <div className="bg-gradient-to-r from-primary-50 to-orange-50 rounded-xl p-6">
            <p className="text-gray-600 mb-4">没有找到满意的结果？试试这些热门影视</p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/ranking')}
                className="px-4 py-2 bg-white text-primary-600 rounded-lg font-medium shadow-sm hover:shadow-md transition-shadow"
              >
                查看排行榜
              </button>
              <button
                onClick={() => router.push('/category')}
                className="px-4 py-2 bg-white text-gray-700 rounded-lg font-medium shadow-sm hover:shadow-md transition-shadow"
              >
                浏览分类
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
