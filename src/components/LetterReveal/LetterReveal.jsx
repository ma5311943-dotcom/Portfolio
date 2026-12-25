"use client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const LetterReveal = ({
  text,
  as: Element = "span",
  className = "",
  delay = 0,
  stagger = 0.05,
  duration = 0.5,
  amount = 0.35,
  once = false,
  preserveWords = false,
  ...props
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once, amount });
  const shouldReduceMotion = useReducedMotion();
  const isRevealed = Boolean(shouldReduceMotion || isInView);

  let characterOffset = 0;
  const content = preserveWords
    ? text.split(/(\s+)/).map((word, wordIndex) => {
        if (/^\s+$/.test(word)) return word;

        const charactersInWord = Array.from(word);

        return (
          <span key={`word-${wordIndex}`} className="letter-reveal-word">
            {charactersInWord.map((character, characterIndex) => {
              const charDelay = delay + characterOffset * stagger;
              characterOffset += 1;
              return (
                <span
                  key={`${wordIndex}-${characterIndex}`}
                  aria-hidden="true"
                  className="letter-reveal-character"
                  style={{
                    animationDelay: `${charDelay}s`,
                    animationDuration: `${duration}s`,
                  }}
                >
                  {character}
                </span>
              );
            })}
          </span>
        );
      })
    : Array.from(text).map((character, index) => {
        if (character === " ") return " ";
        const charDelay = delay + index * stagger;
        return (
          <span
            key={`${character}-${index}`}
            aria-hidden="true"
            className="letter-reveal-character"
            style={{
              animationDelay: `${charDelay}s`,
              animationDuration: `${duration}s`,
            }}
          >
            {character}
          </span>
        );
      });

  return (
    <Element
      ref={ref}
      className={`letter-reveal${isRevealed ? " is-revealed" : ""}${className ? ` ${className}` : ""}`}
      aria-label={text}
      {...props}
    >
      {content}
    </Element>
  );
};

export default LetterReveal;
