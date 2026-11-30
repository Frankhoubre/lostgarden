import { Bangers, Cormorant_Garamond, Nunito } from "next/font/google";

/** Webtoon lettering faces: a rounded sans for bubbles, a display face for SFX. Shared by the reader and the studio canvas. */
export const bubbleFont = Nunito({ subsets: ["latin", "latin-ext"], weight: ["600", "800"], variable: "--font-bubble", display: "swap" });
export const sfxFont = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-sfx", display: "swap" });
/** Voice-over boxes: a classic serif, set in italic. */
export const narrationFont = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-narration", display: "swap" });
