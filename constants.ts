import { VideoSource } from './types';

export const TMDB_API_KEY = "4fe173794f9f3a073bdb725b36ec05e0";
export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_URL_W500 = "https://image.tmdb.org/t/p/w500";
export const TMDB_IMAGE_URL_ORIGINAL = "https://image.tmdb.org/t/p/original";

export const VIDEO_SOURCES: VideoSource[] = [
    { 
      n: "VidSrc.to", 
      u: (id, t, s, e) => t === 'movie' 
        ? `https://vidsrc.to/embed/movie/${id}` 
        : `https://vidsrc.to/embed/tv/${id}/${s}/${e}` 
    },
    { 
      n: "VidSrc.me", 
      u: (id, t, s, e) => t === 'movie' 
        ? `https://vidsrc.me/embed/movie?tmdb=${id}` 
        : `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` 
    },
    { 
      n: "Embed.su", 
      u: (id, t, s, e) => t === 'movie' 
        ? `https://embed.su/embed/movie/${id}` 
        : `https://embed.su/embed/tv/${id}/${s}/${e}` 
    }
];

export const MOVIE_GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family", 
  14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music", 
  9648: "Mystery", 10749: "Romance", 878: "Science Fiction", 
  10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
};

export const TV_GENRES: Record<number, string> = {
  10759: "Action & Adventure", 16: "Animation", 35: "Comedy", 
  80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family", 
  10762: "Kids", 9648: "Mystery", 10763: "News", 10764: "Reality", 
  10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk", 
  10768: "War & Politics", 37: "Western"
};