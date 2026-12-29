"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { Calendar, Check, Copy, MessageCircle } from "lucide-react";
import { ButterflyCanvas } from "@/components/pearl-chapel/ButterflyCanvas";
import { GoldRingSvg } from "@/components/pearl-chapel/GoldRingSvg";
import { MinimalRouteMap } from "@/components/pearl-chapel/MinimalRouteMap";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { buildIcsContent } from "@/lib/calendar/ics";
import type { EventDetail, PearlChapelContent } from "@/lib/couple/presentation";

const MUSIC_SRC = "/audio/wedding-joy.mp3";

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(targetIso: string): CountdownState {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

const HALL_ORBS: readonly CSSProperties[] = [
  // 3 main crystal chandeliers
  { left: "29.8%", top: "31.8%", width: "11%", animationDelay: "0s" },
  { left: "50.0%", top: "26.2%", width: "14%", animationDelay: "-0.9s" },
  { left: "70.4%", top: "31.8%", width: "11%", animationDelay: "-1.7s" },
  // 3 inner alcove chandeliers
  { left: "32.3%", top: "49.5%", width: "8.5%", animationDelay: "-0.4s" },
  { left: "50.0%", top: "48.2%", width: "9.5%", animationDelay: "-1.3s" },
  { left: "67.8%", top: "49.5%", width: "8.5%", animationDelay: "-2.0s" },
  // Side fairy-light curtain glints
  { left: "17.2%", top: "55.0%", width: "7%", animationDuration: "2.1s", animationDelay: "-0.6s" },
  { left: "83.0%", top: "55.0%", width: "7%", animationDuration: "2.4s", animationDelay: "-1.5s" },
  // 4 glowing brass step lanterns
  { left: "16.2%", top: "94.5%", width: "6.5%", animationDuration: "1.9s", animationDelay: "-0.3s" },
  { left: "30.0%", top: "90.0%", width: "6%", animationDuration: "2.2s", animationDelay: "-1.1s" },
  { left: "70.2%", top: "90.0%", width: "6%", animationDuration: "2.0s", animationDelay: "-0.8s" },
  { left: "83.8%", top: "94.5%", width: "6.5%", animationDuration: "2.3s", animationDelay: "-1.6s" },
];

const AISLE_MOTES: readonly CSSProperties[] = [
  { left: "22%", top: "56%", width: "8px", height: "8px", animationDelay: "0s", "--dx": "-42px", "--dy": "58px" } as CSSProperties,
  { left: "76%", top: "52%", width: "10px", height: "10px", animationDelay: "0.3s", "--dx": "48px", "--dy": "62px" } as CSSProperties,
  { left: "38%", top: "44%", width: "7px", height: "7px", animationDelay: "0.6s", "--dx": "-26px", "--dy": "46px" } as CSSProperties,
  { left: "64%", top: "42%", width: "9px", height: "9px", animationDelay: "0.9s", "--dx": "32px", "--dy": "54px" } as CSSProperties,
  { left: "16%", top: "38%", width: "6px", height: "6px", animationDelay: "1.2s", "--dx": "-56px", "--dy": "42px" } as CSSProperties,
  { left: "84%", top: "36%", width: "7px", height: "7px", animationDelay: "0.45s", "--dx": "58px", "--dy": "44px" } as CSSProperties,
  { left: "48%", top: "32%", width: "6px", height: "6px", animationDelay: "1.5s", "--dx": "12px", "--dy": "48px" } as CSSProperties,
  { left: "55%", top: "58%", width: "8px", height: "8px", animationDelay: "0.15s", "--dx": "24px", "--dy": "70px" } as CSSProperties,
];

const AISLE_PETALS: readonly CSSProperties[] = [
  { left: "28%", top: "38%", animationDelay: "0.2s", "--dx": "-54px", "--dy": "155px" } as CSSProperties,
  { left: "71%", top: "34%", animationDelay: "0.7s", "--dx": "62px", "--dy": "165px" } as CSSProperties,
  { left: "42%", top: "28%", animationDelay: "1.1s", "--dx": "-32px", "--dy": "148px" } as CSSProperties,
  { left: "59%", top: "26%", animationDelay: "1.5s", "--dx": "38px", "--dy": "152px" } as CSSProperties,
  { left: "18%", top: "46%", animationDelay: "0.5s", "--dx": "-44px", "--dy": "140px" } as CSSProperties,
  { left: "82%", top: "44%", animationDelay: "0.95s", "--dx": "48px", "--dy": "144px" } as CSSProperties,
];

const RING_SPARKLES: readonly CSSProperties[] = [
  { left: "50%", top: "32%", animationDelay: "0s" },
  { left: "35%", top: "48%", width: "12px", height: "12px", animationDelay: "0.55s" },
  { left: "65%", top: "46%", width: "12px", height: "12px", animationDelay: "1.1s" },
  { left: "44%", top: "68%", width: "14px", height: "14px", animationDelay: "0.3s" },
  { left: "58%", top: "24%", width: "10px", height: "10px", animationDelay: "1.45s" },
  { left: "26%", top: "30%", width: "11px", height: "11px", animationDelay: "0.85s" },
];

const RING_STARDUST: readonly CSSProperties[] = [
  { left: "38%", top: "60%", animationDelay: "0.1s" },
  { left: "48%", top: "74%", animationDelay: "0.7s" },
  { left: "56%", top: "58%", animationDelay: "1.2s" },
  { left: "62%", top: "70%", animationDelay: "1.8s" },
  { left: "42%", top: "40%", animationDelay: "2.2s" },
  { left: "52%", top: "36%", animationDelay: "0.4s" },
];

const LANTERN_GLOWS: readonly CSSProperties[] = [
  // Interior pew brass candle lanterns (center-anchored via translate: -50% -50%)
  { left: "29.5%", top: "76.2%", width: "7.5%", animationDelay: "0s" },
  { left: "71.0%", top: "76.4%", width: "7.5%", animationDelay: "-0.7s" },
  { left: "33.6%", top: "72.1%", width: "6.4%", animationDelay: "-1.2s" },
  { left: "66.7%", top: "72.1%", width: "6.4%", animationDelay: "-0.4s" },
  { left: "37.1%", top: "66.8%", width: "5.2%", animationDelay: "-1.6s" },
  { left: "63.2%", top: "66.8%", width: "5.2%", animationDelay: "-0.9s" },
  // Delicate altar candlesticks
  { left: "41.2%", top: "50.8%", width: "4.0%", animationDelay: "-0.3s" },
  { left: "43.2%", top: "50.8%", width: "4.0%", animationDelay: "-1.1s" },
  { left: "56.8%", top: "50.8%", width: "4.0%", animationDelay: "-0.6s" },
  { left: "59.4%", top: "50.8%", width: "4.0%", animationDelay: "-1.5s" },
];

const EXTERIOR_LANTERN_GLOWS: readonly CSSProperties[] = [
  { left: "25.5%", top: "89.8%", width: "6.2%", animationDelay: "0s" },
  { left: "75.0%", top: "89.8%", width: "6.2%", animationDelay: "-0.8s" },
  { left: "28.7%", top: "82.8%", width: "5.4%", animationDelay: "-1.3s" },
  { left: "72.1%", top: "82.8%", width: "5.4%", animationDelay: "-0.5s" },
  { left: "31.2%", top: "77.7%", width: "4.8%", animationDelay: "-0.2s" },
  { left: "69.4%", top: "77.7%", width: "4.8%", animationDelay: "-1.0s" },
  { left: "33.8%", top: "73.1%", width: "4.2%", animationDelay: "-1.6s" },
  { left: "67.0%", top: "73.1%", width: "4.2%", animationDelay: "-0.7s" },
];

type OpeningPhase = "loading" | "ready" | "walking" | "near" | "there";

function CeremonyShowcaseBlock({
  event,
  showHallBackdrop,
  reducedMotion,
  invitationMessage,
  isFirst,
}: {
  event: EventDetail;
  showHallBackdrop: boolean;
  reducedMotion: boolean;
  invitationMessage: string;
  isFirst: boolean;
}) {
  const [countdown, setCountdown] = useState<CountdownState | null>(null);
  const prevCdRef = useRef<Record<string, string>>({});
  const cdRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const update = () => {
      const next = computeCountdown(event.startsAtIso);
      setCountdown(next);
      const map: Record<string, string> = {
        days: String(next.days),
        hours: String(next.hours).padStart(2, "0"),
        minutes: String(next.minutes).padStart(2, "0"),
        seconds: String(next.seconds).padStart(2, "0"),
      };
      for (const [k, val] of Object.entries(map)) {
        if (prevCdRef.current[k] !== undefined && prevCdRef.current[k] !== val) {
          const el = cdRefs.current[k];
          if (el && !reducedMotion && typeof el.animate === "function") {
            el.animate(
              [
                { transform: "translateY(-55%)", opacity: 0 },
                { transform: "none", opacity: 1 },
              ],
              { duration: 380, easing: "ease-out" },
            );
          }
        }
        prevCdRef.current[k] = val;
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [event.startsAtIso, reducedMotion]);

  const handleSaveDate = useCallback(() => {
    const ics = buildIcsContent({
      uid: `${event.id}@astorycalledforever`,
      title: event.calendarTitle,
      description: invitationMessage,
      location: event.calendarLocation,
      startsAtIso: event.startsAtIso,
      endsAtIso: event.endsAtIso,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.id}-save-the-date.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [event, invitationMessage]);

  return (
    <div id={`pc-ceremony-${event.id}`} className="pc-ceremony-block">
      <section className="pc-main-event" aria-labelledby={`pc-heading-${event.id}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/pearl-chapel/bells.webp" alt="" aria-hidden="true" className="pc-bells" />
        <h2 id={`pc-heading-${event.id}`} className="pc-reveal">
          {event.title}
        </h2>

        <div className="pc-day pc-reveal">
          <span>{event.weekday}</span>
          <b>
            <small>{event.month}</small>
            {event.day}
          </b>
          <span>{event.year}</span>
        </div>

        <p className="pc-when pc-reveal">{event.time}</p>

        <div className="pc-timer pc-reveal" aria-label={`${event.title} countdown`}>
          {[
            { key: "days", label: "Days", value: countdown ? String(countdown.days) : "—" },
            {
              key: "hours",
              label: "Hours",
              value: countdown ? String(countdown.hours).padStart(2, "0") : "—",
            },
            {
              key: "minutes",
              label: "Minutes",
              value: countdown ? String(countdown.minutes).padStart(2, "0") : "—",
            },
            {
              key: "seconds",
              label: "Seconds",
              value: countdown ? String(countdown.seconds).padStart(2, "0") : "—",
            },
          ].map((cell) => (
            <div key={cell.key}>
              <b
                ref={(el) => {
                  cdRefs.current[cell.key] = el;
                }}
              >
                {cell.value}
              </b>
              <span>{cell.label}</span>
            </div>
          ))}
        </div>

        <div className="pc-cal-row pc-reveal">
          <a
            href={event.calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pc-button line"
          >
            <Calendar className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            Add to calendar
          </a>
          <button type="button" onClick={handleSaveDate} className="pc-button line">
            Save date
          </button>
        </div>
      </section>

      {/* Stylized Real Church Photo Inside Arch Window */}
      <section className="pc-venue" aria-labelledby={`pc-venue-heading-${event.id}`}>
        <div
          id={isFirst ? "pc-venue-window" : undefined}
          className="pc-window pc-reveal"
          data-p=""
        >
          <div className="pc-glass">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.churchImageSrc} alt={event.churchImageAlt} />
            <div className="pc-glass-sheen" aria-hidden="true" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pearl-chapel/bouquet.webp"
            alt=""
            aria-hidden="true"
            className="pc-bouquet"
          />
        </div>

        <div className="pc-place-words pc-reveal">
          <h2 id={`pc-venue-heading-${event.id}`}>{event.venueHeading}</h2>
          <span className="pc-rule" aria-hidden="true" />
          <b>{event.venueName}</b>
          <p>{event.venueSub}</p>
          <a
            href={event.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={event.directionsLabel}
            className="pc-button"
          >
            Get directions
          </a>
        </div>
      </section>

      {/* Reception Card */}
      <section className="pc-reception" aria-labelledby={`pc-rec-heading-${event.id}`}>
        {showHallBackdrop ? (
          <div className="pc-hall" data-p="">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/reception.webp"
              alt="Reception stage with chandeliers and flowers"
            />
            {HALL_ORBS.map((style, idx) => (
              <i key={idx} style={style} aria-hidden="true" />
            ))}
          </div>
        ) : null}
        <div
          className={`pc-reception-card pc-reveal ${!showHallBackdrop ? "pc-reception-card--standalone" : ""}`}
        >
          <h2 id={`pc-rec-heading-${event.id}`}>{event.reception.heading}</h2>
          <span className="pc-rule" aria-hidden="true" />
          <p style={{ color: "var(--soft)", marginBottom: 2 }}>{event.reception.weekday}</p>
          <p style={{ fontWeight: 600, fontSize: "clamp(20px, 5.4vw, 25px)", marginBottom: 10 }}>
            {event.reception.dateFull}
          </p>
          <p
            style={{
              fontFamily: "var(--title)",
              fontSize: "clamp(23px, 6.2vw, 30px)",
              color: "var(--title-ink)",
            }}
          >
            {event.reception.hallName}
          </p>
          <p style={{ color: "var(--soft)", marginTop: 4 }}>{event.reception.timing}</p>
        </div>
      </section>
    </div>
  );
}

export function PearlChapelInvite({ content }: { content: PearlChapelContent }) {
  const { reducedMotion } = useInvitationExperience();

  const [phase, setPhase] = useState<OpeningPhase>("loading");
  const [skippedIntro, setSkippedIntro] = useState(false);
  const [butterfliesActive, setButterfliesActive] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [burstCount, setBurstCount] = useState(0);

  const shareUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => "",
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stageRef = useRef<HTMLElement>(null);
  const filmMainRef = useRef<HTMLDivElement>(null);
  const filmOverRef = useRef<HTMLDivElement>(null);
  const insideWordsRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const farewellNamesRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const messageWords = useMemo(
    () => content.invitationMessage.split(" "),
    [content.invitationMessage],
  );

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    let cancelled = false;
    const ready = () => {
      if (!cancelled) setPhase((p) => (p === "loading" ? "ready" : p));
    };
    const fallback = window.setTimeout(ready, 1200);
    if (document.fonts && typeof document.fonts.ready?.then === "function") {
      document.fonts.ready.then(() => {
        window.requestAnimationFrame(ready);
      });
    } else {
      window.requestAnimationFrame(ready);
    }
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (phase !== "there") {
      document.body.classList.add("pc-locked");
    } else {
      document.body.classList.remove("pc-locked");
    }
    return () => {
      document.body.classList.remove("pc-locked");
    };
  }, [phase]);

  useEffect(() => () => clearTimers(), []);

  const startMusicOnTap = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.getAttribute("src")) el.src = MUSIC_SRC;
    el.volume = 0.82;
    el.play()
      .then(() => setMusicPlaying(true))
      .catch(() => setMusicPlaying(false));
  }, []);

  // Single-take 7.2s continuous GPU camera timeline (.is-walking):
  // State timers never touch camera/door/glow transforms — only butterflies, words & scroll unlock.
  const handleOpenDoors = useCallback(() => {
    if (phase !== "ready" && phase !== "loading") return;
    startMusicOnTap();
    clearTimers();
    if (reducedMotion) {
      setSkippedIntro(true);
      setPhase("there");
      return;
    }
    setSkippedIntro(false);
    setButterfliesActive(false);
    setPhase("walking");
    timersRef.current.push(
      window.setTimeout(() => setButterfliesActive(true), 2900),
      window.setTimeout(() => setPhase("near"), 6050),
      window.setTimeout(() => setPhase("there"), 7250),
    );
  }, [phase, reducedMotion, startMusicOnTap]);

  const handleSkipIntro = useCallback(() => {
    clearTimers();
    startMusicOnTap();
    setSkippedIntro(true);
    setButterfliesActive(true);
    setPhase("there");
  }, [startMusicOnTap]);

  const handleReplayDoors = useCallback(() => {
    clearTimers();
    window.scrollTo({ top: 0, behavior: "auto" });
    setSkippedIntro(false);
    setButterfliesActive(false);
    setPhase("ready");
  }, []);

  const toggleMusic = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      setMusicPlaying(false);
    } else {
      if (!el.getAttribute("src")) el.src = MUSIC_SRC;
      el.volume = 0.82;
      el.play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }, []);

  const scrollIntoInvite = useCallback(() => {
    mainRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion]);

  // Exponentially damped --p scroll choreography
  useEffect(() => {
    const clamp = (lo: number, v: number, hi: number) => Math.max(lo, Math.min(hi, v));
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-p]")).map((el) => ({
      el,
      pinned: el.getAttribute("data-p") === "pin",
      now: reducedMotion ? 1 : 0,
      shown: -1,
    }));

    let rafId = 0;

    const frame = () => {
      const vh = window.innerHeight || 1;
      const sy = window.scrollY;

      if (stageRef.current) {
        const s = reducedMotion ? 0 : clamp(0, sy / vh, 1);
        const sc = (1 + s * 0.35).toFixed(4);
        if (filmMainRef.current) filmMainRef.current.style.scale = sc;
        if (filmOverRef.current) filmOverRef.current.style.scale = sc;
        if (insideWordsRef.current) {
          insideWordsRef.current.style.opacity = Math.max(0, 1 - s * 2.2).toFixed(3);
          insideWordsRef.current.style.translate = `0 ${(s * -60).toFixed(1)}px`;
        }
        stageRef.current.style.visibility = sy > vh * 2 ? "hidden" : "";
      }

      for (const part of nodes) {
        const box = part.el.getBoundingClientRect();
        const aim = reducedMotion
          ? 0.68
          : part.pinned
            ? clamp(0, -box.top / Math.max(1, box.height - vh), 1)
            : clamp(0, (vh - box.top) / (vh + box.height), 1);

        part.now += (aim - part.now) * 0.14;
        if (Math.abs(aim - part.now) < 0.0005) part.now = aim;
        if (Math.abs(part.now - part.shown) >= 0.0004) {
          part.shown = part.now;
          part.el.style.setProperty("--p", part.now.toFixed(4));
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, content.events.length]);

  useEffect(() => {
    const revealEls = document.querySelectorAll(".pc-reveal");
    const revealObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    revealEls.forEach((el) => revealObs.observe(el));

    let burstObs: IntersectionObserver | null = null;
    if (farewellNamesRef.current) {
      burstObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setBurstCount((c) => c + 1);
            burstObs?.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      burstObs.observe(farewellNamesRef.current);
    }

    return () => {
      revealObs.disconnect();
      burstObs?.disconnect();
    };
  }, []);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }, []);

  const whatsappHref = useMemo(() => {
    const text = shareUrl ? `${content.whatsappShareText}: ${shareUrl}` : content.whatsappShareText;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [content.whatsappShareText, shareUrl]);

  const inWalkSequence = phase === "walking" || phase === "near" || phase === "there";

  const stageClass = [
    "pc-stage",
    phase !== "loading" ? "is-ready" : "",
    inWalkSequence && !skippedIntro ? "is-walking" : "",
    skippedIntro && phase === "there" ? "is-skipped" : "",
    phase === "near" || phase === "there" ? "is-near" : "",
    phase === "there" ? "is-there" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="pc-root">
      <audio ref={audioRef} src={MUSIC_SRC} loop playsInline preload="auto" aria-hidden="true" />
      <ButterflyCanvas
        active={butterfliesActive && !reducedMotion}
        burstTrigger={burstCount}
      />

      <div className="pc-page">
        {/* 1. SEAMLESS SINGLE-TAKE PHOTOREALISTIC CHAPEL WALKTHROUGH (7.2s) */}
        <section ref={stageRef} id="pc-stage" className={stageClass} aria-label="Opening">
          <div ref={filmMainRef} className="pc-film">
            {/* Single-take photorealistic sanctuary interior dolly */}
            <div className="pc-interior-dolly">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/chapel-interior.webp" alt="" className="pc-altar-img" />
              {/* Warm flickering candle-lantern halos flanking pews + soft cross aura */}
              <div className="pc-lantern-glows" aria-hidden="true">
                {LANTERN_GLOWS.map((style, idx) => (
                  <i key={`l-${idx}`} style={style} />
                ))}
                <i
                  className="pc-cross-glow"
                  style={{ left: "49.9%", top: "39.2%" }}
                />
              </div>
            </div>

            {/* Drifting golden light motes & white petals gliding past camera */}
            <div className="pc-aisle-particles" aria-hidden="true">
              {AISLE_MOTES.map((style, idx) => (
                <span key={`m-${idx}`} className="pc-mote" style={style} />
              ))}
              {AISLE_PETALS.map((style, idx) => (
                <span key={`p-${idx}`} className="pc-petal" style={style} />
              ))}
            </div>

            {/* Exterior photorealistic facade + exact semicircular slate-blue doors swinging INWARD */}
            <div className="pc-exterior-wrap" aria-hidden="true">
              <div className="pc-door-aperture">
                <div className="pc-door-leaf pc-door-left">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pearl-chapel/door-photo-left.webp" alt="" />
                </div>
                <div className="pc-door-leaf pc-door-right">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pearl-chapel/door-photo-right.webp" alt="" />
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/pearl-chapel/church-photo-frame.webp"
                alt=""
                className="pc-church-frame-img"
              />
              {/* Warm flickering candle halos along exterior step lanterns */}
              <div className="pc-ext-lantern-glows">
                {EXTERIOR_LANTERN_GLOWS.map((style, idx) => (
                  <i key={`el-${idx}`} style={style} />
                ))}
              </div>
            </div>
          </div>

          <div className="pc-threshold-flash" aria-hidden="true" />

          <div className="pc-rays" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>

          <div className="pc-mist" aria-hidden="true" />

          <div className="pc-words pc-outside" aria-hidden={inWalkSequence}>
            {content.greeting ? <p className="pc-salutation-line">{content.greeting}</p> : null}
            <p className="pc-caps">{content.introEyebrow}</p>
            <p className="pc-outside-names">
              {content.firstName} &amp; {content.secondName}
            </p>
          </div>

          <button
            id="pc-open-doors"
            type="button"
            onClick={handleOpenDoors}
            aria-label="Open the doors"
            className="pc-open"
          >
            <span>Open the doors</span>
          </button>

          <div ref={insideWordsRef} className="pc-words pc-inside">
            {content.greeting ? (
              <p className="pc-salutation-line pc-delay-1">{content.greeting}</p>
            ) : null}
            <p id="pc-hero-line" className="pc-caps pc-delay-1">
              {content.heroEyebrow}
            </p>
            <h1 id="pc-hero-names" className="pc-hero-h1 pc-delay-2" data-perch="name">
              <span>{content.firstName}</span>
              <i>&amp;</i>
              <span>{content.secondName}</span>
            </h1>
            <p id="pc-hero-date" className="pc-hero-date pc-delay-3">
              {content.heroDateLabel}
            </p>
          </div>

          <div ref={filmOverRef} className="pc-film over">
            <button
              id="pc-corner-skip"
              type="button"
              onClick={handleSkipIntro}
              aria-label="Skip the opening"
              className="pc-corner"
            >
              {phase === "walking" ? (
                <span>Skip</span>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4v16M7 9h10" />
                  <circle cx="12" cy="9" r="2.2" />
                </svg>
              )}
            </button>
          </div>
        </section>

        {/* MAIN CONTENT */}
        <main ref={mainRef} className="pc-main">
          <button
            id="pc-scroll-down"
            type="button"
            onClick={scrollIntoInvite}
            className="pc-down"
          >
            Scroll down
            <i aria-hidden="true" />
          </button>

          {/* 2. INVITATION SECTION */}
          <section id="pc-invite" className="pc-invite" aria-label="Invitation">
            <div className="pc-sprays" data-p="" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/corner.webp" alt="" className="l" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/corner.webp" alt="" className="r" />
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/bible.webp"
              alt="Open Bible with white rose"
              className="pc-bible pc-reveal"
            />

            <blockquote className="pc-blessing pc-reveal">{content.bibleVerse}</blockquote>
            <p className="pc-verse-ref pc-reveal">{content.bibleRef}</p>

            <div id="pc-couple" className="pc-couple-own pc-reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/couple-wedding-cutout.webp"
                alt={`${content.firstName} and ${content.secondName} in wedding attire`}
              />
            </div>

            {content.greeting ? (
              <p className="pc-invite-greeting pc-reveal">{content.greeting}</p>
            ) : null}

            <p id="pc-message" className="pc-message" data-p="">
              {messageWords.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  style={
                    {
                      "--i": (idx / Math.max(messageWords.length, 1)).toFixed(3),
                    } as CSSProperties
                  }
                >
                  {word}{" "}
                </span>
              ))}
            </p>

            <div className="pc-people pc-reveal">
              <div>
                <b data-perch="name">{content.people[0].name}</b>
                <p>
                  {content.people[0].lines.slice(0, -2).map((line) => (
                    <span key={line} style={{ display: "block" }}>
                      {line}
                    </span>
                  ))}
                </p>
                <p className="home">{content.people[0].lines.slice(-2).join("\n")}</p>
              </div>
              <i aria-hidden="true">&amp;</i>
              <div>
                <b data-perch="name">{content.people[1].name}</b>
                <p>
                  {content.people[1].lines.slice(0, -2).map((line) => (
                    <span key={line} style={{ display: "block" }}>
                      {line}
                    </span>
                  ))}
                </p>
                <p className="home">{content.people[1].lines.slice(-2).join("\n")}</p>
              </div>
            </div>
          </section>

          {/* 3. WOW-FACTOR INTERLOCKING GOLD RINGS */}
          <section id="pc-promise" className="pc-promise" data-p="pin" aria-label="Our Promise">
            <div className="pc-promise-view">
              <div className="pc-promise-name a">{content.firstName}</div>
              <div className="pc-rings" aria-hidden="true">
                <div className="pc-shine" />
                <div className="pc-halo-wrap">
                  <div className="pc-halo-ripple r1" />
                  <div className="pc-halo-ripple r2" />
                </div>
                <div className="pc-ring a">
                  <GoldRingSvg
                    idSuffix="a"
                    engraveName={content.firstName.split(" ")[0]}
                    engraveOffset={content.firstName.split(" ")[0]!.length > 7 ? "38%" : "43%"}
                  />
                </div>
                <div className="pc-ring b">
                  <GoldRingSvg
                    idSuffix="b"
                    engraveName={content.secondName.split(" ")[0]}
                    engraveOffset={content.secondName.split(" ")[0]!.length > 7 ? "59%" : "52%"}
                  />
                </div>
                <div className="pc-ring over">
                  <GoldRingSvg idSuffix="over" />
                </div>
                <div className="pc-sparkles">
                  {RING_SPARKLES.map((style, idx) => (
                    <span key={`s-${idx}`} className="pc-star" style={style} />
                  ))}
                  {RING_STARDUST.map((style, idx) => (
                    <span key={`d-${idx}`} className="pc-stardust" style={style} />
                  ))}
                </div>
              </div>
              <div className="pc-promise-name b">{content.secondName}</div>
              <p className="pc-vow">Forever united in Christ</p>
            </div>
          </section>

          {/* 4. CHRONOLOGICAL CEREMONY BLOCKS (Betrothal FIRST, then Wedding — or single!) */}
          {content.events.map((event, idx) => (
            <CeremonyShowcaseBlock
              key={event.id}
              event={event}
              showHallBackdrop={idx === content.events.length - 1}
              reducedMotion={reducedMotion}
              invitationMessage={content.invitationMessage}
              isFirst={idx === 0}
            />
          ))}

          {/* 4B. FEATURE ARCHED PORTRAIT (single keepsake frame replacing old moments gallery) */}
          <section id="pc-portrait" className="pc-portrait-feature" aria-labelledby="pc-portrait-heading">
            <p className="pc-caps pc-reveal">One Promise &middot; A Lifetime</p>
            <h2 id="pc-portrait-heading" className="pc-reveal">
              Forever Starts With Us
            </h2>
            <p className="pc-portrait-sub pc-reveal">
              Chosen in prayer, held in grace &mdash; stepping hand in hand into our forever.
            </p>
            <div className="pc-window pc-reveal" data-p="">
              <div className="pc-glass pc-portrait-glass">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/couple-forever-arch.webp"
                  alt={`${content.firstName} and ${content.secondName} together with a bouquet of roses`}
                />
                <div className="pc-glass-sheen" aria-hidden="true" />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/pearl-chapel/bouquet.webp"
                alt=""
                aria-hidden="true"
                className="pc-bouquet"
              />
            </div>
          </section>

          {/* 5. MINIMAL CLICKABLE ROUTE MAPS (Zero zoom/expand controls — tap opens Google Maps!) */}
          <section id="pc-map" className="pc-map-section" aria-labelledby="pc-map-heading">
            <h2 id="pc-map-heading" className="pc-reveal">
              Route Maps
            </h2>
            <span className="pc-rule" aria-hidden="true" />
            <div className="pc-min-maps-stack">
              {content.events.map((event) => (
                <MinimalRouteMap key={event.id} event={event} />
              ))}
            </div>
          </section>

          {/* 6. FAREWELL FOOTER */}
          <footer id="pc-farewell" className="pc-farewell">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pearl-chapel/garland.webp" alt="" aria-hidden="true" className="pc-garland l" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pearl-chapel/garland.webp" alt="" aria-hidden="true" className="pc-garland r" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pearl-chapel/cross.webp" alt="" aria-hidden="true" className="pc-cross pc-reveal" />

            <h2 className="pc-reveal">Thank You</h2>
            <p className="pc-thanks pc-reveal">
              Your presence and prayers will make our day complete
            </p>

            <p className="pc-with pc-reveal">With love</p>
            <div id="pc-farewell-names" ref={farewellNamesRef} className="pc-farewell-names pc-reveal">
              <div data-perch="name">{content.firstName}</div>
              <i aria-hidden="true">&amp;</i>
              <div data-perch="name">{content.secondName}</div>
            </div>

            <div className="pc-love pc-reveal">
              <p className="pc-love-title">With Best Compliments From</p>
              <ul>
                {content.compliments.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>

            <div className="pc-love pc-reveal">
              <p className="pc-love-title">{content.residence.title}</p>
              <ul>
                {content.residence.lines.map((line) => (
                  <li key={line}>
                    <small>{line}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pc-farewell-end">
              <div className="pc-share">
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  Share on WhatsApp
                </a>
                <button id="pc-copy-link" type="button" onClick={handleCopyLink}>
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                      Link copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                      Copy link
                    </>
                  )}
                </button>
              </div>

              <nav aria-label="Wedding features" className="pc-explore-links">
                <Link href="/story">Our Story</Link>
                <Link href="/blessings">Blessings</Link>
                <Link href="/gallery">Gallery</Link>
                <Link href="/map">Map</Link>
                <Link href="/announcements">Updates</Link>
                <button type="button" onClick={handleReplayDoors}>
                  Replay Doors
                </button>
              </nav>

              <p className="pc-credit">A Story Called Forever</p>
            </div>
          </footer>
        </main>
      </div>

      {phase === "there" ? (
        <button
          id="pc-music-toggle"
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Turn music off" : "Turn music on"}
          aria-pressed={musicPlaying}
          className={`pc-music ${musicPlaying ? "playing" : ""}`}
        >
          <i />
          <i />
          <i />
        </button>
      ) : null}
    </div>
  );
}
