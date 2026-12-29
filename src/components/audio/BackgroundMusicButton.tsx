"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  startPositiveWeddingMusic,
  type AmbientMelodyController,
} from "@/lib/audio/ambientMelody";

const DEFAULT_VOLUME = 0.55;

/**
 * Minimal fixed floating background music pill (Play/Pause + Mute/Unmute).
 * - No extra panels or drawers.
 * - Attempts to play warm, positive instrumental wedding music by default.
 * - On browsers that suspend audio until user interaction (Android/iOS/Chrome),
 *   gracefully starts on the guest's very first tap or key press anywhere on
 *   the page, while strictly honoring explicit Pause or Mute choices.
 */
export function BackgroundMusicButton() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const melodyRef = useRef<AmbientMelodyController | null>(null);
  const wantsMusicRef = useRef(true);
  const mutedRef = useRef(false);
  const pillRef = useRef<HTMLDivElement>(null);

  const stopMusic = useCallback(() => {
    if (melodyRef.current) {
      melodyRef.current.stop();
      melodyRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const tryStartAudioEngine = useCallback(async (): Promise<boolean> => {
    if (typeof window === "undefined") return false;
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return false;

    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      if (ctx.state !== "running") {
        return false;
      }

      if (melodyRef.current) {
        melodyRef.current.stop();
        melodyRef.current = null;
      }

      melodyRef.current = startPositiveWeddingMusic(
        ctx,
        mutedRef.current ? 0 : DEFAULT_VOLUME,
      );
      return true;
    } catch {
      return false;
    }
  }, []);

  const startMusic = useCallback(async (): Promise<boolean> => {
    const started = await tryStartAudioEngine();
    if (started) setIsPlaying(true);
    return started;
  }, [tryStartAudioEngine]);

  // Autoplay immediately when allowed; otherwise arm first-gesture unlock.
  useEffect(() => {
    let cancelled = false;
    let listenersAttached = false;

    const cleanupListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener("pointerdown", onFirstGesture, true);
      window.removeEventListener("touchstart", onFirstGesture, true);
      window.removeEventListener("click", onFirstGesture, true);
      window.removeEventListener("keydown", onFirstGesture, true);
    };

    const onFirstGesture = (event: Event) => {
      if (cancelled || !wantsMusicRef.current || melodyRef.current) {
        cleanupListeners();
        return;
      }
      // Do not hijack a tap directly on the music control pill itself
      if (pillRef.current && event.target instanceof Node && pillRef.current.contains(event.target)) {
        return;
      }
      void tryStartAudioEngine().then((started) => {
        if (cancelled) return;
        if (started) {
          setIsPlaying(true);
          cleanupListeners();
        }
      });
    };

    void tryStartAudioEngine().then((started) => {
      if (cancelled) return;
      if (started) {
        setIsPlaying(true);
        return;
      }
      if (wantsMusicRef.current) {
        listenersAttached = true;
        window.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
        window.addEventListener("touchstart", onFirstGesture, { capture: true, passive: true });
        window.addEventListener("click", onFirstGesture, { capture: true, passive: true });
        window.addEventListener("keydown", onFirstGesture, { capture: true, passive: true });
      }
    });

    return () => {
      cancelled = true;
      cleanupListeners();
      if (melodyRef.current) {
        melodyRef.current.stop();
        melodyRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [tryStartAudioEngine]);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      wantsMusicRef.current = false;
      stopMusic();
      return;
    }
    wantsMusicRef.current = true;
    await startMusic();
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);

    if (melodyRef.current) {
      melodyRef.current.setVolume(nextMuted ? 0 : DEFAULT_VOLUME);
    } else if (!nextMuted && wantsMusicRef.current) {
      void startMusic();
    }
  };

  return (
    <div
      ref={pillRef}
      id="bg-music-controls"
      role="group"
      aria-label="Background music controls"
      className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-1 rounded-full border border-gold-soft/45 bg-obsidian/90 p-1 text-ivory shadow-[var(--shadow-envelope)] backdrop-blur-md"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <button
        id="bg-music-play-toggle"
        type="button"
        onClick={handleTogglePlay}
        aria-label={isPlaying ? "Pause music" : "Play music"}
        aria-pressed={isPlaying}
        className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-gold-ink/90 px-3 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-gold hover:text-obsidian cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
        ) : (
          <Play className="h-4 w-4 shrink-0 translate-x-0.5" strokeWidth={1.7} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{isPlaying ? "Pause" : "Music"}</span>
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
  );
}
