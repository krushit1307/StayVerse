import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiStar } from 'react-icons/fi';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';
import { useInView } from '../hooks/useInView';

export default function ListingCard({ listing, index = 0 }: { listing: any, index?: number }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [ref, inView] = useInView();

  const renderStars = (rating: number = 4.5) => {
    const stars = [];
    const roundedRating = Math.round(rating * 2) / 2;
    for (let i = 1; i <= 5; i++) {
      if (i <= roundedRating) {
        stars.push(
          <FaStar key={i} className="text-[#FFB100] w-3 h-3 anim-scaleIn" style={{ animationDelay: `${i * 50}ms` }} />
        );
      } else if (i - 0.5 === roundedRating) {
        stars.push(
          <FaStarHalfAlt key={i} className="text-[#FFB100] w-3 h-3 anim-scaleIn" style={{ animationDelay: `${i * 50}ms` }} />
        );
      } else {
        stars.push(
          <FaRegStar key={i} className="text-gray-300 w-3 h-3 anim-scaleIn" style={{ animationDelay: `${i * 50}ms` }} />
        );
      }
    }
    return stars;
  };

  const delayClass = `delay-${Math.min((index % 4) + 1, 8)}`; // columns staggered

  return (
    <div 
      ref={ref}
      className={`card flex flex-col h-full bg-white relative block cursor-pointer group ${inView ? `anim-fadeUp opacity-0 ${delayClass}` : 'opacity-0'}`}
    >
      <Link to={`/listings/${listing._id}`} className="flex-1 flex flex-col h-full">
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-[20px] bg-gray-100">
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{ backgroundSize: '200% auto', animation: 'shimmer 1.5s infinite linear' }} />
          )}
          <img 
            src={listing.image} 
            alt={listing.title} 
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover transition-transform duration-[600ms] cubic-bezier(0.16,1,0.3,1) group-hover:scale-[1.08] ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
          {/* Dark gradient overlay for hover legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-30 transition-opacity duration-300 pointer-events-none" />
          
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-full shadow-md z-10 flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#FF6B6B] anim-pulseGlow" />
            <span className="text-[10px] font-ui font-bold text-[#1A1A2E]">NEW</span>
          </div>


        </div>
        
        <div className="p-4 flex-1 flex flex-col transform translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
          <div className="flex justify-between items-start mb-1 gap-2">
            <h3 className="font-display font-semibold text-[1.2rem] text-[var(--text-dark)] group-hover:text-[var(--primary-coral)] transition-colors duration-200 line-clamp-1">{listing.title}</h3>
            <div className="flex items-center gap-1 text-sm font-medium shrink-0 pt-1">
              <div className="flex gap-0.5">
                {renderStars(listing.rating)}
              </div>
              <span className="font-ui text-xs ml-1">{listing.rating ? listing.rating.toFixed(1) : '4.5'}</span>
            </div>
          </div>
          
          <div className="flex items-center text-sm text-[var(--text-body)] mb-2 font-body group/location">
            <FiMapPin className="mr-1 group-hover/location:animate-[wiggle_0.3s_ease-in-out_infinite] group-hover:text-[var(--primary-coral)] transition-colors" />
            <style>{`@keyframes wiggle { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-2px); } 75% { transform: translateX(2px); } }`}</style>
            <span className="truncate">{listing.location}</span>
          </div>
          <div className="mb-3">
            <span className="text-[10px] font-ui font-bold bg-[#0EA5E9]/10 text-[#0EA5E9] px-2 py-1 rounded-full uppercase">
              {listing.country}
            </span>
          </div>
          
          <div className="mt-auto">
            <div className="inline-block bg-white/95 backdrop-blur-sm px-3 py-1 rounded-lg border border-gray-100 shadow-sm anim-float">
              <p className="text-[var(--text-dark)] font-body">
                <span className="font-bold text-[var(--primary-coral)] text-lg">
                  ₹{listing.price}
                </span>
                <span className="text-xs text-gray-500"> / night</span>
              </p>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
