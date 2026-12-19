'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, AlertTriangle } from 'lucide-react';

interface SOSButtonProps {
  onActivate: () => void;
  isActive: boolean;
  disabled?: boolean;
}

export default function SOSButton({ onActivate, isActive, disabled }: SOSButtonProps) {
  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const HOLD_DURATION = 2000; // 2 seconds

  const startHold = () => {
    if (disabled || isActive) return;

    setIsHolding(true);
    const startTime = Date.now();

    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setHoldProgress(progress);

      if (progress >= 100) {
        onActivate();
        resetHold();
      }
    }, 50);
  };

  const resetHold = () => {
    setIsHolding(false);
    setHoldProgress(0);
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <motion.button
        className={`
          relative w-40 h-40 rounded-full 
          flex items-center justify-center
          font-bold text-3xl text-white
          select-none cursor-pointer
          transition-all duration-300
          ${isActive 
            ? 'bg-gradient-to-br from-green-400 to-green-600 shadow-glow' 
            : 'bg-gradient-to-br from-blush-500 via-rose-500 to-rose-600 shadow-glow-lg'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}
        `}
        onMouseDown={startHold}
        onMouseUp={resetHold}
        onMouseLeave={resetHold}
        onTouchStart={startHold}
        onTouchEnd={resetHold}
        whileTap={{ scale: 0.95 }}
        aria-label={isActive ? 'Emergency Active' : 'Press and hold to activate SOS'}
      >
        {/* Progress ring */}
        {isHolding && (
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="48%"
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="4"
            />
            <circle
              cx="50%"
              cy="50%"
              r="48%"
              fill="none"
              stroke="white"
              strokeWidth="4"
              strokeDasharray={`${2 * Math.PI * 76}`}
              strokeDashoffset={`${2 * Math.PI * 76 * (1 - holdProgress / 100)}`}
              strokeLinecap="round"
              className="transition-all duration-50"
            />
          </svg>
        )}

        {/* Pulse animation */}
        {!isActive && (
          <>
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blush-400 to-rose-500 animate-ping-slow opacity-30" />
            <div className="absolute -inset-4 rounded-full bg-gradient-to-br from-blush-300 to-rose-400 opacity-20 blur-xl" />
          </>
        )}

        {/* Icon and text */}
        <div className="relative z-10 flex flex-col items-center gap-2">
          {isActive ? (
            <>
              <Shield className="w-12 h-12" />
              <span className="text-lg">ACTIVE</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-12 h-12" />
              <span>SOS</span>
            </>
          )}
        </div>
      </motion.button>

      <p className="text-sm text-gray-600 text-center max-w-xs">
        {isActive 
          ? 'Emergency is active. Help is on the way.'
          : 'Press and hold for 2 seconds to activate emergency SOS'
        }
      </p>
    </div>
  );
}
