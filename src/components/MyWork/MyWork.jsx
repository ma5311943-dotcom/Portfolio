"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./MyWork.css";
import projectsData from "../../lib/data.json";
import LetterReveal from "../LetterReveal/LetterReveal";
import Reveal from "../Reveal/Reveal";
import Magnetic from "../Magnetic/Magnetic";

gsap.registerPlugin(ScrollTrigger);

const featuredIds = ["ilyas-ka-gpt", "pharma-ease", "lms", "vetement"];

const MyWork = () => {
  const router = useRouter();
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const hoverLockRef = useRef(false);
  const hoverTimeoutRef = useRef(null);
  const pointerStateRef = useRef(new WeakMap());
  const scrollTickRef = useRef(0);
  const featuredProjects = projectsData.filter((project) => featuredIds.includes(project.id));
  const otherProjects = projectsData.filter((project) => !featuredIds.includes(project.id));
  const allProjects = [...featuredProjects, ...otherProjects];

  const handleProjectClick = (project) => {
    router.push(`/project/${project.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const centerHoveredProject = (event) => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (
      !stage ||
      !track ||
      stage.classList.contains("featured-stage-pinned") ||
      hoverLockRef.current ||
      window.matchMedia("(hover: none)").matches
    ) {
      return;
    }

    const card = event.currentTarget;
    const cardLeft = track.offsetLeft + card.offsetLeft;
    const left = cardLeft - (stage.clientWidth - card.clientWidth) / 2;
    stage.scrollTo({ left, behavior: "smooth" });

    hoverLockRef.current = true;
    window.clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = window.setTimeout(() => {
      hoverLockRef.current = false;
    }, 700);
  };

  const focusProject = (event, index) => {
    const stage = stageRef.current;
    if (event.type === "focus" && stage?.classList.contains("featured-stage-pinned")) {
      const scrollTrigger = scrollTriggerRef.current;
      if (scrollTrigger) {
        const progress = index / Math.max(allProjects.length - 1, 1);
        scrollTrigger.scroll(
          scrollTrigger.start + progress * (scrollTrigger.end - scrollTrigger.start),
        );
      }
      return;
    }

    centerHoveredProject(event);
  };

  const cacheCardMetrics = (card) => {
    const state = {
      bounds: card.getBoundingClientRect(),
      scrollTick: scrollTickRef.current,
      glowEl: card.querySelector(".featured-card-glow"),
      mediaEl: card.querySelector(".featured-card-media"),
      rafId: null,
      clientX: 0,
      clientY: 0,
    };
    pointerStateRef.current.set(card, state);
    return state;
  };

  const handleCardPointerEnter = (event) => {
    if (event.pointerType === "mouse") {
      cacheCardMetrics(event.currentTarget);
    }
    centerHoveredProject(event);
  };

  const updateProjectPointer = (event) => {
    if (event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    let state = pointerStateRef.current.get(card);
    if (!state) {
      state = cacheCardMetrics(card);
    }
    state.clientX = event.clientX;
    state.clientY = event.clientY;

    if (state.rafId !== null) return;
    state.rafId = requestAnimationFrame(() => {
      state.rafId = null;
      if (state.scrollTick !== scrollTickRef.current) {
        state.bounds = card.getBoundingClientRect();
        state.scrollTick = scrollTickRef.current;
      }
      const bounds = state.bounds;
      if (!bounds.width || !bounds.height) return;
      const localX = state.clientX - bounds.left;
      const localY = state.clientY - bounds.top;

      if (state.glowEl) {
        state.glowEl.style.transform = `translate3d(${localX}px, ${localY}px, 0)`;
      }
      if (state.mediaEl) {
        state.mediaEl.style.setProperty("--image-x", `${(localX / bounds.width - 0.5) * -10}px`);
        state.mediaEl.style.setProperty("--image-y", `${(localY / bounds.height - 0.5) * -10}px`);
      }
    });
  };

  const resetProjectPointer = (event) => {
    const card = event.currentTarget;
    const state = pointerStateRef.current.get(card);
    if (state?.rafId !== null && state?.rafId !== undefined) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    const glowEl = state?.glowEl || card.querySelector(".featured-card-glow");
    const mediaEl = state?.mediaEl || card.querySelector(".featured-card-media");
    if (glowEl) {
      glowEl.style.transform = "";
    }
    if (mediaEl) {
      mediaEl.style.setProperty("--image-x", "0px");
      mediaEl.style.setProperty("--image-y", "0px");
    }
    pointerStateRef.current.delete(card);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return undefined;

    const media = gsap.matchMedia();
    media.add("(min-height: 520px) and (prefers-reduced-motion: no-preference)", () => {
      if (allProjects.length < 2) return undefined;

      stage.classList.add("featured-stage-pinned");
      const getDistance = () => {
        const lastCard = track.lastElementChild;
        if (!lastCard) return 0;
        return Math.max(
          0,
          lastCard.offsetLeft + lastCard.clientWidth / 2 - stage.clientWidth / 2,
        );
      };
      const railTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: stage,
          start: "center center",
          end: () => `+=${getDistance()}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      scrollTriggerRef.current = railTween.scrollTrigger;

      return () => {
        railTween.scrollTrigger?.kill();
        scrollTriggerRef.current = null;
        gsap.set(track, { clearProps: "transform" });
        stage.classList.remove("featured-stage-pinned");
      };
    });

    const handleInvalidateBounds = () => {
      scrollTickRef.current += 1;
    };
    window.addEventListener("scroll", handleInvalidateBounds, { passive: true });
    window.addEventListener("resize", handleInvalidateBounds, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleInvalidateBounds);
      window.removeEventListener("resize", handleInvalidateBounds);
      media.revert();
      window.clearTimeout(hoverTimeoutRef.current);
    };
  }, [allProjects.length]);

  return (
    <div id="portfolio" className="mywork">
      <div className="mywork-title">
        <LetterReveal as="h1" text="My Projects" />
        <img src="/theme_pattern.svg" alt="pattern" />
      </div>

      <div className="section-container">
        <div className="project-rail-heading">
          <LetterReveal as="h2" className="section-subtitle" text="All Projects" />
          <p>Scroll to explore · Hover to focus · Follow the rail</p>
        </div>

        <div
          className="featured-stage"
          ref={stageRef}
          role="region"
          tabIndex={0}
          aria-label="All projects"
        >
          <div className="featured-track" ref={trackRef} role="list">
            {allProjects.map((work, index) => (
              <article
                key={work.id}
                className="featured-card"
                role="listitem"
                data-cursor="project"
                data-cursor-label="EXPLORE"
                onPointerEnter={handleCardPointerEnter}
                onFocus={(event) => focusProject(event, index)}
                onPointerMove={updateProjectPointer}
                onPointerLeave={resetProjectPointer}
              >
                <span className="featured-hanger" aria-hidden="true" />
                <div className="featured-card-glow-layer" aria-hidden="true">
                  <div className="featured-card-glow" />
                </div>
                <div className="featured-card-media">
                  <Reveal className="featured-media-reveal" delay={0.45} duration={1.15} amount={0.15}>
                    <Image
                      src={work.img}
                      alt={`${work.name} project preview`}
                      fill
                      sizes="(max-width: 600px) 90vw, 340px"
                    />
                  </Reveal>
                  <span className="featured-count">
                    {String(index + 1).padStart(2, "0")} / {String(allProjects.length).padStart(2, "0")}
                  </span>
                </div>
                <div className="featured-details">
                  <LetterReveal as="h3" text={work.name} stagger={0.05} duration={0.5} />
                  <p>{work.title}</p>
                  <div className="featured-tech">
                    {work.tech.slice(0, 3).map((technology) => (
                      <span key={technology}>{technology}</span>
                    ))}
                  </div>
                  <Magnetic className="featured-magnetic-wrap" yStrength={0}>
                    <button
                      type="button"
                      onClick={() => handleProjectClick(work)}
                      data-cursor-label="OPEN"
                    >
                      Explore Project <span aria-hidden="true">→</span>
                    </button>
                  </Magnetic>
                </div>
              </article>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MyWork;
