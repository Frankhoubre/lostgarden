/**
 * Lost Garden · Webtoon adaptation engine · shared types.
 *
 * Field names in the panel schema are snake_case on purpose: the JSON
 * exported from these types is the contract shared with ScreenWeaver, and the
 * adaptation brief names the fields this way. The rendering side never decides
 * narration; it renders what the engine emits.
 */

import type { Locale } from "@/lib/i18n/config";

/** Canonical webtoon canvas width in CSS pixels (mobile first). */
export const WEBTOON_WIDTH = 1080;

/** Text that can be shown per locale. The `en` entry is always the original. */
export type LocalizedText = { en: string } & Partial<Record<Locale, string>>;

export type ReferenceKind = "character" | "location" | "object" | "style" | "source_frame";

/** A visual reference the generation step can attach to a prompt. */
export type ReferenceAsset = {
  id: string;
  kind: ReferenceKind;
  name: string;
  /** Public path under /public or an absolute URL. */
  image: string;
  /** What a generation model must copy from this asset. */
  must_keep: string;
  /** Natural language design description, reused inside prompts. */
  description: string;
  /** Free tags used by reference resolution (e.g. "lanterne", "altar"). */
  tags: string[];
  /** Character id this sheet belongs to; every sheet of a character is attached. */
  subject?: string;
  /** Order among a character's sheets: 1 is the model sheet. */
  priority?: number;
  /** Written or changed in the studio rather than in the code library. */
  custom?: boolean;
  /**
   * Where the face sits in the image, for a round thumbnail: centre in
   * percent of the image, and how many times the thumbnail zooms into it.
   * A turnaround sheet has the head of the front view near the top left.
   */
  avatar?: { x: number; y: number; zoom: number };
  /** Images the sheet is drawn from, chosen by the author: frames of the film and images of their own. */
  sources?: string[];
  /** The author's version of the prepared prompt of the sheet; the prepared one when unset. */
  sheet_prompt?: string;
  /** Seconds of the film where the thing was detected, to offer more frames as references. */
  seen_seconds?: number[];
  /**
   * The image the author imported for this entry (a photo, a drawing, another style), kept when
   * "Webtoniser" redraws it as a webtoon sheet, so it can be redrawn again or brought back.
   */
  imported_image?: string;
  /** Kept without a sheet on purpose ("Conserver vide"): the design lock alone describes it, no sheet is drawn. */
  keep_empty?: boolean;
};

/**
 * What the studio adds to the code library: assets written there (a custom
 * asset with the id of a built-in one replaces it) and built-in ids hidden.
 */
export type LibraryOverlay = {
  assets: ReferenceAsset[];
  hidden: string[];
  /**
   * What the overlay sits on. Unset or "lost-garden": the code library of the
   * series (Lanterne, Rose, the sanctuary). "none": a project of its own,
   * whose library is only what its owner added in the studio.
   */
  base?: "lost-garden" | "none";
};

export type ShotType =
  | "extreme_close_up"
  | "close_up"
  | "medium_close_up"
  | "medium"
  | "full"
  | "wide"
  | "extreme_wide"
  | "detail"
  | "void";

export type CameraAngle =
  | "eye_level"
  | "low"
  | "high"
  | "top_down"
  | "dutch"
  | "over_the_shoulder"
  | "worm";

export type NarrativeRole =
  | "breath"
  | "establishing"
  | "character_intro"
  | "action"
  | "reaction"
  | "dialogue"
  | "detail"
  | "reveal"
  | "transition"
  | "tension"
  | "cliffhanger";

export type TransitionType =
  | "continuous"
  | "cut"
  | "beat"
  | "breath"
  | "hard_cut"
  | "fall"
  | "fade_to_black"
  | "fade_to_white"
  | "time_skip";

/** How close the panel is to a shot that exists in the source video. */
export type Fidelity =
  /** Matches a shot of the source, possibly reframed vertically. */
  | "direct"
  /** Same moment as a source shot, new framing (detail, counter-shot). */
  | "reframe"
  /** Bridges two source shots without adding a new action. */
  | "bridge";

export type PanelBackground = "white" | "black" | "abyss";

/** The colour of each strip background, as the reader paints it. */
export const PANEL_BACKGROUND_COLORS: Record<PanelBackground, string> = {
  white: "#f6f4ef",
  black: "#020409",
  abyss: "#020817",
};

/**
 * How a panel sits on the strip, the way a real webtoon breaks the stack of
 * rectangles: narrower panels pushed to a side, slanted edges, a panel that
 * overlaps the one above, a slight tilt. Absent means the plain full-width
 * or framed panel of before.
 */
export type PanelFrame = {
  /** Width in percent of the strip, 40 to 100 (100 = edge to edge). */
  width?: number;
  align?: "left" | "center" | "right";
  /**
   * Free horizontal place: the panel's centre, in percent of the strip from its middle (-30 to 30).
   * Set when the author drags the panel sideways in the studio; it wins over `align`.
   */
  x?: number;
  shape?: "rect" | "rounded" | "slant" | "slant-reverse" | "wedge" | "wedge-reverse";
  /** Overlaps the previous panel by this many canvas px (at 1080 wide). */
  overlap?: number;
  /** Tilt in degrees, -6 to 6. */
  tilt?: number;
  /**
   * Stacking against the panels around it, -2 to 6 ("Mettre au-dessus", "Mettre en dessous"):
   * where two panels overlap, the higher one is drawn in front. Unset: 0, or 1 for a panel that overlaps the previous one.
   */
  z?: number;
  shadow?: boolean;
};

/** Anchor inside a panel, in percent of width/height. */
export type Anchor = { x: number; y: number };

export type BubbleStyle = "speech" | "whisper" | "thought" | "shout" | "off";

export type Dialogue = {
  speaker: string;
  text: LocalizedText;
  style: BubbleStyle;
  anchor: Anchor;
  /** Where the tail points, or omit for off-panel voices. */
  tail?: Anchor;
};

export type Caption = {
  text: LocalizedText;
  anchor: Anchor;
  /**
   * `title` is a title card: centred, large, on a plain background, no image behind.
   * `voiceover` is a voice-over box: dark ground, thin muted gold rule, serif italic, centred on its anchor.
   */
  style: "narration" | "voiceover" | "location" | "time" | "title";
};

export type Sfx = {
  text: LocalizedText;
  anchor: Anchor;
  /** Rotation in degrees, size in canvas px. */
  rotate?: number;
  size?: number;
  /** How the sound is drawn: see `lib/webtoon/sfx-library.ts` (a burst behind an impact, steel on metal, speed lines on a rush of air). */
  style: "soft" | "hard" | "rumble" | "impact" | "metal" | "whoosh" | "crack";
  /** `sober`: ivory letters and ink outline, no colour, no glow, a dark burst (for a sober, period series). Colour by default. */
  tone?: "color" | "sober";
};

/** Output of the generation step for a panel. */
export type PanelImage = {
  src: string;
  width: number;
  height: number;
  model?: string;
  job_id?: string;
  generated_at?: string;
  /** What the gateway billed for this image, in USD. */
  cost_usd?: number;
  /** `stale` means the prompt changed after the image was made. */
  status: "generated" | "stale" | "missing";
  /** The quality tier it was drawn at: "low" is a sketch, to be finished in HD once the panel is approved. */
  quality?: "low" | "medium" | "high";
  /** How the image was made: drawn from the panel, retouched from the previous one, or imported. */
  origin?: "generate" | "inpaint" | "upload";
  /** The instruction of a retouch, shown in the panel's image history. */
  note?: string;
  /**
   * The light version the public reader loads: WebP at reading width, made at publication. `of` is the
   * `src` it was made from; a new image makes it stale and the next publication makes another.
   */
  web?: { src: string; of: string; width: number; height: number; bytes: number };
};

export type WebtoonPanel = {
  panel_id: string;
  beat_id: string;
  /** Position inside the script, 1-based. */
  order: number;
  source_time_start: number | null;
  source_time_end: number | null;
  /** "monochrome" when the film is in black and white at this moment (a memory, a flashback): drawn and delivered in greyscale. */
  grade?: "monochrome";
  /** Shot ids of the source analysis this panel draws from. */
  source_shots: string[];
  fidelity: Fidelity;
  narrative_role: NarrativeRole;
  /** Why the panel exists, one or two sentences. */
  purpose: string;
  description: string;
  characters: string[];
  location: string;
  objects: string[];
  action: string;
  emotion: string;
  shot_type: ShotType;
  camera_angle: CameraAngle;
  composition: string;
  /** Aspect ratio requested from the generator, e.g. "9:16". */
  aspect_ratio: string;
  /** Rendered height in canvas px at WEBTOON_WIDTH. */
  panel_height: number;
  /** Point of the image kept visible when the panel crops it (percent). */
  focal_point: Anchor;
  /** Zoom of the image inside its frame (1 = the whole frame covered, up to 3), centred on the focal point. */
  image_zoom?: number;
  /**
   * The author's review of the panel ("Validée", "À refaire", with a note). `of` is the image reviewed: a new
   * image puts the panel back to review, except the HD finish of an approved sketch, which keeps it.
   */
  review?: { status: "approved" | "redo"; note?: string; at: string; of: string };
  /**
   * The last check of the image against the model sheets ("Contrôler la cohérence"): what departs from the
   * design of each character. `of` is the image checked; a new image makes the result stale.
   */
  audit?: { of: string; at: string; issues: PanelAuditIssue[] };
  /** The author chose to leave the stretch of film before this panel untold: no "Trou dans le film" warning. */
  gap_ignored?: boolean;
  transition_type: TransitionType;
  spacing_before: number;
  spacing_after: number;
  background: PanelBackground;
  border: boolean;
  bleed: boolean;
  frame?: PanelFrame;
  dialogue: Dialogue[];
  caption: Caption[];
  sfx: Sfx[];
  visual_references: string[];
  generation_prompt: string;
  negative_constraints: string[];
  /**
   * `true` when the studio composes the prompt from the panel's fields
   * (description, action, characters, location, shot) before each
   * generation. Engine panels leave it unset: their prompt is the engine's.
   */
  prompt_auto?: boolean;
  image: PanelImage;
  /**
   * The images the panel had before its current one, newest first, so any
   * earlier drawing or retouch can be brought back (`lib/webtoon/image-history.ts`).
   */
  image_history?: PanelImage[];
  /** A short muted loop made from the image, played by the reader while the panel is on screen (`lib/webtoon/motion.ts`). */
  motion?: PanelMotion;
};

/**
 * An animated panel: an MP4 loop of 2 to 6 s. `of` is the image it was made from; a new image makes
 * it stale and the reader shows the still again. `prompt` is empty for an imported video.
 */
export type PanelMotion = { src: string; of: string; prompt: string; seconds: number; model?: string; cost_usd?: number; created_at: string };

/** A departure of a drawn panel from the model sheet of one of its characters, in French. */
export type PanelAuditIssue = { who: string; issue: string; severity: "high" | "low" };

/** A narrative beat groups panels that share one dramatic intention. */
export type WebtoonBeat = {
  beat_id: string;
  title: string;
  intent: string;
  source_time_start: number | null;
  source_time_end: number | null;
  background: PanelBackground;
};

export type SourceShot = {
  shot_id: string;
  time_start: number;
  time_end: number;
  /** `approx` when the timing comes from sparse frames, not a cut list. */
  timing: "exact" | "approx";
  description: string;
  characters: string[];
  location: string;
  action: string;
  emotion: string;
  shot_type: ShotType;
  camera_angle: CameraAngle;
  dialogue: { time: number; speaker: string; text: string }[];
  sounds: string[];
  /** Local path or URL of a frame of this shot, used as composition reference. */
  frames: string[];
  notes?: string;
};

/** The narrative analysis of a slice of source material. */
export type SourceAnalysis = {
  source_id: string;
  title: string;
  /** Where the analysis comes from: a video, a screenplay, or both. */
  origin: {
    kind: "video" | "screenplay" | "video+screenplay";
    video_url?: string;
    screenplay_ref?: string;
    /** How the timeline was reconstructed, for honesty in the export. */
    method: string;
  };
  time_start: number;
  time_end: number;
  shots: SourceShot[];
  /** Dialogue with exact timestamps when a subtitle track exists. */
  dialogue: { time: number; speaker: string; text: string }[];
  /** Sounds worth translating into SFX, or deliberately not. */
  sounds: { time: number; sound: string; graphic: boolean; note?: string }[];
  /** Continuity facts every panel must respect. */
  continuity: string[];
};

export type WebtoonScript = {
  schema_version: 1;
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  series: string;
  episode: number;
  source: SourceAnalysis;
  canvas_width: number;
  style_bible_id: string;
  beats: WebtoonBeat[];
  panels: WebtoonPanel[];
  /** Reference assets used by at least one panel. */
  references: ReferenceAsset[];
  /** Location id → bible palette key, so the studio can compose new panels. */
  palettes?: Record<string, string>;
  /** Bible palette key → style anchor reference id. */
  style_anchors?: Record<string, string>;
  generated_at: string;
};

/** Layout entry: absolute vertical placement of a panel on the strip. */
export type PanelPlacement = {
  panel_id: string;
  top: number;
  height: number;
  gap_before: number;
  gap_after: number;
  background: PanelBackground;
};

export type WebtoonLayout = {
  width: number;
  total_height: number;
  placements: PanelPlacement[];
};
