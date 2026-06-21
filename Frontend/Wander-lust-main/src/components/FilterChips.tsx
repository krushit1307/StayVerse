import React, { useRef, useState } from 'react';
import { useInView } from '../hooks/useInView';

const categories = [
  { label: 'Trending', icon: '🔥' },
  { label: 'Beach', icon: '🏖️' },
  { label: 'Mountains', icon: '🏔️' },
  { label: 'Cabins', icon: '🪵' },
  { label: 'City', icon: '🏙️' },
  { label: 'Farms', icon: '🌾' },
  { label: 'Pools', icon: '🏊' },
  { label: 'Castles', icon: '🏰' },
  { label: 'Tiny homes', icon: '🛖' },
  { label: 'Lake', icon: '🏞️' },
];

interface FilterChipsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function FilterChips({ activeCategory, onCategoryChange }: FilterChipsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [ref, inView] = useInView();

  const handleScroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({ left: dir === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative group my-8" ref={ref}>
      
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto gap-4 py-4 hide-scroll scroll-smooth" 
        style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}
      >
        {categories.map((cat, idx) => {
          const isActive = activeCategory === cat.label;
          const delayClass = `delay-${Math.min((idx % 8) + 1, 8)}`;
          
          return (
            <button 
              key={idx}
              onClick={() => onCategoryChange(cat.label)}
              className={`flex flex-col items-center gap-2 min-w-fit px-4 py-2 rounded-xl transition-all duration-300 transform font-ui ${inView ? 'anim-fadeUp opacity-0' : 'opacity-0'} ${delayClass} ${
                isActive 
                ? 'coral-gradient text-white scale-105 shadow-md shadow-coral' 
                : 'opacity-70 hover:opacity-100 hover:bg-gray-50 hover:-translate-y-1'
              }`}
            >
              <span className="text-2xl">{cat.icon}</span>
              <span className={`text-xs font-semibold whitespace-nowrap ${isActive ? 'text-white' : 'text-[var(--text-dark)]'}`}>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
