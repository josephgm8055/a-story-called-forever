"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Subtitles, Volume2, VolumeX, X } from "lucide-react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { weddingConfig } from "@/config/wedding.placeholders";
import { cn } from "@/lib/utils/cn";

const WAVEFORM_BARS = [0.45, 0.72, 0.55, 0.92, 0.64, 0.85, 0.48, 0.78, 0.6, 0.88, 0.52, 0.68];

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Accessible Voice Invitation / Ambient Audio dock.
 * - NEVER autoplays unmuted audio.
 * - Plays a real configured `<audio>` recording when `weddingConfig.audio.voiceNoteUrl` is supplied.
 * - In preview mode (no recording URL yet), synthesizes a serene, gentle Web Audio API Dmaj9 ambient
 *   chord pad when the user explicitly clicks Play, so controls remain 100% functional.
 */
export function VoiceInvitationDock() {
  const { audioDrawerOpen, setAudioDrawerOpen, isAudioPlaying, setIsAudioPlaying, reducedMotion } =
    useInvitationExperience();
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(32);
  const [showTranscript, setShowTranscript] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscRefs = useRef<OscillatorNode[]>([]);
  const timerRef = useRef<number | null>(null);

  const hasRecordingUrl = Boolean(weddingConfig.audio.voiceNoteUrl);

  const stopSynth = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const ctx = audioCtxRef.current;
    const gain = masterGainRef.current;
    if (ctx && gain) {
      try {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      } catch {
        // Ignore already-closed AudioContext
      }
    }
    const oldOscs = oscRefs.current;
    oscRefs.current = [];
    window.setTimeout(() => {
      oldOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 180);
  }, []);

  const stopAll = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    stopSynth();
    setIsAudioPlaying(false);
  }, [setIsAudioPlaying, stopSynth]);

  // Keep Web Audio gain / HTML audio volume synced
  useEffect(() => {
    const targetLevel = muted ? 0 : volume;
    if (audioElRef.current) {
      audioElRef.current.volume = targetLevel;
      audioElRef.current.muted = muted;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        targetLevel * 0.08,
        audioCtxRef.current.currentTime,
        0.08,
      );
    }
  }, [muted, volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSynth();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, [stopSynth]);

  // Allow Escape key to dismiss audio dock cleanly
  useEffect(() => {
    if (!audioDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stopAll();
        setAudioDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [audioDrawerOpen, setAudioDrawerOpen, stopAll]);

  const startSynth = useCallback(async () => {
    setErrorMsg(null);
    try {
      const AudioCtor = window.AudioContext;
      if (!AudioCtor) {
        setErrorMsg("Audio preview is unavailable in this browser.");
        return;
      }
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      stopSynth();

      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 620;
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(
        Math.max(0.001, (muted ? 0 : volume) * 0.08),
        ctx.currentTime + 0.9,
      );

      filter.connect(master);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      // Warm Dmaj9 liturgical sanctuary pad frequencies (Hz)
      const freqs = [146.83, 220.0, 277.18, 329.63, 369.99];
      oscRefs.current = freqs.map((freq, index) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = index % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        oscGain.gain.value = index === 0 ? 0.32 : 0.16;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      setDuration(32);
      setElapsed(0);
      setIsAudioPlaying(true);

      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 0.25 >= 32) {
            stopSynth();
            setIsAudioPlaying(false);
            return 0;
          }
          return prev + 0.25;
        });
      }, 250);
    } catch {
      setErrorMsg("Unable to start audio playback. Please check device sound settings.");
    }
  }, [muted, setIsAudioPlaying, stopSynth, volume]);

  const togglePlayback = async () => {
    setErrorMsg(null);
    if (isAudioPlaying) {
      stopAll();
      return;
    }

    if (hasRecordingUrl && audioElRef.current) {
      try {
        await audioElRef.current.play();
        setIsAudioPlaying(true);
      } catch {
        setErrorMsg("Recording could not be loaded. Please try again.");
      }
      return;
    }

    await startSynth();
  };

  if (!audioDrawerOpen) return null;

  const progressPct = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0;

  return (
    <aside
      id="voice-invitation-dock"
      aria-label="Voice invitation audio controls"
      className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-lg rounded-[var(--radius-card)] border border-gold-soft/35 bg-obsidian/96 p-4 text-ivory shadow-[var(--shadow-envelope)] backdrop-blur-md sm:bottom-5 sm:left-auto sm:right-5 sm:w-[25rem]"
    >
      {hasRecordingUrl ? (
        <audio
          ref={audioElRef}
          src={weddingConfig.audio.voiceNoteUrl ?? undefined}
          preload="none"
          onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => setIsAudioPlaying(false)}
          onError={() => {
            setIsAudioPlaying(false);
            setErrorMsg("Audio file unavailable — displaying transcript instead.");
          }}
        />
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="editorial-eyebrow text-gold-soft text-[0.65rem]">
            {hasRecordingUrl ? "Voice Invitation" : "Ambient Audio Preview · No Autoplay"}
          </p>
          <p className="mt-0.5 font-serif text-lg leading-tight text-ivory">
            {weddingConfig.audio.speakerLabel}
          </p>
        </div>
        <button
          id="close-audio-dock"
          type="button"
          onClick={() => {
            stopAll();
            setAudioDrawerOpen(false);
          }}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-soft/25 text-ivory/75 transition-colors hover:border-gold-soft hover:text-ivory cursor-pointer"
          aria-label="Close audio controls"
        >
          <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {/* Main playback row */}
      <div className="mt-4 flex items-center gap-3.5">
        <button
          id="audio-play-toggle"
          type="button"
          onClick={togglePlayback}
          aria-label={isAudioPlaying ? "Pause audio" : "Play audio"}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-soft/60 bg-gold-ink text-ivory transition-colors hover:bg-gold hover:text-obsidian cursor-pointer"
        >
          {isAudioPlaying ? (
            <Pause className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5 translate-x-0.5" strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>

        <div className="flex flex-1 flex-col gap-2">
          {/* Editorial waveform bars */}
          <div className="flex h-6 items-center gap-1" aria-hidden="true">
            {WAVEFORM_BARS.map((height, idx) => (
              <span
                key={idx}
                className={cn(
                  "h-full w-1 rounded-full transition-colors",
                  isAudioPlaying && !reducedMotion
                    ? "waveform-playing bg-gold-soft"
                    : idx / WAVEFORM_BARS.length <= progressPct / 100
                      ? "bg-gold-soft"
                      : "bg-ivory/25",
                )}
                style={{
                  transform: isAudioPlaying && !reducedMotion ? undefined : `scaleY(${height})`,
                  animationDelay: `${idx * 0.09}s`,
                }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[0.68rem] tabular-nums text-ivory/65">
            <span>{formatSeconds(elapsed)}</span>
            <div className="mx-2 h-px flex-1 bg-ivory/20">
              <div
                className="h-full bg-gold-soft transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span>{formatSeconds(duration)}</span>
          </div>
        </div>

        <button
          id="audio-mute-toggle"
          type="button"
          onClick={() => setMuted((prev) => !prev)}
          aria-label={muted ? "Unmute audio" : "Mute audio"}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory/20 text-ivory/80 transition-colors hover:border-gold-soft hover:text-ivory cursor-pointer"
        >
          {muted ? (
            <VolumeX className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Volume + Transcript toggle */}
      <div className="mt-3.5 flex items-center justify-between gap-4 border-t border-ivory/10 pt-3">
        <label className="flex flex-1 items-center gap-2 text-[0.68rem] uppercase tracking-[0.14em] text-ivory/65">
          <span>Level</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const next = Number(e.target.value);
              setVolume(next);
              if (next > 0 && muted) setMuted(false);
            }}
            aria-label="Audio volume"
            className="h-1 flex-1 accent-[#dfd0ae]"
          />
        </label>

        <button
          id="audio-transcript-toggle"
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="inline-flex min-h-11 items-center gap-1.5 px-2 text-[0.68rem] uppercase tracking-[0.14em] text-gold-soft transition-colors hover:text-ivory cursor-pointer"
          aria-expanded={showTranscript}
        >
          <Subtitles className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          Transcript
        </button>
      </div>

      {showTranscript ? (
        <p className="mt-2.5 rounded-[var(--radius-editorial)] border border-ivory/10 bg-obsidian-soft/80 p-3 text-xs leading-relaxed text-ivory/75">
          {weddingConfig.audio.transcriptPlaceholder}
        </p>
      ) : null}

      {errorMsg ? (
        <p role="alert" className="mt-2 text-xs text-[#f2b8b5]">
          {errorMsg}
        </p>
      ) : null}
    </aside>
  );
}
