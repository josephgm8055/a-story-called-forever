import { weddingConfig } from "@/config/wedding.placeholders";
import type { HouseholdSide } from "@/lib/dal/types";

export interface CouplePresentation {
  side: HouseholdSide;
  firstName: string;
  secondName: string;
  pairLabel: string;
  monogram: string;
  parentsList: readonly string[];
}

/**
 * Returns side-aware couple naming and parent visibility following Kerala
 * Syro-Malabar wedding invitation etiquette:
 * - "groom"  -> Groom's parents only; Groom's name first, Bride's second (J·C)
 * - "bride"  -> Bride's parents only; Bride's name first, Groom's second (C·J)
 * - "mutual" -> Both families; Groom's name first, Bride's second (J·C)
 */
export function getCouplePresentation(side: HouseholdSide = "mutual"): CouplePresentation {
  const groom = weddingConfig.couple.groomDisplayName.value;
  const bride = weddingConfig.couple.brideDisplayName.value;
  const groomParents = weddingConfig.couple.groomParents.value;
  const brideParents = weddingConfig.couple.brideParents.value;

  if (side === "bride") {
    return {
      side,
      firstName: bride,
      secondName: groom,
      pairLabel: `${bride} & ${groom}`,
      monogram: "C·J",
      parentsList: [brideParents],
    };
  }

  if (side === "groom") {
    return {
      side,
      firstName: groom,
      secondName: bride,
      pairLabel: `${groom} & ${bride}`,
      monogram: "J·C",
      parentsList: [groomParents],
    };
  }

  return {
    side: "mutual",
    firstName: groom,
    secondName: bride,
    pairLabel: `${groom} & ${bride}`,
    monogram: weddingConfig.couple.monogramInitials.value,
    parentsList: [groomParents, brideParents],
  };
}
