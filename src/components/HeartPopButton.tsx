/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
}

interface HeartPopButtonProps {
  animeId: string;
  isBookmarked: boolean;
  onToggle: () => void;
  className?: string; // Standard styling passed from external lists/cards
  iconClassName?: string;
  title?: string;
  style?: React.CSSProperties;
}

// 5-pointed star SVG icon for particle explosion
const StarIcon = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full fill-current drop-shadow-[0_0_4px_currentColor]">
    <path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.87 1.4-8.168L.132 9.21l8.2-1.192z" />
  </svg>
);

export default function HeartPopButton({
  animeId,
  isBookmarked,
  onToggle,
  className = '',
  iconClassName = 'w-3 h-3',
  title = '',
  style
}: HeartPopButtonProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isPopping, setIsPopping] = useState(false);

  const createParticles = (): Particle[] => {
    const count = 12; // Standard beautiful count
    const newParticles: Particle[] = [];
    // Cyberpunk/Neon color palette
    const colors = [
      'text-yellow-400',
      'text-pink-500',
      'text-fuchsia-400',
      'text-cyan-400',
      'text-amber-300',
      'text-violet-400'
    ];

    for (let i = 0; i < count; i++) {
      // Direct angle calculation (spaced perfectly over 360deg circle with small random variations)
      const angle = (i * (360 / count)) + (Math.random() * 15 - 7.5);
      const radian = (angle * Math.PI) / 180;
      // High-velocity explosion distance (radial spread)
      const distance = 45 + Math.random() * 45;
      const x = Math.cos(radian) * distance;
      const y = Math.sin(radian) * distance;
      const size = 6 + Math.random() * 8; // Varied star sizing
      const color = colors[Math.floor(Math.random() * colors.length)];
      const delay = Math.random() * 0.08; // Slit shift stagger for organic motion

      newParticles.push({
        id: Date.now() + i + Math.random(),
        x,
        y,
        size,
        color,
        delay
      });
    }
    return newParticles;
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggle();

    // Trigger explosive visual reward on bookmark ADD action (like)
    if (!isBookmarked) {
      setIsPopping(true);
      const newParticles = createParticles();
      setParticles(newParticles);

      // Reset heart popping state
      setTimeout(() => {
        setIsPopping(false);
      }, 350);

      // Reset particles container
      setTimeout(() => {
        setParticles([]);
      }, 1000);
    }
  };

  return (
    <button
      onClick={handleLike}
      className={`relative ${className} select-none active:scale-90 transition-transform duration-200 outline-none`}
      title={title}
      style={style}
      id={`heart-pop-button-${animeId}`}
    >
      {/* Absolute container of floating stars */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[99]">
        <AnimatePresence>
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{ 
                scale: [0, 1.3, 0.9, 0], 
                x: p.x, 
                y: p.y, 
                opacity: [1, 1, 0.4, 0],
                rotate: [0, 180 + Math.random() * 180]
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 0.75, 
                ease: "easeOut",
                delay: p.delay
              }}
              className={`absolute ${p.color}`}
              style={{ width: p.size, height: p.size }}
            >
              <StarIcon />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Pulsating Ring (Micro-indicator on activation) */}
      <AnimatePresence>
        {isPopping && (
          <motion.span
            initial={{ scale: 0.6, opacity: 1, border: '2px solid rgba(236, 72, 153, 0.65)' }}
            animate={{ scale: 2.2, opacity: 0, border: '0px solid rgba(236, 72, 153, 0)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="absolute inset-0 rounded-lg pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Main Core Heart Icon Wrapper */}
      <motion.div
        animate={isPopping ? { scale: [1, 1.45, 0.95, 1.1, 1] } : {}}
        transition={{ duration: 0.45, ease: "easeInOut" }}
        className="flex items-center justify-center relative z-10"
      >
        <Heart 
          className={iconClassName} 
          fill={isBookmarked ? "currentColor" : "none"} 
          style={{ 
            transition: 'fill 0.2s ease',
            filter: isBookmarked ? 'drop-shadow(0 0 4px rgba(244, 63, 94, 0.5))' : 'none'
          }}
        />
      </motion.div>
    </button>
  );
}
