'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Drama } from '@/types';
import { getRankingDramas } from '@/lib/data';

type RankingType = 'views' | 'likes' | 'rating';

export default function RankingPage() {
  const [rankingType, setRankingType] = useState<RankingType>('views');

  const dramas = getRankingDramas(rankingType, 20);

  const formatNumber = (num: number): string => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toString();
  };

  const getRankingLabel = (type: RankingType): string => {
    switch (type) {
      case 'views':
        return '播放量';
      case 'likes':
        return '想看数';
      case 'rating':
        return '评分';
    }
  };

  const getRankingValue = (drama: Drama, type: RankingType): string | number => {
    switch (type) {
      case 'views':
        return formatNumber(drama.views) + '播放';
      case 'likes':
        return formatNumber(drama.likes) + '人想看';
      case 'rating':
        return drama.rating + '分';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">排行榜</h1>
        
        <div className="flex gap-2">
          {(['views', 'likes', 'rating'] as RankingType[]).map((type) => (
            <button
              key={type}
              onClick={() => setRankingType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${rankingType === type ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {getRankingLabel(type)}榜
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {dramas.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6 p-6 bg-gradient-to-r from-primary-50 to-orange-50 border-b">
            {dramas.slice(0, 3).map((drama, index) => (
              <Link
                key={drama.id}
                href={`/drama/${drama.id}`}
                className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold text-white ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' : index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' : 'bg-gradient-to-br from-orange-400 to-orange-600'}`}>
                    {index + 1}
                  </div>
                  {index < 3 && (
                    <div className="absolute -top-1 -right-1">
                      <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="w-24 h-32 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={drama.thumbnail}
                    alt={drama.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-800 truncate text-lg">{drama.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{drama.year} · {drama.region}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-yellow-500">★</span>
                    <span className="font-semibold text-gray-700">{drama.rating}</span>
                  </div>
                  <p className="text-sm text-primary-500 font-medium mt-2">
                    {getRankingValue(drama, rankingType)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="divide-y">
          {dramas.slice(3).map((drama, index) => (
            <Link
              key={drama.id}
              href={`/drama/${drama.id}`}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
            >
              <span className={`text-xl font-bold w-10 text-center ${index + 4 <= 10 ? 'text-primary-500' : 'text-gray-400'}`}>
                {index + 4}
              </span>
              <div className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={drama.thumbnail}
                  alt={drama.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-800 truncate">{drama.title}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {drama.year} · {drama.region} · {drama.director}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-500">★</span>
                    <span className="text-sm font-semibold text-gray-700">{drama.rating}</span>
                  </div>
                  <span className="text-sm text-primary-500 font-medium">
                    {getRankingValue(drama, rankingType)}
                  </span>
                </div>
              </div>
              <div className="flex-shrink-0">
                <span className={`px-2 py-1 rounded text-xs font-medium ${drama.status === 'ongoing' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                  {drama.status === 'ongoing' ? `更新中` : '已完结'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
