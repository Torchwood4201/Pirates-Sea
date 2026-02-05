import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { discover, getNowPlaying, getScheduleByDate, getTopRatedSortedByYear, getUpcoming } from '../services/tmdbService';
import { MOVIE_GENRES, TV_GENRES } from '../constants';
import { MediaResult } from '../types';
import MediaCard from '../components/MediaCard';

interface CatalogProps {
  type?: 'movie' | 'tv';
  category?: 'popular' | 'now_playing' | 'schedule' | 'top_rated_year' | 'genre' | 'upcoming';
}

const Catalog: React.FC<CatalogProps> = ({ type: propType, category: propCategory = 'popular' }) => {
  const { type: paramType, genreId, date, year } = useParams<{ 
      type: 'movie' | 'tv'; 
      genreId: string;
      date: string;
      year: string;
  }>();
  
  const type = propType || paramType || 'movie';
  const category = genreId ? 'genre' : propCategory;

  const [items, setItems] = useState<MediaResult[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  
  const observer = useRef<IntersectionObserver | null>(null);

  // Reset state when key parameters change
  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    window.scrollTo(0, 0);
  }, [type, category, genreId, date, year]);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        let newItems: MediaResult[] = [];
        
        if (category === 'popular') {
            newItems = await discover(type, page);
        } else if (category === 'now_playing') {
            newItems = await getNowPlaying(type, page);
        } else if (category === 'upcoming') {
             newItems = await getUpcoming(type, page);
        } else if (category === 'schedule') {
             // Default to today if no date param
             const targetDate = date || new Date().toISOString().split('T')[0];
             newItems = await getScheduleByDate(targetDate, page);
        } else if (category === 'top_rated_year') {
             // Handles year param if present, or all time if not
             newItems = await getTopRatedSortedByYear(type, page, year);
        } else if (category === 'genre' && genreId) {
             newItems = await discover(type, page, Number(genreId));
        }

        if (newItems.length === 0) {
          setHasMore(false);
        } else {
          setItems(prev => {
            const existingIds = new Set(prev.map(i => i.id));
            const filtered = newItems.filter(i => !existingIds.has(i.id));
            return [...prev, ...filtered];
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [page, type, category, genreId, date, year]);

  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  // Group items
  const shelves = [];
  for (let i = 0; i < items.length; i += 5) {
    shelves.push(items.slice(i, i + 5));
  }

  const getTitle = () => {
      if (category === 'genre' && genreId) {
          const genres = type === 'movie' ? MOVIE_GENRES : TV_GENRES;
          return genres[Number(genreId)] || 'Genre';
      }
      if (category === 'now_playing') return 'New Releases';
      if (category === 'upcoming') return `Coming Soon: ${type === 'movie' ? 'Movies' : 'TV Series'}`;
      if (category === 'schedule') {
          return date ? `Schedule: ${date}` : 'TV Schedule: Today';
      }
      if (category === 'top_rated_year') {
          return year ? `Best Movies of ${year}` : 'Highest Rated (All Time)';
      }
      return type === 'movie' ? 'Popular Movies' : 'Popular Series';
  };

  return (
    <div style={{ paddingTop: '2rem' }}>
      <h1 className="shelf-title" style={{ fontSize: '3rem', marginBottom: '2rem' }}>
        {getTitle()}
      </h1>

      {shelves.map((shelfItems, idx) => (
        <div className="shelf-wrap" key={idx}>
          <div className="shelf">
            <div>
              {shelfItems.map((item, index) => (
                 <MediaCard key={`${item.id}-${index}`} media={item} />
              ))}
            </div>
          </div>
        </div>
      ))}

      <div ref={lastElementRef} style={{ height: '20px', margin: '2rem 0', display: 'flex', justifyContent: 'center' }}>
         {loading && <div style={{ color: 'var(--acc)', fontSize: '1.5rem' }}>Loading more treasures...</div>}
         {!hasMore && items.length > 0 && <div style={{ color: 'var(--mut)' }}>End of the sea.</div>}
      </div>
    </div>
  );
};

export default Catalog;