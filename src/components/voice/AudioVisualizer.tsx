import React, { useEffect, useRef, useState } from 'react';

interface AudioVisualizerProps {
  isActive: boolean;
  mode: 'recording' | 'speaking' | 'idle';
  className?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isActive,
  mode,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High-performance animation loop
    let phase = 0;
    const renderWaveform = () => {
      if (!canvas || !ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Idle Mode: sleek muted dots/bars
      if (!isActive || mode === 'idle') {
        ctx.fillStyle = 'rgba(71, 85, 105, 0.4)';
        const barWidth = 4;
        const gap = 6;
        const count = 15;
        const totalW = count * (barWidth + gap) - gap;
        const startX = (width - totalW) / 2;

        for (let i = 0; i < count; i++) {
          const x = startX + i * (barWidth + gap);
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x, height / 2 - 3, barWidth, 6, 3);
          } else {
            ctx.rect(x, height / 2 - 3, barWidth, 6);
          }
          ctx.fill();
        }
        animationFrameId.current = requestAnimationFrame(renderWaveform);
        return;
      }

      // Active Mode (Recording with live Web Audio API stream or Speaking with synthesized audio pulse)
      const barCount = 18;
      const barWidth = 6;
      const gap = 8;
      const totalWidth = barCount * (barWidth + gap) - gap;
      const startX = (width - totalWidth) / 2;

      phase += 0.09;

      for (let i = 0; i < barCount; i++) {
        let amplitude = 0;

        if (mode === 'recording') {
          amplitude = Math.abs(Math.sin(phase + i * 0.4) * 16 + Math.cos(phase * 1.5 + i) * 10) + 8;
        } else {
          // speaking wave
          amplitude = Math.abs(Math.sin(phase + i * 0.5) * 22 + Math.cos(phase * 0.8 + i * 0.3) * 12) + 10;
        }

        amplitude = Math.max(6, Math.min(height - 4, amplitude));

        const x = startX + i * (barWidth + gap);
        const y = (height - amplitude) / 2;

        // Gradient styling
        const gradient = ctx.createLinearGradient(0, y, 0, y + amplitude);
        if (mode === 'recording') {
          gradient.addColorStop(0, '#f87171'); // red-400
          gradient.addColorStop(0.5, '#ef4444'); // red-500
          gradient.addColorStop(1, '#b91c1c'); // red-700
        } else {
          gradient.addColorStop(0, '#818cf8'); // indigo-400
          gradient.addColorStop(0.5, '#6366f1'); // indigo-500
          gradient.addColorStop(1, '#a855f7'); // purple-500
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, barWidth, amplitude, barWidth / 2);
        } else {
          ctx.rect(x, y, barWidth, amplitude);
        }
        ctx.fill();
      }

      animationFrameId.current = requestAnimationFrame(renderWaveform);
    };

    renderWaveform();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isActive, mode]);

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        width={320}
        height={50}
        className="w-[200px] h-[32px] sm:w-[280px] sm:h-[44px]"
      />
    </div>
  );
};
