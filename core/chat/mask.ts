/**
 * The mask of an image edit, as the OpenAI images api expects it: a png of the image's size with an alpha
 * channel, whose fully transparent pixels mark the region to edit.
 *
 * Only the strokes are drawn on canvases, never the image itself, so a cross-origin image never taints them and
 * the mask can always be exported.
 */

/** A point in the pixels of the image (its natural size), not of the screen. */
export type MaskPoint = [x: number, y: number];

export interface MaskStroke {
  mode: "paint" | "erase";
  /** The brush diameter, in image pixels. */
  size: number;
  points: MaskPoint[];
}

/** Draws the strokes in order: paint adds to the region, erase removes from it. */
export function drawStrokes(ctx: CanvasRenderingContext2D, strokes: MaskStroke[], color: string) {
  for (const stroke of strokes) {
    drawStroke(ctx, stroke, color);
  }
  ctx.globalCompositeOperation = "source-over";
}

export function drawStroke(ctx: CanvasRenderingContext2D, stroke: MaskStroke, color: string) {
  const [first, ...rest] = stroke.points;
  if (!first) {
    return;
  }

  ctx.globalCompositeOperation = stroke.mode === "erase" ? "destination-out" : "source-over";
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = stroke.size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (rest.length === 0) {
    ctx.beginPath();
    ctx.arc(first[0], first[1], stroke.size / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(first[0], first[1]);
  for (const [x, y] of rest) {
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/**
 * Builds the mask png of an image of width x height: opaque everywhere, transparent where the strokes painted.
 * Resolves to null when nothing is painted, as the whole image is then edited and no mask is sent.
 */
export async function buildMaskPng(width: number, height: number, strokes: MaskStroke[]): Promise<Blob | null> {
  if (width <= 0 || height <= 0 || !strokes.some((s) => s.mode === "paint")) {
    return null;
  }

  const region = createCanvas(width, height);
  const regionCtx = region.getContext("2d", { willReadFrequently: true });
  if (!regionCtx) {
    throw new Error("canvas 2d context is unavailable");
  }
  drawStrokes(regionCtx, strokes, "#000");

  if (isBlank(regionCtx, width, height)) {
    return null;
  }

  const mask = createCanvas(width, height);
  const maskCtx = mask.getContext("2d");
  if (!maskCtx) {
    throw new Error("canvas 2d context is unavailable");
  }
  maskCtx.fillStyle = "#000";
  maskCtx.fillRect(0, 0, width, height);
  // Punch the painted region out of the opaque mask: those pixels get alpha 0.
  maskCtx.globalCompositeOperation = "destination-out";
  maskCtx.drawImage(region, 0, 0);

  return new Promise((resolve, reject) =>
    mask.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("failed to encode the mask"))), "image/png"),
  );
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function isBlank(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  const { data } = ctx.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] !== 0) {
      return false;
    }
  }
  return true;
}
