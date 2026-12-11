"use client";

import { cn } from "@heroui/styles";
import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { drawStroke, drawStrokes, MaskPoint, MaskStroke } from "./mask";

export interface MaskCanvasProps {
  /** The url of the image to paint the region on. */
  url: string;
  alt?: string;
  mode: MaskStroke["mode"];
  /** The brush diameter, in screen pixels: a stroke keeps the same look whatever the zoom of the image. */
  brushSize: number;
  strokes: MaskStroke[];
  onStroke: (stroke: MaskStroke) => void;
  /** The natural size of the image, once loaded: the size of the mask. */
  onLoad?: (width: number, height: number) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * The image with a canvas of its natural size laid over it, on which the user paints the region to edit. The
 * canvas is scaled to the displayed image by CSS, so the strokes are kept in image pixels. The image is fitted
 * into the box of the component, so it takes whatever room the layout leaves, on a phone too.
 */
export function MaskCanvas({
  url,
  alt,
  mode,
  brushSize,
  strokes,
  onStroke,
  onLoad,
  disabled = false,
  className,
}: MaskCanvasProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const drawing = useRef<MaskStroke | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);

  // The room of the component; the image is fitted into it, keeping its aspect ratio.
  useEffect(() => {
    const element = boxRef.current;
    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = size && box ? Math.min(box.width / size.width, box.height / size.height, 1) : 0;

  // The tint of the region follows the theme: the canvas takes the accent as its text color.
  const color = useCallback(() => {
    const canvas = canvasRef.current;
    return canvas ? getComputedStyle(canvas).color : "#000";
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !size) {
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawStrokes(ctx, strokes, color());
  }, [strokes, size, color]);

  /** The point of the event in image pixels, and the screen-to-image scale. */
  const locate = (e: PointerEvent<HTMLCanvasElement>): [MaskPoint, number] => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width > 0 ? canvas.width / rect.width : 1;
    return [[(e.clientX - rect.left) * scale, (e.clientY - rect.top) * scale], scale];
  };

  const moveCursor = (e: PointerEvent<HTMLCanvasElement>) => {
    const cursor = cursorRef.current;
    if (!cursor) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    cursor.style.transform = `translate(${e.clientX - rect.left - brushSize / 2}px, ${e.clientY - rect.top - brushSize / 2}px)`;
    cursor.style.opacity = "1";
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    // A second finger on a touch screen is not a new stroke.
    if (disabled || e.button !== 0 || !e.isPrimary || drawing.current) {
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    const [point, scale] = locate(e);
    drawing.current = { mode, size: brushSize * scale, points: [point] };

    const ctx = e.currentTarget.getContext("2d");
    if (ctx) {
      drawStroke(ctx, drawing.current, color());
      ctx.globalCompositeOperation = "source-over";
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary) {
      return;
    }

    moveCursor(e);
    const stroke = drawing.current;
    if (!stroke) {
      return;
    }

    const [point] = locate(e);
    const previous = stroke.points[stroke.points.length - 1];
    stroke.points.push(point);

    // Only the new segment is drawn while painting; the whole canvas is redrawn once the stroke is committed.
    const ctx = e.currentTarget.getContext("2d");
    if (ctx && previous) {
      drawStroke(ctx, { ...stroke, points: [previous, point] }, color());
      ctx.globalCompositeOperation = "source-over";
    }
  };

  const finish = () => {
    const stroke = drawing.current;
    drawing.current = null;
    if (stroke) {
      onStroke(stroke);
    }
  };

  return (
    <div ref={boxRef} className={cn("relative flex items-center justify-center", className)}>
      {/* The stage takes the fitted size of the image; it is hidden until the image and the box are measured. */}
      <div
        className={cn("relative", scale === 0 && "invisible")}
        style={size ? { width: size.width * scale, height: size.height * scale } : undefined}
      >
        {/* The images come from the media api with a signed url and an unknown size, so next/image adds nothing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={alt ?? ""}
          draggable={false}
          className="block size-full rounded-xl select-none"
          onLoad={(e) => {
            const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
            setSize({ width, height });
            onLoad?.(width, height);
          }}
        />
        {size && (
          <>
            <canvas
              ref={canvasRef}
              width={size.width}
              height={size.height}
              className={cn(
                "text-accent absolute inset-0 size-full touch-none rounded-xl opacity-50",
                disabled ? "cursor-not-allowed" : "cursor-none",
              )}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finish}
              onPointerCancel={finish}
              onPointerLeave={() => {
                if (cursorRef.current) {
                  cursorRef.current.style.opacity = "0";
                }
              }}
            />
            {!disabled && (
              <div
                ref={cursorRef}
                aria-hidden
                className="pointer-events-none absolute top-0 left-0 rounded-full border-2 border-white opacity-0 shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
                style={{ width: brushSize, height: brushSize }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
