import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AiOutlineCompass, AiOutlineMenu, AiOutlineUser } from 'react-icons/ai';
import { FiSearch } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) setIsScrolled(true);
      else setIsScrolled(false);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`glass-nav py-4 px-6 md:px-12 flex items-center justify-between ${isScrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="flex items-center gap-2 group anim-slideInLeft">
        <AiOutlineCompass className="text-3xl text-[#FF6B6B] transition-transform duration-400 group-hover:rotate-180" />
        <span
          className="text-2xl font-bold font-display tracking-tight hidden sm:block gradient-text relative overflow-hidden"
          style={{
            backgroundSize: '200% auto',
          }}
        >
          <span className="group-hover:inline-block hover-shimmer" style={{ animation: 'shimmer 2s linear infinite', animationPlayState: 'paused' }}>
            StayVerse
          </span>
          <style>{`.group:hover .hover-shimmer { animation-play-state: running !important; }`}</style>
        </span>
      </Link>

      <div className="anim-fadeUp delay-1">
        <div
          className={`hidden md:flex items-center bg-white border rounded-full py-2 px-4 transition-all duration-300 ${searchFocused ? 'scale-105 border-[#FF6B6B]' : 'border-gray-200 hover:shadow-md'}`}
          style={{ boxShadow: searchFocused ? '0 4px 24px rgba(255,107,107,0.15)' : '' }}
        >
          <input
            type="text"
            placeholder="Anywhere • Any week • Add guests"
            className="bg-transparent border-none outline-none text-sm w-64 text-[#1A1A2E] placeholder-[#888] font-body"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          <div className="bg-[#FF6B6B] p-2 rounded-full text-white ml-2 cursor-pointer transition-transform hover:scale-110">
            <FiSearch size={16} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 relative anim-slideInRight delay-2">
        <Link
          to="/"
          className="hidden md:block text-sm py-2 px-4 rounded-full font-ui border border-gray-300 transition-all duration-300 hover:text-white relative overflow-hidden group"
        >
          <span className="relative z-10">Listings</span>
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53] transition-transform duration-300 -translate-x-full group-hover:translate-x-0" />
        </Link>
        <Link
          to="/listings/new"
          className="hidden md:block text-sm py-2 px-4 rounded-full font-ui border border-gray-300 transition-all duration-300 hover:text-white relative overflow-hidden group"
        >
          <span className="relative z-10">Become a Host</span>
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53] transition-transform duration-300 -translate-x-full group-hover:translate-x-0" />
        </Link>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex items-center gap-2 border border-gray-300 rounded-full p-2 hover:shadow-md transition-all duration-300 bg-white group hover:border-[#FF6B6B]"
        >
          <AiOutlineMenu size={20} className="text-[#4A4A68]" />
          <div className="bg-[#4A4A68] rounded-full p-1 text-white transition-all duration-300 group-hover:scale-110 group-hover:ring-2 group-hover:ring-[#FF6B6B] group-hover:ring-offset-1">
            <AiOutlineUser size={16} />
          </div>
        </button>

        <div
          className={`absolute top-14 right-0 w-48 bg-white rounded-xl shadow-xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 origin-top-right ${isMenuOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
        >
          {isLoggedIn ? (
            <>
              <div className="px-4 py-3 text-sm font-semibold border-b border-gray-100">{user?.username}</div>
              <Link to="/listings/new" className="px-4 py-3 text-sm hover:bg-gray-50 text-left font-body relative overflow-hidden group/link" onClick={() => setIsMenuOpen(false)}>
                <span className="relative z-10">Create Listing</span>
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#FF6B6B] transition-transform duration-300 origin-left scale-x-0 group-hover/link:scale-x-100" />
              </Link>
              <Link to="/bookings" className="px-4 py-3 text-sm hover:bg-gray-50 text-left font-body relative overflow-hidden group/link" onClick={() => setIsMenuOpen(false)}>
                <span className="relative z-10">My Bookings</span>
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#FF6B6B] transition-transform duration-300 origin-left scale-x-0 group-hover/link:scale-x-100" />
              </Link>
              <button onClick={() => { logout(); setIsMenuOpen(false); }} className="px-4 py-3 text-sm hover:bg-gray-50 text-left w-full font-body relative overflow-hidden group/link">
                <span className="relative z-10">Logout</span>
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#FF6B6B] transition-transform duration-300 origin-left scale-x-0 group-hover/link:scale-x-100" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-3 text-sm font-semibold hover:bg-gray-50 text-left font-body relative overflow-hidden group/link" onClick={() => setIsMenuOpen(false)}>
                <span className="relative z-10">Login</span>
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#FF6B6B] transition-transform duration-300 origin-left scale-x-0 group-hover/link:scale-x-100" />
              </Link>
              <Link to="/register" className="px-4 py-3 text-sm hover:bg-gray-50 text-left font-body relative overflow-hidden group/link" onClick={() => setIsMenuOpen(false)}>
                <span className="relative z-10">Register</span>
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#FF6B6B] transition-transform duration-300 origin-left scale-x-0 group-hover/link:scale-x-100" />
              </Link>
            </>
          )}
          <div className="md:hidden border-t border-gray-100">
            <Link to="/listings/new" className="px-4 py-3 text-sm hover:bg-gray-50 block font-body relative overflow-hidden group/link" onClick={() => setIsMenuOpen(false)}>
              <span className="relative z-10">Become a Host</span>
              <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#FF6B6B] transition-transform duration-300 origin-left scale-x-0 group-hover/link:scale-x-100" />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
