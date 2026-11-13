import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getThumbnail, getYouTubeUrl } from '../utils/youtube';
import './TrackCard.css';

const PlayIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const HeartIcon = ({ filled }) => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const ShareIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <polyline points="16 6 12 2 8 6" />
    <line x1="12" y1="2" x2="12" y2="15" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const YouTubeBadgeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1C4.5 20.5 12 20.5 12 20.5s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.75 15.5V8.5l6.5 3.5-6.5 3.5z" />
  </svg>
);

const TrackCard = ({ track, index, playlist = [], viewMode = 'list' }) => {
  const { playVideo, currentVideo, isPlaying, togglePlayPause, toggleFavorite, isFavorite } = useApp();
  const [copied, setCopied] = useState(false);

  const videoId = track.id?.videoId;
  const isCurrentTrack = currentVideo?.id?.videoId === videoId;
  const liked = isFavorite(videoId);
  const thumb = getThumbnail(track.snippet);
  const title = track.snippet?.title || 'Untitled Track';
  const channel = track.snippet?.channelTitle || 'Unknown Artist';
  const duration = track.extraDetails?.duration || '';
  const viewCount = track.extraDetails?.viewCount || '';

  const handleCardClick = () => {
    if (isCurrentTrack) {
      togglePlayPause();
    } else {
      playVideo(track, playlist);
    }
  };

  const handleShare = (e) => {
    e.stopPropagation();
    const url = getYouTubeUrl(videoId);
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className={`track-card ${viewMode === 'grid' ? 'grid-card' : 'list-card'} ${isCurrentTrack ? 'active' : ''}`}
      style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
    >
      <div className="track-thumb-container" onClick={handleCardClick}>
        {thumb ? (
          <img src={thumb} alt={title} className="track-thumb-img" loading="lazy" />
        ) : (
          <div className="track-thumb-placeholder">
            <YouTubeBadgeIcon />
          </div>
        )}

        <div className={`thumb-overlay ${isCurrentTrack ? 'visible' : ''}`}>
          {isCurrentTrack && isPlaying ? (
            <div className="equalizer-bars">
              <span /><span /><span />
            </div>
          ) : (
            <div className="play-button-circle">
              <PlayIcon />
            </div>
          )}
        </div>

        {duration && <span className="duration-pill">{duration}</span>}
      </div>

      <div className="track-details" onClick={handleCardClick}>
        <h3 className="track-title" title={title}>
          {title}
        </h3>
        <p className="track-channel" title={channel}>
          {channel}
        </p>

        {viewCount && <span className="track-views">{viewCount}</span>}
      </div>

      <div className="track-actions-cluster">
        <button
          className="action-icon-btn share-btn"
          onClick={handleShare}
          title={copied ? 'Link Copied! 🔗' : 'Share Track'}
          aria-label="Share Track"
        >
          <ShareIcon />
        </button>

        <button
          className={`action-icon-btn heart-btn ${liked ? 'liked' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(track);
          }}
          title={liked ? 'Remove from favorites' : 'Add to favorites'}
          aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
        >
          <HeartIcon filled={liked} />
        </button>

        <a
          href={getYouTubeUrl(videoId)}
          target="_blank"
          rel="noopener noreferrer"
          className="action-icon-btn yt-link-btn"
          onClick={(e) => e.stopPropagation()}
          title="Watch on YouTube"
          aria-label="Watch on YouTube"
        >
          <ExternalLinkIcon />
        </a>
      </div>
    </div>
  );
};

export default TrackCard;
