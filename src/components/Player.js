import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { getThumbnail } from '../utils/youtube';
import './Player.css';

const PlayIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const PauseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" />
    <rect x="14" y="4" width="4" height="16" />
  </svg>
);

const SkipBackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="19 20 9 12 19 4 19 20" />
    <line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2.5" />
  </svg>
);

const SkipForwardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 4 15 12 5 20 5 4" />
    <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2.5" />
  </svg>
);

const VolumeIcon = ({ level, isMuted }) => {
  if (isMuted || level === 0) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <line x1="23" y1="9" x2="17" y2="15" />
        <line x1="17" y1="9" x2="23" y2="15" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      {level > 30 && <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />}
      {level > 65 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />}
    </svg>
  );
};

const TvVideoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M17 2l-5 5-5-5" />
  </svg>
);

const HeartIcon = ({ filled }) => (
  <svg
    width="16"
    height="16"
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

// Loads YouTube IFrame API once
let ytApiLoaded = false;
const loadYTApi = () =>
  new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }
    if (ytApiLoaded) {
      const check = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(check);
          resolve();
        }
      }, 100);
      return;
    }
    ytApiLoaded = true;
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = resolve;
  });

const Player = () => {
  const {
    currentVideo,
    isPlaying,
    progress,
    volume,
    isMuted,
    currentTimeFormatted,
    durationFormatted,
    togglePlayPause,
    seek,
    changeVolume,
    toggleMute,
    playNext,
    playPrev,
    toggleFavorite,
    isFavorite,
    toggleVideoModal,
    setYtPlayer,
    setIsPlaying,
    setPlayerReady,
    setProgress,
  } = useApp();

  const playerRef = useRef(null);
  const containerRef = useRef(null);
  const videoIdRef = useRef(null);

  // Initialize or update YouTube Player
  useEffect(() => {
    if (!currentVideo) return;
    const videoId = currentVideo.id?.videoId;
    if (!videoId) return;

    loadYTApi().then(() => {
      if (videoIdRef.current === videoId && playerRef.current) {
        try {
          playerRef.current.playVideo();
        } catch {}
        return;
      }

      videoIdRef.current = videoId;
      setPlayerReady(false);

      if (playerRef.current) {
        try {
          playerRef.current.loadVideoById(videoId);
        } catch {}
        return;
      }

      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(volume);
            setYtPlayer(e.target);
            setPlayerReady(true);
          },
          onStateChange: (e) => {
            const S = window.YT.PlayerState;
            if (e.data === S.PLAYING) setIsPlaying(true);
            if (e.data === S.PAUSED) setIsPlaying(false);
            if (e.data === S.ENDED) {
              setIsPlaying(false);
              setProgress(0);
              playNext(); // Auto play next track in queue!
            }
          },
        },
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideo]);

  if (!currentVideo) return null;

  const videoId = currentVideo.id?.videoId;
  const title = currentVideo.snippet?.title || 'Unknown Title';
  const channel = currentVideo.snippet?.channelTitle || 'Unknown Artist';
  const thumb = getThumbnail(currentVideo.snippet);
  const liked = isFavorite(videoId);

  return (
    <div className="bottom-player">
      {/* Hidden background YT player container */}
      <div style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }}>
        <div ref={containerRef} />
      </div>

      <div className="player-bar-inner">
        {/* Left: Track Info & Artwork */}
        <div className="player-track-box">
          {thumb && <img src={thumb} alt={title} className="player-cover-art" />}
          <div className="player-track-text">
            <p className="player-title" title={title}>
              {title}
            </p>
            <p className="player-artist" title={channel}>
              {channel}
            </p>
          </div>
          <button
            className={`player-fav-btn ${liked ? 'liked' : ''}`}
            onClick={() => toggleFavorite(currentVideo)}
            title={liked ? 'Remove from favorites' : 'Add to favorites'}
            aria-label="Favorite Track"
          >
            <HeartIcon filled={liked} />
          </button>
        </div>

        {/* Center: Play Controls & Progress Bar */}
        <div className="player-center-box">
          <div className="player-buttons-row">
            <button className="ctrl-btn prev-btn" onClick={playPrev} title="Previous track">
              <SkipBackIcon />
            </button>
            <button
              className="ctrl-btn main-play-btn"
              onClick={togglePlayPause}
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button className="ctrl-btn next-btn" onClick={playNext} title="Next track">
              <SkipForwardIcon />
            </button>
          </div>

          <div className="player-timeline">
            <span className="time-display">{currentTimeFormatted}</span>
            <div
              className="progress-track-bg"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = ((e.clientX - rect.left) / rect.width) * 100;
                seek(pct);
              }}
            >
              <div className="progress-fill-bar" style={{ width: `${progress}%` }} />
            </div>
            <span className="time-display">{durationFormatted}</span>
          </div>
        </div>

        {/* Right: Volume & Video Modal Toggle */}
        <div className="player-right-box">
          <button
            className="watch-video-btn"
            onClick={toggleVideoModal}
            title="Watch Music Video in HD"
          >
            <TvVideoIcon />
            <span className="watch-video-label">Watch Video</span>
          </button>

          <div className="player-volume-group">
            <button className="volume-btn" onClick={toggleMute} title="Mute/Unmute">
              <VolumeIcon level={volume} isMuted={isMuted} />
            </button>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={isMuted ? 0 : volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="volume-slider-input"
              aria-label="Volume Slider"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;
