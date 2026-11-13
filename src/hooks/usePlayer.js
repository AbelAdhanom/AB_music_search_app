// src/hooks/usePlayer.js
import { useState, useRef, useEffect, useCallback } from "react";

export function usePlayer() {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(new Audio());

  useEffect(() => {
    const audio = audioRef.current;

    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration || 0);
    const onEnded = () => { setPlaying(false); setProgress(0); };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, []);

  const play = useCallback((track) => {
    const audio = audioRef.current;
    if (!track.preview_url) return;

    if (currentTrack?.id === track.id) {
      if (playing) { audio.pause(); setPlaying(false); }
      else { audio.play(); setPlaying(true); }
      return;
    }

    audio.pause();
    audio.src = track.preview_url;
    audio.currentTime = 0;
    setCurrentTrack(track);
    setProgress(0);
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [currentTrack, playing]);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    setProgress(time);
  }, []);

  const pause = useCallback(() => {
    audioRef.current.pause();
    setPlaying(false);
  }, []);

  return { currentTrack, playing, progress, duration, play, pause, seek };
}
