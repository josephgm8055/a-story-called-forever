"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Calendar, ChevronDown, Copy, Check, MapPin, MessageCircle, X } from "lucide-react";
import { InteractiveWeddingMap } from "@/components/map/InteractiveWeddingMap";
import { ButterflyCanvas } from "@/components/pearl-chapel/ButterflyCanvas";
import { GoldRingSvg } from "@/components/pearl-chapel/GoldRingSvg";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import { weddingConfig } from "@/config/wedding.placeholders";
import { buildIcsContent } from "@/lib/calendar/ics";
import type { PearlChapelContent } from "@/lib/couple/presentation";

const MUSIC_SRC = "/audio/wedding-joy.mp3";

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function computeCountdown(targetIso: string): CountdownState {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    passed: false,
  };
}

const ORB_POSITIONS = [
  { left: "12%", top: "24%", delay: "0s" },
  { left: "24%", top: "18%", delay: "0.7s" },
  { left: "34%", top: "36%", delay: "1.4s" },
  { left: "48%", top: "22%", delay: "0.3s" },
  { left: "61%", top: "16%", delay: "1.8s" },
  { left: "72%", top: "28%", delay: "0.9s" },
  { left: "84%", top: "20%", delay: "1.2s" },
  { left: "18%", top: "48%", delay: "2.1s" },
  { left: "78%", top: "44%", delay: "0.5s" },
  { left: "54%", top: "40%", delay: "1.6s" },
] as const;

export function PearlChapelInvite({ content }: { content: PearlChapelContent }) {
  const { reducedMotion } = useInvitationExperience();

  const [doorState, setDoorState] = useState<"closed" | "opening" | "open">("closed");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [countdown, setCountdown] = useState<CountdownState | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; alt: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [burstCount, setBurstCount] = useState(0);
  const shareUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => "",
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inviteRef = useRef<HTMLElement>(null);
  const promiseRef = useRef<HTMLElement>(null);
  const venueRef = useRef<HTMLElement>(null);
  const receptionRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const nameTopRef = useRef<HTMLDivElement>(null);
  const nameBottomRef = useRef<HTMLDivElement>(null);
  const ringLeftRef = useRef<HTMLDivElement>(null);
  const ringRightRef = useRef<HTMLDivElement>(null);
  const ringOverRef = useRef<HTMLDivElement>(null);
  const farewellNamesRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  const messageWords = useMemo(
    () => content.invitationMessage.split(" "),
    [content.invitationMessage],
  );

  // Lock body scroll until doors open (or immediately unlocked when reducedMotion skipped)
  useEffect(() => {
    if (doorState !== "open") {
      document.body.classList.add("pc-locked");
    } else {
      document.body.classList.remove("pc-locked");
    }
    return () => {
      document.body.classList.remove("pc-locked");
    };
  }, [doorState]);

  // Live IST countdown (client-only mount avoids hydration mismatch)
  useEffect(() => {
    const update = () => setCountdown(computeCountdown(content.mainEvent.startsAtIso));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [content.mainEvent.startsAtIso]);

  // Open doors cinematic transition + audio unlock
  const startMusic = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = 0.8;
    const p = el.play();
    if (p && typeof p.then === "function") {
      p.then(() => setMusicPlaying(true)).catch(() => setMusicPlaying(false));
    }
  }, []);

  const handleOpenDoors = useCallback(() => {
    if (doorState !== "closed") return;
    startMusic();
    if (reducedMotion) {
      setDoorState("open");
      return;
    }
    setDoorState("opening");
    window.setTimeout(() => {
      setDoorState("open");
    }, 1850);
  }, [doorState, reducedMotion, startMusic]);

  const handleSkipIntro = useCallback(() => {
    startMusic();
    setDoorState("open");
  }, [startMusic]);

  const handleReplayDoors = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setDoorState("closed");
  }, []);

  const toggleMusic = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      setMusicPlaying(false);
    } else {
      el.volume = 0.8;
      el.play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }, []);

  const scrollIntoInvite = useCallback(() => {
    mainRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion]);

  // Scroll-linked CSS progress (--p) & interlocking rings & word illumination
  useEffect(() => {
    const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;

      if (inviteRef.current) {
        const r = inviteRef.current.getBoundingClientRect();
        const p = clamp01((vh - r.top) / (vh * 0.72));
        inviteRef.current.style.setProperty("--p", reducedMotion ? "1" : p.toFixed(3));

        // Word-by-word scroll illumination
        const wp = reducedMotion ? 1 : clamp01((vh * 0.78 - r.top - r.height * 0.25) / (r.height * 0.42));
        const total = wordRefs.current.length;
        for (let i = 0; i < total; i++) {
          const span = wordRefs.current[i];
          if (!span) continue;
          const threshold = i / Math.max(total, 1);
          const lit = reducedMotion ? 1 : clamp01((wp - threshold * 0.85) / 0.16);
          span.style.opacity = (0.18 + lit * 0.82).toFixed(3);
        }
      }

      if (promiseRef.current) {
        const r = promiseRef.current.getBoundingClientRect();
        const totalTravel = Math.max(1, r.height - vh);
        const p = reducedMotion ? 1 : clamp01(-r.top / totalTravel);
        const ease = p * p * (3 - 2 * p);
        const sep = (1 - ease) * 76;
        const rot = (1 - ease) * 42;
        if (nameTopRef.current) {
          nameTopRef.current.style.transform = `translateX(${(-sep * 0.45).toFixed(1)}px)`;
          nameTopRef.current.style.opacity = (0.35 + ease * 0.65).toFixed(3);
        }
        if (nameBottomRef.current) {
          nameBottomRef.current.style.transform = `translateX(${(sep * 0.45).toFixed(1)}px)`;
          nameBottomRef.current.style.opacity = (0.35 + ease * 0.65).toFixed(3);
        }
        if (ringLeftRef.current) {
          ringLeftRef.current.style.transform = `translateX(${(-22 - sep * 0.7).toFixed(1)}px) rotate(${(-rot).toFixed(1)}deg)`;
        }
        if (ringRightRef.current) {
          ringRightRef.current.style.transform = `translateX(${(22 + sep * 0.7).toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
        }
        if (ringOverRef.current) {
          ringOverRef.current.style.transform = `translateX(${(-22 - sep * 0.7).toFixed(1)}px) rotate(${(-rot).toFixed(1)}deg)`;
          ringOverRef.current.style.opacity = ease > 0.5 ? "1" : "0";
        }
      }

      if (venueRef.current) {
        const r = venueRef.current.getBoundingClientRect();
        const p = reducedMotion ? 0.5 : clamp01((vh - r.top) / (vh + r.height));
        venueRef.current.style.setProperty("--p", p.toFixed(3));
      }

      if (receptionRef.current) {
        const r = receptionRef.current.getBoundingClientRect();
        const p = reducedMotion ? 0.5 : clamp01((vh - r.top) / (vh + r.height));
        receptionRef.current.style.setProperty("--p", p.toFixed(3));
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reducedMotion, messageWords.length]);

  // IntersectionObserver for fade-up `.pc-reveal` and butterfly farewell burst
  useEffect(() => {
    const reveals = document.querySelectorAll(".pc-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 },
    );
    reveals.forEach((el) => observer.observe(el));

    let burstObserver: IntersectionObserver | null = null;
    if (farewellNamesRef.current) {
      burstObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setBurstCount((c) => c + 1);
            burstObserver?.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      burstObserver.observe(farewellNamesRef.current);
    }

    return () => {
      observer.disconnect();
      burstObserver?.disconnect();
    };
  }, []);

  // Native <dialog> lightbox sync
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxPhoto && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxPhoto && dialog.open) {
      dialog.close();
    }
  }, [lightboxPhoto]);

  const handleDownloadIcs = useCallback(() => {
    const ics = buildIcsContent({
      uid: `${content.mainEvent.id}@astorycalledforever`,
      title: content.mainEvent.calendarTitle,
      description: content.invitationMessage,
      location: content.mainEvent.calendarLocation,
      startsAtIso: content.mainEvent.startsAtIso,
      endsAtIso: content.mainEvent.endsAtIso,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${content.mainEvent.id}-invitation.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [content]);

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
    const url = shareUrl || "";
    const text = url ? `${content.whatsappShareText}: ${url}` : content.whatsappShareText;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [content.whatsappShareText, shareUrl]);

  const galleryPhotos = weddingConfig.media.galleryPortraits;

  return (
    <div className="pc-root">
      <audio ref={audioRef} src={MUSIC_SRC} loop playsInline preload="auto" aria-hidden="true" />
      <ButterflyCanvas active={doorState === "open" && !reducedMotion} burstTrigger={burstCount} />

      <div className="pc-column">
        {/* 1. OPENING STAGE — Locked Chapel Doors -> Sunlit Altar Reveal */}
        <section
          id="pc-stage"
          aria-label="Opening"
          className={`pc-stage ${doorState === "opening" ? "is-opening" : ""} ${doorState === "open" ? "is-open" : ""}`}
        >
          <div className="pc-stage-scene">
            {/* Sunlit Altar Interior (visible through doors as they swing open) */}
            <div className="pc-altar-layer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/altar.webp" alt="" className="pc-altar-img" />
            </div>

            {/* Chapel Exterior Frame + Exact Gothic 3D Swinging Double Doors */}
            <div className="pc-chapel-plane" aria-hidden="true">
              <div className="pc-door-aperture">
                <div className="pc-door-glow" />
                <div className="pc-door-leaf pc-door-left">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pearl-chapel/door-left.webp" alt="" />
                </div>
                <div className="pc-door-leaf pc-door-right">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pearl-chapel/door-right.webp" alt="" />
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/church-frame.webp" alt="" className="pc-church-frame-img" />
            </div>

            {/* Warm diagonal sunbeams & mist */}
            <div className="pc-rays" aria-hidden="true" />
            <div className="pc-top-mist" aria-hidden="true" />
            <div className="pc-mist" aria-hidden="true" />

            {/* Pre-open Invitation Copy & Button */}
            <div className={`pc-intro-copy ${doorState !== "closed" ? "is-hidden" : ""}`}>
              {content.greeting ? (
                <p className="pc-guest-salutation">{content.greeting}</p>
              ) : null}
              <p className="pc-eyebrow">{content.introEyebrow}</p>
              <p className="pc-intro-names">
                {content.firstName}
                <span className="pc-intro-amp">&amp;</span>
                {content.secondName}
              </p>
              <button
                id="pc-open-doors"
                type="button"
                onClick={handleOpenDoors}
                className="pc-pill-btn pc-pill-btn--pulse"
              >
                Open the doors
              </button>
            </div>

            {/* Circular Corner Skip / Cross-Bud Button */}
            {doorState !== "open" ? (
              <button
                id="pc-corner-skip"
                type="button"
                onClick={handleSkipIntro}
                aria-label="Skip the opening"
                className="pc-corner-btn"
              >
                {doorState === "opening" ? (
                  "Skip"
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 3v18M6.5 9h11"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="9" r="2.2" fill="rgba(168,130,63,0.28)" stroke="currentColor" strokeWidth="1" />
                  </svg>
                )}
              </button>
            ) : null}

            {/* Post-Open Hero Typography */}
            <div className="pc-hero-copy">
              <div>
                {content.greeting ? (
                  <p className="pc-guest-salutation" style={{ marginBottom: 6 }}>
                    {content.greeting}
                  </p>
                ) : null}
                <p className="pc-eyebrow">{content.heroEyebrow}</p>
                <h1 className="pc-hero-title">
                  <span data-perch="name">{content.firstName}</span>
                  <span className="pc-hero-amp">&amp;</span>
                  <span data-perch="name">{content.secondName}</span>
                </h1>
                <p className="pc-hero-date">{content.heroDateLabel}</p>
              </div>
              <button
                id="pc-scroll-down"
                type="button"
                onClick={scrollIntoInvite}
                className="pc-scroll-down"
              >
                <span>Scroll down</span>
                <ChevronDown className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <div ref={mainRef} className="pc-main">
          {/* 2. INVITATION SECTION */}
          <section ref={inviteRef} id="pc-invite" className="pc-invite" aria-label="Invitation">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/corner.webp"
              alt=""
              aria-hidden="true"
              className="pc-corner-floral pc-corner-floral--left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/corner.webp"
              alt=""
              aria-hidden="true"
              className="pc-corner-floral pc-corner-floral--right"
            />

            <div className="pc-bible-wrap pc-reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/bible.webp" alt="Open Bible with white rose" />
            </div>

            <blockquote className="pc-verse pc-reveal">{content.bibleVerse}</blockquote>
            <p className="pc-verse-ref pc-reveal">{content.bibleRef}</p>

            <div className="pc-couple-cutout pc-reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/couple-hero-portrait.jpg"
                alt={`${content.firstName} and ${content.secondName}`}
              />
            </div>

            {content.greeting ? (
              <p className="pc-invite-greeting pc-reveal">{content.greeting}</p>
            ) : null}

            <p id="pc-message" className="pc-message">
              {messageWords.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className="pc-word"
                  style={{ opacity: reducedMotion ? 1 : 0.18 }}
                >
                  {word}{" "}
                </span>
              ))}
            </p>

            <div className="pc-people pc-reveal">
              <div>
                <p className="pc-person-name" data-perch="name">
                  {content.people[0].name}
                </p>
                <div className="pc-person-meta">
                  {content.people[0].lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
              <span className="pc-people-amp" aria-hidden="true">
                &amp;
              </span>
              <div>
                <p className="pc-person-name" data-perch="name">
                  {content.people[1].name}
                </p>
                <div className="pc-person-meta">
                  {content.people[1].lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. PROMISE / INTERLOCKING RINGS (Sticky Scroll Pin) */}
          <section ref={promiseRef} id="pc-promise" className="pc-promise" aria-label="Our Promise">
            <div className="pc-promise-sticky">
              <div ref={nameTopRef} className="pc-promise-name" data-perch="name">
                {content.firstName}
              </div>
              <div className="pc-rings-stage" aria-hidden="true">
                <div className="pc-ring-glow" />
                <div ref={ringLeftRef} className="pc-ring-unit">
                  <GoldRingSvg idSuffix="left" />
                </div>
                <div ref={ringRightRef} className="pc-ring-unit">
                  <GoldRingSvg idSuffix="right" />
                </div>
                <div ref={ringOverRef} className="pc-ring-unit pc-ring-over" style={{ opacity: 0 }}>
                  <GoldRingSvg idSuffix="over" />
                </div>
              </div>
              <div ref={nameBottomRef} className="pc-promise-name" data-perch="name">
                {content.secondName}
              </div>
            </div>
          </section>

          {/* 4. MAIN EVENT — Swinging Bells, Date Block, Live IST Countdown */}
          <section id="pc-main-event" className="pc-event" aria-labelledby="pc-main-event-heading">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/bells.webp"
              alt=""
              aria-hidden="true"
              className="pc-bells"
            />
            <h2 id="pc-main-event-heading" className="pc-section-heading pc-reveal">
              {content.mainEvent.title}
            </h2>

            <div className="pc-date-block pc-reveal">
              <span className="pc-date-side">{content.mainEvent.weekday}</span>
              <span className="pc-date-center">
                <span className="pc-date-month">{content.mainEvent.month}</span>
                <span className="pc-date-day">{content.mainEvent.day}</span>
              </span>
              <span className="pc-date-side">{content.mainEvent.year}</span>
            </div>

            <p className="pc-event-time pc-reveal">{content.mainEvent.time}</p>

            <div id="pc-countdown" className="pc-countdown pc-reveal" aria-label="Countdown">
              {[
                { label: "Days", value: countdown ? String(countdown.days) : "—" },
                { label: "Hours", value: countdown ? String(countdown.hours).padStart(2, "0") : "—" },
                {
                  label: "Minutes",
                  value: countdown ? String(countdown.minutes).padStart(2, "0") : "—",
                },
                {
                  label: "Seconds",
                  value: countdown ? String(countdown.seconds).padStart(2, "0") : "—",
                },
              ].map((cell) => (
                <div key={cell.label} className="pc-cd-card">
                  <span key={`${cell.label}-${cell.value}`} className="pc-cd-num">
                    {cell.value}
                  </span>
                  <span className="pc-cd-lbl">{cell.label}</span>
                </div>
              ))}
            </div>

            <div className="pc-cal-actions pc-reveal">
              <a
                href={content.mainEvent.calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pc-pill-outline"
              >
                <Calendar className="h-4 w-4 text-pearl-gold" strokeWidth={1.6} aria-hidden="true" />
                Add to calendar
              </a>
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="pc-pill-outline"
              >
                Save .ics
              </button>
            </div>
          </section>

          {/* 5. VENUE — Arch Church Parallax Window + Overlapping Bouquet */}
          <section ref={venueRef} id="pc-venue" className="pc-venue" aria-labelledby="pc-venue-heading">
            <div className="pc-arch-wrap pc-reveal">
              <div className="pc-arch-glass">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/pearl-chapel/church.webp" alt={content.mainEvent.venueName} />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/pearl-chapel/bouquet.webp"
                alt=""
                aria-hidden="true"
                className="pc-bouquet-overlap"
              />
            </div>

            <h2 id="pc-venue-heading" className="pc-section-heading pc-reveal">
              {content.mainEvent.venueHeading}
            </h2>
            <div className="pc-rule" aria-hidden="true" />
            <p className="pc-venue-name pc-reveal">{content.mainEvent.venueName}</p>
            <p className="pc-venue-sub pc-reveal">{content.mainEvent.venueSub}</p>
            <a
              href={content.mainEvent.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={content.mainEvent.directionsLabel}
              className="pc-pill-btn pc-reveal"
            >
              <MapPin className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              Get directions
            </a>
          </section>

          {/* 6. RECEPTION — Chandelier Hall + Twinkling Orbs + Double-Gold Card */}
          <section
            ref={receptionRef}
            id="pc-reception"
            className="pc-reception"
            aria-labelledby="pc-reception-heading"
          >
            <div className="pc-reception-backdrop">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pearl-chapel/reception.webp" alt="Reception stage with chandeliers and flowers" />
              {ORB_POSITIONS.map((orb, idx) => (
                <i
                  key={idx}
                  className="pc-orb"
                  style={{ left: orb.left, top: orb.top, animationDelay: orb.delay }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="pc-reception-card pc-reveal">
              <div className="pc-reception-inner">
                <h2 id="pc-reception-heading" className="pc-section-heading">
                  {content.mainEvent.reception.heading}
                </h2>
                <div className="pc-rule" aria-hidden="true" />
                <p className="pc-venue-sub" style={{ marginBottom: 4 }}>
                  {content.mainEvent.reception.weekday}
                </p>
                <p className="pc-venue-name" style={{ marginBottom: 10 }}>
                  {content.mainEvent.reception.dateFull}
                </p>
                <p className="pc-venue-name" style={{ fontSize: "clamp(19px, 4.9vw, 22px)" }}>
                  {content.mainEvent.reception.hallName}
                </p>
                <p className="pc-venue-sub" style={{ marginBottom: 0 }}>
                  {content.mainEvent.reception.timing}
                </p>
              </div>
            </div>
          </section>

          {/* 7. CELEBRATIONS — Alternating 2-Column List (only shown when scope === "both") */}
          {content.celebrations.length > 0 ? (
            <section id="pc-functions" className="pc-functions" aria-labelledby="pc-functions-heading">
              <h2 id="pc-functions-heading" className="pc-section-heading pc-reveal">
                Celebrations
              </h2>
              <div className="pc-rule" aria-hidden="true" />
              <div className="pc-fn-list">
                {content.celebrations.map((fn, idx) => {
                  const flip = idx % 2 === 1;
                  return (
                    <div
                      key={fn.title}
                      className={`pc-fn-row pc-reveal ${flip ? "pc-fn-row--flip" : ""}`}
                    >
                      <div className="pc-fn-art">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/pearl-chapel/bells.webp"
                          alt=""
                          aria-hidden="true"
                          className="pc-bells pc-bells--sm"
                        />
                      </div>
                      <div className="pc-fn-text">
                        <h3 className="pc-fn-title">{fn.title}</h3>
                        <p className="pc-fn-detail">{fn.weekday}</p>
                        <p className="pc-fn-detail" style={{ fontWeight: 600 }}>
                          {fn.dateFull}
                        </p>
                        {fn.time ? <p className="pc-fn-detail">{fn.time}</p> : null}
                        <p className="pc-fn-detail">{fn.venueLine1}</p>
                        {fn.venueLine2 ? <p className="pc-fn-detail">{fn.venueLine2}</p> : null}
                        {fn.directionsUrl ? (
                          <div style={{ marginTop: 12 }}>
                            <a
                              href={fn.directionsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={fn.directionsAria ?? `Directions: ${fn.title}`}
                              className="pc-pill-btn"
                              style={{ minHeight: 40, padding: "0 18px", fontSize: 13.5 }}
                            >
                              Get directions
                            </a>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* 8. MOMENTS GALLERY — Horizontal Scroll-Snap Arch Cards + Lightbox */}
          <section id="pc-gallery" className="pc-gallery" aria-labelledby="pc-gallery-heading">
            <h2 id="pc-gallery-heading" className="pc-section-heading pc-reveal">
              Moments
            </h2>
            <div className="pc-rule" aria-hidden="true" />
            <div className="pc-gallery-strip" aria-label="Photos">
              {galleryPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto({ src: photo.src, alt: photo.alt })}
                  aria-label={`View photo ${idx + 1} of ${content.pairLabel}`}
                  className="pc-gallery-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
            <div style={{ marginTop: 10 }}>
              <Link href="/gallery" className="pc-pill-outline">
                Open full gallery
              </Link>
            </div>
          </section>

          {/* 9. INTERACTIVE VENUE MAP (Embedded near the bottom as requested) */}
          <section id="pc-map" className="pc-map-section" aria-labelledby="pc-map-heading">
            <h2 id="pc-map-heading" className="pc-section-heading pc-reveal">
              Route Map
            </h2>
            <div className="pc-rule" aria-hidden="true" />
            <p
              className="pc-venue-sub pc-reveal"
              style={{ marginBottom: 16, fontSize: "clamp(16px, 4.2vw, 18.5px)" }}
            >
              {content.scope === "engagement"
                ? "Mannar · Chakkalayil to St. Mary’s Mount Church"
                : content.scope === "wedding"
                  ? "Nambyakulam · Mukalel to St. Thomas Mount Church"
                  : "Interactive driving routes for Mannar & Nambyakulam"}
            </p>
            <div className="text-left">
              <InteractiveWeddingMap
                initialMap={content.defaultMapKey}
                scope={content.scope}
                compact
              />
            </div>
            <div style={{ marginTop: 18 }}>
              <Link
                href={
                  content.scope === "both"
                    ? `/map?event=${content.defaultMapKey}`
                    : `/map?event=${content.scope}&scope=${content.scope}`
                }
                className="pc-pill-outline"
              >
                Expand full map
              </Link>
            </div>
          </section>

          {/* 10. FAREWELL FOOTER — Garlands, Floral Cross, Compliments, Share & Links */}
          <footer id="pc-farewell" className="pc-farewell">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/garland.webp"
              alt=""
              aria-hidden="true"
              className="pc-garland pc-garland--left"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pearl-chapel/garland.webp"
              alt=""
              aria-hidden="true"
              className="pc-garland pc-garland--right"
            />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pearl-chapel/cross.webp" alt="" aria-hidden="true" className="pc-cross-img" />

            <h2 className="pc-section-heading pc-reveal">Thank You</h2>
            <p className="pc-farewell-sub pc-reveal">
              Your presence and prayers will make our day complete
            </p>

            <p className="pc-farewell-kicker pc-reveal">With love</p>
            <div ref={farewellNamesRef} className="pc-farewell-names pc-reveal">
              <div data-perch="name">{content.firstName}</div>
              <div className="pc-people-amp" style={{ margin: "2px 0" }}>
                &amp;
              </div>
              <div data-perch="name">{content.secondName}</div>
            </div>

            <div className="pc-compliments pc-reveal">
              <p className="pc-farewell-kicker">With Best Compliments From</p>
              <div className="pc-compliments-list">
                {content.compliments.map((name) => (
                  <p key={name}>{name}</p>
                ))}
              </div>
            </div>

            <div className="pc-residence pc-reveal">
              <p className="pc-farewell-kicker">{content.residence.title}</p>
              {content.residence.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="pc-farewell-end">
              <div className="pc-share-row">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pc-end-btn"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  Share on WhatsApp
                </a>
                <button id="pc-copy-link" type="button" onClick={handleCopyLink} className="pc-end-btn">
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
        </div>
      </div>

      {/* Native <dialog> Photo Lightbox */}
      <dialog
        ref={lightboxRef}
        id="pc-lightbox"
        aria-label="Photo viewer"
        className="pc-lightbox"
        onClick={(e) => {
          if (e.target === lightboxRef.current) setLightboxPhoto(null);
        }}
        onClose={() => setLightboxPhoto(null)}
      >
        {lightboxPhoto ? (
          <>
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo"
              className="pc-lightbox-close"
            >
              <X className="h-5 w-5" strokeWidth={1.8} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxPhoto.src} alt={lightboxPhoto.alt} className="pc-lightbox-img" />
          </>
        ) : null}
      </dialog>

      {/* Fixed Bottom-Right Equalizer Music Button */}
      {doorState === "open" ? (
        <button
          id="pc-music-toggle"
          type="button"
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Turn music off" : "Turn music on"}
          aria-pressed={musicPlaying}
          className={`pc-music-fab ${musicPlaying ? "is-playing" : ""}`}
        >
          <span className="pc-eq-bar" />
          <span className="pc-eq-bar" />
          <span className="pc-eq-bar" />
        </button>
      ) : null}
    </div>
  );
}
