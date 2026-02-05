import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { MOVIE_GENRES, TV_GENRES } from '../constants';

const GenreBar: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const params = useParams(); // { genreId, date, year, type }
    const path = location.pathname;

    // Helper: Generate next 7 days
    const getDays = () => {
        const days = [];
        const today = new Date();
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        
        for (let i = 0; i < 14; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            const dateStr = d.toISOString().split('T')[0];
            
            let label = dayNames[d.getDay()];
            if (i === 0) label = "Today";
            if (i === 1) label = "Tomorrow";
            
            days.push({ id: dateStr, name: label });
        }
        return days;
    };

    // Helper: Generate years from current back to 1970
    const getYears = () => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let y = currentYear; y >= 1970; y--) {
            years.push({ id: y.toString(), name: y.toString() });
        }
        return years;
    };

    // COMING SOON CHIPS
    if (path.includes('/coming-soon')) {
        const type = params.type || 'movie';
        return (
            <div className="g-row" style={{ padding: '0 2rem', marginTop: '1rem' }}>
                <button 
                    className={`chip ${type === 'movie' ? 'active' : ''}`} 
                    onClick={() => navigate(`/coming-soon/movie`)}
                >
                    Movies
                </button>
                <button 
                    className={`chip ${type === 'tv' ? 'active' : ''}`} 
                    onClick={() => navigate(`/coming-soon/tv`)}
                >
                    TV Series
                </button>
            </div>
        );
    }

    // SCHEDULE CHIPS
    if (path.includes('/tv/schedule')) {
        const days = getDays();
        // Determine active day. If path has no date param, assume Today.
        const currentId = params.date || days[0].id;

        return (
            <div className="g-row" style={{ padding: '0 2rem', marginTop: '1rem' }}>
                {days.map((d) => (
                    <button 
                        key={d.id} 
                        className={`chip ${currentId === d.id ? 'active' : ''}`} 
                        onClick={() => navigate(`/tv/schedule/${d.id}`)}
                    >
                        {d.name} <span style={{fontSize:'0.7em', opacity: 0.7}}>({d.id.slice(5)})</span>
                    </button>
                ))}
            </div>
        );
    }

    // TOP RATED YEARS CHIPS
    if (path.includes('/top-rated')) {
        const years = getYears();
        const currentId = params.year; // undefined means "All Time"

        return (
            <div className="g-row" style={{ padding: '0 2rem', marginTop: '1rem' }}>
                 <button 
                    className={`chip ${!currentId ? 'active' : ''}`} 
                    onClick={() => navigate(`/top-rated`)}
                >
                    All Time
                </button>
                {years.map((y) => (
                    <button 
                        key={y.id} 
                        className={`chip ${currentId === y.id ? 'active' : ''}`} 
                        onClick={() => navigate(`/top-rated/${y.id}`)}
                    >
                        {y.name}
                    </button>
                ))}
            </div>
        );
    }

    // Default: GENRE CHIPS
    // Determine context (movie or tv) based on URL
    const isTv = path.startsWith('/tv') || (path.startsWith('/genre/tv'));
    const genres = isTv ? TV_GENRES : MOVIE_GENRES;
    const currentGenreId = params.genreId;

    return (
        <div className="g-row" style={{ padding: '0 2rem', marginTop: '1rem' }}>
            {Object.entries(genres).map(([id, name]) => (
                <button 
                    key={id} 
                    className={`chip ${currentGenreId === id ? 'active' : ''}`} 
                    onClick={() => {
                        const type = isTv ? 'tv' : 'movie';
                        navigate(`/genre/${type}/${id}`);
                    }}
                >
                    {name}
                </button>
            ))}
        </div>
    );
};

export default GenreBar;