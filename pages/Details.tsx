import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock } from 'lucide-react';
import { getDetails, getSeasonDetails, getCredits, getRecommendations, getCollection } from '../services/tmdbService';
import { MediaDetails, Episode, CastMember, MediaResult } from '../types';
import { TMDB_IMAGE_URL_ORIGINAL, TMDB_IMAGE_URL_W500 } from '../constants';
import VideoPlayer from '../components/VideoPlayer';
import MediaCard from '../components/MediaCard';

const Details: React.FC = () => {
  const { type, id } = useParams<{ type: string; id: string }>();
  const [data, setData] = useState<MediaDetails | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [recommendations, setRecommendations] = useState<MediaResult[]>([]);
  const [collectionParts, setCollectionParts] = useState<MediaResult[]>([]);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const loadDetails = async () => {
      setLoading(true);
      if (type && id) {
        try {
          const res = await getDetails(type as 'movie' | 'tv', id);
          setData(res);
          const creditRes = await getCredits(type as 'movie' | 'tv', id);
          setCast(creditRes);
          
          const recRes = await getRecommendations(type as 'movie' | 'tv', id);
          setRecommendations(recRes);

          if (res.belongs_to_collection) {
              const colRes = await getCollection(res.belongs_to_collection.id);
              // Filter out the current movie
              setCollectionParts(colRes.filter(m => m.id !== res.id));
          } else {
              setCollectionParts([]);
          }

          if (type === 'tv') {
            const seasonData = await getSeasonDetails(id, 1);
            setEpisodes(seasonData.episodes);
          }
        } catch (e) {
          console.error(e);
        }
      }
      setLoading(false);
    };
    loadDetails();
  }, [type, id]);

  const handleSeasonChange = async (seasonNum: number) => {
    setSelectedSeason(seasonNum);
    if (id) {
      try {
        const seasonData = await getSeasonDetails(id, seasonNum);
        setEpisodes(seasonData.episodes);
        setSelectedEpisode(1);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const Shelf = ({ title, items }: { title: string, items: MediaResult[] }) => {
    if (!items || items.length === 0) return null;
    return (
      <div className="shelf-wrap" style={{ marginTop: '4rem', marginBottom: '2rem' }}>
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
  };

  if (loading || !data) {
    return (
      <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '2rem', color: 'var(--acc)' }}>Loading content...</div>
      </div>
    );
  }

  const title = data.title || data.name;
  const year = (data.release_date || data.first_air_date)?.split('-')[0];
  const runtime = data.runtime || (data.seasons ? `${data.seasons.length} Seasons` : '');

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 0' }}>
      
      {/* Background Backdrop */}
      <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}>
         <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.85)', zIndex: 2 }}></div>
         {data.backdrop_path && (
          <img 
            src={`${TMDB_IMAGE_URL_ORIGINAL}${data.backdrop_path}`} 
            alt="" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
         )}
      </div>

      <div className="details-container">
          <div className="lg:w-1/3 w-full details-poster">
             {data.poster_path ? (
               <img src={`${TMDB_IMAGE_URL_W500}${data.poster_path}`} alt={title} />
             ) : (
               <div style={{ width: '100%', height: '100%', background: '#000' }}></div>
             )}
          </div>
          
          <div className="details-info">
             <h1 style={{ fontSize: '3rem', color: 'var(--acc)', lineHeight: 1, marginBottom: '0.5rem' }}>{title}</h1>
             
             <div style={{ display: 'flex', gap: '1rem', color: 'var(--mut)', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <span>{year}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={16} /> {runtime}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#d4af37' }}>
                  <Star fill="#d4af37" size={16} /> {data.vote_average.toFixed(1)}
                </span>
             </div>

             <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {data.genres.map(g => (
                   <span key={g.id} style={{ border: '1px solid var(--mut)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.9rem' }}>
                     {g.name}
                   </span>
                ))}
             </div>

             <p style={{ lineHeight: 1.6, marginBottom: '2rem', fontSize: '1.2rem' }}>
                {data.overview}
             </p>

             <div style={{ marginBottom: '2rem' }}>
               <h3 style={{ color: 'var(--acc)', borderBottom: '1px solid var(--mut)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Cast</h3>
               <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {cast.slice(0, 5).map(c => (
                    <div key={c.id} style={{ background: 'rgba(0,0,0,0.5)', padding: '5px 10px', border: '1px solid var(--mut)' }}>
                       {c.name}
                    </div>
                  ))}
               </div>
             </div>
          </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ background: 'var(--srf)', padding: '20px', border: '2px solid var(--mut)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
               <h2 style={{ color: 'var(--acc)', fontSize: '2rem' }}>Video Player</h2>
               {type === 'tv' && (
                  <select 
                    value={selectedSeason}
                    onChange={(e) => handleSeasonChange(Number(e.target.value))}
                    style={{ background: '#000', color: 'var(--txt)', border: '1px solid var(--acc)', padding: '5px' }}
                  >
                     {data.seasons?.filter(s => s.season_number > 0).map(s => (
                       <option key={s.id} value={s.season_number}>Season {s.season_number}</option>
                     ))}
                  </select>
               )}
            </div>

            <VideoPlayer 
               tmdbId={id as string} 
               type={type as 'movie' | 'tv'} 
               season={selectedSeason}
               episode={selectedEpisode}
               title={title || 'Media'}
            />

            {type === 'tv' && (
               <div style={{ marginTop: '2rem' }}>
                  <h3 style={{ color: 'var(--txt)', marginBottom: '1rem' }}>Episodes</h3>
                  <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid var(--mut)', padding: '10px' }}>
                     {episodes.map(ep => (
                        <div 
                          key={ep.id}
                          onClick={() => setSelectedEpisode(ep.episode_number)}
                          style={{ 
                            padding: '10px', 
                            marginBottom: '5px', 
                            background: selectedEpisode === ep.episode_number ? 'var(--acc)' : 'rgba(0,0,0,0.3)',
                            color: selectedEpisode === ep.episode_number ? '#000' : 'var(--txt)',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between'
                          }}
                        >
                           <span>{ep.episode_number}. {ep.name}</span>
                        </div>
                     ))}
                  </div>
               </div>
            )}
        </div>

        {/* Collections Shelf */}
        {data.belongs_to_collection && (
           <Shelf title={`More in ${data.belongs_to_collection.name}`} items={collectionParts} />
        )}

        {/* Recommendations Shelf */}
        <Shelf title="You Might Also Like" items={recommendations} />

      </div>
    </div>
  );
};

export default Details;