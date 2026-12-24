import React, { useEffect, useRef } from 'react';
import type { SpriteFrame } from '../game/sprites';

interface SpritePortraitProps {
  frame: SpriteFrame | null | undefined;
  size?: number;
  alt: string;
  className?: string;
}

/**
 * Renders a single pixel-tight cropped frame from an auto-sliced SpriteBank onto a crisp HiDPI canvas.
 */
export const SpritePortrait: React.FC<SpritePortraitProps> = ({
  frame,
  size = 64,
  alt,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pad = size * 0.06 * dpr;
    const availW = canvas.width - pad * 2;
    const availH = canvas.height - pad * 2;
    const scale = Math.min(availW / Math.max(1, frame.sw), availH / Math.max(1, frame.sh));
    const dw = frame.sw * scale;
    const dh = frame.sh * scale;
    const dx = (canvas.width - dw) / 2;
    const dy = (canvas.height - dh) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, dx, dy, dw, dh);
  }, [frame, size]);

  if (!frame) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{ width: size, height: size }}
        className={`rounded-lg bg-[#1d2d4a] border border-[#f5c75d]/20 ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      style={{ width: size, height: size }}
      className={`block shrink-0 ${className}`}
    />
  );
};
