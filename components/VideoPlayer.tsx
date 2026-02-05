import React, { useState } from 'react';
import { Play, Server, AlertCircle } from 'lucide-react';
import { VideoSource } from '../types';
import { VIDEO_SOURCES } from '../constants';

interface VideoPlayerProps {
  tmdbId: string;
  type: 'movie' | 'tv';
  season?: number;
  episode?: number;
  title: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ tmdbId, type, season = 1, episode = 1, title }) => {
  const [sourceIndex, setSourceIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const currentSource = VIDEO_SOURCES[sourceIndex];
  const embedUrl = currentSource.u(tmdbId, type, season, episode);

  const handleSourceChange = (index: number) => {
    setSourceIndex(index);
    setLoadError(false);
  };

  if (!isPlaying) {
    return (
      <div 
        className="relative w-full aspect-video bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl group cursor-pointer"
        onClick={() => setIsPlaying(true)}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <div className="w-20 h-20 rounded-full bg-red-600 flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.5)] group-hover:scale-110 transition-transform duration-300">
             <Play className="w-8 h-8 text-white fill-current ml-1" />
          </div>
          <p className="mt-6 text-neutral-400 font-medium group-hover:text-white transition-colors">Click to Play {type === 'tv' ? `S${season} E${episode}` : 'Movie'}</p>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neutral-800 via-neutral-950 to-black opacity-50"></div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-neutral-800">
        {loadError ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Stream Unavailable</h3>
                <p className="text-neutral-400">Try switching to a different server below.</p>
             </div>
        ) : (
            <iframe
                src={embedUrl}
                title={`Player - ${title}`}
                className="w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                onError={() => setLoadError(true)}
            />
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-neutral-900/50 p-4 rounded-xl border border-neutral-800">
        <div className="flex items-center gap-2 text-neutral-400 text-sm">
           <Server className="w-4 h-4" />
           <span>Current Server: <span className="text-white font-medium">{currentSource.n}</span></span>
        </div>
        
        <div className="flex flex-wrap gap-2 justify-center">
            {VIDEO_SOURCES.map((source, idx) => (
                <button
                    key={source.n}
                    onClick={() => handleSourceChange(idx)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                        sourceIndex === idx 
                        ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' 
                        : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700 hover:text-white'
                    }`}
                >
                    {source.n}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;