"use client";

import { useEffect } from "react";
import { useInvitationExperience } from "@/components/providers/InvitationExperienceProvider";
import type { HouseholdSide } from "@/lib/dal/types";

/**
 * Syncs the verified invitation's family side ("groom" | "bride" | "mutual")
 * into global context so shared chrome like the footer reflects the right name order.
 */
export function InviteSideSync({ side }: { side: HouseholdSide }) {
  const { setInviteSide } = useInvitationExperience();

  useEffect(() => {
    setInviteSide(side);
    return () => setInviteSide("mutual");
  }, [side, setInviteSide]);

  return null;
}
