"use client";

import type { User } from "firebase/auth";
import { collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, serverTimestamp, writeBatch } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes, uploadString } from "firebase/storage";
import { getDb, getFirebaseApp } from "@/lib/firebase";
import type { WebtoonPanel } from "@/lib/webtoon/types";

/**
 * The private studio at /convert-video-to-webtoon. Access is an allowlist of
 * Google accounts, checked in the browser (gate) and on the server (generate
 * route) and enforced by the Firestore and Storage rules, which repeat the
 * same addresses. `NEXT_PUBLIC_WEBTOON_STUDIO_EMAILS` can extend the list
 * without a deploy of the rules only if the rules are updated too.
 */
const BUILT_IN_STUDIO_EMAILS = ["frank.houbre@gmail.com"];

export function studioEmails(): string[] {
  const extra = (process.env.NEXT_PUBLIC_WEBTOON_STUDIO_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set([...BUILT_IN_STUDIO_EMAILS, ...extra])];
}

export function isStudioUser(email: string | null | undefined): boolean {
  if (!email) return false;
  return studioEmails().includes(email.trim().toLowerCase());
}

/** Firestore collections: the working draft and the version the public reader shows. */
export const DRAFTS_COLLECTION = "webtoon_drafts";
export const PUBLISHED_COLLECTION = "webtoon_published";

export type StoredStrip = {
  panels: WebtoonPanel[];
  updated_at: string | null;
  updated_by: string | null;
};

type StripDocument = {
  /**
   * The first slice of the panels as one JSON array string. A Firestore
   * document holds at most 1 MiB, and a long strip with its composed prompts
   * goes past that: the panels are packed into slices of at most
   * `CHUNK_BYTES`, the first one here and the others in the `chunks`
   * subcollection (`chunks/1`, `chunks/2`, ...), `chunk_count` slices in all.
   * A strip saved before the slicing has no `chunk_count` and reads as one.
   */
  panels_json: string;
  chunk_count?: number;
  updated_by: string | null;
  updated_at_iso: string;
  /** The browser tab that wrote it: two tabs on the same strip see each other's saves. */
  session_id?: string;
};

/**
 * One id per open tab of the studio. Every save carries it, so a tab can
 * tell its own saves from another tab's (or another session of the same
 * account), and stop saving over work it has not seen.
 */
export const STUDIO_SESSION_ID = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export type DraftMeta = { updated_at: string | null; updated_by: string | null; session_id: string | null; chunk_count: number };

/** Follows the header of a stored strip (not its panels): who saved it last, when, from which tab. */
export function watchDraftMeta(collectionName: string, slug: string, onChange: (meta: DraftMeta | null) => void): () => void {
  return onSnapshot(
    doc(getDb(), collectionName, slug),
    (snapshot) => {
      if (!snapshot.exists()) return onChange(null);
      const data = snapshot.data() as Partial<StripDocument>;
      onChange({ updated_at: data.updated_at_iso ?? null, updated_by: data.updated_by ?? null, session_id: data.session_id ?? null, chunk_count: Math.max(1, Math.floor(data.chunk_count ?? 1)) });
    },
    () => onChange(null),
  );
}

/** Under the Firestore limit of 1 MiB per document, with room for the other fields. */
const CHUNK_BYTES = 700_000;
export const CHUNKS_SUBCOLLECTION = "chunks";

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

/** Packs the panels into JSON array strings of at most `CHUNK_BYTES` each, in order. */
export function sliceStrip(panels: WebtoonPanel[], limit = CHUNK_BYTES): string[] {
  const slices: string[] = [];
  let current: WebtoonPanel[] = [];
  let bytes = 2;
  for (const panel of panels) {
    const size = utf8Bytes(JSON.stringify(panel)) + 1;
    if (current.length && bytes + size > limit) {
      slices.push(JSON.stringify(current));
      current = [];
      bytes = 2;
    }
    current.push(panel);
    bytes += size;
  }
  if (current.length || !slices.length) slices.push(JSON.stringify(current));
  return slices;
}

function parsePanels(raw: string | undefined): WebtoonPanel[] {
  if (!raw) return [];
  try {
    const panels = JSON.parse(raw) as WebtoonPanel[];
    return Array.isArray(panels) ? panels : [];
  } catch {
    return [];
  }
}

/** The panels of a slice the header announced: a missing or broken slice is an error, never an empty list. */
function parseSlice(raw: string | undefined, index: number): WebtoonPanel[] {
  if (typeof raw !== "string") throw new Error(`brouillon incomplet (tranche ${index} absente)`);
  try {
    const panels = JSON.parse(raw) as WebtoonPanel[];
    if (!Array.isArray(panels)) throw new Error("not a list");
    return panels;
  } catch {
    throw new Error(`brouillon incomplet (tranche ${index} illisible)`);
  }
}

/**
 * Reads a strip. `null` means there is no stored strip; a strip that exists but
 * cannot be read whole throws. The two used to look the same: a draft cut short
 * by a missing slice loaded without a word, and the next save froze the loss.
 */
export async function loadStrip(collectionName: string, slug: string): Promise<StoredStrip | null> {
  const db = getDb();
  const read = async () => {
    const snapshot = await getDoc(doc(db, collectionName, slug));
    if (!snapshot.exists()) return null;
    const data = snapshot.data() as Partial<StripDocument>;
    const count = Math.max(1, Math.floor(data.chunk_count ?? 1));
    // The slices are read together: one after the other, a 600-panel draft took five round trips.
    const chunks = await Promise.all(Array.from({ length: count - 1 }, (_, i) => getDoc(doc(db, collectionName, slug, CHUNKS_SUBCOLLECTION, String(i + 1)))));
    const panels = count > 1 ? parseSlice(data.panels_json, 0) : parsePanels(data.panels_json);
    chunks.forEach((chunk, i) => panels.push(...parseSlice((chunk.data() as { panels_json?: string } | undefined)?.panels_json, i + 1)));
    return { panels, updated_at: data.updated_at_iso ?? null, updated_by: data.updated_by ?? null };
  };
  let strip: Awaited<ReturnType<typeof read>>;
  try {
    strip = await read();
  } catch (error) {
    // A save landing between the header and its slices: read once more before giving up.
    if (!(error instanceof Error) || !error.message.startsWith("brouillon incomplet")) throw error;
    strip = await read();
  }
  if (!strip || !strip.panels.length) return null;
  return strip;
}

export async function saveStrip(collectionName: string, slug: string, panels: WebtoonPanel[], user: User): Promise<string> {
  const db = getDb();
  const now = new Date().toISOString();
  const slices = sliceStrip(panels);
  const batch = writeBatch(db);
  const payload: StripDocument & { touched: unknown } = {
    panels_json: slices[0],
    chunk_count: slices.length,
    updated_by: user.email ?? null,
    updated_at_iso: now,
    session_id: STUDIO_SESSION_ID,
    touched: serverTimestamp(),
  };
  batch.set(doc(db, collectionName, slug), payload);
  slices.slice(1).forEach((slice, offset) => {
    batch.set(doc(db, collectionName, slug, CHUNKS_SUBCOLLECTION, String(offset + 1)), { panels_json: slice, updated_at_iso: now });
  });
  await batch.commit();
  // Slices left over from a longer save would be read again: drop them.
  const stale = await getDocs(collection(db, collectionName, slug, CHUNKS_SUBCOLLECTION));
  await Promise.all(stale.docs.filter((chunk) => Number(chunk.id) >= slices.length).map((chunk) => deleteDoc(chunk.ref)));
  return now;
}

/**
 * A regenerated or uploaded panel image goes to Firebase Storage, never into
 * Firestore: the panel keeps a plain https URL that the reader can display.
 */
export async function uploadPanelImage(slug: string, panelId: string, dataUrl: string): Promise<string> {
  const storage = getStorage(getFirebaseApp());
  const extension = dataUrl.startsWith("data:image/jpeg") ? "jpg" : dataUrl.startsWith("data:image/webp") ? "webp" : "png";
  const path = `webtoon/${slug}/${panelId}/${Date.now()}.${extension}`;
  const target = ref(storage, path);
  await uploadString(target, dataUrl, "data_url");
  return getDownloadURL(target);
}

/** The loop of an animated panel, imported from a file: to Storage, next to the panel's images. */
export async function uploadPanelMotion(slug: string, panelId: string, file: Blob): Promise<string> {
  const storage = getStorage(getFirebaseApp());
  const type = file.type === "video/webm" ? "video/webm" : "video/mp4";
  const target = ref(storage, `webtoon/${slug}/${panelId}/motion/${Date.now()}.${type === "video/webm" ? "webm" : "mp4"}`);
  await uploadBytes(target, file, { contentType: type, cacheControl: "public, max-age=31536000" });
  return getDownloadURL(target);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Reads the natural size of an image so the panel keeps correct dimensions. */
export function imageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("image failed to load"));
    image.src = src;
  });
}
