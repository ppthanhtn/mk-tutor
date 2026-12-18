// Built-in photos of the people set up from the start (storage.ts: FAMILY_NAMES, RELATIVES).
// Cropped to 384 px squares; the build inlines them into the single index.html.

import anh2 from "../assets/family/anh2.jpg";
import ba from "../assets/family/ba.jpg";
import banoi from "../assets/family/banoi.jpg";
import ben from "../assets/family/ben.jpg";
import chip from "../assets/family/chip.jpg";
import hai from "../assets/family/hai.jpg";
import me from "../assets/family/me.jpg";
import nhi from "../assets/family/nhi.jpg";
import ongnoi from "../assets/family/ongnoi.jpg";
import tuyen from "../assets/family/tuyen.jpg";
import type { Member } from "../lib/storage";

const PHOTOS: Record<string, string> = { ba, me, anh2, ongnoi, banoi, ben, nhi, tuyen, hai, chip };

/** The photo to show for a family member: the one Ba took, else the built-in one. */
export function photoOf(m: Member): string | undefined {
  return m.photo ?? PHOTOS[m.id];
}
