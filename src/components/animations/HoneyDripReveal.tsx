import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const HoneyDripReveal: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden"
    >
      <motion.svg
        initial={prefersReduced ? { opacity: 1 } : { y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        viewBox="0 0 1440 82"
        fill="none"
        preserveAspectRatio="none"
        className="h-12 w-full sm:h-16 drop-shadow-[0_6px_12px_rgba(184,115,8,0.22)]"
      >
        <defs>
          <linearGradient id="olivia-honey-drip" x1="0" y1="0" x2="1440" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4880F" stopOpacity="0.95" />
            <stop offset="25%" stopColor="#F4B936" stopOpacity="0.96" />
            <stop offset="52%" stopColor="#DF961C" stopOpacity="0.96" />
            <stop offset="78%" stopColor="#F7C948" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#C4780B" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="olivia-honey-shine" x1="0" y1="0" x2="0" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2B2" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#F9D56E" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#B86E08" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L1440,0 L1440,16 C1360,16 1345,48 1315,48 C1285,48 1272,20 1220,20 C1168,20 1142,34 1090,34 C1038,34 1020,64 986,64 C952,64 942,22 882,22 C822,22 792,42 742,42 C692,42 670,18 610,18 C550,18 530,72 496,72 C462,72 448,24 390,24 C332,24 308,48 268,48 C228,48 214,18 154,18 C94,18 70,36 0,26 Z"
          fill="url(#olivia-honey-drip)"
        />
        <path
          d="M0,0 L1440,0 L1440,12 C1360,12 1345,42 1315,42 C1285,42 1272,16 1220,16 C1168,16 1142,29 1090,29 C1038,29 1020,57 986,57 C952,57 942,18 882,18 C822,18 792,37 742,37 C692,37 670,14 610,14 C550,14 530,65 496,65 C462,65 448,20 390,20 C332,20 308,43 268,43 C228,43 214,14 154,14 C94,14 70,31 0,22 Z"
          fill="url(#olivia-honey-shine)"
        />
      </motion.svg>
    </div>
  );
};
