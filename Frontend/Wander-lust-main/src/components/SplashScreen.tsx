import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AiOutlineCompass } from 'react-icons/ai';

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 400); // Wait for fade out
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #FFF8F0 0%, #FFE8D6 50%, #FFF0F0 100%)' }}
        >
          {/* Floating dots background */}
          <div className="absolute top-1/4 left-1/4 w-4 h-4 rounded-full bg-[#FF6B6B]/20 anim-float delay-1" />
          <div className="absolute top-1/3 right-1/4 w-6 h-6 rounded-full bg-[#0EA5E9]/20 anim-float delay-3" />
          <div className="absolute bottom-1/3 left-1/3 w-3 h-3 rounded-full bg-[#FF8E53]/20 anim-float delay-5" />
          <div className="absolute bottom-1/4 right-1/3 w-8 h-8 rounded-full bg-[#FF6B6B]/10 anim-float delay-2" />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center z-10"
          >
            <AiOutlineCompass className="text-[80px] text-[#FF6B6B] mb-4 anim-rotateCompass" />
            <h1
              className="text-6xl font-display font-bold mb-2 tracking-tight"
              style={{
                background: 'linear-gradient(90deg, #FF6B6B, #FF8E53, #FFD700, #FF6B6B)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                animation: 'shimmer 2s linear infinite'
              }}
            >
              StayVerse
            </h1>
            <p className="text-gray-500 italic font-body text-xl opacity-0 anim-fadeIn delay-5">
              "Find your perfect escape"
            </p>
          </motion.div>

          <div className="absolute bottom-20 w-64 h-2 bg-gray-200/50 rounded-full overflow-hidden z-10">
            <div
              className="h-full bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53]"
              style={{ animation: 'loadBar 2.2s cubic-bezier(0.4,0,0.2,1) forwards' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
