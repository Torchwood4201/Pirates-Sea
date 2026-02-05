import React from 'react';
import { Link } from 'react-router-dom';
import { MediaResult } from '../types';
import { TMDB_IMAGE_URL_W500 } from '../constants';

interface MediaCardProps {
  media: MediaResult;
}

const MediaCard: React.FC<MediaCardProps> = ({ media }) => {
  const title = media.title || media.name || 'Untitled';
  const type = media.media_type || (media.title ? 'movie' : 'tv');
  const date = media.release_date || media.first_air_date;

  return (
    <Link to={`/${type}/${media.id}`} className={`case ${type}`}>
      <div>
        <div className="logo">{title}</div>
        <div className="img">
          {media.poster_path ? (
            <img
              src={`${TMDB_IMAGE_URL_W500}${media.poster_path}`}
              alt={title}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-black text-[#d4af37]">No IMG</div>
          )}
        </div>
        {date && <div className="date">{date}</div>}
      </div>
    </Link>
  );
};

export default MediaCard;