"use client";

import { createContext, destroyContext, domToCanvas } from "modern-screenshot";

/**
 * Capture of the strip exactly as the public reader draws it, shared by the
 * exports of the studio (platforms, social teaser). The strip is rendered off
 * screen at 1 080 px by the caller; this waits for its images and fonts, then
 * captures it row by row (one row = one panel with the gaps around it)
 * through a single capture context, so fonts, styles and images are read
 * once and not for every row.
 */

export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * Waits for the strip rendered in the host (read after the wait: the host is
 * often mounted by the same state change that starts the export): every image
 * loaded (the reader loads them lazily), the fonts ready.
 */
export async function readyStrip(host: () => HTMLElement | null): Promise<HTMLElement> {
  // Let the strip render, its images start and its lettering settle.
  await wait(400);
  const strip = host()?.querySelector<HTMLElement>(".webtoon-strip");
  if (!strip) throw new Error("rendu de la bande introuvable");
  // Off screen, lazy images would never load: all of them now.
  const images = [...strip.querySelectorAll("img")];
  for (const img of images) img.loading = "eager";
  const loaded = (img: HTMLImageElement) =>
    img.complete && img.naturalWidth > 0
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
          window.setTimeout(resolve, 30_000);
        });
  await Promise.all(images.map(loaded));
  await document.fonts?.ready;
  await wait(300);
  return strip;
}

export type RowCapture = {
  /** The rows of the strip, in reading order. */
  rows: HTMLElement[];
  /** Captures one row at the strip's width (1 080 px at scale 1), on the row's own background. */
  capture: (row: HTMLElement) => Promise<HTMLCanvasElement>;
  close: () => void;
};

/** Opens the capture of a ready strip (see `readyStrip`). Close it once every row is captured. */
export async function openRowCapture(strip: HTMLElement): Promise<RowCapture> {
  const rows = [...strip.children] as HTMLElement[];
  if (!rows.length) throw new Error("la bande est vide");
  const context = await createContext(rows[0], {
    scale: 1,
    autoDestruct: false,
    backgroundColor: "#020409",
    fetch: { requestInit: { mode: "cors", cache: "force-cache" } },
  });
  return {
    rows,
    capture: async (row) => {
      context.node = row;
      context.backgroundColor = getComputedStyle(row).backgroundColor || "#020409";
      return domToCanvas(context);
    },
    close: () => destroyContext(context),
  };
}

/** Where the panel of a row sits inside the row, in px of the row (clamped to it). */
export function panelBox(row: HTMLElement): { x: number; y: number; width: number; height: number } {
  const outer = row.getBoundingClientRect();
  const panel = row.querySelector<HTMLElement>(".webtoon-panel");
  if (!panel) return { x: 0, y: 0, width: outer.width, height: outer.height };
  const inner = panel.getBoundingClientRect();
  const x = Math.max(0, inner.left - outer.left);
  const y = Math.max(0, inner.top - outer.top);
  return {
    x,
    y,
    width: Math.max(1, Math.min(outer.width - x, inner.width)),
    height: Math.max(1, Math.min(outer.height - y, inner.height)),
  };
}

/** The text people read: bubbles, voice-over and narration boxes. Not the title, place and time cards, nor the sound effects. */
const READ_TEXT =
  ".webtoon-bubble, .webtoon-caption:not(.webtoon-caption-title):not(.webtoon-caption-time):not(.webtoon-caption-location)";

/** Where a box must move along one axis to be whole inside its panel again; 0 when nothing of it is cut. */
function slideIn(start: number, size: number, room: number, margin: number): number {
  if (start >= 0 && start + size <= room) return 0;
  if (size > room - 2 * margin) return (room - size) / 2 - start;
  return start < 0 ? margin - start : room - margin - (start + size);
}

/**
 * Enlarges the text people read in a strip rendered for an export: each
 * bubble's and narration box's own computed size times `factor`, whatever set
 * it (its style, a size set by hand), with its padding, and its widest line
 * a little wider (×1.25 for ×1.4), so a longer line does not turn into a column. A box the
 * growth pushes past its panel's edge slides back in (`translate`, which the
 * bubble's tail follows). The title, place and time cards and the sound
 * effects keep their size. Call it on a fresh render (see readyStrip): it
 * multiplies what it finds.
 */
export async function enlargeLettering(strip: HTMLElement, factor: number): Promise<void> {
  if (!Number.isFinite(factor) || Math.abs(factor - 1) < 0.001) return;
  const boxes = [...strip.querySelectorAll<HTMLElement>(READ_TEXT)];
  // Every size read before any is written: one layout for the strip, not one per box.
  const sizes = boxes.map((el) => {
    const style = getComputedStyle(el);
    const pad = [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft].map((v) => parseFloat(v) || 0);
    return { font: parseFloat(style.fontSize), width: parseFloat(style.maxWidth), pad };
  });
  const widen = 1 + (factor - 1) * 0.625;
  boxes.forEach((el, i) => {
    const { font, width, pad } = sizes[i];
    if (Number.isFinite(font)) el.style.fontSize = `${font * factor}px`;
    // The padding grows with the text: with the padding of ×1 around ×1.4 letters, the text reached the edge
    // of the oval and the tail's white fill, drawn over the bubble, hid its first letters (30 November).
    el.style.padding = pad.map((v) => `${v * factor}px`).join(" ");
    // The widest line a quarter wider for ×1.4, plus the room the larger padding takes.
    if (Number.isFinite(width)) el.style.maxWidth = `${width * widen + (pad[1] + pad[3]) * (factor - 1)}px`;
  });
  // In the panel's own layout, never on screen: a tilted panel's screen box is larger than the panel.
  const shifts = boxes.map((el) => {
    const panel = el.offsetParent as HTMLElement | null;
    if (!panel || !panel.clientWidth || !panel.clientHeight) return null;
    const transform = getComputedStyle(el).transform;
    const { e, f } = new DOMMatrixReadOnly(transform && transform !== "none" ? transform : undefined);
    const margin = panel.clientWidth * 0.02;
    const dx = slideIn(el.offsetLeft + e, el.offsetWidth, panel.clientWidth, margin);
    const dy = slideIn(el.offsetTop + f, el.offsetHeight, panel.clientHeight, margin);
    return dx || dy ? `${dx.toFixed(1)}px ${dy.toFixed(1)}px` : null;
  });
  boxes.forEach((el, i) => {
    if (shifts[i]) el.style.translate = shifts[i];
  });
  // The bubbles measure their new size and redraw their tails. Their ResizeObserver only reports on a frame
  // the browser paints, and a tab in the background paints none: Japanese and Korean, rendered while Chrome
  // was behind, came out with the tails of the text at ×1 over the enlarged letters (30 November). Two frames
  // first (the export waits while the tab is hidden), then the time for React to draw the new tails.
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  await wait(300);
}
