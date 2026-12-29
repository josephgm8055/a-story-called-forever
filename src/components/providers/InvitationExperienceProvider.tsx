"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import type { HouseholdSide } from "@/lib/dal/types";

export type EnvelopeState = "sealed" | "opening" | "revealed";

interface InvitationExperienceContextValue {
  envelopeState: EnvelopeState;
  envelopeReady: boolean;
  setEnvelopeState: (next: EnvelopeState) => void;
  skipEnvelope: () => void;
  replayEnvelope: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  guestSalutation: string;
  setGuestSalutation: (name: string) => void;
  guestRelationshipLabel: string;
  setGuestRelationshipLabel: (label: string) => void;
  audioDrawerOpen: boolean;
  setAudioDrawerOpen: (open: boolean) => void;
  isAudioPlaying: boolean;
  setIsAudioPlaying: (playing: boolean) => void;
  activeCeremonyTab: "engagement" | "wedding";
  setActiveCeremonyTab: (tab: "engagement" | "wedding") => void;
  inviteSide: HouseholdSide;
  setInviteSide: (side: HouseholdSide) => void;
}

const DEFAULT_SALUTATION = "Dear Honoured Guest";
const DEFAULT_RELATIONSHIP = "Family & Friends";
const STORAGE_ENVELOPE_KEY = "ascf_envelope_seen_v1";
const STORAGE_MOTION_KEY = "ascf_reduced_motion_v1";

const noopSubscribe = () => () => {};
const motionListeners = new Set<() => void>();

function subscribeMotion(callback: () => void) {
  motionListeners.add(callback);
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  window.addEventListener("storage", callback);
  return () => {
    motionListeners.delete(callback);
    mediaQuery.removeEventListener("change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getMotionSnapshot(): boolean {
  const saved = window.localStorage.getItem(STORAGE_MOTION_KEY);
  if (saved === "true") return true;
  if (saved === "false") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const InvitationExperienceContext = createContext<InvitationExperienceContextValue | null>(null);

export function InvitationExperienceProvider({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    () => false,
  );

  // Override: null = read from sessionStorage; explicit state = user action in this mount
  const [envelopeOverride, setEnvelopeOverride] = useState<EnvelopeState | null>(null);
  const envelopeSeenInSession = useSyncExternalStore(
    noopSubscribe,
    () => window.sessionStorage.getItem(STORAGE_ENVELOPE_KEY) === "1",
    () => false,
  );

  const envelopeState: EnvelopeState =
    envelopeOverride ?? (envelopeSeenInSession ? "revealed" : "sealed");

  const [guestSalutation, setGuestSalutationRaw] = useState(DEFAULT_SALUTATION);
  const [guestRelationshipLabel, setGuestRelationshipRaw] = useState(DEFAULT_RELATIONSHIP);
  const [audioDrawerOpen, setAudioDrawerOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [activeCeremonyTab, setActiveCeremonyTab] = useState<"engagement" | "wedding">("wedding");
  const [inviteSide, setInviteSide] = useState<HouseholdSide>("mutual");

  // Sync reduced-motion flag to root DOM attribute for CSS media + toggle parity
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? "true" : "false";
  }, [reducedMotion]);

  const setEnvelopeState = useCallback((next: EnvelopeState) => {
    setEnvelopeOverride(next);
    if (next === "revealed") {
      window.sessionStorage.setItem(STORAGE_ENVELOPE_KEY, "1");
    }
  }, []);

  const skipEnvelope = useCallback(() => {
    setEnvelopeOverride("revealed");
    window.sessionStorage.setItem(STORAGE_ENVELOPE_KEY, "1");
  }, []);

  const replayEnvelope = useCallback(() => {
    window.sessionStorage.removeItem(STORAGE_ENVELOPE_KEY);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    setEnvelopeOverride("sealed");
  }, [reducedMotion]);

  const toggleReducedMotion = useCallback(() => {
    const next = !getMotionSnapshot();
    window.localStorage.setItem(STORAGE_MOTION_KEY, String(next));
    document.documentElement.dataset.reducedMotion = next ? "true" : "false";
    motionListeners.forEach((listener) => listener());
  }, []);

  const setGuestSalutation = useCallback((value: string) => {
    const cleaned = value.trim().slice(0, 72);
    setGuestSalutationRaw(cleaned || DEFAULT_SALUTATION);
  }, []);

  const setGuestRelationshipLabel = useCallback((value: string) => {
    const cleaned = value.trim().slice(0, 48);
    setGuestRelationshipRaw(cleaned || DEFAULT_RELATIONSHIP);
  }, []);

  const value = useMemo<InvitationExperienceContextValue>(
    () => ({
      envelopeState,
      envelopeReady: hydrated,
      setEnvelopeState,
      skipEnvelope,
      replayEnvelope,
      reducedMotion,
      toggleReducedMotion,
      guestSalutation,
      setGuestSalutation,
      guestRelationshipLabel,
      setGuestRelationshipLabel,
      audioDrawerOpen,
      setAudioDrawerOpen,
      isAudioPlaying,
      setIsAudioPlaying,
      activeCeremonyTab,
      setActiveCeremonyTab,
      inviteSide,
      setInviteSide,
    }),
    [
      envelopeState,
      hydrated,
      setEnvelopeState,
      skipEnvelope,
      replayEnvelope,
      reducedMotion,
      toggleReducedMotion,
      guestSalutation,
      setGuestSalutation,
      guestRelationshipLabel,
      setGuestRelationshipLabel,
      audioDrawerOpen,
      isAudioPlaying,
      activeCeremonyTab,
      inviteSide,
    ],
  );

  return (
    <InvitationExperienceContext.Provider value={value}>
      {children}
    </InvitationExperienceContext.Provider>
  );
}

export function useInvitationExperience(): InvitationExperienceContextValue {
  const ctx = useContext(InvitationExperienceContext);
  if (!ctx) {
    throw new Error("useInvitationExperience must be used inside InvitationExperienceProvider");
  }
  return ctx;
}
