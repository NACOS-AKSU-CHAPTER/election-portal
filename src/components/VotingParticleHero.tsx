import React, { useEffect, useRef, useState } from "react";
import { Eye, Layers, Sparkles, Wand2 } from "lucide-react";

interface Particle {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  vx: number;
  vy: number;
  vz: number;
  r: number;
  g: number;
  b: number;
  size: number;
  phase: number;
}

interface VotingParticleHeroProps {
  imageSrc?: string;
  ballotsCount?: number;
  activeRacesCount?: number;
}

type RenderMode = "particles" | "hybrid" | "artwork";

export const VotingParticleHero: React.FC<VotingParticleHeroProps> = ({
  imageSrc = "/voting-hero.jpg",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef({
    x: 0,
    y: 0,
    nx: 0,
    ny: 0,
    active: false,
  });
  const rotationRef = useRef({ rx: 0, ry: 0 });
  const modeRef = useRef<RenderMode>("particles");

  const [mode, setMode] = useState<RenderMode>("particles");
  const [loaded, setLoaded] = useState(false);
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const triggerBurst = () => {
    const list = particlesRef.current;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const angle = Math.random() * Math.PI * 2;
      const elevation = (Math.random() - 0.5) * Math.PI;
      const force = 14 + Math.random() * 26;
      p.vx += Math.cos(angle) * Math.cos(elevation) * force;
      p.vy += Math.sin(angle) * Math.cos(elevation) * force;
      p.vz += Math.sin(elevation) * force * 1.4;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = container.clientWidth || 640;
    let height = Math.round((width * 10) / 15);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth || 640;
      height = Math.round((width * 10) / 15);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;

    const buildParticles = () => {
      const sampleW = 240;
      const sampleH = Math.round((sampleW * 9) / 16);
      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, sampleW, sampleH);

      // Crop slightly tighter around the centered voting sculpture so it fills the hero boldly
      const imgW = img.naturalWidth || 1600;
      const imgH = img.naturalHeight || 900;
      const cropX = imgW * 0.12;
      const cropY = imgH * 0.04;
      const cropW = imgW * 0.76;
      const cropH = imgH * 0.92;

      octx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;

      const particles: Particle[] = [];
      const step = 2; // crisp ~7,000 dense particles
      const scaleX = (width * 1.06) / sampleW;
      const scaleY = (height * 1.02) / sampleH;

      for (let py = 0; py < sampleH; py += step) {
        for (let px = 0; px < sampleW; px += step) {
          const idx = (py * sampleW + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          // Skip pure/near-white studio background pixels
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
          const maxCh = Math.max(r, g, b);
          const minCh = Math.min(r, g, b);
          const chroma = maxCh - minCh;
          if (a < 80 || (luminance > 230 && chroma < 18)) continue;

          const tx = (px - sampleW / 2) * scaleX;
          const ty = (py - sampleH / 2) * scaleY;

          // Volumetric 3D depth based on darkness + emerald prominence
          const greenBoost = Math.max(0, g - (r + b) * 0.5) / 255;
          const depthSignal = (1 - luminance / 255) * 90 + greenBoost * 50;
          const radial = Math.hypot(px - sampleW / 2, py - sampleH / 2) / (sampleW * 0.5);
          const tz = depthSignal - radial * 24 + (Math.random() - 0.5) * 8;

          const spawnAngle = Math.random() * Math.PI * 2;
          const spawnDist = 180 + Math.random() * 260;

          particles.push({
            x: Math.cos(spawnAngle) * spawnDist,
            y: Math.sin(spawnAngle) * spawnDist,
            z: (Math.random() - 0.5) * 320,
            tx,
            ty,
            tz,
            vx: 0,
            vy: 0,
            vz: 0,
            r,
            g,
            b,
            size: luminance < 115 ? 2.55 : 2.15,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      particlesRef.current = particles;
      setLoaded(true);
    };

    const buildCutout = () => {
      const cw = 960;
      const ch = Math.round((cw * 9) / 16);
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const cctx = c.getContext("2d");
      if (!cctx) return;

      cctx.drawImage(img, 0, 0, cw, ch);
      const imgData = cctx.getImageData(0, 0, cw, ch);
      const d = imgData.data;
      const total = cw * ch;
      const visited = new Uint8Array(total);
      const bgMask = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const isBgPixel = (pIdx: number) => {
        const i = pIdx * 4;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        return lum > 205 && chroma < 24;
      };

      const enqueue = (x: number, y: number) => {
        const idx = y * cw + x;
        if (visited[idx]) return;
        visited[idx] = 1;
        if (isBgPixel(idx)) {
          bgMask[idx] = 1;
          queue[tail++] = idx;
        }
      };

      // Seed BFS from all 4 outer borders so only connected studio background is removed
      for (let x = 0; x < cw; x++) {
        enqueue(x, 0);
        enqueue(x, ch - 1);
      }
      for (let y = 0; y < ch; y++) {
        enqueue(0, y);
        enqueue(cw - 1, y);
      }

      while (head < tail) {
        const cur = queue[head++];
        const x = cur % cw;
        const y = (cur - x) / cw;
        if (x > 0) enqueue(x - 1, y);
        if (x < cw - 1) enqueue(x + 1, y);
        if (y > 0) enqueue(x, y - 1);
        if (y < ch - 1) enqueue(x, y + 1);
      }

      // Clear background pixels and softly feather 1px edge
      for (let i = 0; i < total; i++) {
        if (bgMask[i]) {
          d[i * 4 + 3] = 0;
        } else {
          const x = i % cw;
          const y = (i - x) / cw;
          let bgNeighbors = 0;
          if (x > 0 && bgMask[i - 1]) bgNeighbors++;
          if (x < cw - 1 && bgMask[i + 1]) bgNeighbors++;
          if (y > 0 && bgMask[i - cw]) bgNeighbors++;
          if (y < ch - 1 && bgMask[i + cw]) bgNeighbors++;
          if (bgNeighbors > 0) {
            d[i * 4 + 3] = Math.round(d[i * 4 + 3] * (1 - bgNeighbors * 0.2));
          }
        }
      }

      cctx.putImageData(imgData, 0, 0);
      setCutoutUrl(c.toDataURL("image/png"));
    };

    img.onload = () => {
      buildParticles();
      buildCutout();
    };

    const handleResize = () => {
      resize();
      if (img.complete && img.naturalWidth > 0) {
        buildParticles();
      }
    };
    window.addEventListener("resize", handleResize);

    const focalLength = 540;

    const render = (time: number) => {
      rafId = requestAnimationFrame(render);
      const t = time * 0.001;

      ctx.clearRect(0, 0, width, height);

      if (modeRef.current === "artwork") {
        return;
      }

      const list = particlesRef.current;
      if (list.length === 0) return;

      const targetRy = pointerRef.current.active
        ? pointerRef.current.nx * 0.34
        : Math.sin(t * 0.55) * 0.13;
      const targetRx = pointerRef.current.active
        ? -pointerRef.current.ny * 0.22
        : Math.cos(t * 0.45) * 0.05;

      rotationRef.current.ry += (targetRy - rotationRef.current.ry) * 0.07;
      rotationRef.current.rx += (targetRx - rotationRef.current.rx) * 0.07;

      const cosY = Math.cos(rotationRef.current.ry);
      const sinY = Math.sin(rotationRef.current.ry);
      const cosX = Math.cos(rotationRef.current.rx);
      const sinX = Math.sin(rotationRef.current.rx);

      const cx = width / 2;
      const cy = height / 2;
      const mx = pointerRef.current.x - cx;
      const my = pointerRef.current.y - cy;
      const repulseRadius = 82;

      const projected: Array<{
        sx: number;
        sy: number;
        scale: number;
        z: number;
        r: number;
        g: number;
        b: number;
        size: number;
      }> = [];

      for (let i = 0; i < list.length; i++) {
        const p = list[i];

        const waveZ = Math.sin(t * 1.8 + p.phase + p.tx * 0.015) * 4;
        const goalX = p.tx;
        const goalY = p.ty;
        const goalZ = p.tz + waveZ;

        p.vx += (goalX - p.x) * 0.078;
        p.vy += (goalY - p.y) * 0.078;
        p.vz += (goalZ - p.z) * 0.078;

        if (pointerRef.current.active) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const distSq = dx * dx + dy * dy;
          if (distSq < repulseRadius * repulseRadius && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repulseRadius) * 6.5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            p.vz += force * 2.2;
          }
        }

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.vz *= 0.82;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const perspective = focalLength / (focalLength + z2 + 100);
        if (perspective <= 0.1) continue;

        projected.push({
          sx: cx + x1 * perspective,
          sy: cy + y2 * perspective,
          scale: perspective,
          z: z2,
          r: p.r,
          g: p.g,
          b: p.b,
          size: p.size,
        });
      }

      projected.sort((a, b) => b.z - a.z);

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const radius = Math.max(1.1, pt.size * pt.scale);
        const alpha = Math.min(1, Math.max(0.55, pt.scale * 1.15));
        ctx.fillStyle = `rgba(${pt.r}, ${pt.g}, ${pt.b}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [imageSrc]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = {
      x,
      y,
      nx: (x / rect.width) * 2 - 1,
      ny: (y / rect.height) * 2 - 1,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div className="relative w-full select-none group">
      {/* Borderless, transparent interactive 3D stage */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={mode !== "artwork" ? triggerBurst : undefined}
        className="relative w-full cursor-crosshair overflow-visible"
        style={{ aspectRatio: "15 / 10" }}
      >
        {/* Transparent Cutout Artwork (zero background rectangle or box corners) */}
        {cutoutUrl && (
          <img
            src={cutoutUrl}
            alt="NACOS Students Voting"
            className={`absolute inset-0 w-full h-full object-contain scale-105 transition-opacity duration-500 pointer-events-none ${
              mode === "artwork"
                ? "opacity-100"
                : mode === "hybrid"
                ? "opacity-40"
                : "opacity-0"
            }`}
          />
        )}

        {/* 3D Particle Canvas */}
        <canvas
          ref={canvasRef}
          className={`relative z-10 block w-full h-full transition-opacity duration-500 ${
            mode === "artwork" ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />

        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-primary">
            Assembling 3D particle sculpture...
          </div>
        )}
      </div>

      {/* Subtle floating controls below the sculpture (no outer box or dividing lines) */}
      <div className="mt-2 flex items-center justify-center gap-2 opacity-75 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={triggerBurst}
          title="Disperse & reform particles"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-primary/15 text-[11px] font-bold text-primary hover:bg-primary hover:text-white transition-colors"
        >
          <Wand2 className="h-3 w-3" />
          Burst
        </button>

        <div className="inline-flex items-center rounded-full bg-white/80 backdrop-blur-sm border border-primary/15 p-0.5">
          {(
            [
              { id: "particles", label: "3D", icon: Sparkles },
              { id: "hybrid", label: "Holo", icon: Layers },
              { id: "artwork", label: "Art", icon: Eye },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-colors ${
                mode === id ? "bg-primary text-white" : "text-primary hover:bg-secondary"
              }`}
            >
              <Icon className="h-3 w-3" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
