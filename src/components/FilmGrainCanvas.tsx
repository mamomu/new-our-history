import React, { useEffect, useRef } from 'react';

interface FilmGrainCanvasProps {
  reducedMotion: boolean;
}

/**
 * Analog 35mm film grain & subtle warm anamorphic light-leak HTML5 Canvas overlay.
 */
export const FilmGrainCanvas: React.FC<FilmGrainCanvasProps> = ({ reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Low internal grain buffer scaled up smoothly for crisp, fast 35mm texture
    const w = 180;
    const h = 180;
    canvas.width = w;
    canvas.height = h;

    const imageData = ctx.createImageData(w, h);
    const data = imageData.data;

    let frameId = 0;
    let lastTick = 0;

    const drawGrain = (now: number) => {
      if (!reducedMotion) {
        frameId = requestAnimationFrame(drawGrain);
      }
      if (now - lastTick < 85 && lastTick !== 0) return;
      lastTick = now;

      for (let i = 0; i < data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 11; // ultra-subtle analog grain
      }
      ctx.putImageData(imageData, 0, 0);
    };

    drawGrain(0);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[2] w-full h-full pointer-events-none opacity-45 mix-blend-overlay"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
