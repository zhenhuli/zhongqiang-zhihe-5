'use client';

import Link from 'next/link';
import { Drama } from '@/types';

interface DramaCardProps {
  drama: Drama;
  showRating?: boolean;
}

export default function DramaCard({ drama, showRating = true }: DramaCardProps) {
  const formatNumber = (num: number): string => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return num.toString();
  };

  return (
    <Link href={`/drama/${drama.id}`} className="drama-card block bg-white rounded-xl overflow-hidden shadow-sm">
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={drama.thumbnail}
          alt={drama.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-1 rounded text-xs font-medium ${drama.status === 'ongoing' ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'}`}>
            {drama.status === 'ongoing' ? `更新至${drama.currentEpisodes}集` : '已完结'}
          </span>
        </div>
        {showRating && drama.rating > 0 && (
          <div className="absolute bottom-2 left-2">
            <div className="bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
              <span className="text-yellow-400 font-bold">{drama.rating}</span>
              <span className="text-white/70 text-xs ml-1">分</span>
            </div>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-medium text-gray-800 truncate mb-1">{drama.title}</h3>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{drama.year} · {drama.region}</span>
          <span>{formatNumber(drama.views)}播放</span>
        </div>
      </div>
    </Link>
  );
}
