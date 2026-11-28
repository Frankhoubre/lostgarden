import sharp from "sharp";
import { STUDIO_CAST } from "@/lib/webtoon/studio-assets";
import { bibleFor } from "@/lib/webtoon/style-bible";
import { fixLettering } from "@/lib/webtoon/lettering";
import { panelsFromIntents, type NextPanelIntent, type NextText } from "@/lib/webtoon/continue";
import {
  bestFrameFor,
  coveredUntil,
  dropRepeatedLines, dropRepeats, panelBudget, SECONDS_PER_PANEL, trimToBudget,
  ensureSoundEffects,
  entityAssets,
  entitySheets,
  entitySlug,
  eventGaps,
  inHelmetEvent,
  eventsBrief,
  eventsOf,
  momentsOf,
  normalizeNotes,
  type Entity,
  type FrameNote,
  type Moment,
  type StoryEvent,
} from "@/lib/webtoon/continuity";
import { recordCostLater } from "@/lib/webtoon/cost-server";
import { completeJson, type UserPart } from "@/lib/webtoon/providers/gateway-text";
import { libraryCharacters, libraryLocations, libraryObjects, libraryWith } from "@/lib/webtoon/references";
import { getProjectContext, imageAsDataUrl } from "@/lib/webtoon/project-server";
import { guideBrief, paceOfKind, sequenceAt, type FilmGuide } from "@/lib/webtoon/film-guide";
import { verifyStudioRequest } from "@/lib/webtoon/studio-server";
import type { LibraryOverlay, ReferenceAsset, WebtoonPanel, WebtoonScript } from "@/lib/webtoon/types";

/**
 * POST /api/webtoon/<slug>/continue
 * Body: { count: number, panels: WebtoonPanel[], library?: LibraryOverlay, pace?, until_seconds? }
 * Writes one batch of panels per call (at most `BATCH`); `remaining` says
 * how many of `count` are still to write, and the caller calls again with
 * the panels it now has (and the library, with the sheets it drew).
 *
 * The pipeline of one batch:
 * 1. the continuity supervisor reads the next frames of the film one by one
 *    (place, who, helmet, posture, what is in the hands, what else is there
 *    and how big, what moves, what is heard), a focused check reads the
 *    helmet, and the helmet track is computed and imposed;
 * 2. the frames are merged into moments, the moments into events (a helmet
 *    knocked off, an object opened and thrown, a fall, a blow, a machine
 *    that appears and rises, a run), and the window is cut where the batch
 *    has enough panels to tell them;
 * 3. the entities of the window (objects, creatures, machines) are resolved
 *    against the library; the ones with no sheet are returned as sheets to
 *    draw (`new_assets`), so they stay the same panel after panel;
 * 4. the writer gets the moments, the events with their required beats,
 *    the entity ids, the screenplay and the frames, and answers with panel
 *    intents; the coverage and invention checks run together, then one fix
 *    call adds the missing beats and rewrites the contradictions;
 * 5. the engine composes the panels, forces the helmet state, attaches the
 *    frame where each object or creature is seen best, writes the scale of
 *    a colossal thing into the prompt and letters the sounds the writer
 *    forgot (an impact without its BAM reads as a pose).
 * No image is made here.
 */

export const maxDuration = 300;

type RouteContext = { params: Promise<{ slug: string }> };

const MAX_COUNT = 30;
/** Frames read per batch. A wider window made one call of the writer too long for the platform. */
const MAX_FRAMES = 20;
/** Frames per call of the supervisor: several small calls in parallel read faster than one long one. */
const NOTES_CHUNK = 7;
/** Panels asked per model call: a longer answer gets cut by the gateway. */
const BATCH = 8;
/** The batch grows to this when the events of the window need more panels than asked. */
const BATCH_MAX = 11;
/** Frames are one second apart; these are frames per panel by pace (about 2 s, 4 s and 6 s of film per panel). */
const FRAMES_PER_PANEL = { action: 2, normal: 4, calm: 6 } as const;

type CostMeter = { usd: number };

/**
 * First pass: read every frame of the window, one by one, and write down
 * what is literally visible with the screenplay line it matches. The writer
 * then plans from these notes, so the state of the characters, the objects
 * in their hands and the size of what stands next to them are read from
 * the image and not guessed.
 */
async function analyzeFrames(input: {
  script: WebtoonScript;
  /** Lost Garden carries rules of its own: the helmet of Lanterne, the places and objects of the series. */
  lostGarden: boolean;
  screenplay: string;
  frames: { seconds: number; label: string; src: string }[];
  characters: string[];
  objects: string[];
  meter: CostMeter;
}): Promise<FrameNote[]> {
  const system = [
    `You are the continuity supervisor of "${input.script.series}", episode ${input.script.episode}, ${input.lostGarden ? "an original anime" : "an animated film"} being adapted into a webtoon. You receive frames of the finished episode taken every second, each labelled with its timecode, and the screenplay when there is one. The film and the screenplay match, but the film shows gestures the screenplay does not spell out: the frames win for what is visible.`,
    `Characters of the series: ${input.characters.join(" | ")}.`,
    input.objects.length ? `Objects of the series already on file: ${input.objects.join(" | ")}. Use these names only for an object the frame clearly shows; never write one because it would make sense in the story.` : "",
    input.lostGarden
      ? "For EACH frame, in order, write what is literally visible, without interpretation: `place` (the location: underground blue forest, altar sanctuary, white lily field, or a short description), `characters` (ids of the characters visible, empty if nobody), `helmet` (for Lanterne: \"on his head\", \"on the ground\", \"in his hands\", \"not visible\"; for other characters, ignore), `posture` (standing, walking, running, kneeling, collapsed face down, lying on his back, climbing, sitting, falling), `action` (what the frame shows happening), `in_hands` (what a hand actually holds, described by its real shape, material and colour as seen, and what the hand does with it: takes it out, opens it, holds it up, throws it; an arm swept out wide with the object gone from the hand right after is a throw; \"nothing\" when the hands are empty), `others_visible` (anything else in the frame that matters: a creature, a machine, a branch, a claw, an eye; named the same way from frame to frame), `scale` (when a creature, a machine or a structure is visible with a character: its size compared to him, in words, e.g. \"the machine's body alone is ten times his height; one claw is as big as he is\"; empty otherwise), `motion` (what moves and how: nothing moves; slow; fast; violent; and what exactly: \"the machine lifts its body on its legs, debris falls\"), `sound` (what would be heard at this instant: silence; a metallic clang; footsteps on moss; a deep mechanical roar; roots cracking; electricity crackling), `title_card` (the exact text when the frame is a title or logo card on a plain background, else null)."
      : "For EACH frame, in order, write what is literally visible, without interpretation: `place` (the location, named with the same words every time it comes back: \"dark forest\", \"castle hall\", or a short description), `characters` (ids of the characters of the series visible, or a short description of anyone else, empty if nobody), `helmet` (leave empty), `posture` (standing, walking, running, kneeling, lying, climbing, sitting, falling), `action` (what the frame shows happening), `in_hands` (what a hand actually holds, described by its real shape, material and colour as seen, and what the hand does with it: takes it out, opens it, holds it up, throws it; \"nothing\" when the hands are empty), `others_visible` (anything else in the frame that matters: a creature, a machine, a vehicle, an important object; named the same way from frame to frame), `scale` (when a creature, a machine or a structure is visible with a character: its size compared to him, in words; empty otherwise), `motion` (what moves and how: nothing moves; slow; fast; violent; and what exactly), `sound` (what would be heard at this instant), `title_card` (the exact text when the frame is a title or logo card on a plain background, else null).",
    input.lostGarden
      ? "Objects, strict. Never name an object you do not clearly see; never guess a paper, a letter, a note, a map or a book: this series has none in this episode. The small pale rectangular plate on Lanterne's chest is a metal plate of his armour, riveted on, not a paper. A round silver disc on a thin chain, that opens like a watch, is his pendant. When a hand covers the chest, write \"a hand pressed on the chest plate\", not an object. If you are not sure what is held, describe only its shape and colour and add \"(unclear)\"."
      : "Objects, strict. Never name an object you do not clearly see. When a hand covers something, say so, not an object. If you are not sure what is held, describe only its shape and colour and add \"(unclear)\".",
    input.lostGarden ? "Be exact about the helmet and the posture: these decide how the character is drawn in the panels. Look above the cream scarf: a pale lantern-shaped helmet with two dark oval holes means \"on his head\"; a dark round opening with nothing above the scarf means the helmet is off (then say where it is: on the ground, in his hands, or not visible). A frame that shows only the armour from behind with an arm reaching out and nothing above the shoulders is headless. Consistency check before answering: from the first frame where the helmet is off until the frame where both his hands hold it up to his neck (he puts it back), every frame with Lanterne is headless; re-examine any frame in between that you were about to mark \"on his head\". If a frame is black or shows only text, say so." : "",
    "Two more fields, for every frame. `changed`: what changed since the frame just before it in this list, in a few words: something that appeared or left, grew or formed (a root rising into a bridge), rose, opened, broke, was hit or struck (a mallet on a gong), fell, landed; two creatures fighting; empty for the first frame or when nothing changed. `subtitle`: the subtitle burned into the frame, usually white text at the bottom, copied word for word in its language; empty when there is none. A subtitle is the line actually spoken at that second: never skip one.",
    "Be exact about size and movement: a colossal thing must be written as colossal with a comparison to the character, every frame it is visible; a thing that rises, unfolds, leans, strikes or runs must have that movement in `motion` and its sound in `sound`, because the panels will be still images and the reader must see the movement and hear the sound.",
    `Continuity facts of the series: ${input.script.source.continuity.join(" ")}`,
    'Answer with JSON only: {"frames": [ {seconds, place, characters, helmet, posture, action, in_hands, others_visible, scale, motion, sound, changed, subtitle, title_card} ]}, one entry per frame, in the order given. Escape double quotes inside strings.',
  ]
    .filter(Boolean)
    .join("\n\n");
  const frameParts: UserPart[][] = await Promise.all(
    input.frames.map(async (frame): Promise<UserPart[]> => [
      { type: "text", text: `Frame at ${frame.label} (${frame.seconds} s)` },
      { type: "image_url", image_url: { url: await imageAsDataUrl(frame.src) } },
    ]),
  );
  const user: UserPart[] = [
    // The screenplay goes to the writer only: three readers each sent the whole of it cost more than the reading itself.
    { type: "text", text: `Frames, in order:` },
    ...frameParts.flat(),
    { type: "text", text: `Describe each of the ${input.frames.length} frames now, as JSON.` },
  ];
  const result = await completeJson<{ frames?: unknown[] }>({ system, user, maxTokens: 16000, reasoning: "none", onCost: (usd) => { input.meter.usd += usd; } });
  return normalizeNotes(result.frames ?? []);
}

/**
 * The window read by the supervisor, in parallel chunks. One call carrying
 * twenty frames and their twenty answers ran past the five minutes a
 * function is given, and the batch came back empty, which left a hole in
 * the middle of the strip; three short calls answer in the time one long
 * one took.
 */
async function analyzeWindow(input: Parameters<typeof analyzeFrames>[0]): Promise<FrameNote[]> {
  const chunks: (typeof input.frames)[] = [];
  for (let i = 0; i < input.frames.length; i += NOTES_CHUNK) chunks.push(input.frames.slice(i, i + NOTES_CHUNK));
  // A chunk that fails or comes back empty is read once more: left empty, its seconds were declared covered without ever being read.
  const read = async (frames: typeof input.frames) => {
    const first = await analyzeFrames({ ...input, frames }).catch(() => [] as FrameNote[]);
    return first.length ? first : analyzeFrames({ ...input, frames }).catch(() => [] as FrameNote[]);
  };
  const notes = await Promise.all(chunks.map(read));
  return notes.flat().sort((a, b) => Number(a.seconds) - Number(b.seconds));
}

/**
 * One focused question per frame, in parallel: is the helmet on his head?
 * A single image and a yes/no question read far better than a sheet of
 * sixteen, and the answer overrides the supervisor's `helmet` note.
 */
/** Two frames the checker compares against: the helmet on (1:25) and the hollow neck (2:25). */
const HELMET_EXAMPLES = { on: "/webtoon/ep1-opening/film/01m25s.jpg", off: "/webtoon/ep1-opening/film/02m25s.jpg" };

async function helmetChecks(frames: { seconds: number; src: string }[], meter: CostMeter): Promise<Map<number, "on" | "off" | "absent">> {
  const [exampleOn, exampleOff] = await Promise.all([imageAsDataUrl(HELMET_EXAMPLES.on), imageAsDataUrl(HELMET_EXAMPLES.off)]);
  const results = await Promise.all(
    frames.map(async (frame) => {
      try {
        const answer = await completeJson<{ lanterne_visible?: boolean; helmet_on_head?: boolean; helmet_elsewhere?: string }>({
          system:
            'You check one frame of an anime. Lanterne is a hollow suit of armour with a cream scarf around the neck. Image A shows him WITH his head: a pale cylindrical lantern-shaped helmet with two dark oval holes sits above the scarf. Image B shows him WITHOUT his head: above the scarf there is only a dark round opening into the empty armour, nothing else; the helmet may lie on the ground beside him. Compare the third image to A and B. Answer with JSON only: {"lanterne_visible": true|false, "helmet_on_head": true|false, "helmet_elsewhere": "on the ground" | "in his hands" | "not visible"}. helmet_on_head is true only when the pale helmet with its eye holes sits above the scarf as in A. A dark opening above the scarf as in B, or shoulders with nothing above them, means false.',
          user: [
            { type: "text", text: "Image A, helmet ON his head:" },
            { type: "image_url", image_url: { url: exampleOn } },
            { type: "text", text: "Image B, WITHOUT his head, the neck open and empty:" },
            { type: "image_url", image_url: { url: exampleOff } },
            { type: "text", text: "The frame to check: is the helmet on his head here, as in A, or is the neck open as in B?" },
            { type: "image_url", image_url: { url: await imageAsDataUrl(frame.src) } },
          ],
          maxTokens: 200,
          reasoning: "none",
          temperature: 0,
          onCost: (usd) => { meter.usd += usd; },
        });
        // This check compares the frame to two examples at temperature zero and reads the helmet
        // better than the supervisor, which described a headless knight as "on his head" three
        // frames in a row: when Lanterne is visible, its answer decides.
        const state: "on" | "off" | "absent" = !answer.lanterne_visible ? "absent" : answer.helmet_on_head ? "on" : "off";
        return [frame.seconds, state] as const;
      } catch {
        return [frame.seconds, "absent"] as const;
      }
    }),
  );
  const map = new Map<number, "on" | "off" | "absent">();
  for (const [seconds, state] of results) map.set(seconds, state);
  return map;
}

/**
 * The entities of the window: every object, creature, machine or character
 * the notes mention, resolved to the library (same id) or declared new with
 * a design lock read from the frames. Terrain (branches, roots, mushrooms,
 * mist) is not an entity. New entities become sheets the studio draws.
 */
async function resolveEntities(input: { notes: FrameNote[]; library: ReferenceAsset[]; frames: { seconds: number; src: string }[]; meter: CostMeter; cast?: { id: string; name: string; kind: string; looks: string }[] }): Promise<Entity[]> {
  const mentions = input.notes
    .map((n) => ({ seconds: Number(n.seconds), characters: n.characters ?? [], in_hands: n.in_hands ?? "", others: n.others_visible ?? "", scale: n.scale ?? "" }))
    .filter((m) => m.characters.length || (m.in_hands && !/^\s*(nothing|none|empty)/i.test(m.in_hands)) || m.others.trim());
  if (!mentions.length) return [];
  const known = [
    ...input.library.filter((a) => a.kind === "character" && a.subject).map((a) => ({ id: a.subject as string, kind: "character" as const, name: a.name.split(",")[0], must_keep: a.must_keep.slice(0, 160) })),
    ...input.library.filter((a) => a.kind === "object").map((a) => ({ id: a.id.replace(/^obj\./, ""), kind: "object" as const, name: a.name.split(",")[0], must_keep: a.must_keep.slice(0, 160) })),
  ].filter((k, i, all) => all.findIndex((x) => x.id === k.id && x.kind === k.kind) === i);
  // The clearest frames of the window, so the design lock of a new entity is read from the image and not from the notes alone.
  const sample = input.frames.filter((_, i) => i % 3 === 0).slice(0, 8);
  const frameParts: UserPart[][] = await Promise.all(
    sample.map(async (frame): Promise<UserPart[]> => [
      { type: "text", text: `Frame at ${frame.seconds} s` },
      { type: "image_url", image_url: { url: await imageAsDataUrl(frame.src) } },
    ]),
  );
  try {
    const answer = await completeJson<{ entities?: { ref?: string | null; cast?: string | null; kind?: string; name?: string; must_keep?: string; seconds?: number[]; best_seconds?: number[]; scale?: string; creature?: boolean }[] }>({
      system: [
        "You keep the registry of everything that appears in a film being adapted into a webtoon, so that each thing is drawn the same way in every panel. You get the continuity notes of a window of frames (who is visible, what is in the hands, what else is there, how big), some of the frames, and the library of things that already have a design sheet.",
        "One entity per being, never one per part: a face, a hand, an eye, a limb, a root or a branch that belongs to a being seen elsewhere in the notes is that being (use its id). A tree, a rock, a statue or any scenery with a face, eyes or hands, or that moves, speaks or acts, IS a character (kind `character`, creature true), whole: body, face and hands in one design lock. When the recent panels already name a being, reuse their id.",
        "List every ENTITY of the window: a character, a creature, a machine, or an object that is held, used, thrown or that the story follows. Not an entity: terrain and scenery (a branch, a root, a mushroom, mist, trunks, stones, flowers, light), body parts, clothing that belongs to a character, a helmet or a hat while it is worn (a helmet lying alone on the ground IS an object entity), the furniture and tableware of a place (mugs, glasses, bottles, chairs, a strap), and a weapon or a key that belongs to a character (it is drawn with the character's sheet).",
        "A limb, a claw, an arm or a tentacle belongs to the creature present in this window (the one fighting or seen nearby in the notes), never to a creature of an earlier scene unless the frames show that creature itself: in the last fight, the arms that reach for the knights are the machine's.",
        "A silhouette, a small or distant figure, a figure seen from too far or too dark to be designed is NOT a new entity: it is the library character or cast member it most likely is (a small armoured figure falling is Lanterne or Serrure, a claw reaching in during the machine's attack is the machine); set `ref` to it, or leave it out when you cannot tell. Only a being with a clear, distinct design of its own becomes a new entity.",
        "For each entity: `ref` is the id of the library entry when it is the same thing (the library ids are given; match on meaning: \"a silver pendant on a chain\" is the library's pendant), else null. `kind` is `character` for anything alive or any creature, monster or machine, `object` for a thing. `name` is short in English. `must_keep` is a precise DESIGN LOCK in English written from the frames: overall shape, proportions, materials, colours, distinctive parts, how it opens or moves, and for a creature or machine its size compared to Lanterne. `seconds` lists every second where it is visible; `best_seconds` the two or three seconds where it is seen best (largest, clearest, its whole shape). `scale` is its size compared to Lanterne, in words, for a creature, machine or structure. `creature` is true for a creature, monster or machine.",
        input.cast?.length
          ? "CAST: the named characters and objects of the series, some without a design sheet yet. When an entity with no library entry is one of them (match on the design: a keyhole-shaped helmet is Serrure's), set `cast` to its id and `name` to its cast name; else `cast` is null."
          : "",
        'Answer with JSON only: {"entities": [ {ref, cast, kind, name, must_keep, seconds, best_seconds, scale, creature} ]}. Escape double quotes inside strings.',
      ]
        .filter(Boolean)
        .join("\n\n"),
      user: [
        { type: "text", text: `LIBRARY (id, kind, name, design lock):\n${JSON.stringify(known, null, 1)}` },
        ...(input.cast?.length ? [{ type: "text" as const, text: `CAST (id, kind, name, design):\n${JSON.stringify(input.cast, null, 1)}` }] : []),
        { type: "text", text: `NOTES of the window:\n${JSON.stringify(mentions, null, 1)}` },
        { type: "text", text: "Some frames of the window:" },
        ...frameParts.flat(),
        { type: "text", text: "List the entities now, as JSON." },
      ],
      maxTokens: 6000,
      reasoning: "none",
      temperature: 0,
      onCost: (usd) => { input.meter.usd += usd; },
    });
    const entities: Entity[] = [];
    for (const raw of answer.entities ?? []) {
      if (!raw || typeof raw.name !== "string" || !raw.name.trim()) continue;
      const kind: Entity["kind"] = raw.kind === "object" ? "object" : "character";
      const ref = typeof raw.ref === "string" ? raw.ref.trim().toLowerCase().replace(/^(obj|char)\./, "").replace(/\.webtoon$/, "") : "";
      const match = ref ? known.find((k) => k.id === ref && k.kind === kind) ?? known.find((k) => k.id === ref) : undefined;
      const castId = typeof raw.cast === "string" ? raw.cast.trim().toLowerCase() : "";
      // The library wins over the cast: the cast's "Médaillon de la Graine" is the library's pendant.
      const aliased = CAST_ALIASES[castId] ? known.find((k) => k.id === CAST_ALIASES[castId]) : undefined;
      const cast = castId && !aliased ? input.cast?.find((c) => c.id === castId) : undefined;
      // No match on a name alone: "blond-haired figure (Rose)" was Lanterne's cape, and a "purple rose" is not Rose.
      const library = match ?? aliased;
      const id = library?.id ?? (cast ? cast.id : entitySlug(raw.name));
      if (!id) continue;
      const seconds = (Array.isArray(raw.seconds) ? raw.seconds : []).map(Number).filter((s) => Number.isFinite(s));
      const best = (Array.isArray(raw.best_seconds) ? raw.best_seconds : []).map(Number).filter((s) => Number.isFinite(s));
      const entity: Entity = {
        id,
        kind: library?.kind ?? kind,
        name: library?.name ?? cast?.name ?? raw.name.trim(),
        must_keep: (typeof raw.must_keep === "string" && raw.must_keep.trim()) || match?.must_keep || raw.name.trim(),
        seconds,
        best_seconds: best.length ? best : seconds.slice(0, 2),
        // Only a creature, a machine or a structure carries a scale; a character's "human-sized" or "reference scale" is noise in a prompt.
        scale:
          (raw.creature === true || (match && input.library.some((a) => (a.subject === match.id || a.id === `obj.${match.id}`) && a.tags.some((t) => /creature|machine|monster/i.test(t))))) &&
          !(match && input.library.some((a) => a.subject === match.id && !a.tags.some((t) => /creature|machine|monster/i.test(t)))) &&
          typeof raw.scale === "string" &&
          raw.scale.trim() &&
          !/^\s*(none|n\/a|-)\s*$|reference/i.test(raw.scale)
            ? raw.scale.trim()
            : undefined,
        has_sheet: entitySheets({ id, kind: match?.kind ?? kind }, input.library).some((a) => a.image),
        creature: raw.creature === true,
      };
      if (!entities.some((e) => e.id === entity.id && e.kind === entity.kind)) entities.push(entity);
    }
    return entities;
  } catch {
    return [];
  }
}

/**
 * Coverage and invention in one pass: which moments and which required event
 * beats no panel tells, and which panels show something the moments do not
 * contain. Both feed one fix call.
 */
async function reviewPanels(input: { moments: Moment[]; events: StoryEvent[]; intents: NextPanelIntent[]; meter: CostMeter }): Promise<{ missing: { seconds: number; moment: string }[]; invented: { index: number; problem: string }[] }> {
  if (!input.moments.length || !input.intents.length) return { missing: [], invented: [] };
  const momentsText = JSON.stringify(input.moments.map((m) => ({ from: m.from, to: m.to, characters: m.characters, helmet: String(m.helmet ?? "").slice(0, 3), posture: m.posture, in_hands: m.in_hands, action: m.action, others: m.others_visible, motion: m.motion, sound: m.sound, title_card: m.title_card })), null, 1);
  const [coverage, invention] = await Promise.all([
    completeJson<{ missing?: { seconds: number; moment: string }[] }>({
      system:
        'You check the coverage of a webtoon sequence. You get the moments of a film window (what is literally visible: place, posture, what is in the hands, what happens; consecutive identical frames already merged), the EVENTS that must be told with their required beats, and the panels written for that window. List what NO panel tells: a gesture, an object taken out, opened, held up or thrown, a creature appearing or leaving, a machine rising, a blow, a fall, a change of posture, a title card, and each required beat of an event that has no panel. A moment is covered when some panel clearly shows it, even from another angle. Ignore differences of framing. A still moment that spans several frames is covered by one panel: never ask for one panel per frame. Answer with JSON only: {"missing": [{"seconds": <frame seconds>, "moment": "<what the panels should show>"}]}, an empty list when everything is covered.',
      user: `MOMENTS:\n${momentsText}\n\nEVENTS AND REQUIRED BEATS:\n${eventsBrief(input.events) || "none"}\n\nPANELS:\n${JSON.stringify(input.intents.map((i) => ({ seconds: i.seconds, description: i.description, action: i.action, sfx: (i.sfx ?? []).map((s) => s.en) })), null, 1)}`,
      maxTokens: 4000,
      reasoning: "none",
      onCost: (usd) => { input.meter.usd += usd; },
    }).catch(() => ({ missing: [] })),
    completeJson<{ invented?: { index: number; problem: string }[] }>({
      system:
        'You check a webtoon sequence against the film. You get the moments of a film window (what is literally visible, consecutive identical frames merged) and the panels written for it, numbered by index. List the panels that show something the moments at their seconds do NOT contain: a different posture (walking when he kneels), a gesture that is not there (raising the helmet, throwing, striking), an object that is not in the hands or a different object (a paper where the notes say a pendant), a character who is not visible, a place that changes. A closer or wider framing of the same thing, a reaction, a detail of the surroundings, a beat of an event told from the nearest frame are fine. Answer with JSON only: {"invented": [{"index": <panel index>, "problem": "<what contradicts the moment, and what the moment shows instead>"}]}, an empty list when all is consistent.',
      user: `MOMENTS:\n${momentsText}\n\nPANELS:\n${JSON.stringify(input.intents.map((i, index) => ({ index, seconds: i.seconds, description: i.description, action: i.action, objects: i.objects })), null, 1)}`,
      maxTokens: 4000,
      reasoning: "none",
      temperature: 0,
      onCost: (usd) => { input.meter.usd += usd; },
    }).catch(() => ({ invented: [] })),
  ]);
  const missing = [...(coverage.missing ?? []).filter((m) => m && Number.isFinite(Number(m.seconds)) && typeof m.moment === "string"), ...eventGaps(input.events, input.intents)].slice(0, 10);
  const invented = (invention.invented ?? []).filter((m) => m && Number.isInteger(Number(m.index)) && typeof m.problem === "string").slice(0, 8);
  return { missing, invented };
}

/** True when the text says the helmet is off (headless), false when it says it is on, null when it says nothing. */
function helmetFromText(text: string): boolean | null {
  if (/headless|without (his )?helmet|helmet (is )?(off|on the ground|lying|in his hands|beside him)|no head|empty neck|open neck|hollow neck/i.test(text)) return true;
  if (/helmet (is |now |back )*on( his head)?|puts? (the |his )?helmet back|helmet restored|helmet secured/i.test(text)) return false;
  return null;
}

/** The helmet state per second of the window: "off" (headless) or "on". */
function helmetTrack(notes: FrameNote[], previous: WebtoonPanel[]): Map<number, "off" | "on"> {
  let off = false;
  for (let i = previous.length - 1; i >= 0; i -= 1) {
    const read = helmetFromText(`${previous[i].description} ${previous[i].purpose}`);
    if (read !== null) {
      off = read;
      break;
    }
  }
  const sorted = [...notes].sort((a, b) => Number(a.seconds) - Number(b.seconds));
  const readings = sorted.map((n) => {
    const h = (n.helmet ?? "").toLowerCase();
    if (!(n.characters ?? []).includes("lanterne")) return "absent" as const;
    // A helmet in his hands is not on his head, whatever the supervisor wrote about the head:
    // kneeling with the helmet held against him read as "on his head" and made the state flap.
    if (/helmet/i.test(n.in_hands ?? "")) return "off" as const;
    if (h.includes("ground") || h.includes("in his hands") || h.includes("headless")) return "off" as const;
    if (h.includes("on his head")) return "on" as const;
    return "unknown" as const;
  });
  const track = new Map<number, "off" | "on">();
  for (let i = 0; i < sorted.length; i += 1) {
    const r = readings[i];
    if (r === "off") {
      // Symmetric: after "on", the helmet only comes off through a visible event (knocked off,
      // falls, rolls, taken off) or three consecutive readings; a head cut by the frame reads "off" wrongly.
      const text = `${sorted[i].action ?? ""} ${sorted[i].in_hands ?? ""} ${sorted[i].others_visible ?? ""} ${sorted[i].motion ?? ""}`;
      const comesOff = /helmet/i.test(text) && /(knock|fall|falls|falling|roll|rolls|drop|drops|slip|slips|comes off|flies|take|takes|taking|remove|removes|pull)/i.test(text);
      const following = readings.slice(i + 1).filter((x) => x !== "absent" && x !== "unknown").slice(0, 2);
      const stableOff = following.length === 2 && following.every((x) => x === "off");
      if (off || comesOff || stableOff) off = true;
    } else if (r === "on") {
      // The helmet goes back on through a visible gesture (both hands placing it), or when three
      // consecutive readings of Lanterne say "on": one or two isolated "on" after "off" are misreads.
      const text = `${sorted[i].action ?? ""} ${sorted[i].in_hands ?? ""} ${sorted[i].posture ?? ""} ${sorted[i].motion ?? ""}`;
      const putsBack = /helmet/i.test(text) && /(put|puts|putting|place|places|placing|set|sets|setting|lift|lifts|lifting|rais|lower|lowers|lowering|slide|slides|press|presses).*(on|onto|over|back|head|neck|shoulders)|helmet (is )?back on|back on his head/i.test(text);
      // Coming back on happens once in the episode, through a gesture the film shows: five readings
      // in a row, or the gesture itself. Three were enough for a misread stretch to put his head back.
      const following = readings.slice(i + 1).filter((x) => x !== "absent" && x !== "unknown").slice(0, 5);
      const stable = following.length === 5 && following.every((x) => x === "on");
      if (!off || putsBack || stable) off = false;
    }
    track.set(Number(sorted[i].seconds), off ? "off" : "on");
  }
  return track;
}

function nearestSecond(track: Map<number, "off" | "on">, seconds: number): number {
  let best = Number.NaN;
  for (const key of track.keys()) if (Number.isNaN(best) || Math.abs(key - seconds) < Math.abs(best - seconds)) best = key;
  return best;
}

/**
 * Where to cut the window so the batch can tell it: one panel per moment,
 * plus the extra panels each event needs. The last moment kept is where the
 * next call resumes, so no second of film is skipped or rushed.
 */
function cutWindow(moments: Moment[], events: StoryEvent[], budget: number, pace: keyof typeof SECONDS_PER_PANEL): { end: number; needed: number } {
  let needed = 0;
  let end = moments.length ? moments[0].to : 0;
  for (const moment of moments) {
    // A moment costs its length at the pace, not a whole panel: in a shot/reverse shot conversation every
    // cut is a moment, and one panel each made the tavern advance four seconds per call.
    const cost = Math.max(0.35, moment.frames / SECONDS_PER_PANEL[pace]) + events.filter((e) => e.to >= moment.from && e.to <= moment.to).reduce((sum, e) => sum + Math.max(0, e.min_panels - 1), 0);
    // Never cut inside an event: a blow told without its consequence is what the reader cannot follow.
    const straddles = events.some((e) => e.from <= end && e.to > end);
    if (needed && needed + cost > budget && !straddles) break;
    needed += cost;
    end = moment.to;
  }
  return { end, needed: Math.max(1, Math.round(needed)) };
}

/** The library locations with the words the supervisor would use for them: id, name, the start of the design lock. */
function libraryLocationWords(library: ReferenceAsset[]): { id: string; words: string[] }[] {
  return library
    .filter((a) => a.kind === "location" && a.id.startsWith("loc."))
    .map((a) => ({
      id: a.id.replace(/^loc\./, "").replace(/\.[a-z0-9-]+$/, ""),
      // The id and the name only: the design lock's "underground", "stone" would match any place.
      words: [...new Set(plain(`${a.id.replace(/^loc\./, "").replace(/[-.]/g, " ")} ${a.name.split("(")[0]}`).split(" ").filter((w) => w.length > 3 && !/^(with|from|that|this|very|dark|blue|white|great|large|huge|small|vast|deep|into|under|over|near|webtoon|sheet|film|place|location|source|frame|above)$/.test(w)))],
    }));
}

/**
 * The cast of the series that this episode's screenplay names: a figure in the last fight was taken
 * for the Décrocheur, who is not in episode 1 (it was Lanterne, panels 600 and 601).
 */
function castOfEpisode(screenplay: string): typeof STUDIO_CAST {
  const text = plain(screenplay);
  return STUDIO_CAST.filter((c) => {
    const name = plain(c.name).replace(/^(le|la|les|l) /, "");
    return name.length > 2 && text.includes(name);
  });
}

/** Cast ids that are already in the library under another id. */
const CAST_ALIASES: Record<string, string> = { "medaillon-de-la-graine": "pendant", lanterne: "lanterne" };

/**
 * True when a frame has no colour: not one pixel in a thousand is coloured, and it is not a black frame.
 * On Lost Garden it finds the memory of the oath (8:52 to 9:01) and nothing else: the white lily field
 * of the opening keeps the pink of the girl's hair, a fade to black is too dark to count.
 */
async function isMonochrome(src: string): Promise<boolean> {
  try {
    const url = await imageAsDataUrl(src);
    const bytes = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    const { data, info } = await sharp(bytes).resize(96, 54, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const pixels = data.length / info.channels;
    let coloured = 0;
    let light = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const max = Math.max(data[i], data[i + 1], data[i + 2]);
      const min = Math.min(data[i], data[i + 1], data[i + 2]);
      if (max > 40 && (max - min) / max > 0.2) coloured += 1;
      light += max;
    }
    return coloured / pixels < 0.001 && light / pixels > 30;
  } catch {
    return false;
  }
}

/** The words that name a thing: its id and the longer words of its name ("silver pendant" → silver, pendant). */
function keywordsOf(id: string, name: string): string[] {
  return [...new Set([...id.split(/[-_.]/), ...name.toLowerCase().split(/[^a-zà-ÿ]+/)].filter((w) => w.length > 3 && !/^(with|from|that|this|film|sheet|webtoon|model)$/.test(w)))];
}

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

/**
 * Checks against the notes that need no model. An object a panel shows but
 * no note shows within two seconds is an invention (a pendant looked at in a
 * shot where the hands are empty); a subtitle no panel letters is a missing
 * line. Both go to the same fix call as the reviewer's findings.
 */
function filmChecks(input: {
  intents: NextPanelIntent[];
  notes: FrameNote[];
  objects: { id: string; name: string }[];
  earlier?: string[];
  /** Creatures and characters found by the entity resolver, with the seconds they are seen. */
  entities?: { id: string; seconds: number[] }[];
  /** Library locations with the words that describe them. */
  locations?: { id: string; words: string[] }[];
}): { missing: { seconds: number; moment: string }[]; invented: { index: number; problem: string }[] } {
  const invented: { index: number; problem: string }[] = [];
  // Who is in the film around a second: the supervisor's cast of the frames, and the entities seen then.
  // Rose in the middle of the last fight (555, 557), the rabbit sleeping by the machine (537, 538),
  // knights from nowhere (551, 552): a character the frames do not show is not in the panel.
  const castAround = (seconds: number) => {
    const near = input.notes.filter((n) => Math.abs(Number(n.seconds) - seconds) <= 3);
    const ids = new Set(near.flatMap((n) => (n.characters ?? []).map((c) => String(c).toLowerCase())));
    for (const e of input.entities ?? []) if (e.seconds.some((s) => Math.abs(s - seconds) <= 3)) ids.add(e.id);
    return { ids, known: near.length > 0 };
  };
  const placeAround = (seconds: number) =>
    plain(
      input.notes
        .filter((n) => Math.abs(Number(n.seconds) - seconds) <= 2)
        .map((n) => n.place ?? "")
        .join(" "),
    );
  const noteText = (seconds: number) =>
    input.notes
      .filter((n) => Math.abs(Number(n.seconds) - seconds) <= 2)
      .map((n) => `${n.in_hands ?? ""} ${n.others_visible ?? ""} ${n.action ?? ""} ${n.changed ?? ""}`)
      .join(" ")
      .toLowerCase();
  input.intents.forEach((intent, index) => {
    const around = noteText(Number(intent.seconds));
    const text = `${intent.description} ${intent.action ?? ""}`.toLowerCase();
    const kept: string[] = [];
    for (const id of intent.objects ?? []) {
      const object = input.objects.find((o) => o.id === id.replace(/^obj\./, ""));
      const words = keywordsOf(id, object?.name ?? id);
      if (words.some((w) => around.includes(w))) kept.push(id);
      else if (words.some((w) => text.includes(w))) invented.push({ index, problem: `shows ${object?.name ?? id}, but no frame shows it around ${intent.seconds} s; draw what the frames show instead (hands: ${around.slice(0, 160) || "empty"})` });
    }
    intent.objects = kept;
    const cast = castAround(Number(intent.seconds));
    if (cast.known && intent.characters?.length) {
      const absent = intent.characters.filter((c) => !cast.ids.has(c.toLowerCase()));
      if (absent.length) {
        intent.characters = intent.characters.filter((c) => cast.ids.has(c.toLowerCase()));
        invented.push({ index, problem: `puts ${absent.join(", ")} in the panel, but no frame shows ${absent.length > 1 ? "them" : "it"} around ${intent.seconds} s (the frames show: ${[...cast.ids].join(", ") || "nobody"}); draw only who is there` });
      }
    }
    // A library location whose words the frames do not use is another place: its sheet would paint the wrong
    // one (the altar where Lanterne slept, during the fall between the giant spikes: 529, 532).
    const location = input.locations?.find((l) => l.id === intent.location);
    const place = placeAround(Number(intent.seconds));
    if (location && place && !location.words.some((w) => place.includes(w))) {
      const fresh = place.split(" ").filter((w) => w.length > 3 && !/^(with|from|that|this|very|dark|blue|large|huge|small|vast|deep|into|under|over|near)$/.test(w)).slice(0, 3).join("-");
      if (fresh) intent.location = fresh;
    }
  });
  const missing: { seconds: number; moment: string }[] = [];
  const lettered = [...input.intents.flatMap((i) => (i.dialogue ?? []).flatMap((d) => [plain(d.en ?? ""), plain(d.fr ?? "")])), ...(input.earlier ?? []).map(plain)];
  const seen = new Set<string>();
  for (const note of [...input.notes].sort((a, b) => Number(a.seconds) - Number(b.seconds))) {
    const line = plain(note.subtitle ?? "");
    if (!line || seen.has(line)) continue;
    seen.add(line);
    const words = line.split(" ").filter((w) => w.length > 2);
    const found = lettered.some((l) => words.filter((w) => l.includes(w)).length >= Math.max(1, Math.ceil(words.length * 0.6)));
    if (!found) missing.push({ seconds: Number(note.seconds), moment: `the line "${note.subtitle}" is spoken at ${note.seconds} s (a subtitle of the film): a speech bubble with it, in the panel of that second, the speaker being who says it` });
  }
  return { missing, invented };
}

/**
 * The place of a panel follows the frames: a panel whose location differs
 * from the panels on both sides, at a second where the supervisor saw the
 * same place as its neighbours, takes their location (a forest panel in the
 * middle of a cavern sequence painted the wrong background).
 */
function smoothLocations(intents: NextPanelIntent[], notes: FrameNote[]): void {
  const placeAt = (seconds: number) => {
    const note = notes.reduce<FrameNote | null>((best, n) => (!best || Math.abs(Number(n.seconds) - seconds) < Math.abs(Number(best.seconds) - seconds) ? n : best), null);
    return plain(String(note?.place ?? "")).split(" ").slice(-2).join(" ");
  };
  for (let i = 1; i < intents.length - 1; i += 1) {
    const before = intents[i - 1].location;
    const after = intents[i + 1].location;
    const here = intents[i].location;
    if (!before || before !== after || here === before || intents[i].title_card) continue;
    if (placeAt(Number(intents[i].seconds)) === placeAt(Number(intents[i - 1].seconds))) intents[i].location = before;
  }
}

function writerSystem(input: { script: WebtoonScript; lostGarden: boolean; batch: number; characters: string[]; locations: string[]; objects: string[]; pace?: "calm" | "normal" | "action" }): string {
  const { script, lostGarden, batch, characters, locations, objects, pace = "normal" } = input;
  const canon = Object.entries(bibleFor(script.style_bible_id).canon ?? {});
  return [
    canon.length ? `CANON OF THE SERIES, always true whatever a frame seems to show: ${canon.map(([id, rules]) => `${id}: ${rules.join(" ")}`).join(" | ")}` : "",
    `You are the adaptation engine of "${script.series}", ${lostGarden ? "an original poetic dark fantasy anime by Frank Houbre" : "an animated film"}, being redrawn as a vertical Korean-style webtoon read on a phone. Episode ${script.episode}. You write the NEXT ${batch} panels of the strip, continuing exactly where it stops.`,
    "You receive: the last panels already made (for continuity), the MOMENTS of the next seconds of the film as noted by a continuity supervisor (frames taken every second, identical consecutive frames merged), the EVENTS of those seconds with the beats each must be told in, the ENTITIES visible (objects, creatures, machines, with the ids to use), the frames themselves, and the screenplay of the episode in French.",
    "Two sources, both authoritative, and they match: the film (the frames and the notes) and the screenplay. Method: first find the passage of the screenplay that corresponds to the frames. Then cover EVERY moment and EVERY event beat, in order, and only the seconds given: the window is cut so that your panels fit it; the last panel lands on the last moment, where the next call continues. Each panel gives the timecode of its frame in `seconds` and quotes the screenplay line it comes from in `screenplay_line`. Never skip a moment where something changes, never jump ahead, never invent an action that is in neither source.",
    "How many panels a moment gets. A moment is a stretch of film where the same thing is true (`from` to `to` in seconds, `frames` how many). ONE panel per moment, whatever its length: a character who walks for eight seconds is one panel, not eight. A second panel only when the moment lasts more than six seconds and deserves another angle (a wide one then a detail), or when its action changes inside it. The beats of an EVENT are the exception: each one is its own panel, always. Two panels of the same moment must never describe the same thing twice: if you cannot say what the second one adds, do not write it.",
    "Events are told in pieces, always. An impact, a fall, an object that drops or rolls, a blow on the ground, a hand that grabs, a machine that rises, a reveal: never one panel. The EVENTS block gives the beats: the cause (a detail of what is about to hit), the impact (an extreme close-up on the point of contact with ONE big sound effect, `sfx.size` 180 to 320, with a `rotate`), the consequence (the helmet rolling, the dirt thrown up, the object flying), the reaction (the character frozen, the body bent). Each beat is its own panel with fidelity `reframe` or `bridge`, drawing from the nearest frame for light and place. A reader must be able to say what happened from the pictures alone.",
    "Sound. Every impact, blow, fall, roar, crack and run carries sound effects in the lettering (`sfx`): one giant one on an impact, and in a run or a chase two or three smaller ones scattered across the panel (footsteps on moss, roots cracking, his own metal rattling, the roar behind) with different rotations. Also fill `sound` with what would be heard in the panel, in words, even when you letter nothing (\"silence\" when nothing). A panel of an action sequence without any sound effect is a mistake.",
    "Movement. A panel is a still image: say in `motion` how much moves (none, slow, fast, violent) and in `effects` what must be drawn to show it (speed lines, debris, dust, electric arcs, sparks). When a machine or a creature rises, unfolds, leans or strikes, the panel BEFORE shows it as it was, the panel of the movement shows the limbs mid-movement with debris falling and motion lines, the panel AFTER shows its new height against the character. Never describe a movement with a static standing pose.",
    "Scale. When something colossal is in the panel (a machine, a giant, a chasm), write its size against the character in `scale_note` (\"the machine: twenty times his height, one leg thicker than a trunk; the hero the size of one of its rivets\") and compose for it: the character tiny at the bottom, low angle, the thing overflowing the frame. The reveal of a colossal thing is the tallest panel of the sequence (`aspect_ratio` `9:16` or `panel_height` 2200 to 2600, full width), preceded by a fragment glimpsed first (a leg, a claw, an eye huge in the foreground, the character small behind) and followed by the reaction.",
    "Dialogue from the film, strict. The moments carry `subtitles`: the lines actually spoken, burned into the frames, with their seconds. Every subtitle line becomes ONE speech bubble, once, in the first panel of its seconds (a line held on screen across several frames or across a cut is still one bubble; a line already lettered in the last panels made is never lettered again; two short lines of the same speaker can share a panel): its text as written in `fr` when it is French (or `en` when it is English), translated into the other language, the `speaker` being the one who speaks (the character whose mouth moves, or the voice heard from off-frame with `style` off). Never drop a subtitle, never invent a line that is in neither the subtitles nor the screenplay.",
    "Black and white. A moment with `grade` \"black and white\" is a memory or a flashback: the film shows another time. Its panels show exactly what those frames show (often someone of the past, another place or the same place long ago, a figure that dissolves into another), never the present scene redrawn; say \"black and white memory\" in the description, name the place the frames show, and never add a colour. A present character appears in it only when the frame shows him.",
    "A being already revealed is not revealed again. After its reveal, a colossal being or a being that speaks is shown through the scene: in the frame behind Lanterne, in the panels of its lines, in his reactions. A panel of it alone (its face, a fragment, a wide view of it) without a line and without Lanterne comes at most once in four panels, even when the film cuts back to it often: the film can hold on a face, the strip cannot.",
    "Cast, strict. A panel's `characters` are ONLY those the notes list at its seconds (or the creatures of ENTITIES seen then). Never bring in a character of another scene because the story talks about it: Rose, the ghost rabbit, the Source or a knight of a memory are not in a fight they are not in. During a fight, a limb, a claw or an arm that reaches in belongs to the creature fighting at that moment, never to a creature of an earlier scene.",
    "Speech bubbles. `style` is `speech` for a line said by someone drawn in the panel (the lettering puts the bubble next to him and the tail on him), `shout` only for a shouted line, `off` ONLY for a voice whose speaker is not drawn in the panel (a square box without tail), `thought` for a thought. At most two bubbles in a panel. Never letter a line over a sound effect: a panel with a big sound effect carries no bubble, or the bubble goes in the next panel.",
    "Handled objects. An object in a hand or being handled (taken out, opened, looked at) is framed so it reads: a close-up or a medium close-up on the hands, never a wide shot where it shrinks to a dot. Its size against the hand and the body stays the size its sheet gives, from one panel to the next.",
    "Objects and creatures, strict. Every object in a hand and every creature or machine named in ENTITIES has a design sheet attached to the panel when you put its id in `objects` (objects) or in `characters` (creatures, machines): always do it, in every panel where it is visible, even partly. Draw what the notes say is there and nothing else: no paper, letter, note or map exists in this episode; the pale plate on Lanterne's chest is armour. An object taken out, opened, looked at, thrown gets its own panels, followed to the end.",
    lostGarden
      ? "Continuity of state, strict. The `helmet` field of the moments is computed from the whole sequence and is the truth: when it says OFF, Lanterne is headless in that panel, whatever the character sheet shows and even if the head is out of frame; never write \"helmet on\" or \"helmet back on\" for a moment marked OFF. Carry the state of each character from panel to panel and write it in every `description` and in `state`. Once the helmet is on the ground, Lanterne is drawn WITHOUT his helmet in every panel until the panel where he puts it back: a hollow suit of armour with the cream scarf around an open, empty neck, no head, nothing inside; the helmet lies where it fell and is shown or implied. The same for kneeling, holding an object, an injury, a torn cape: a state changes only when the film or the screenplay changes it. A note saying the helmet is \"not visible\" means the frame does not include the head, nothing more."
      : "Continuity of state, strict. Carry the state of each character from panel to panel and write it in every `description` and in `state`: an injury, a torn cloth, something held, kneeling, a light on or off. A state changes only when the film or the screenplay changes it; never invent a change of state.",
    "Not every panel shows a character. At a change of place or in a long silence, one of your panels can be an illustration with nobody in it: the place, the light, an object on the ground (the fallen helmet alone, the pendant where it landed). It takes the place of a panel, it is not one more.",
    `Title cards. When the film shows the title of the series or a logo, make a title card panel instead of an image: \`title_card\` set to the exact text ${lostGarden ? '(for this series: "LOST GARDEN")' : "(the words on the card, as they are written)"}, background black, transition fade_to_black, no description needed. Never ask the image model to draw text.`,
    "Rhythm of a webtoon: a wide establishing panel each time the place changes, close-ups on gestures, details on objects, an almost empty panel for a silence, a tall panel for a fall or a vertical space. Never lose the reader: when the place changes, the first panel there is an establishing view. Economy: the panel count is given and it is a ceiling; every panel must show something the previous one did not (a new action, a new line, a new place, a new threat). Two panels of the same instant (a wide one then a reframe) only for an event beat.",
    "Layout, like a real webtoon. Break the stack of full-width rectangles with `frame`: `width` in percent (40 to 100), `align` (left, center, right), `shape` (rect, rounded, slant, slant-reverse, wedge, wedge-reverse), `overlap` (px, the panel rides over the one above, 60 to 300), `tilt` (degrees, -6 to 6), `shadow`. A landscape or a reveal is full width (100, shape rect or wedge); a detail or a reaction is narrow (50 to 72) pushed left or right, often overlapping the big panel above by 100 to 200 px, rounded or slanted; two or three narrow panels in a row alternate sides like a zigzag; an impact gets slant edges and a small tilt; a quiet moment gets a centered rounded panel with margins; keep full width for at most half of the panels.",
    "Action and threat: make the reader feel it. When something threatens or attacks (a machine that wakes, a chase, a fall, a blow), tell each beat in one panel, choosing among: the threat rising in the background while the character does not see it yet; a detail of the threat huge in the foreground with the character tiny behind; the character turning, backing away, the first step of the run; extreme close-ups of the eye holes, the hands, the feet hitting the moss; the threat from below, low angle, dutch angle; the character from above, small; a wide shot of the two with the distance closing; the impact panel with a giant sound effect; then the breath after. Mini panels in rapid succession (`3:1` and `16:9`, 300 to 450 px, continuous or hard_cut, no gap) with one very tall panel for the peak. Diagonals, tilted horizon (`tilt` 3 to 6, shape slant), cape and limbs stretched by motion. Never a calm medium shot in the middle of a chase.",
    pace === "action"
      ? `THIS BATCH IS AN ACTION SEQUENCE: ${batch} panels for the few frames given, two or three per moment, dense, dynamic, sounds in every panel, no calm panel except the last breath.`
      : pace === "calm"
        ? "This batch is a calm sequence: one to two panels per moment, wide and quiet, silence between them."
        : "",
    "Scale of the panels. Vary them strongly and say it in `aspect_ratio` (and `panel_height` up to 2600 when you want it taller than the ratio gives): mini panels in quick succession for details and beats (`3:1` or `16:9`, 300 to 500 px), standard panels (`4:5`) for the action, very tall full-bleed panels (`9:16`, or `panel_height` 2200 to 2600) for what must feel immense. Use `focal_point` (percent) to say what must stay in frame when the panel crops the image.",
    lostGarden
      ? "Location, strict: look at each frame and name the place actually visible. The sheet of the location you name is attached to the prompt and its design is copied into the background, so a wrong location paints the wrong place. Use `altar-sanctuary` only when the altar or the rose window is visible; use `blue-forest` for the cavern forest of black trunks, roots and glowing mushrooms; use `white-lily-field` for the white memory; otherwise create a short new id in lower case with hyphens and describe the place in the panel description. Never copy the location of the previous panel without checking the frame."
      : "Location, strict: look at each frame and name the place actually visible. The sheet of the location you name is attached to the prompt and its design is copied into the background, so a wrong location paints the wrong place. Use the id of a location with a sheet only when the frame shows that place; otherwise create a short new id in lower case with hyphens and describe the place in the panel description. Never copy the location of the previous panel without checking the frame.",
    `Characters with a design sheet (use these exact ids in "characters"): ${characters.join(" | ")}. ${lostGarden ? "Lanterne never speaks, never stumbles, emits no light and has no face inside the helmet. Rose is a small calm child. " : ""}Other characters may be named in lower case and must then be described in the panel description.`,
    objects.length ? `Objects with a design sheet (use these ids in "objects", without prefix): ${objects.join(" | ")}.` : "",
    `Locations with a sheet (use the id in "location" when the scene is there, otherwise a short new id in lower case with hyphens, described in the panel): ${locations.join(" | ")}.`,
    `Continuity of the series: ${script.source.continuity.join(" ")}`,
    lostGarden ? "Page background: `white` for the white memory world, `black` for the underground; `abyss` only for a fall into the deep." : "Page background: `white` for a bright scene, `black` for a dark or night scene; `abyss` only for a fall into the deep.",
    "Shot types: extreme_wide, wide, full, medium, medium_close_up, close_up, extreme_close_up, detail, void. Angles: eye_level, low, high, top_down, dutch, over_the_shoulder, worm. Narrative roles: breath, establishing, character_intro, action, reaction, dialogue, detail, reveal, transition, tension, cliffhanger. Transitions (the space before the panel): continuous, cut, beat, breath, hard_cut, fall, fade_to_black, fade_to_white, time_skip.",
    "Lettering: dialogue from the subtitles of the moments (always), or when the screenplay has a line at that moment, written in English in `en` and in French in `fr`, spoken and short; `style` speech, whisper, thought, shout or off; `speaker` is the character's name. Captions are rare (narration, a place, a time). Sound effects (`sfx`, style soft, hard, rumble, impact for a blow or a heavy landing, metal for armour and blades, whoosh for a throw or a rush of air, crack for stone or ground breaking) as an English onomatopoeia in `en` and a French one in `fr`, with `size` (96 normal, 180 to 320 for an impact) and `rotate`. Anchors are percentages of the panel: `anchor: {x, y}`.",
    "Write `description` as one or two precise sentences of what the panel shows (subject, pose, framing, light, what is in the background, what is in the hands), `action` as the movement or its absence, `emotion` in a few words, `composition` as where the eye goes, `purpose` as why the panel exists. Each panel must be understandable on its own from the image and its sound effects. Never use an em dash.",
    `Answer with JSON only: {"panels": [ {seconds, screenplay_line, state, description, action, emotion, purpose, characters, objects, location, shot_type, camera_angle, composition, motion, effects, sound, scale_note, aspect_ratio, panel_height, bleed, focal_point: {x, y}, frame: {width, align, shape, overlap, tilt, shadow}, narrative_role, transition_type, fidelity, background, title_card, dialogue: [{speaker, style, en, fr, anchor}], caption: [{style, en, fr, anchor}], sfx: [{style, en, fr, anchor, size, rotate}]} ] } with exactly ${batch} panels (a title card counts as one). Escape every double quote inside a string value; no comments, no trailing commas.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}


const isUsable = (i: NextPanelIntent | undefined): i is NextPanelIntent => Boolean(i && ((typeof i.title_card === "string" && i.title_card.trim()) || (typeof i.description === "string" && i.description.trim())));

/**
 * The model sometimes answers a list field with a string ("characters": "lanterne")
 * or an object: every pass after it maps over the field and the whole batch failed
 * with "(e ?? []).map is not a function" (15:08 and 12:54 of episode 1). Lists are
 * made lists here, once, before anything reads them.
 */
function sanitizeIntent(intent: NextPanelIntent): NextPanelIntent {
  const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? value : value === undefined || value === null || value === "" ? [] : typeof value === "string" ? (value.split(/\s*,\s*/) as unknown as T[]) : [value as T]);
  // A text field answered as a list or a number ("location": ["forest"], "emotion": 3) made the
  // engine throw ".trim is not a function" and the whole paid batch was lost: every text is a string here.
  const str = (value: unknown): string => (typeof value === "string" ? value : Array.isArray(value) ? value.map((v) => (typeof v === "string" || typeof v === "number" ? String(v) : "")).filter(Boolean).join(", ") : typeof value === "number" ? String(value) : "");
  const optional = (value: unknown): string | undefined => (value === undefined || value === null ? undefined : str(value));
  const texts = (value: unknown) =>
    list<NextText>(value)
      .map((t) => (typeof t === "string" ? { en: t } : t))
      .filter((t) => t && typeof t === "object")
      .map((t) => ({ ...t, en: str(t.en), ...(t.fr === undefined || t.fr === null ? {} : { fr: str(t.fr) }), ...(t.speaker === undefined || t.speaker === null ? {} : { speaker: str(t.speaker) }) }));
  return {
    ...intent,
    description: str(intent.description),
    action: str(intent.action),
    emotion: str(intent.emotion),
    title_card: optional(intent.title_card),
    purpose: optional(intent.purpose),
    composition: optional(intent.composition),
    location: optional(intent.location),
    state: optional(intent.state),
    characters: list<string>(intent.characters).map(String),
    objects: list<string>(intent.objects).map(String),
    effects: list<string>(intent.effects).map(String),
    extra_frames: list<string>(intent.extra_frames).map(String),
    dialogue: texts(intent.dialogue),
    caption: texts(intent.caption),
    sfx: texts(intent.sfx),
  };
}
const usable = (value: unknown): NextPanelIntent[] => (Array.isArray(value) ? value : []).filter(isUsable).map(sanitizeIntent);

export async function POST(request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const identity = await verifyStudioRequest(request);
  if (!identity) return Response.json({ error: "studio access required" }, { status: 401 });
  const context = await getProjectContext(slug, identity);
  if (!context) return Response.json({ error: "unknown webtoon project" }, { status: 404 });
  const { script, lostGarden } = context;
  if (!process.env.AI_GATEWAY_API_KEY) {
    return Response.json({ error: "AI_GATEWAY_API_KEY is not configured on this deployment" }, { status: 503 });
  }
  if (!context.frames.length) return Response.json({ error: "Ce projet n'a pas encore d'images du film : importez la vidéo dans l'accueil du projet." }, { status: 400 });

  const body = (await request.json().catch(() => ({}))) as { count?: number; panels?: WebtoonPanel[]; library?: LibraryOverlay; pace?: "auto" | "calm" | "normal" | "action"; until_seconds?: number; guide?: Pick<FilmGuide, "sequences" | "beats" | "gestures">; /** Where the episode before left the characters (lib/webtoon/handoff-client.ts), for the opening of this one. */ handoff?: string };
  // The film guide around the stretch (sent by the studio): its sequences set the pace in "auto", its lines go to the writer.
  const guide =
    body.guide && Array.isArray(body.guide.sequences)
      ? { sequences: body.guide.sequences, beats: Array.isArray(body.guide.beats) ? body.guide.beats : [], gestures: Array.isArray(body.guide.gestures) ? body.guide.gestures : [] }
      : undefined;
  const startSeconds = coveredUntil(Array.isArray(body.panels) && body.panels.length ? body.panels : []);
  const sequence = sequenceAt(guide, startSeconds);
  const pace: "calm" | "normal" | "action" =
    body.pace === "calm" || body.pace === "action" || body.pace === "normal" ? body.pace : sequence ? paceOfKind(sequence.kind, sequence.intensity) : "normal";
  // `until_seconds: null` (the open-ended "next panels" of the studio) must stay open: Number(null) is 0.
  const until = body.until_seconds !== null && body.until_seconds !== undefined && Number.isFinite(Number(body.until_seconds)) ? Number(body.until_seconds) : null;
  const overlay = body.library && Array.isArray(body.library.assets) ? { assets: body.library.assets, hidden: body.library.hidden ?? [], ...(body.library.base ? { base: body.library.base } : {}) } : null;
  const library = libraryWith(overlay);
  const count = Math.max(1, Math.min(MAX_COUNT, Math.round(Number(body.count) || 10)));
  const start = Array.isArray(body.panels) && body.panels.length ? body.panels : script.panels;

  const locations = libraryLocations(overlay).map((l) => {
    const asset = library.find((a) => a.id === `loc.${l.id}`);
    return `${l.id}: ${asset?.must_keep ?? l.name}`;
  });
  const characters = libraryCharacters(overlay).map((c) => {
    const sheet = library.find((a) => a.kind === "character" && a.subject === c.id);
    return `${c.id} (${c.name}): ${sheet?.must_keep ?? ""}`;
  });
  const objectEntries = libraryObjects(overlay);
  const screenplay = context.screenplay;
  const allFrames = context.frames;
  const frameSrc = (seconds: number) => allFrames.find((f) => f.seconds === Math.round(seconds))?.src;

  const created: WebtoonPanel[] = [];
  const newAssets: { asset: ReferenceAsset; frames: string[] }[] = [];
  let lastNotes: FrameNote[] = [];
  let lastEvents: StoryEvent[] = [];
  const meter: CostMeter = { usd: 0 };
  try {
    const batch = Math.min(BATCH, count);
    const adaptedUntil = coveredUntil(start);
    // The window: a few seconds per panel by pace, then cut where the moments and events fit the batch.
    // Inside a bounded span (a rewrite), the frames left are spread over the panels left to write.
    const perPanel = FRAMES_PER_PANEL[pace];
    // In "auto" a batch stays inside one sequence of the guide: an action scene is not diluted into the calm that follows.
    const sequenceEnd = body.pace === "auto" && sequence && sequence.to - adaptedUntil >= 3 ? sequence.to : null;
    const available = allFrames.filter((f) => f.seconds >= adaptedUntil && (until === null || f.seconds <= until) && (sequenceEnd === null || f.seconds <= sequenceEnd));
    const share = until === null ? Math.max(2, Math.ceil(batch * perPanel)) : Math.max(1, Math.ceil((available.length * batch) / Math.max(batch, count)));
    const window = available.slice(0, Math.min(MAX_FRAMES, share));
    if (!window.length) return Response.json({ error: "Fin de l'épisode : il n'y a plus d'image du film après la dernière case" }, { status: 400 });

    const [rawNotes, helmet] = await Promise.all([analyzeWindow({ script, lostGarden, screenplay, frames: window, characters, objects: objectEntries.map((o) => o.name), meter }), lostGarden ? helmetChecks(window, meter) : Promise.resolve(new Map<number, "on" | "off" | "absent">())]);
    if (!rawNotes.length) recordCostLater({ idToken: identity.idToken, slug, usd: meter.usd, kind: "writer" });
    if (!rawNotes.length) return Response.json({ error: "Le superviseur n'a rien lu sur ces images du film" }, { status: 502 });
    // Black and white is measured on the pixels: the model sees a memory in greyscale and still writes "blue forest".
    const grades = await Promise.all(window.map(async (frame) => [frame.seconds, await isMonochrome(frame.src)] as const));
    const mono = new Set(grades.filter(([, m]) => m).map(([seconds]) => seconds));
    for (const note of rawNotes) if (mono.has(Number(note.seconds))) note.grade = "black and white";
    for (const note of rawNotes) {
      const check = helmet.get(Number(note.seconds));
      if (check === "on") note.helmet = "on his head";
      else if (check === "off" && (note.helmet ?? "").includes("on his head")) note.helmet = "off his head (on the ground or in his hands)";
    }
    // Helmet track, deterministic: the state arrives from the panels already made, then each
    // frame can only change it with a clear reading; a close-up where the head is out of frame
    // keeps the state. The writer receives it as truth and the panels are forced to it afterwards.
    // Only Lost Garden has a hero who loses his head: elsewhere there is no track to impose.
    const track = lostGarden ? helmetTrack(rawNotes, start) : new Map<number, "off" | "on">();
    for (const note of rawNotes) {
      const state = track.get(Number(note.seconds));
      if (state) note.helmet = state === "off" ? "OFF: headless, the neck is a dark empty opening above the scarf (the helmet lies on the ground or is out of frame)" : "ON: the helmet is on his head";
    }
    // Moments, events, then the cut: the batch tells what fits, the next call resumes at the cut.
    const allMoments = momentsOf(rawNotes);
    const allEvents = eventsOf(allMoments, { previous: start.slice(-4).map((p) => `${p.description} ${p.characters.join(" ")} ${p.objects.join(" ")}`).join(" ") });
    const cut = cutWindow(allMoments, allEvents, pace === "action" ? BATCH_MAX : batch, pace);
    const frames = window.filter((f) => f.seconds <= cut.end);
    const notes = rawNotes.filter((n) => Number(n.seconds) <= cut.end);
    const moments = allMoments.filter((m) => m.from <= cut.end);
    const events = allEvents.filter((e) => e.from <= cut.end);
    // What the window actually needs, not a fixed eight: asking for more than the moments
    // hold is what padded the strip with several panels of the same motionless second.
    // And never more than the stretch deserves at this pace: Frank found 14 panels for 18 seconds too many.
    const budget = panelBudget({ from: frames[0]?.seconds ?? cut.end, to: cut.end, events, pace });
    const asked = Math.max(3, Math.min(BATCH_MAX, cut.needed, budget));
    lastNotes = notes;
    lastEvents = events;

    // Entities: objects, creatures and machines, with a sheet or with one to draw.
    const unarmed = bibleFor(script.style_bible_id).unarmed ?? [];
    const WEAPON = /\b(sword|swords|blade|blades|spear|lance|knife|dagger|axe|halberd|weapon)s?\b/i;
    // "Thin dark blade (Lanterne's)": a weapon given to a character who never holds one is a misreading, not an entity.
    const entities = (await resolveEntities({ notes, library, frames, meter, cast: lostGarden ? castOfEpisode(screenplay) : undefined })).filter(
      (e) => !(e.kind === "object" && WEAPON.test(e.name) && unarmed.some((u) => e.name.toLowerCase().includes(u))),
    );
    newAssets.push(...entityAssets(entities, library, frameSrc));
    const entityLines = entities.map((e) => `${e.kind === "object" ? `object "${e.id}"` : `character "${e.id}"`} = ${e.name}${e.scale ? ` (scale: ${e.scale})` : ""}, visible at ${e.seconds.slice(0, 12).join(", ")} s${e.has_sheet ? "" : " (sheet being drawn from the film)"}: ${e.must_keep.slice(0, 220)}`);

    const tail = start.slice(-4).map((p) => ({
      panel_id: p.panel_id,
      seconds: p.source_time_start,
      description: p.description,
      characters: p.characters,
      objects: p.objects,
      location: p.location,
      shot_type: p.shot_type,
      background: p.background,
      dialogue: p.dialogue.map((d) => `${d.speaker}: ${d.text.en}`),
    }));
    const system = writerSystem({ script, lostGarden, batch: asked, characters, locations, objects: entities.filter((e) => e.kind === "object").map((e) => e.id).concat(objectEntries.map((o) => o.id)).filter((id, i, all) => all.indexOf(id) === i), pace });
    const frameParts: UserPart[][] = await Promise.all(
      frames.map(async (frame): Promise<UserPart[]> => [
        { type: "text", text: `Frame at ${frame.label} (${frame.seconds} s)` },
        { type: "image_url", image_url: { url: await imageAsDataUrl(frame.src) } },
      ]),
    );
    const user: UserPart[] = [
      { type: "text", text: `The strip is adapted up to ${adaptedUntil} s. Last panels made:\n${JSON.stringify(tail, null, 1)}` },
      { type: "text", text: `Screenplay of the episode (French):\n${screenplay}` },
      {
        type: "text",
        text: `MOMENTS of this window, from the continuity supervisor's frame-by-frame notes (consecutive identical frames merged; \`from\` and \`to\` are seconds, \`frames\` how many). They are the truth about the state of the characters (helmet ON or OFF, posture, what is in the hands), the place, the people and things visible, their size, what moves and what is heard. One panel per still moment, two for a moment whose action changes. Put each panel's \`seconds\` inside its moment:\n${JSON.stringify(moments, null, 1)}`,
      },
      { type: "text", text: `EVENTS of this window and the beats each must be told in (mandatory, in this order, each beat its own panel):\n${eventsBrief(events) || "none: no physical event in these seconds"}` },
      ...(guide
        ? [
            {
              type: "text" as const,
              text: `FILM GUIDE of these seconds (the whole film was read once, sequence by sequence; it says what kind of scene this is and what changes from one second to the next). Tell the scene in its nature: an ACTION sequence in many dynamic panels (impacts, speed lines, sounds, diagonal and tall frames), a TENSION sequence by holding on the threat, a CONTEMPLATION or CALM sequence in few large quiet panels, a DIALOGUE by the faces of who speaks. Every change it notes is a candidate panel:\n${guideBrief(guide, frames[0]?.seconds ?? adaptedUntil, cut.end)}`,
            },
          ]
        : []),
      ...(typeof body.handoff === "string" && body.handoff.trim() && start.length < 30
        ? [
            {
              type: "text" as const,
              text: `WHERE THE PREVIOUS EPISODE LEFT THE CHARACTERS. This episode opens after it: their state carries on (helmet, torn or missing pieces, wounds, what the hands hold) unless the frames show a change, a time skip or a memory. Write it in the STATE TO KEEP EXACTLY line of the first panels of each character:\n${body.handoff.trim().slice(0, 800)}`,
            },
          ]
        : []),
      { type: "text", text: `ENTITIES visible in this window (put the id in \`objects\` or \`characters\` of every panel where the thing is visible):\n${entityLines.join("\n") || "none besides the characters"}` },
      { type: "text", text: `Frames of the film from ${frames[0].seconds} s to ${frames[frames.length - 1].seconds} s, in order:` },
      ...frameParts.flat(),
      { type: "text", text: `Write the next ${asked} panels now, as JSON, consistent with the notes and the events.` },
    ];
    const result = await completeJson<{ panels?: NextPanelIntent[] }>({ system, user, maxTokens: 24000, reasoning: "none", onCost: (usd) => { meter.usd += usd; } });
    let intents = usable(result.panels).slice(0, BATCH_MAX + 4);

    // One review, two checks: what is missing (moments and event beats) and what contradicts the film; one fix call for both.
    const review = await reviewPanels({ moments, events, intents, meter });
    // What needs no model: objects no frame shows, subtitles no bubble carries.
    // The lines already lettered in the last panels made: not missing, and never lettered twice.
    const earlierLines = start.slice(-12).flatMap((p) => p.dialogue.flatMap((d) => [d.text.fr ?? "", d.text.en ?? ""]));
    const checks = filmChecks({ intents, notes, earlier: earlierLines, entities: entities.map((e) => ({ id: e.id, seconds: e.seconds })), locations: libraryLocationWords(library), objects: [...objectEntries.map((o) => ({ id: o.id, name: o.name })), ...entities.filter((e) => e.kind === "object").map((e) => ({ id: e.id, name: e.name }))] });
    const missing = [...review.missing, ...checks.missing].slice(0, 14);
    const invented = [...review.invented, ...checks.invented.filter((c) => !review.invented.some((r) => r.index === c.index))].slice(0, 10);
    if (missing.length || invented.length) {
      const fixed = await completeJson<{ added?: NextPanelIntent[]; rewritten?: NextPanelIntent[] }>({
        system,
        user: [
          ...user,
          {
            type: "text",
            text: [
              `You wrote these panels:\n${JSON.stringify(intents.map((i, index) => ({ index, seconds: i.seconds, description: i.description })), null, 1)}`,
              missing.length ? `These moments and event beats have NO panel yet and the reader would miss them:\n${JSON.stringify(missing, null, 1)}\n\nWrite the panels that tell each of them (one to three per item, same JSON shape, with their seconds, with their sound effects) in "added". Never write again a beat that one of your panels already tells at another second (compare with the list above): add only what is truly missing, and give each added panel the seconds where it falls between the existing ones.` : "",
              invented.length ? `These panels contradict the film:\n${JSON.stringify(invented.map((m) => ({ ...m, panel: intents[m.index] })), null, 1)}\n\nRewrite ONLY these panels so that each shows exactly what the moment at its seconds shows (same seconds, same JSON shape, keep the framing idea when it is compatible), in "rewritten", in the same order as the problems listed.` : "",
              'Answer with JSON only: {"added": [...], "rewritten": [...]} (empty lists when nothing to add or rewrite).',
            ]
              .filter(Boolean)
              .join("\n\n"),
          },
        ],
        maxTokens: 16000,
        reasoning: "none",
        onCost: (usd) => { meter.usd += usd; },
      }).catch(() => ({ added: [], rewritten: [] }));
      const rewritten = Array.isArray(fixed.rewritten) ? fixed.rewritten : [];
      invented.forEach((m, k) => {
        const replacement = rewritten[k];
        if (replacement && typeof replacement.description === "string" && replacement.description.trim() && intents[m.index]) intents[m.index] = sanitizeIntent({ ...intents[m.index], ...replacement });
      });
      // An added panel that repeats one already written (same beat, same second, same words) is dropped.
      const bag = (i: NextPanelIntent) => new Set(`${i.description} ${i.action ?? ""}`.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3));
      const similar = (a: NextPanelIntent, b: NextPanelIntent) => {
        const A = bag(a);
        const B = bag(b);
        let shared = 0;
        for (const w of A) if (B.has(w)) shared += 1;
        return shared / Math.max(1, Math.min(A.size, B.size)) > 0.6;
      };
      const added = usable(fixed.added).filter((candidate) => !intents.some((i) => Math.abs(Number(i.seconds) - Number(candidate.seconds)) <= 2 && similar(i, candidate)));
      intents = [...intents, ...added].sort((a, b) => Number(a.seconds) - Number(b.seconds));
    }

    // No weapon in the hands of a character who never holds one (swords and a spear in Lanterne's hands, 549 to 585):
    // a panel with only unarmed characters loses its weapon objects, and a description that arms them is corrected.
    for (const intent of intents) {
      const chars = intent.characters ?? [];
      if (!chars.length || !chars.some((c) => unarmed.includes(c))) continue;
      if (chars.every((c) => unarmed.includes(c))) intent.objects = (intent.objects ?? []).filter((o) => !WEAPON.test(o));
      for (const u of unarmed) {
        const armed = new RegExp(`\\b${u}\\b[^.]{0,80}\\b(holds?|holding|grips?|gripping|wields?|wielding|raises?|raising|swings?|swinging|draws?|drawing|with)\\b[^.]{0,30}${WEAPON.source}`, "i");
        const grip = new RegExp(`\\b(holds?|holding|grips?|gripping|wields?|wielding|raises?|raising|swings?|swinging|draws?|drawing|with)\\b[^.]{0,30}${WEAPON.source}`, "i");
        if (armed.test(intent.description)) intent.description = `${intent.description.replace(armed, (m) => m.replace(grip, "with empty hands"))} ${u} holds no weapon.`;
      }
    }

    // Two panels saying the same thing in a row become one; a place that flips for one panel follows its neighbours.
    intents = trimToBudget(dropRepeats(dropRepeatedLines(intents, earlierLines)), budget, events);
    smoothLocations(intents, notes);

    // Deterministic passes on the intents: objects in hand, the frame where each entity is seen best, scale.
    for (const intent of intents) {
      const seconds = Number(intent.seconds);
      const objectIds = new Set((intent.objects ?? []).map((o) => String(o).trim().toLowerCase().replace(/^obj\./, "")));
      const characterIds = new Set((intent.characters ?? []).map((c) => String(c).trim().toLowerCase()));
      const text = `${intent.description} ${intent.action ?? ""}`.toLowerCase();
      const present: Entity[] = [];
      for (const entity of entities) {
        const named = entity.kind === "object" ? objectIds.has(entity.id) : characterIds.has(entity.id);
        const visibleNow = entity.seconds.some((s) => Math.abs(s - seconds) <= 1);
        const mentioned = entity.name.toLowerCase().split(/\s+/).some((w) => w.length > 3 && text.includes(w));
        if (named || (visibleNow && mentioned)) {
          present.push(entity);
          if (entity.kind === "object") objectIds.add(entity.id);
          else characterIds.add(entity.id);
        }
      }
      intent.objects = [...objectIds];
      intent.characters = [...characterIds];
      const extra = present.map((e) => bestFrameFor(e, seconds, frameSrc)).filter((src): src is string => Boolean(src));
      intent.extra_frames = [...new Set([...(intent.extra_frames ?? []), ...extra])].slice(0, 2);
      const scaled = present.filter((e) => e.scale);
      if (scaled.length && !(typeof intent.scale_note === "string" && intent.scale_note.trim())) intent.scale_note = scaled.map((e) => `${e.name}: ${e.scale}`).join("; ");
      for (const event of events) {
        if (event.effects && seconds >= event.from - 1 && seconds <= event.to + 1) intent.effects = [...new Set([...(intent.effects ?? []), ...event.effects])];
      }
    }

    let panels = panelsFromIntents(start, intents, frames, script, overlay).map((panel) => {
      const state = panel.source_time_start === null ? undefined : track.get(nearestSecond(track, panel.source_time_start));
      // Inside the seconds where the helmet comes off or goes back, the state is what the beat says (in the air, rolling): nothing is forced.
      if (!state || !panel.characters.includes("lanterne") || !panel.description || (panel.source_time_start !== null && inHelmetEvent(events, panel.source_time_start))) return panel;
      const text = panel.description.split("STATE TO KEEP EXACTLY:")[0].trim();
      const cues = panel.description.split(/(?=MOTION:|EFFECTS, drawn clearly:|SCALE:)/).slice(1).join(" ").replace(/STATE TO KEEP EXACTLY:[^]*?(?=MOTION:|EFFECTS, drawn clearly:|SCALE:|$)/g, "").trim();
      if (state === "off") {
        const cleaned = text.replace(/helmet (is |now |back )*on( his head)?/gi, "hollow open neck, no helmet").replace(/(his|the) helmet('s)? (dark )?(oval )?eye holes/gi, "the dark opening of his empty neck");
        return { ...panel, description: `${cleaned} STATE TO KEEP EXACTLY: headless: the helmet is OFF, above the cream scarf there is only a dark empty opening into the armour, no head, no face; the helmet lies on the ground nearby or is out of frame. ${cues}`.trim() };
      }
      const cleaned = text.replace(/headless|without his helmet/gi, "helmet on his head");
      return { ...panel, description: `${cleaned} STATE TO KEEP EXACTLY: the helmet is ON his head. ${cues}`.trim() };
    });
    // A panel at a black-and-white second is a memory: drawn and delivered in greyscale.
    panels = panels.map((panel) => (panel.source_time_start !== null && mono.has(Math.round(panel.source_time_start)) ? { ...panel, grade: "monochrome" as const } : panel));
    panels = ensureSoundEffects(panels, intents, events);
    // Lanterne never speaks; a panel too short for its lines grows (panels 435, 451 to 453, 469).
    {
      const bible = bibleFor(script.style_bible_id);
      let lastSpeaker = [...start].reverse().flatMap((p) => p.dialogue.map((d) => d.speaker)).find((s) => s && !(bible.mute ?? []).includes(s));
      panels = panels.map((panel) => {
        const fixed = fixLettering(panel, { mute: bible.mute, lastSpeaker });
        lastSpeaker = fixed.dialogue.map((d) => d.speaker).filter((s) => s !== "voice").pop() ?? lastSpeaker;
        return fixed;
      });
    }
    if (!panels.length) recordCostLater({ idToken: identity.idToken, slug, usd: meter.usd, kind: "writer" });
    if (!panels.length) return Response.json({ error: "Le modèle n'a renvoyé aucune case exploitable" }, { status: 502 });
    created.push(...panels);
    recordCostLater({ idToken: identity.idToken, slug, usd: meter.usd, kind: "writer" });
    return Response.json({
      panels: created,
      notes: lastNotes,
      events: lastEvents,
      entities: entities.map((e) => ({ id: e.id, kind: e.kind, name: e.name, has_sheet: e.has_sheet, scale: e.scale })),
      new_assets: newAssets,
      adapted_until: adaptedUntil,
      covered_until: coveredUntil([...start, ...created]),
      batch: BATCH,
      remaining: Math.max(0, count - created.length),
      cost_usd: meter.usd,
    });
  } catch (error) {
    recordCostLater({ idToken: identity.idToken, slug, usd: meter.usd, kind: "writer" });
    const message = error instanceof Error ? error.message : "writing failed";
    // In the function logs, so a failing stretch of film can be understood afterwards.
    console.error(`continue ${slug} from ${start.length} panels failed: ${message}`);
    if (created.length) return Response.json({ panels: created, new_assets: newAssets, partial: true, error: message });
    return Response.json({ error: message }, { status: 502 });
  }
}
