'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';

export type BubbleVariant = 'default' | 'pro';

type Bubble = {
  id: number;
  size: number;
  startX: number;
  startY: number;
  duration: number;
  delay: number;
  yPath: number[];
  xPath: number[];
  scalePath: number[];
  /** 0 = gold, 1 = noir. Inversé selon variant. */
  tone: 'gold' | 'dark';
  opacity: number;
};

const BUBBLE_COUNT = 22;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function generateBubbles(): Bubble[] {
  return Array.from({ length: BUBBLE_COUNT }, (_, i) => {
    const size = rand(60, 220);
    const startX = rand(-10, 110); // % du viewport
    const startY = rand(-10, 110);
    const xJitter = rand(-30, 30);
    const yJitter = rand(-40, 40);
    return {
      id: i,
      size,
      startX,
      startY,
      duration: rand(14, 28),
      delay: rand(0, 6),
      xPath: [0, xJitter, -xJitter * 0.5, xJitter * 0.3, 0],
      yPath: [0, -yJitter * 0.8, yJitter * 0.6, -yJitter * 0.4, 0],
      scalePath: [1, 1.08, 0.95, 1.05, 1],
      tone: Math.random() > 0.5 ? 'gold' : 'dark',
      opacity: rand(0.25, 0.55),
    };
  });
}

export function FloatingBubbles({ variant }: { variant: BubbleVariant }) {
  // Génération côté client uniquement pour éviter mismatch hydratation
  const bubbles = useMemo(() => generateBubbles(), []);

  // En mode "pro" on inverse : ce qui était or devient noir, ce qui était noir devient or
  const colorFor = (tone: 'gold' | 'dark') => {
    if (variant === 'default') {
      return tone === 'gold' ? '#e5b547' : '#0a0a0a';
    }
    return tone === 'gold' ? '#0a0a0a' : '#e5b547';
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {bubbles.map((b) => (
        <motion.span
          key={b.id}
          initial={{ x: 0, y: 0, scale: 1 }}
          animate={{
            x: b.xPath.map((v) => `${v}vw`),
            y: b.yPath.map((v) => `${v}vh`),
            scale: b.scalePath,
          }}
          transition={{
            duration: b.duration,
            delay: b.delay,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: `${b.startX}%`,
            top: `${b.startY}%`,
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            opacity: b.opacity,
            background: `radial-gradient(circle at 35% 35%, ${colorFor(b.tone)}, transparent 70%)`,
            filter: 'blur(2px)',
            willChange: 'transform',
            transition: 'background 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      ))}
    </div>
  );
}
