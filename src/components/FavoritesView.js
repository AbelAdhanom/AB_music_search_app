import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import TrackCard from './TrackCard';
import './FavoritesView.css';

const PlayAllIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const TrashIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const HeartHeaderIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="fav-header-icon">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const FavoritesView = ({ onNavigateToSearch }) => {
  const { favorites, playVideo, clearFavorites } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  const handlePlayAll = () => {
    if (favorites.length > 0) {
      playVideo(favorites[0], favorites);
    }
  };

  const handleClearAll = () => {
    if (confirmClear) {
      clearFavorites();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
    }
  };

  return (
    <div className="favorites-page-container">
      {/* Header section */}
      <div className="favorites-banner">
        <div className="fav-title-wrap">
          <HeartHeaderIcon />
          <div>
            <h1 className="fav-main-title">Your Favorite Tracks</h1>
            <p className="fav-sub-title">
              {favorites.length} {favorites.length === 1 ? 'song' : 'songs'} saved in your personal library
            </p>
          </div>
        </div>

        {favorites.length > 0 && (
          <div className="fav-actions-group">
            <button className="fav-btn-primary" onClick={handlePlayAll}>
              <PlayAllIcon />
              <span>Play All</span>
            </button>
            <button
              className={`fav-btn-danger ${confirmClear ? 'confirming' : ''}`}
              onClick={handleClearAll}
              title="Clear all saved tracks"
            >
              <TrashIcon />
              <span>{confirmClear ? 'Confirm Clear?' : 'Clear All'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {favorites.length === 0 ? (
        <div className="favorites-empty-box">
          <div className="empty-heart-ring">❤️</div>
          <h2>No Favorites Saved Yet</h2>
          <p>Tap the heart icon on any music track or video to add it to your personal playlist.</p>
          <button className="discover-tracks-btn" onClick={onNavigateToSearch}>
            Start Discovering Music
          </button>
        </div>
      ) : (
        /* Favorites List */
        <div className="favorites-track-list">
          {favorites.map((video, idx) => (
            <TrackCard
              key={video.id?.videoId || idx}
              track={video}
              index={idx}
              playlist={favorites}
              viewMode="list"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesView;
