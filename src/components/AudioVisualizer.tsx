import { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  isPlaying: boolean;
  bpm: number;
}

export function AudioVisualizer({ analyser, isPlaying, bpm }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const barCount = 56;
    const freqData = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const render = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(rect.width * dpr) ||
        canvas.height !== Math.round(rect.height * dpr)
      ) {
        canvas.width = Math.max(1, Math.round(rect.width * dpr));
        canvas.height = Math.max(1, Math.round(rect.height * dpr));
      }

      const w = canvas.width;
      const h = canvas.height;
      const midY = h / 2;
      ctx.clearRect(0, 0, w, h);

      // Subtle center reference hairline
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
      ctx.lineWidth = Math.max(1, dpr * 0.75);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      const gap = Math.max(2 * dpr, w * 0.0055);
      const barWidth = Math.max(2 * dpr, (w - gap * (barCount - 1)) / barCount);

      if (analyser && isPlaying && freqData) {
        analyser.getByteFrequencyData(freqData);
      }

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#fde68a');
      grad.addColorStop(0.5, '#f59e0b');
      grad.addColorStop(1, '#ea580c');

      for (let i = 0; i < barCount; i++) {
        let magnitude = 0.08;
        if (analyser && isPlaying && freqData) {
          const idx = Math.min(
            freqData.length - 1,
            Math.floor((i / barCount) * (freqData.length * 0.55))
          );
          magnitude = Math.max(0.08, freqData[idx] / 255);
        } else {
          const phase = time * 0.002 * (bpm / 100) + i * 0.25;
          const envelope = Math.sin((i / (barCount - 1)) * Math.PI);
          magnitude = 0.06 + 0.16 * envelope * (Math.sin(phase) * 0.5 + 0.5);
        }

        const barH = Math.max(4 * dpr, magnitude * (h - 8 * dpr));
        const x = i * (barWidth + gap);
        const y = midY - barH / 2;
        const radius = Math.min(barWidth / 2, 3 * dpr);

        ctx.fillStyle = grad;
        ctx.globalAlpha = isPlaying ? 0.95 : 0.45;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, radius);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [analyser, isPlaying, bpm]);

  return (
    <div className="relative h-20 w-full rounded-xl overflow-hidden bg-zinc-950 border border-white/10 px-3.5 py-2 shadow-inner">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label="Audio waveform visualizer"
      />
    </div>
  );
}
