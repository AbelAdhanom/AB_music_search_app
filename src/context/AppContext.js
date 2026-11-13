import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('abel-music-theme') || 'dark';
  });

  // Favorites state
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('abel-music-favorites')) || [];
    } catch {
      return [];
    }
  });

  // Player state
  const [currentVideo, setCurrentVideo] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [volume, setVolume] = useState(80);
  const [progress, setProgress] = useState(0);
  const [currentTimeFormatted, setCurrentTimeFormatted] = useState('0:00');
  const [durationFormatted, setDurationFormatted] = useState('0:00');
  const [ytPlayer, setYtPlayer] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isMuted, setIsMuted] = useState(false);

  // Video Modal / Overlay state for watching music video
  const [showVideoModal, setShowVideoModal] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('abel-music-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('abel-music-favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Format seconds into m:ss
  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // Poll progress and time from YT player
  useEffect(() => {
    if (!ytPlayer || !isPlaying) return;
    const interval = setInterval(() => {
      try {
        const duration = ytPlayer.getDuration();
        const current = ytPlayer.getCurrentTime();
        if (duration > 0) {
          setProgress((current / duration) * 100);
          setCurrentTimeFormatted(formatTime(current));
          setDurationFormatted(formatTime(duration));
        }
      } catch {}
    }, 400);
    return () => clearInterval(interval);
  }, [ytPlayer, isPlaying]);

  const playVideo = useCallback((video, playlist = []) => {
    setCurrentVideo(video);
    setIsPlaying(true);
    setProgress(0);
    setCurrentTimeFormatted('0:00');
    if (playlist && playlist.length > 0) {
      setQueue(playlist);
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!ytPlayer) return;
    try {
      if (isPlaying) {
        ytPlayer.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayer.playVideo();
        setIsPlaying(true);
      }
    } catch {}
  }, [ytPlayer, isPlaying]);

  const seek = useCallback((pct) => {
    if (!ytPlayer) return;
    try {
      const duration = ytPlayer.getDuration();
      if (duration > 0) {
        const targetTime = (pct / 100) * duration;
        ytPlayer.seekTo(targetTime, true);
        setProgress(pct);
        setCurrentTimeFormatted(formatTime(targetTime));
      }
    } catch {}
  }, [ytPlayer]);

  const changeVolume = useCallback((val) => {
    setVolume(val);
    if (val === 0) setIsMuted(true);
    else setIsMuted(false);

    if (ytPlayer) {
      try {
        ytPlayer.setVolume(val);
        if (val === 0) ytPlayer.mute();
        else ytPlayer.unMute();
      } catch {}
    }
  }, [ytPlayer]);

  const toggleMute = useCallback(() => {
    if (!ytPlayer) return;
    try {
      if (isMuted) {
        ytPlayer.unMute();
        setIsMuted(false);
        if (volume === 0) {
          setVolume(50);
          ytPlayer.setVolume(50);
        }
      } else {
        ytPlayer.mute();
        setIsMuted(true);
      }
    } catch {}
  }, [ytPlayer, isMuted, volume]);

  const playNext = useCallback(() => {
    if (!currentVideo || queue.length === 0) return;
    const currentIndex = queue.findIndex(
      (item) => item.id?.videoId === currentVideo.id?.videoId
    );
    if (currentIndex !== -1 && currentIndex < queue.length - 1) {
      playVideo(queue[currentIndex + 1], queue);
    } else if (queue.length > 0) {
      // Loop to start
      playVideo(queue[0], queue);
    }
  }, [currentVideo, queue, playVideo]);

  const playPrev = useCallback(() => {
    if (!currentVideo || queue.length === 0) return;
    const currentIndex = queue.findIndex(
      (item) => item.id?.videoId === currentVideo.id?.videoId
    );
    if (currentIndex > 0) {
      playVideo(queue[currentIndex - 1], queue);
    } else if (queue.length > 0) {
      playVideo(queue[queue.length - 1], queue);
    }
  }, [currentVideo, queue, playVideo]);

  const toggleFavorite = useCallback((video) => {
    const videoId = video.id?.videoId;
    if (!videoId) return;

    setFavorites((prev) =>
      prev.some((f) => f.id?.videoId === videoId)
        ? prev.filter((f) => f.id?.videoId !== videoId)
        : [video, ...prev]
    );
  }, []);

  const isFavorite = useCallback(
    (videoId) => favorites.some((f) => f.id?.videoId === videoId),
    [favorites]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  const toggleVideoModal = useCallback(() => {
    setShowVideoModal((prev) => !prev);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        clearFavorites,
        currentVideo,
        isPlaying,
        progress,
        volume,
        isMuted,
        playerReady,
        currentTimeFormatted,
        durationFormatted,
        showVideoModal,
        queue,
        playVideo,
        togglePlayPause,
        seek,
        changeVolume,
        toggleMute,
        playNext,
        playPrev,
        toggleVideoModal,
        setShowVideoModal,
        setYtPlayer,
        setIsPlaying,
        setPlayerReady,
        setProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
