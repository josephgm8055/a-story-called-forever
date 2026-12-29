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
import { Calendar, Check, Copy, MessageCircle, X } from "lucide-react";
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

// Exact 10 twinkling orb positions & timing matching Pearl Chapel hall backdrop
const HALL_ORBS: readonly CSSProperties[] = [
  { left: "16%", top: "43%" },
  { left: "45%", top: "41%", animationDelay: "-1.1s" },
  { left: "74%", top: "43%", animationDelay: "-2s" },
  { left: "36%", top: "66%", width: "6%", animationDuration: "1.7s" },
  { left: "58%", top: "70%", width: "6%", animationDuration: "2.1s", animationDelay: "-0.7s" },
  { left: "46%", top: "58%", width: "7%", animationDuration: "3.1s" },
  { left: "9%", top: "78%", width: "6%", animationDelay: "-1.6s" },
  { left: "85%", top: "78%", width: "6%", animationDuration: "1.9s" },
  { left: "27%", top: "50%", width: "7%", animationDelay: "-0.4s" },
  { left: "66%", top: "50%", width: "7%", animationDuration: "2.2s", animationDelay: "-1.3s" },
];

type OpeningPhase = "loading" | "ready" | "walking" | "near" | "there";

export function PearlChapelInvite({ content }: { content: PearlChapelContent }) {
  const { reducedMotion } = useInvitationExperience();

  const [phase, setPhase] = useState<OpeningPhase>("loading");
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
  const stageRef = useRef<HTMLElement>(null);
  const filmMainRef = useRef<HTMLDivElement>(null);
  const filmOverRef = useRef<HTMLDivElement>(null);
  const insideWordsRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const farewellNamesRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const timersRef = useRef<number[]>([]);
  const prevCdRef = useRef<Record<string, string>>({});
  const cdRefs = useRef<Record<string, HTMLElement | null>>({});

  const messageWords = useMemo(
    () => content.invitationMessage.split(" "),
    [content.invitationMessage],
  );

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Mark stage ready after fonts & initial paint (graceful 1.5s fallback)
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

  // Lock page scroll until chapel doors reveal finishes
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

  // Cleanup pending timers on unmount
  useEffect(() => () => clearTimers(), []);

  // Countdown tick + exact 380ms Web Animations API digit slide-in
  useEffect(() => {
    const update = () => {
      const next = computeCountdown(content.mainEvent.startsAtIso);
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
  }, [content.mainEvent.startsAtIso, reducedMotion]);

  // Start audio synchronously inside user gesture (satisfies mobile autoplay & strict CSP)
  const startMusicOnTap = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.getAttribute("src")) el.src = MUSIC_SRC;
    el.volume = 0.82;
    el.play()
      .then(() => setMusicPlaying(true))
      .catch(() => setMusicPlaying(false));
  }, []);

  const handleOpenDoors = useCallback(() => {
    if (phase !== "ready" && phase !== "loading") return;
    startMusicOnTap();
    clearTimers();
    if (reducedMotion) {
      setPhase("there");
      return;
    }
    setPhase("walking");
    timersRef.current.push(
      window.setTimeout(() => setPhase("near"), 1450),
      window.setTimeout(() => setPhase("there"), 2550),
    );
  }, [phase, reducedMotion, startMusicOnTap]);

  const handleSkipIntro = useCallback(() => {
    clearTimers();
    startMusicOnTap();
    setPhase("there");
  }, [startMusicOnTap]);

  const handleReplayDoors = useCallback(() => {
    clearTimers();
    window.scrollTo({ top: 0, behavior: "auto" });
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

  // Exponentially damped --p scroll engine matching exact original motion curves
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

      // Sticky stage scroll parallax (scale 1 -> 1.35, hero text fades & lifts)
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

      // Exponentially damped progress on every [data-p] section
      for (const part of nodes) {
        const box = part.el.getBoundingClientRect();
        const aim = reducedMotion
          ? 0.65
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
  }, [reducedMotion]);

  // IntersectionObserver for `.pc-reveal` (0.12) & farewell 26-butterfly burst (0.5)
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

  // Native <dialog> lightbox sync
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxPhoto && !dialog.open) dialog.showModal();
    else if (!lightboxPhoto && dialog.open) dialog.close();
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
    const text = shareUrl ? `${content.whatsappShareText}: ${shareUrl}` : content.whatsappShareText;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [content.whatsappShareText, shareUrl]);

  const stageClass = [
    "pc-stage",
    phase !== "loading" ? "is-ready" : "",
    phase === "walking" || phase === "near" || phase === "there" ? "is-walking" : "",
    phase === "near" || phase === "there" ? "is-near" : "",
    phase === "there" ? "is-there" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const galleryPhotos = weddingConfig.media.galleryPortraits;

  return (
    <div className="pc-root">
      <audio ref={audioRef} src={MUSIC_SRC} loop playsInline preload="auto" aria-hidden="true" />
      <ButterflyCanvas active={phase === "there" && !reducedMotion} burstTrigger={burstCount} />

      <div className="pc-page">
        {/* 1. STICKY OPENING STAGE — Gothic Doors Swing -> Sunlit Altar -> Bottom Mist Hero */}
        <section ref={stageRef} id="pc-stage" className={stageClass} aria-label="Opening">
          <div ref={filmMainRef} className="pc-film">
            {/* Interior altar visible through doorway & breathing after arrival */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pearl-chapel/altar.webp" alt="" className="pc-altar-img pc-altar" />

            {/* Exterior chapel + exact painted Gothic 3D double doors */}
            <div className="pc-exterior-wrap" aria-hidden="true">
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
          </div>

          {/* 3 warm diagonal sunbeams streaming from top-right */}
          <div className="pc-rays" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>

          {/* Bottom rising pearl mist (ZERO top mist!) */}
          <div className="pc-mist" aria-hidden="true" />

          {/* Pre-open overlay words */}
          <div className="pc-words pc-outside" aria-hidden={phase === "walking" || phase === "near" || phase === "there"}>
            {content.greeting ? <p className="pc-salutation-line">{content.greeting}</p> : null}
            <p className="pc-caps">{content.introEyebrow}</p>
            <p className="pc-outside-names">
              {content.firstName} &amp; {content.secondName}
            </p>
          </div>

          {/* Full-screen click target + pulsing navy pill button */}
          <button
            id="pc-open-doors"
            type="button"
            onClick={handleOpenDoors}
            aria-label="Open the doors"
            className="pc-open"
          >
            <span>Open the doors</span>
          </button>

          {/* Post-open hero words positioned cleanly BELOW the sunlit altar rail */}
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

          {/* Circular corner cross-bud / skip medallion */}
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

        {/* MAIN CONTENT — Glides smoothly UP OVER the sticky sunlit chapel */}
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
            {/* Corner sprays overlapping the bottom of the hero viewport */}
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

            {/* Flush-left wedding-dress cutout portrait */}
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

            {/* Word-by-word scroll-illuminated invitation copy */}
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

          {/* 3. PROMISE / 3D OVAL INTERLOCKING RINGS (Exact 200svh sticky pin) */}
          <section id="pc-promise" className="pc-promise" data-p="pin" aria-label="Our Promise">
            <div className="pc-promise-view">
              <div className="pc-promise-name a">{content.firstName}</div>
              <div className="pc-rings" aria-hidden="true">
                <div className="pc-shine" />
                <div className="pc-ring a">
                  <GoldRingSvg idSuffix="a" />
                </div>
                <div className="pc-ring b">
                  <GoldRingSvg idSuffix="b" />
                </div>
                <div className="pc-ring over">
                  <GoldRingSvg idSuffix="over" />
                </div>
              </div>
              <div className="pc-promise-name b">{content.secondName}</div>
              <p className="pc-vow">Forever united in Christ</p>
            </div>
          </section>

          {/* 4. MAIN EVENT — 50u Swinging Bells, Date Grid, Frosted Countdown */}
          <section id="pc-main-event" className="pc-main-event" aria-labelledby="pc-main-event-heading">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pearl-chapel/bells.webp" alt="" aria-hidden="true" className="pc-bells" />
            <h2 id="pc-main-event-heading" className="pc-reveal">
              {content.mainEvent.title}
            </h2>

            <div className="pc-day pc-reveal">
              <span>{content.mainEvent.weekday}</span>
              <b>
                <small>{content.mainEvent.month}</small>
                {content.mainEvent.day}
              </b>
              <span>{content.mainEvent.year}</span>
            </div>

            <p className="pc-when pc-reveal">{content.mainEvent.time}</p>

            <div id="pc-timer" className="pc-timer pc-reveal" aria-label="Countdown">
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
                href={content.mainEvent.calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pc-button line"
              >
                <Calendar className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                Add to calendar
              </a>
              <button type="button" onClick={handleDownloadIcs} className="pc-button line">
                Save .ics
              </button>
            </div>
          </section>

          {/* 5. VENUE — 7px Arch Church Window Parallax + Bouquet */}
          <section id="pc-venue" className="pc-venue" aria-labelledby="pc-venue-heading">
            <div id="pc-venue-window" className="pc-window pc-reveal" data-p="">
              <div className="pc-glass">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/pearl-chapel/church.webp" alt={content.mainEvent.venueName} />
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
              <h2 id="pc-venue-heading">{content.mainEvent.venueHeading}</h2>
              <span className="pc-rule" aria-hidden="true" />
              <b>{content.mainEvent.venueName}</b>
              <p>{content.mainEvent.venueSub}</p>
              <a
                href={content.mainEvent.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={content.mainEvent.directionsLabel}
                className="pc-button"
              >
                Get directions
              </a>
            </div>
          </section>

          {/* 6. RECEPTION — Tall Chandelier Hall, 10 Orbs, Double-Inset Card */}
          <section id="pc-reception" className="pc-reception" aria-labelledby="pc-reception-heading">
            <div id="pc-hall" className="pc-hall" data-p="">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/pearl-chapel/reception.webp"
                alt="Reception stage with chandeliers and flowers"
              />
              {HALL_ORBS.map((style, idx) => (
                <i key={idx} style={style} aria-hidden="true" />
              ))}
            </div>
            <div className="pc-reception-card pc-reveal">
              <h2 id="pc-reception-heading">{content.mainEvent.reception.heading}</h2>
              <span className="pc-rule" aria-hidden="true" />
              <p style={{ color: "var(--soft)", marginBottom: 2 }}>
                {content.mainEvent.reception.weekday}
              </p>
              <p style={{ fontWeight: 600, fontSize: "clamp(20px, 5.4vw, 25px)", marginBottom: 10 }}>
                {content.mainEvent.reception.dateFull}
              </p>
              <p style={{ fontFamily: "var(--title)", fontSize: "clamp(23px, 6.2vw, 30px)", color: "var(--title-ink)" }}>
                {content.mainEvent.reception.hallName}
              </p>
              <p style={{ color: "var(--soft)", marginTop: 4 }}>
                {content.mainEvent.reception.timing}
              </p>
            </div>
          </section>

          {/* 7. CELEBRATIONS — Alternating 2-Column List (shown when scope === "both") */}
          {content.celebrations.length > 0 ? (
            <section id="pc-functions" className="pc-functions" aria-labelledby="pc-functions-heading">
              <h2 id="pc-functions-heading" className="pc-reveal">
                Celebrations
              </h2>
              <span className="pc-rule" aria-hidden="true" />
              <div>
                {content.celebrations.map((fn, idx) => {
                  const even = idx % 2 === 1;
                  return (
                    <div
                      key={fn.title}
                      className={`pc-function pc-reveal ${even ? "even" : ""}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/pearl-chapel/bells.webp"
                        alt=""
                        aria-hidden="true"
                        className="pc-medal"
                      />
                      <div>
                        <h3>{fn.title}</h3>
                        <p>{fn.weekday}</p>
                        <p style={{ fontWeight: 600 }}>{fn.dateFull}</p>
                        {fn.time ? <p>{fn.time}</p> : null}
                        <p className="place">
                          {fn.venueLine2 ? `${fn.venueLine1}\n${fn.venueLine2}` : fn.venueLine1}
                        </p>
                        {fn.directionsUrl ? (
                          <a
                            href={fn.directionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={fn.directionsAria ?? `Directions: ${fn.title}`}
                            className="pc-button"
                          >
                            Get directions
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* 8. MOMENTS GALLERY — 78% Snap Arch Strip + Lightbox */}
          <section id="pc-gallery" className="pc-gallery" aria-labelledby="pc-gallery-heading">
            <h2 id="pc-gallery-heading" className="pc-reveal">
              Moments
            </h2>
            <span className="pc-rule" aria-hidden="true" />
            <div className="pc-strip" aria-label="Photos">
              {galleryPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto({ src: photo.src, alt: photo.alt })}
                  aria-label={`View photo ${idx + 1} of ${content.pairLabel}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading={idx < 2 ? "eager" : "lazy"}
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <Link href="/gallery" className="pc-button line">
              Open full gallery
            </Link>
          </section>

          {/* 9. INTERACTIVE ROUTE MAP (Embedded compactly before farewell) */}
          <section id="pc-map" className="pc-map-section" aria-labelledby="pc-map-heading">
            <h2 id="pc-map-heading" className="pc-reveal">
              Route Map
            </h2>
            <span className="pc-rule" aria-hidden="true" />
            <p style={{ color: "var(--soft)", marginBottom: 14, fontSize: 18 }}>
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
                className="pc-button line"
              >
                Expand full map
              </Link>
            </div>
          </section>

          {/* 10. FAREWELL FOOTER — Garlands, Cross, Compliments, Share & Links */}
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

      {/* Fixed 48px gold-rimmed music equalizer toggle */}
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
