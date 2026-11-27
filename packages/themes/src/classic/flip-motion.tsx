'use client';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { LINE } from './flip-sentences';

const defaultVariants: Variants = {
  initial: { y: '-20%', opacity: 0, filter: 'blur(1px)' },
  animate: {
    y: '0%',
    opacity: 1,
    filter: 'blur(0px)'
  },
  exit: {
    y: '40%',
    opacity: 0,
    filter: 'blur(1px)',
    transition: { ease: 'easeOut' }
  }
};

const reducedVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
};

/** The animated line of FlipSentences, loaded after the page: framer-motion is not part of the first load. */
export default function FlipMotion({ line, index }: { line: string; index: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p
        key={index}
        className={LINE}
        aria-hidden
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3 }}
        variants={reducedMotion ? reducedVariants : defaultVariants}
      >
        {line}
      </motion.p>
    </AnimatePresence>
  );
}
