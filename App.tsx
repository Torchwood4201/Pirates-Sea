import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import GenreBar from './components/GenreBar';
import Home from './pages/Home';
import Details from './pages/Details';
import Catalog from './pages/Catalog';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div id="root-app">
        <Navbar />
        <GenreBar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Catalog type="movie" category="popular" />} />
            <Route path="/tv" element={<Catalog type="tv" category="popular" />} />
            
            <Route path="/movies/new" element={<Catalog type="movie" category="now_playing" />} />
            
            {/* Coming Soon Route */}
            <Route path="/coming-soon/:type" element={<Catalog category="upcoming" />} />

            {/* TV Schedule Routes */}
            <Route path="/tv/schedule" element={<Catalog type="tv" category="schedule" />} />
            <Route path="/tv/schedule/:date" element={<Catalog type="tv" category="schedule" />} />

            {/* Top Rated Routes */}
            <Route path="/top-rated" element={<Catalog type="movie" category="top_rated_year" />} />
            <Route path="/top-rated/:year" element={<Catalog type="movie" category="top_rated_year" />} />
            
            <Route path="/genre/:type/:genreId" element={<Catalog />} />

            <Route path="/:type/:id" element={<Details />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;