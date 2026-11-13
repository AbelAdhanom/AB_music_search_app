import React from 'react';
import { useApp } from '../context/AppContext';
import './VideoModal.css';

const XIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const VideoModal = () => {
  const { currentVideo, showVideoModal, setShowVideoModal } = useApp();

  if (!showVideoModal || !currentVideo) return null;

  const videoId = currentVideo.id?.videoId;
  const title = currentVideo.snippet?.title || 'Music Video';
  const channel = currentVideo.snippet?.channelTitle || '';

  return (
    <div className="video-modal-backdrop" onClick={() => setShowVideoModal(false)}>
      <div className="video-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="video-modal-header">
          <div className="video-modal-title-wrap">
            <span className="video-badge">HD Music Video</span>
            <h3 className="video-modal-title">{title}</h3>
            <p className="video-modal-channel">{channel}</p>
          </div>
          <button
            className="video-modal-close"
            onClick={() => setShowVideoModal(false)}
            aria-label="Close Video Player"
          >
            <XIcon />
          </button>
        </div>

        <div className="video-modal-body">
          {videoId ? (
            <iframe
              title={title}
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
              className="video-iframe"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="video-error">Video unavailable</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoModal;
