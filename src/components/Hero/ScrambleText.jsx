"use client";
import { useEffect, useRef } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";

const ScrambleText = ({ text, className, triggerOnMount = true }) => {
  const spanRef = useRef(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!triggerOnMount || !el) return undefined;

    let frameId;
    let startTime = null;
    const scrambleDuration = 600; // ms of pure scramble
    const revealDuration = 800;   // ms to progressively reveal

    const mountTimeout = setTimeout(() => {
      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;

        if (elapsed < scrambleDuration) {
          let scrambled = "";
          for (let i = 0; i < text.length; i += 1) {
            const ch = text[i];
            scrambled += ch === " " ? " " : CHARS[Math.floor(Math.random() * CHARS.length)];
          }
          el.textContent = scrambled;
          frameId = requestAnimationFrame(animate);
        } else {
          const revealElapsed = elapsed - scrambleDuration;
          const revealProgress = Math.min(revealElapsed / revealDuration, 1);
          const revealCount = Math.floor(revealProgress * text.length);

          let result = "";
          for (let i = 0; i < text.length; i += 1) {
            const ch = text[i];
            if (i < revealCount || ch === " ") {
              result += ch;
            } else {
              result += CHARS[Math.floor(Math.random() * CHARS.length)];
            }
          }

          el.textContent = result;

          if (revealProgress < 1) {
            frameId = requestAnimationFrame(animate);
          } else {
            el.textContent = text;
          }
        }
      };

      frameId = requestAnimationFrame(animate);
    }, 600);

    return () => {
      clearTimeout(mountTimeout);
      if (frameId) cancelAnimationFrame(frameId);
      el.textContent = text;
    };
  }, [text, triggerOnMount]);

  return (
    <span ref={spanRef} className={className}>
      {text}
    </span>
  );
};

export default ScrambleText;
