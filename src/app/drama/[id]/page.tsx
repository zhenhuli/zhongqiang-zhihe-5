'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Drama, Episode, Category } from '@/types';
import { getDramaById, categories, getRankingDramas } from '@/lib/data';
import { useAuth } from '@/lib/auth';
import DramaCard from '@/components/DramaCard';
import EpisodeSelector from '@/components/EpisodeSelector';

export default function DramaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dramaId = params.id as string;
  const { session } = useAuth();

  const [drama, setDrama] = useState<Drama | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [favorited, setFavorited] = useState<boolean>(false);
  const [recommendedDramas, setRecommendedDramas] = useState<Drama[]>([]);

  useEffect(() => {
    const dramaData = getDramaById(dramaId);
    if (dramaData) {
      setDrama(dramaData);
      
      if (session) {
        checkFavorite(dramaId);
      }
      
      const recommended = getRankingDramas('views', 6).filter(d => d.id !== dramaId).slice(0, 4);
      setRecommendedDramas(recommended);
    }
    setLoading(false);
  }, [dramaId, session]);

  const checkFavorite = async (id: string) => {
    if (!session) return;
    try {
      const response = await fetch('/api/favorites', {
        headers: {
          'Authorization': `Bearer ${session.token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        const isFav = data.data.some((item: any) => item.dramaId === id);
        setFavorited(isFav);
      }
    } catch (err) {
      console.error('Check favorite error:', err);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toString();
  };

  const getCategoryName = (slug: string): string => {
    const category = categories.find(c => c.slug === slug);
    return category ? category.name : slug;
  };

  const handleToggleFavorite = async () => {
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(`/drama/${dramaId}`)}`);
      return;
    }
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
        setFavorited(data.data);
      }
    } catch (err) {
      console.error('Toggle favorite error:', err);
    }
  };

  const handleSelectEpisode = async (episode: Episode) => {
    if (drama) {
      if (session) {
        try {
          await fetch('/api/history', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session.token}`,
            },
            body: JSON.stringify({
              dramaId: drama.id,
              episodeId: episode.id,
              progress: 0,
            }),
          });
        } catch (err) {
          console.error('Add play history error:', err);
        }
      }
      router.push(`/play/${drama.id}?ep=${episode.episodeNumber}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-96 bg-gray-200 rounded-xl mb-8"></div>
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (!drama) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h2 className="text-xl font-semibold text-gray-700 mb-2">影视不存在</h2>
        <p className="text-gray-500 mb-6">您访问的影视可能已被删除或不存在</p>
        <button
          onClick={() => router.back()}
          className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          返回上一页
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="relative">
        <div className="absolute inset-0 h-96">
          <img
            src={drama.coverImage}
            alt={drama.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 pt-32 pb-12">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-48 md:w-56 flex-shrink-0 mx-auto md:mx-0">
              <div className="rounded-xl overflow-hidden shadow-2xl">
                <img
                  src={drama.thumbnail}
                  alt={drama.title}
                  className="w-full h-auto"
                />
              </div>
            </div>

            <div className="flex-1 text-white">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-2">{drama.title}</h1>
                  <div className="flex items-center gap-4 text-white/80 mb-4">
                    <span>{drama.year}</span>
                    <span>·</span>
                    <span>{drama.region}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <span className="text-yellow-400">★</span>
                      <span className="font-semibold">{drama.rating}</span>
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleToggleFavorite}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${favorited ? 'bg-red-500 hover:bg-red-600' : 'bg-white/20 hover:bg-white/30 backdrop-blur-sm'}`}
                >
                  <svg
                    className="w-5 h-5"
                    fill={favorited ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                  {favorited ? '已收藏' : '收藏'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {drama.categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm"
                  >
                    {getCategoryName(cat)}
                  </span>
                ))}
                <span className={`px-3 py-1 rounded-full text-sm ${drama.status === 'ongoing' ? 'bg-orange-500' : 'bg-green-500'}`}>
                  {drama.status === 'ongoing' ? `更新至${drama.currentEpisodes}集` : `全${drama.totalEpisodes}集`}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-white/60 text-sm">导演</p>
                  <p className="font-medium">{drama.director}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-white/60 text-sm">主演</p>
                  <p className="font-medium truncate">{drama.cast.slice(0, 2).join('、')}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-white/60 text-sm">播放量</p>
                  <p className="font-medium">{formatNumber(drama.views)}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-white/60 text-sm">想看人数</p>
                  <p className="font-medium">{formatNumber(drama.likes)}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">剧情简介</h3>
                <p className="text-white/80 leading-relaxed">{drama.description}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <EpisodeSelector
            episodes={drama.episodes}
            onSelectEpisode={handleSelectEpisode}
          />
        </div>

        {recommendedDramas.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-6">猜你喜欢</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {recommendedDramas.map((recDrama) => (
                <DramaCard key={recDrama.id} drama={recDrama} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
