import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { BUILT_IN_PROJECT_ID, framesDocId, labelledFrames, projectDocId, projectScript, type ProjectFrame, type StudioProject } from "@/lib/webtoon/project";
import { getWebtoonScript } from "@/lib/webtoon/scripts";
import { STUDIO_SCREENPLAY, studioFilmFramesDense } from "@/lib/webtoon/studio-assets";
import type { StudioIdentity } from "@/lib/webtoon/studio-server";
import type { WebtoonScript } from "@/lib/webtoon/types";

/**
 * What a route needs to work on a project: its script (style, palettes,
 * anchors), the frames of its film (one per second), its screenplay, and
 * whether it is Lost Garden, whose writer and supervisor carry rules of
 * their own (the helmet of Lanterne, the places of the series).
 */
export type ProjectContext = {
  script: WebtoonScript;
  frames: { src: string; seconds: number; label: string }[];
  screenplay: string;
  lostGarden: boolean;
  project: StudioProject | null;
};

async function readLibraryDoc(docId: string, idToken: string): Promise<Record<string, { stringValue?: string }> | null> {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!project) return null;
  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/webtoon_library/${encodeURIComponent(docId)}`,
    { headers: { Authorization: `Bearer ${idToken}` }, cache: "no-store" },
  );
  if (!response.ok) return null;
  const json = (await response.json()) as { fields?: Record<string, { stringValue?: string }> };
  return json.fields ?? null;
}

/** The project a route works on, or null when the slug is neither Lost Garden nor a project this account can read. */
export async function getProjectContext(slug: string, identity: StudioIdentity): Promise<ProjectContext | null> {
  const builtIn = getWebtoonScript(slug);
  if (builtIn) {
    return {
      script: builtIn,
      frames: studioFilmFramesDense(),
      screenplay: slug === BUILT_IN_PROJECT_ID ? STUDIO_SCREENPLAY.pages.map((page) => `[page ${page.page}]\n${page.text}`).join("\n\n") : "",
      lostGarden: true,
      project: null,
    };
  }
  if (!identity.idToken) return null;
  const [projectFields, framesFields] = await Promise.all([readLibraryDoc(projectDocId(slug), identity.idToken), readLibraryDoc(framesDocId(slug), identity.idToken)]);
  if (!projectFields?.project_json?.stringValue) return null;
  let project: StudioProject;
  try {
    project = JSON.parse(projectFields.project_json.stringValue) as StudioProject;
  } catch {
    return null;
  }
  let frames: ProjectFrame[] = [];
  try {
    frames = JSON.parse(framesFields?.frames_json?.stringValue ?? "[]") as ProjectFrame[];
  } catch {
    frames = [];
  }
  return {
    script: projectScript(project),
    frames: labelledFrames([...frames].sort((a, b) => a.seconds - b.seconds)),
    screenplay: project.screenplay ?? "",
    lostGarden: false,
    project,
  };
}

const MIME: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };

/**
 * Images of the film and reference sheets never change once stored (their path carries a timestamp
 * or a timecode), and one batch of the writer reads each frame four or five times (supervisor,
 * helmet check, black and white, entities, writer). They are kept a few minutes, small ones only.
 */
/**
 * The file of an image of the site, from a path that arrives in a request body (a library asset,
 * a visual reference). It stays inside public/ and is an image: `/../.env.local` is refused.
 */
export function publicImageFile(src: string): string {
  const root = path.join(process.cwd(), "public");
  const file = path.resolve(root, `.${path.sep}${src.split(/[?#]/)[0]}`);
  if (!file.startsWith(root + path.sep) || !MIME[path.extname(file).toLowerCase()]) throw new Error(`image refused: ${src.slice(0, 80)}`);
  return file;
}

const REMOTE_CACHE = new Map<string, { at: number; value: Promise<string> }>();
const REMOTE_TTL_MS = 10 * 60_000;
const REMOTE_MAX_ENTRIES = 300;
const REMOTE_MAX_CHARS = 600_000;
const REMOTE_MAX_BYTES = 25 * 1024 * 1024;

export function isAllowedStorageUrl(src: string): boolean {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.hostname !== "firebasestorage.googleapis.com") return false;
  const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  if (bucket) {
    return url.pathname.startsWith(`/v0/b/${bucket}/o/`);
  }
  if (process.env.NODE_ENV === "production") return false;
  return url.pathname.startsWith("/v0/b/");
}

async function readResponseWithLimit(response: Response, maxBytes: number): Promise<Buffer> {
  const declared = Number(response.headers.get("content-length") ?? 0);
  if (declared && declared > maxBytes) throw new Error(`image too large (${declared} bytes)`);
  if (!response.body) {
    const buf = Buffer.from(await response.arrayBuffer());
    if (buf.byteLength > maxBytes) throw new Error("image too large");
    return buf;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new Error("image too large");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, total);
}

async function fetchAsDataUrl(src: string): Promise<string> {
  if (!isAllowedStorageUrl(src)) {
    throw new Error(`image host refused: ${src.slice(0, 80)}`);
  }
  const response = await fetch(src, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`image ${response.status}: ${src.slice(0, 80)}`);
  const type = (response.headers.get("content-type") ?? "image/jpeg").split(";")[0].trim().toLowerCase();
  if (!type.startsWith("image/")) throw new Error(`unexpected content-type: ${type}`);
  const bytes = await readResponseWithLimit(response, REMOTE_MAX_BYTES);
  return `data:${type};base64,${bytes.toString("base64")}`;
}

/** An image as a data URL: a file of the site (`/webtoon/...`) or a Storage URL of a project. */
export async function imageAsDataUrl(src: string): Promise<string> {
  if (src.startsWith("data:")) {
    if (!/^data:image\/(png|jpeg|webp);base64,/i.test(src)) {
      throw new Error("data URL refused");
    }
    return src;
  }
  if (/^https?:\/\//.test(src)) {
    if (!isAllowedStorageUrl(src)) {
      throw new Error(`image host refused: ${src.slice(0, 80)}`);
    }
    const now = Date.now();
    const hit = REMOTE_CACHE.get(src);
    if (hit && now - hit.at < REMOTE_TTL_MS) return hit.value;
    const value = fetchAsDataUrl(src);
    REMOTE_CACHE.set(src, { at: now, value });
    // A failed read or a heavy image (a 2k panel) is not kept.
    value.then((data) => { if (data.length > REMOTE_MAX_CHARS) REMOTE_CACHE.delete(src); }, () => REMOTE_CACHE.delete(src));
    if (REMOTE_CACHE.size > REMOTE_MAX_ENTRIES) for (const key of [...REMOTE_CACHE.keys()].slice(0, REMOTE_CACHE.size - REMOTE_MAX_ENTRIES)) REMOTE_CACHE.delete(key);
    return value;
  }
  const file = publicImageFile(src);
  const bytes = await readFile(file);
  return `data:${MIME[path.extname(file).toLowerCase()]};base64,${bytes.toString("base64")}`;
}
