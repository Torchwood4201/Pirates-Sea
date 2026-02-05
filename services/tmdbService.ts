import { TMDB_API_KEY, TMDB_BASE_URL } from '../constants';
import { MediaResult, MediaDetails, Episode, CastMember } from '../types';

const fetchFromTMDB = async <T,>(endpoint: string, params: Record<string, string> = {}): Promise<T> => {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.append('api_key', TMDB_API_KEY);
  Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

  try {
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error(`TMDB Error: ${response.statusText}`);
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
};

export const getTrending = async (timeWindow: 'day' | 'week' = 'day'): Promise<MediaResult[]> => {
  const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/trending/all/${timeWindow}`);
  return data.results;
};

export const getPopular = async (type: 'movie' | 'tv'): Promise<MediaResult[]> => {
  const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/${type}/popular`);
  return data.results.map(item => ({ ...item, media_type: type }));
};

export const getTopRated = async (type: 'movie' | 'tv'): Promise<MediaResult[]> => {
  const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/${type}/top_rated`);
  return data.results.map(item => ({ ...item, media_type: type }));
};

export const discover = async (type: 'movie' | 'tv', page: number = 1, genreId?: number): Promise<MediaResult[]> => {
  const params: Record<string, string> = {
    page: page.toString(),
    sort_by: 'popularity.desc',
    include_adult: 'false',
    language: 'en-US'
  };
  if (genreId) {
      params['with_genres'] = genreId.toString();
  }

  const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/discover/${type}`, params);
  return data.results.map(item => ({ ...item, media_type: type }));
};

// New functions for specific pages
export const getNowPlaying = async (type: 'movie' | 'tv', page: number = 1): Promise<MediaResult[]> => {
    const endpoint = type === 'movie' ? '/movie/now_playing' : '/tv/on_the_air';
    const data = await fetchFromTMDB<{ results: MediaResult[] }>(endpoint, { page: page.toString() });
    return data.results.map(item => ({ ...item, media_type: type }));
};

// Get upcoming Movies and TV shows
export const getUpcoming = async (type: 'movie' | 'tv', page: number = 1): Promise<MediaResult[]> => {
    const today = new Date().toISOString().split('T')[0];
    if (type === 'movie') {
        const data = await fetchFromTMDB<{ results: MediaResult[] }>('/movie/upcoming', { page: page.toString(), language: 'en-US', region: 'US' });
        return data.results.map(item => ({ ...item, media_type: type }));
    } else {
        // TV doesn't have a specific "upcoming" endpoint that mirrors movies exactly, so we use discover
        const data = await fetchFromTMDB<{ results: MediaResult[] }>('/discover/tv', {
            page: page.toString(),
            'first_air_date.gte': today,
            sort_by: 'popularity.desc',
            include_adult: 'false',
            language: 'en-US'
        });
        return data.results.map(item => ({ ...item, media_type: type }));
    }
};

// Updated: Accepts a specific date string YYYY-MM-DD
export const getScheduleByDate = async (date: string, page: number = 1): Promise<MediaResult[]> => {
     // We use discover/tv with air_date filter to simulate a schedule
     const data = await fetchFromTMDB<{ results: MediaResult[] }>('/discover/tv', { 
         page: page.toString(),
         'air_date.gte': date,
         'air_date.lte': date,
         sort_by: 'popularity.desc',
         include_adult: 'false',
         language: 'en-US'
     });
    return data.results.map(item => ({ ...item, media_type: 'tv' }));
};

// Updated: Accepts an optional year
export const getTopRatedSortedByYear = async (type: 'movie' | 'tv', page: number = 1, year?: string): Promise<MediaResult[]> => {
    // High rated content (7+ stars, 100+ votes), sorted by newest release date
    const params: Record<string, string> = {
        page: page.toString(),
        sort_by: type === 'movie' ? 'primary_release_date.desc' : 'first_air_date.desc',
        'vote_average.gte': '7',
        'vote_count.gte': '100',
        include_adult: 'false',
        language: 'en-US'
    };

    if (year) {
        if (type === 'movie') {
            params['primary_release_year'] = year;
        } else {
            params['first_air_date_year'] = year;
        }
    }

    const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/discover/${type}`, params);
    return data.results.map(item => ({ ...item, media_type: type }));
};

export const searchMulti = async (query: string): Promise<MediaResult[]> => {
  const data = await fetchFromTMDB<{ results: MediaResult[] }>('/search/multi', { query });
  return data.results.filter(item => item.media_type === 'movie' || item.media_type === 'tv');
};

export const getDetails = async (type: 'movie' | 'tv', id: string): Promise<MediaDetails> => {
  return await fetchFromTMDB<MediaDetails>(`/${type}/${id}`);
};

export const getSeasonDetails = async (tvId: string, seasonNumber: number): Promise<{ episodes: Episode[] }> => {
  return await fetchFromTMDB<{ episodes: Episode[] }>(`/tv/${tvId}/season/${seasonNumber}`);
};

export const getCredits = async (type: 'movie' | 'tv', id: string): Promise<CastMember[]> => {
    const data = await fetchFromTMDB<{ cast: CastMember[] }>(`/${type}/${id}/credits`);
    return data.cast.slice(0, 10);
};

export const getRecommendations = async (type: 'movie' | 'tv', id: string): Promise<MediaResult[]> => {
    const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/${type}/${id}/recommendations`);
    return data.results.map(item => ({ ...item, media_type: type }));
};

export const getSimilar = async (type: 'movie' | 'tv', id: string): Promise<MediaResult[]> => {
    const data = await fetchFromTMDB<{ results: MediaResult[] }>(`/${type}/${id}/similar`);
    return data.results.map(item => ({ ...item, media_type: type }));
};

export const getCollection = async (collectionId: number): Promise<MediaResult[]> => {
    const data = await fetchFromTMDB<{ parts: MediaResult[] }>(`/collection/${collectionId}`);
    return data.parts.map(item => ({ ...item, media_type: 'movie' }));
};