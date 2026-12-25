"use client";

import { memo, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiDocker,
  SiJavascript,
} from "react-icons/si";
import "./HeroPortrait3D.css";

const ORBIT_BADGES = [
  { icon: SiReact, label: "React", color: "#61dafb", delay: 0, duration: 3 },
  { icon: SiNextdotjs, label: "Next.js", color: "#ffffff", delay: 0.5, duration: 3.7 },
  { icon: SiNodedotjs, label: "Node.js", color: "#68a063", delay: 1, duration: 4.4 },
  { icon: SiMongodb, label: "MongoDB", color: "#47a248", delay: 1.5, duration: 3 },
  { icon: SiDocker, label: "Docker", color: "#2496ed", delay: 2, duration: 3.7 },
  { icon: SiJavascript, label: "JS", color: "#f7df1e", delay: 2.5, duration: 4.4 },
];

const HeroPortrait3D = ({ src, alt }) => {
  const cardRef = useRef(null);
  const rectRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const glareX = useMotionValue(0);
  const glareY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 220, mass: 0.5 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [16, -16]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-16, 16]), springConfig);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = rectRef.current || cardRef.current.getBoundingClientRect();
    rectRef.current = rect;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);
    glareX.set(mouseX);
    glareY.set(mouseY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rectRef.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <div className="hero-3d-wrapper">
      {/* Background ambient multi-color glow */}
      <div className="hero-3d-glow" aria-hidden="true" />

      {/* Orbiting Floating Tech Badges */}
      <div className="hero-orbit-container" aria-hidden="true">
        {ORBIT_BADGES.map((badge, idx) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.label}
              className={`hero-orbit-badge badge-${idx}`}
              style={{
                animationDuration: `${badge.duration}s`,
                animationDelay: `${badge.delay}s`,
              }}
              title={badge.label}
            >
              <Icon style={{ color: badge.color }} />
            </div>
          );
        })}
      </div>

      {/* Floating 3D card */}
      <motion.div
        ref={cardRef}
        className="hero-3d-card"
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ scale: 1.03 }}
        transition={{ duration: 0.25 }}
      >
        {/* Holographic animated gradient border */}
        <div className="hero-3d-border" aria-hidden="true" />

        {/* Inner container */}
        <div className="hero-3d-inner">
          <Image
            src={src}
            alt={alt}
            fill
            preload
            sizes="(max-width: 480px) 200px, (max-width: 768px) 230px, 300px"
            className="hero-3d-img"
          />

          {/* Dynamic 3D specular light glare */}
          <motion.div
            className="hero-3d-glare"
            style={{
              opacity: isHovered ? 0.45 : 0,
              x: glareX,
              y: glareY,
            }}
            aria-hidden="true"
          />

          {/* Subtle bottom shadow vignette */}
          <div className="hero-3d-vignette" aria-hidden="true" />
        </div>
      </motion.div>
    </div>
  );
};

export default memo(HeroPortrait3D);
