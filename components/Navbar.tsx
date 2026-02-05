import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Anchor } from 'lucide-react';
import { searchMulti } from '../services/tmdbService';
import { MediaResult } from '../types';

const Navbar: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaResult[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length > 2) {
        try {
          const data = await searchMulti(query);
          setResults(data.slice(0, 5));
        } catch (e) {
          console.error(e);
        }
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleResultClick = (type: string, id: number) => {
    setQuery('');
    setResults([]);
    navigate(`/${type}/${id}`);
  };

  const isActive = (path: string) => location.pathname === path ? 'active' : '';

  return (
    <div className="head">
      <div className="top">
        <Link to="/" className="brand">
          <Anchor size={40} className="text-[#d4af37]" />
          <span>Pirates Sea</span>
        </Link>
        
        <div style={{ position: 'relative' }}>
          <input 
            type="text" 
            className="search" 
            placeholder="Search the seas..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {results.length > 0 && (
              <div className="absolute mt-2 w-full bg-[#2c1e16] border border-[#d4af37] z-50 shadow-2xl">
                {results.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleResultClick(item.media_type || 'movie', item.id)}
                    className="flex items-center p-2 hover:bg-[#8b4513] cursor-pointer border-b border-[#8b4513]"
                  >
                     <img 
                       src={item.poster_path ? `https://image.tmdb.org/t/p/w92${item.poster_path}` : 'https://via.placeholder.com/92x138'} 
                       className="w-8 h-12 object-cover mr-2 border border-[#d4af37]"
                       alt=""
                     />
                     <div>
                       <div className="text-[#f4e4bc] text-sm font-bold truncate">{item.title || item.name}</div>
                       <div className="text-[#d4af37] text-xs uppercase">{item.media_type}</div>
                     </div>
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>

      <div className="nav">
        <Link to="/" className={`n-btn ${isActive('/')}`}>Home</Link>
        <Link to="/movies" className={`n-btn ${isActive('/movies')}`}>Movies</Link>
        <Link to="/tv" className={`n-btn ${isActive('/tv')}`}>TV Series</Link>
        <Link to="/movies/new" className={`n-btn ${isActive('/movies/new')}`}>New Releases</Link>
        <Link to="/coming-soon/movie" className={`n-btn ${location.pathname.includes('/coming-soon') ? 'active' : ''}`}>Coming Soon</Link>
        <Link to="/tv/schedule" className={`n-btn ${isActive('/tv/schedule')}`}>TV Schedule</Link>
        <Link to="/top-rated" className={`n-btn ${isActive('/top-rated')}`}>Top Rated</Link>
      </div>
    </div>
  );
};

export default Navbar;