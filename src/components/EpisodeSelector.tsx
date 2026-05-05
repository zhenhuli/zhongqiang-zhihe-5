'use client';

import { Episode } from '@/types';

interface EpisodeSelectorProps {
  episodes: Episode[];
  selectedEpisodeId?: string;
  onSelectEpisode: (episode: Episode) => void;
}

export default function EpisodeSelector({ episodes, selectedEpisodeId, onSelectEpisode }: EpisodeSelectorProps) {
  return (
    <div>
      <h4 className="text-lg font-semibold text-gray-800 mb-4">选集</h4>
      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
        {episodes.map((episode) => (
          <button
            key={episode.id}
            onClick={() => onSelectEpisode(episode)}
            className={`episode-btn ${selectedEpisodeId === episode.id ? 'episode-btn-active' : 'episode-btn-inactive'}`}
          >
            {episode.episodeNumber}
          </button>
        ))}
      </div>
    </div>
  );
}
