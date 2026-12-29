/**
 * Procedural positive-vibe acoustic harp / celesta + warm string pad loop
 * using the Web Audio API (zero external MP3 dependencies, instant mobile playback).
 *
 * Plays an uplifting F-major progression (Fmaj9 -> C/E -> Dm7 -> Bbmaj7) with
 * gentle plucked arpeggio notes and breathing warm harmony, looping cleanly
 * every 12.8 seconds (4 bars × 3.2s).
 */

export const LOOP_DURATION_SECONDS = 12.8;

interface ChordDef {
  pad: readonly number[];
  arpeggio: readonly number[];
}

// Uplifting, bright major-key progression (Hz) — warm, joyful wedding atmosphere
const PROGRESSION: readonly ChordDef[] = [
  {
    // Fmaj9 (F3, A3, C4, E4, G4)
    pad: [174.61, 220.0, 261.63],
    arpeggio: [261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
  },
  {
    // C/E (E3, G3, C4)
    pad: [164.81, 196.0, 261.63],
    arpeggio: [261.63, 329.63, 392.0, 523.25, 587.33, 523.25, 392.0, 329.63],
  },
  {
    // Dm9 (D3, A3, C4)
    pad: [146.83, 220.0, 261.63],
    arpeggio: [293.66, 349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 349.23],
  },
  {
    // Bbmaj7 (Bb2, F3, A3, D4)
    pad: [116.54, 174.61, 220.0],
    arpeggio: [233.08, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63],
  },
];

export interface AmbientMelodyController {
  stop: () => void;
  setVolume: (level: number) => void;
}

export function startPositiveWeddingMusic(
  ctx: AudioContext,
  initialLevel: number,
): AmbientMelodyController {
  const master = ctx.createGain();
  const warmFilter = ctx.createBiquadFilter();
  warmFilter.type = "lowpass";
  warmFilter.frequency.value = 1850;
  warmFilter.Q.value = 0.6;

  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(
    Math.max(0.0002, initialLevel * 0.24),
    ctx.currentTime + 0.6,
  );
  warmFilter.connect(master);
  master.connect(ctx.destination);

  let stopped = false;
  let loopTimer: number | null = null;
  const activeNodes = new Set<AudioNode>();

  const trackOsc = (osc: OscillatorNode, gain: GainNode) => {
    activeNodes.add(osc);
    activeNodes.add(gain);
    osc.onended = () => {
      activeNodes.delete(osc);
      activeNodes.delete(gain);
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    };
  };

  const playBar = (chord: ChordDef, startTime: number, barDuration: number) => {
    // 1. Soft breathing warm pad (sine fundamentals)
    chord.pad.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      const peak = idx === 0 ? 0.14 : 0.08;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.55);
      gain.gain.setValueAtTime(peak * 0.88, startTime + barDuration - 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + barDuration + 0.2);

      osc.connect(gain);
      gain.connect(warmFilter);
      osc.start(startTime);
      osc.stop(startTime + barDuration + 0.25);
      trackOsc(osc, gain);
    });

    // 2. Gentle sparkling harp / acoustic piano arpeggio
    const step = barDuration / chord.arpeggio.length;
    chord.arpeggio.forEach((freq, idx) => {
      const t = startTime + idx * step;
      const osc = ctx.createOscillator();
      const shimmer = ctx.createOscillator();
      const gain = ctx.createGain();
      const shimmerGain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(freq * 2, t);

      const accent = idx === 0 || idx === 4 ? 0.2 : 0.13;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(accent, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + step * 3.1);

      shimmerGain.gain.setValueAtTime(0.0001, t);
      shimmerGain.gain.linearRampToValueAtTime(accent * 0.22, t + 0.02);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0005, t + step * 2.1);

      osc.connect(gain);
      shimmer.connect(shimmerGain);
      gain.connect(warmFilter);
      shimmerGain.connect(warmFilter);

      osc.start(t);
      shimmer.start(t);
      osc.stop(t + step * 3.2);
      shimmer.stop(t + step * 2.2);

      trackOsc(osc, gain);
      trackOsc(shimmer, shimmerGain);
    });
  };

  const scheduleLoop = (startTime: number) => {
    if (stopped) return;
    const barDuration = LOOP_DURATION_SECONDS / PROGRESSION.length;
    PROGRESSION.forEach((chord, idx) => {
      playBar(chord, startTime + idx * barDuration, barDuration);
    });
    const nextStart = startTime + LOOP_DURATION_SECONDS;
    const delayMs = Math.max(50, (nextStart - ctx.currentTime - 0.12) * 1000);
    loopTimer = window.setTimeout(() => {
      if (!stopped) scheduleLoop(nextStart);
    }, delayMs);
  };

  scheduleLoop(ctx.currentTime + 0.04);

  return {
    setVolume(level: number) {
      if (stopped) return;
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(
          Math.max(0.0001, level * 0.24),
          ctx.currentTime,
          0.08,
        );
      } catch {
        // Ignore closed context
      }
    },
    stop() {
      if (stopped) return;
      stopped = true;
      if (loopTimer !== null) {
        window.clearTimeout(loopTimer);
        loopTimer = null;
      }
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      } catch {
        // Ignore closed context
      }
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
              (node as OscillatorNode).stop();
            }
            node.disconnect();
          } catch {
            // Ignore already stopped
          }
        });
        activeNodes.clear();
        try {
          warmFilter.disconnect();
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 220);
    },
  };
}
