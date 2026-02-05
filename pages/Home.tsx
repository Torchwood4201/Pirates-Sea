import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { getTrending, getPopular } from '../services/tmdbService';
import { MediaResult } from '../types';
import MediaCard from '../components/MediaCard';
import { TMDB_IMAGE_URL_ORIGINAL } from '../constants';

const Home: React.FC = () => {
  const [trending, setTrending] = useState<MediaResult[]>([]);
  const [popularMovies, setPopularMovies] = useState<MediaResult[]>([]);
  const [popularTV, setPopularTV] = useState<MediaResult[]>([]);
  const [heroMovie, setHeroMovie] = useState<MediaResult | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [trend, popMov, popTV] = await Promise.all([
          getTrending('day'),
          getPopular('movie'),
          getPopular('tv')
        ]);
        
        setTrending(trend);
        setPopularMovies(popMov);
        setPopularTV(popTV);
        
        const validHeroes = trend.filter(item => item.backdrop_path);
        setHeroMovie(validHeroes[Math.floor(Math.random() * validHeroes.length)]);
      } catch (error) {
        console.error("Failed to load home data", error);
      }
    };
    loadData();
  }, []);

  const Shelf = ({ title, items }: { title: string, items: MediaResult[] }) => (
    <div className="shelf-wrap">
      <div className="shelf-title">{title}</div>
      <div className="shelf">
        <div>
          {items.slice(0, 6).map(item => (
            <MediaCard key={item.id} media={item} />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {heroMovie && (
        <div className="hero">
          <img 
             src={`${TMDB_IMAGE_URL_ORIGINAL}${heroMovie.backdrop_path}`} 
             alt="Hero" 
             className="h-bg"
           />
          <div className="h-con">
            <h1 className="h-tit">{heroMovie.title || heroMovie.name}</h1>
            <p className="h-desc text-xl line-clamp-3">{heroMovie.overview}</p>
            <div>
              <Link 
                to={`/${heroMovie.media_type}/${heroMovie.id}`}
                className="btn"
              >
                <Play fill="currentColor" /> Watch Now
              </Link>
            </div>
          </div>
        </div>
      )}

      <Shelf title="Trending Now" items={trending} />
      <Shelf title="Popular Movies" items={popularMovies} />
      <Shelf title="Popular TV Shows" items={popularTV} />
      
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--mut)', marginTop: '4rem', borderTop: '2px solid var(--mut)' }}>
        <p>Pirates Sea &copy; {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};

export default Home;