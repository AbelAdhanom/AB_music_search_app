// src/components/FavoritesPanel.js
import React from "react";
import { useFavorites } from "../context/FavoritesContext";

export function FavoritesPanel({ onPlay, currentTrack, playing }) {
  const { favorites, toggle } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="favorites-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <p>No favorites yet.</p>
        <span>Heart a track to save it here.</span>
      </div>
    );
  }

  return (
    <div className="favorites-list">
      {favorites.map((track) => {
        const art = track.album?.images?.[2]?.url || track.album?.images?.[0]?.url;
        const isActive = currentTrack?.id === track.id;
        const isPlaying = isActive && playing;
        return (
          <div key={track.id} className={`fav-item ${isActive ? "fav-item--active" : ""}`}>
            <button className="fav-item-play" onClick={() => track.preview_url && onPlay(track)}>
              {art && <img src={art} alt={track.name} />}
              <span className="fav-item-overlay">
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M8 5v14l11-7z"/></svg>
                )}
              </span>
            </button>
            <div className="fav-item-info">
              <span className="fav-item-name">{track.name}</span>
              <span className="fav-item-artist">{track.artists.map((a) => a.name).join(", ")}</span>
            </div>
            <button className="fav-item-remove" onClick={() => toggle(track)} title="Remove">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}
