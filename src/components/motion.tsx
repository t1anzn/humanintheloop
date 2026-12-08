"use client";

// Motion primitives for the site, following the modern-web-design and motion-framer skills:
// transform and opacity only, once per element, short and calm, and off when the user asks for reduced motion.

import { MotionConfig, motion, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

const group = (stagger: number, delay = 0): Variants => ({
  hidden: {},
  shown: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const tags = { div: motion.div, ul: motion.ul, ol: motion.ol, li: motion.li, p: motion.p, section: motion.section };
type Tag = keyof typeof tags;

type Props = { as?: Tag; className?: string; children: React.ReactNode };

/** Hero: children rise in one after another as soon as the page loads. */
export function Entrance({ as = "div", className, children }: Props) {
  const C = tags[as];
  return (
    <C data-reveal className={className} variants={group(0.08, 0.05)} initial="hidden" animate="shown">
      {children}
    </C>
  );
}

/** Scroll reveal: children rise in when the group first enters the viewport. */
export function Reveal({ as = "div", className, children, stagger = 0.07 }: Props & { stagger?: number }) {
  const C = tags[as];
  return (
    <C
      data-reveal
      className={className}
      variants={group(stagger)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </C>
  );
}

/** One animated child of an Entrance or Reveal group. */
export function Item({ as = "div", className, children }: Props) {
  const C = tags[as];
  return (
    <C data-reveal className={className} variants={rise}>
      {children}
    </C>
  );
}
