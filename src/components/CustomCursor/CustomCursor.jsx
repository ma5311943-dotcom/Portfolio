"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const MotionDiv = motion.div;
const MotionSpan = motion.span;
const IDLE_SCALE = 34 / 72;

const CustomCursor = () => {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const followerX = useSpring(x, { stiffness: 280, damping: 26, mass: 0.45 });
  const followerY = useSpring(y, { stiffness: 280, damping: 26, mass: 0.45 });
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointerPosition = { x: -100, y: -100 };
    let lastTarget = null;
    let lastVisible = false;
    let lastActive = false;
    let lastLabel = "";
    let scrollRafId = null;

    const commitVisible = (nextVisible) => {
      if (nextVisible !== lastVisible) {
        lastVisible = nextVisible;
        setVisible(nextVisible);
      }
    };

    const commitTargetState = (nextActive, nextLabel) => {
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActive(nextActive);
      }
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const updateCursorTarget = (target) => {
      if (target?.closest("input, textarea, [contenteditable='true']")) {
        commitVisible(false);
        commitTargetState(false, "");
        return;
      }

      commitVisible(true);
      const interactive = target?.closest("a, button, [data-cursor], [data-cursor-label]");
      commitTargetState(
        Boolean(interactive),
        interactive?.getAttribute("data-cursor-label") ||
          (interactive?.tagName === "BUTTON" ? "CLICK" : interactive ? "OPEN" : ""),
      );
    };

    const updateCursorMode = () => {
      const enabled = pointerQuery.matches && !motionQuery.matches;
      document.body.classList.toggle("custom-cursor-enabled", enabled);
      lastTarget = null;
      commitVisible(false);
      if (!enabled) {
        commitTargetState(false, "");
      }
    };

    const handlePointerMove = (event) => {
      if (!pointerQuery.matches || motionQuery.matches) return;
      pointerPosition.x = event.clientX;
      pointerPosition.y = event.clientY;
      x.set(event.clientX);
      y.set(event.clientY);

      const target = event.target instanceof Element ? event.target : null;
      if (target !== lastTarget) {
        lastTarget = target;
        updateCursorTarget(target);
      } else if (!lastVisible) {
        commitVisible(true);
      }
    };

    const handlePointerOver = (event) => {
      if (!pointerQuery.matches || motionQuery.matches) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target === lastTarget) return;
      lastTarget = target;
      updateCursorTarget(target);
    };

    const handleScroll = () => {
      if (
        scrollRafId !== null ||
        pointerPosition.x < 0 ||
        !pointerQuery.matches ||
        motionQuery.matches
      ) {
        return;
      }

      scrollRafId = requestAnimationFrame(() => {
        scrollRafId = null;
        const target = document.elementFromPoint(pointerPosition.x, pointerPosition.y);
        if (target !== lastTarget) {
          lastTarget = target;
          updateCursorTarget(target);
        }
      });
    };

    const hideCursor = () => {
      lastTarget = null;
      pointerPosition.x = -100;
      pointerPosition.y = -100;
      commitVisible(false);
      commitTargetState(false, "");
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, true);
    document.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    window.addEventListener("blur", hideCursor);
    document.documentElement.addEventListener("pointerleave", hideCursor);
    pointerQuery.addEventListener("change", updateCursorMode);
    motionQuery.addEventListener("change", updateCursorMode);
    updateCursorMode();

    return () => {
      if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerover", handlePointerOver, true);
      document.removeEventListener("scroll", handleScroll, { capture: true, passive: true });
      window.removeEventListener("blur", hideCursor);
      document.documentElement.removeEventListener("pointerleave", hideCursor);
      pointerQuery.removeEventListener("change", updateCursorMode);
      motionQuery.removeEventListener("change", updateCursorMode);
      document.body.classList.remove("custom-cursor-enabled");
    };
  }, [x, y]);

  return (
    <>
      <MotionDiv
        className={`cursor-follower${active ? " is-active" : ""}`}
        aria-hidden="true"
        style={{ x: followerX, y: followerY }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.18 }}
      >
        <MotionSpan
          className="cursor-follower-ring"
          animate={{ scale: active ? 1 : IDLE_SCALE }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        />
        <span className="cursor-follower-label">{label}</span>
      </MotionDiv>
      <MotionDiv
        className="cursor-dot"
        aria-hidden="true"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0, scale: active ? 0.65 : 1 }}
        transition={{ duration: 0.18 }}
      />
    </>
  );
};

export default CustomCursor;
