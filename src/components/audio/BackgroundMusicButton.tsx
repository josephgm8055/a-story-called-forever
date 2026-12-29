"use client";

import { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2, VolumeX } from "lucide-react";

const MUSIC_SRC = "/audio/wedding-joy.mp3";
const DEFAULT_VOLUME = 0.85;

/**
 * Minimal fixed floating background music pill (Play/Pause + Mute/Unmute).
 * - Uses a real mastered stereo MP3 loop (`/audio/wedding-joy.mp3`) with native
 *   `autoPlay`, `loop`, `playsInline`, and `preload="auto"`.
 * - Attempts unmuted playback immediately on page load; on browsers that block
 *   autoplay until the first user interaction, unlocks synchronously on the
 *   very first tap/click/key press anywhere on the page (showing a subtle
 *   "Tap for music" prompt until sound begins).
 * - Strictly honors explicit Pause and Mute choices with no extra panels.
 */
export function BackgroundMusicButton() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [awaitingGesture, setAwaitingGesture] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const wantsMusicRef = useRef(true);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    let cancelled = false;
    let listenersAttached = false;

    el.volume = DEFAULT_VOLUME;
    el.muted = false;

    const cleanupListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener("pointerdown", onFirstGesture, true);
      window.removeEventListener("touchstart", onFirstGesture, true);
      window.removeEventListener("click", onFirstGesture, true);
      window.removeEventListener("keydown", onFirstGesture, true);
    };

    const tryPlay = () => {
      if (cancelled || !wantsMusicRef.current) return;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            if (cancelled) return;
            setIsPlaying(true);
            setAwaitingGesture(false);
            cleanupListeners();
          })
          .catch(() => {
            if (cancelled || !wantsMusicRef.current) return;
            setAwaitingGesture(true);
            if (!listenersAttached) {
              listenersAttached = true;
              window.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
              window.addEventListener("touchstart", onFirstGesture, { capture: true, passive: true });
              window.addEventListener("click", onFirstGesture, { capture: true, passive: true });
              window.addEventListener("keydown", onFirstGesture, { capture: true, passive: true });
            }
          });
      }
    };

    const onFirstGesture = (event: Event) => {
      if (cancelled || !wantsMusicRef.current || !el.paused) {
        cleanupListeners();
        return;
      }
      // Let explicit clicks on the pill buttons handle themselves
      if (pillRef.current && event.target instanceof Node && pillRef.current.contains(event.target)) {
        return;
      }
      tryPlay();
    };

    const onPlay = () => {
      setIsPlaying(true);
      setAwaitingGesture(false);
    };
    const onPause = () => setIsPlaying(false);

    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);

    tryPlay();

    return () => {
      cancelled = true;
      cleanupListeners();
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.pause();
    };
  }, []);

  const handleTogglePlay = () => {
    const el = audioRef.current;
    if (!el) return;

    if (!el.paused) {
      wantsMusicRef.current = false;
      setAwaitingGesture(false);
      el.pause();
      return;
    }

    wantsMusicRef.current = true;
    el.volume = DEFAULT_VOLUME;
    el.play()
      .then(() => {
        setIsPlaying(true);
        setAwaitingGesture(false);
      })
      .catch(() => {
        setAwaitingGesture(true);
      });
  };

  const handleToggleMute = () => {
    const el = audioRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!el) return;

    el.muted = nextMuted;
    if (!nextMuted && wantsMusicRef.current && el.paused) {
      el.volume = DEFAULT_VOLUME;
      el.play()
        .then(() => {
          setIsPlaying(true);
          setAwaitingGesture(false);
        })
        .catch(() => {
          setAwaitingGesture(true);
        });
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        autoPlay
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div
        ref={pillRef}
        id="bg-music-controls"
        role="group"
        aria-label="Background music controls"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1 rounded-full border border-gold-soft/50 bg-obsidian/92 p-1 text-ivory shadow-[var(--shadow-envelope)] backdrop-blur-md"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <button
          id="bg-music-play-toggle"
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? "Pause music" : "Play music"}
          aria-pressed={isPlaying}
          className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-gold-ink px-3.5 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-gold hover:text-obsidian cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <span className="hidden sm:inline">Pause</span>
            </>
          ) : awaitingGesture ? (
            <>
              <Music className="h-4 w-4 shrink-0 animate-pulse" strokeWidth={1.7} aria-hidden="true" />
              <span>Tap for music</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 shrink-0 translate-x-0.5" strokeWidth={1.7} aria-hidden="true" />
              <span className="hidden sm:inline">Play</span>
            </>
          )}
        </button>

        <button
          id="bg-music-mute-toggle"
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? "Unmute music" : "Mute music"}
          aria-pressed={muted}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold-soft/25 text-ivory/90 transition-colors hover:border-gold-soft hover:text-gold-soft cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  );
}
