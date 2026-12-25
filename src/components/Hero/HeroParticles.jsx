"use client";
import { memo, useEffect, useRef } from "react";
import "./HeroParticles.css";

const PARTICLE_COUNT = 90;
const REPEL_RADIUS = 120;
const REPEL_RADIUS_SQ = REPEL_RADIUS * REPEL_RADIUS;
const REPEL_STRENGTH = 0.35;
const SPRITE_SIZE = 32;
const SPRITE_BASE_RADIUS = 2;

function createGlowSprite(color) {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const center = SPRITE_SIZE / 2;
  sctx.beginPath();
  sctx.arc(center, center, SPRITE_BASE_RADIUS, 0, Math.PI * 2);
  sctx.fillStyle = color;
  sctx.shadowBlur = 8;
  sctx.shadowColor = color;
  sctx.fill();
  return sprite;
}

function createParticle(w, h) {
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    size: 1 + Math.random() * 1.5,
    colorIndex: Math.random() < 0.5 ? 0 : 1,
  };
}

const HeroParticles = () => {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const sprites = [
      createGlowSprite("rgba(218,124,37,0.7)"),
      createGlowSprite("rgba(185,35,225,0.7)"),
    ];

    let animId = null;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let particles = [];
    let cachedRect = null;

    const heroEl = canvas.parentElement;

    const updateRect = () => {
      cachedRect = canvas.getBoundingClientRect();
    };

    const resize = () => {
      const rect = heroEl
        ? heroEl.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      const nextWidth = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextHeight = Math.max(1, Math.round(rect.height || window.innerHeight));

      if (canvas.width === nextWidth && canvas.height === nextHeight) {
        updateRect();
        return;
      }

      const prevWidth = canvas.width;
      const prevHeight = canvas.height;
      canvas.width = nextWidth;
      canvas.height = nextHeight;

      if (particles.length === 0 || prevWidth === 0 || prevHeight === 0) {
        particles = Array.from({ length: PARTICLE_COUNT }, () =>
          createParticle(nextWidth, nextHeight)
        );
      } else {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (p.x >= nextWidth) p.x %= nextWidth;
          if (p.y >= nextHeight) p.y %= nextHeight;
        }
      }

      updateRect();
    };

    resize();

    const draw = () => {
      animId = null;
      if (!isVisible || !isPageVisible) return;

      const w = canvas.width;
      const h = canvas.height;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const dx = p.x - mx;
        const dy = p.y - my;
        const distSq = dx * dx + dy * dy;

        if (distSq < REPEL_RADIUS_SQ && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const force = (REPEL_RADIUS - dist) / REPEL_RADIUS;
          const invDist = 1 / dist;
          p.vx += dx * invDist * force * REPEL_STRENGTH;
          p.vy += dy * invDist * force * REPEL_STRENGTH;
        }

        // dampen velocity to avoid runaway
        p.vx *= 0.98;
        p.vy *= 0.98;

        // move
        p.x += p.vx;
        p.y += p.vy;

        // toroidal wrap
        if (p.x < 0) p.x += w;
        else if (p.x > w) p.x -= w;
        if (p.y < 0) p.y += h;
        else if (p.y > h) p.y -= h;

        const scale = p.size / SPRITE_BASE_RADIUS;
        const drawSize = SPRITE_SIZE * scale;
        const half = drawSize * 0.5;
        ctx.drawImage(sprites[p.colorIndex], p.x - half, p.y - half, drawSize, drawSize);
      }

      animId = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (animId === null && isVisible && isPageVisible) {
        animId = requestAnimationFrame(draw);
      }
    };

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const handleMouseMove = (e) => {
      if (!cachedRect) updateRect();
      mouseRef.current.x = e.clientX - cachedRect.left;
      mouseRef.current.y = e.clientY - cachedRect.top;
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
    };

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) startLoop();
      else stopLoop();
    };

    if (heroEl) {
      heroEl.addEventListener("mousemove", handleMouseMove, { passive: true });
      heroEl.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    }
    window.addEventListener("scroll", updateRect, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const ro = new ResizeObserver(resize);
    if (heroEl) ro.observe(heroEl);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    if (heroEl) io.observe(heroEl);

    startLoop();

    return () => {
      stopLoop();
      if (heroEl) {
        heroEl.removeEventListener("mousemove", handleMouseMove);
        heroEl.removeEventListener("mouseleave", handleMouseLeave);
      }
      window.removeEventListener("scroll", updateRect);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-particles-canvas" aria-hidden="true" />;
};

export default memo(HeroParticles);
