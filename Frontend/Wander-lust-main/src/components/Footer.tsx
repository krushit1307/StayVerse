import React from 'react';
import { FiInstagram, FiTwitter, FiFacebook, FiGlobe } from 'react-icons/fi';
import { useInView } from '../hooks/useInView';

export default function Footer() {
  const [ref, inView] = useInView();

  return (
    <footer className="bg-[var(--footer-bg)] pt-16 pb-8 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-1">
            <h3 className="font-display font-bold text-xl mb-4 text-[var(--text-dark)] italic">Support</h3>
            <ul className="space-y-3 font-body text-sm text-[var(--text-body)]">
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Help Center</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Safety information</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Cancellation options</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Our COVID-19 Response</a></li>
            </ul>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-display font-bold text-xl mb-4 text-[var(--text-dark)] italic">Community</h3>
            <ul className="space-y-3 font-body text-sm text-[var(--text-body)]">
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">StayVerse.org: disaster relief</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Support Afghan refugees</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Celebrating diversity & belonging</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Combating discrimination</a></li>
            </ul>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-display font-bold text-xl mb-4 text-[var(--text-dark)] italic">Hosting</h3>
            <ul className="space-y-3 font-body text-sm text-[var(--text-body)]">
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Try hosting</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">AirCover: protection for Hosts</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Explore hosting resources</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Visit our community forum</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">How to host responsibly</a></li>
            </ul>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-display font-bold text-xl mb-4 text-[var(--text-dark)] italic">About</h3>
            <ul className="space-y-3 font-body text-sm text-[var(--text-body)]">
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Newsroom</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Learn about new features</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Letter from our founders</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Careers</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">Investors</a></li>
              <li><a href="#" className="hover:text-[var(--primary-coral)] hover:translate-x-1 inline-block transition-all duration-200 cursor-pointer">StayVerse Luxe</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4" ref={ref}>
          <div className="flex items-center gap-4 text-sm font-body text-[var(--text-body)] flex-wrap justify-center">
            <span className="font-display italic font-semibold text-base group relative hover:cursor-pointer">
              © {new Date().getFullYear()} StayVerse, Inc.
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none group-hover:opacity-50" style={{ backgroundSize: '200% 100%' }}></span>
            </span>
            <span className="hidden md:inline">·</span>
            <a href="#" className="hover:text-[var(--primary-coral)] transition-colors hover:underline">Privacy</a>
            <span className="hidden md:inline">·</span>
            <a href="#" className="hover:text-[var(--primary-coral)] transition-colors hover:underline">Terms</a>
            <span className="hidden md:inline">·</span>
            <a href="#" className="hover:text-[var(--primary-coral)] transition-colors hover:underline">Sitemap</a>
          </div>

          <div className="flex items-center gap-6">
            <button className="flex items-center gap-2 text-sm font-ui font-semibold hover:text-[var(--text-dark)] transition-colors">
              <FiGlobe /> English (US)
            </button>
            <button className="text-sm font-ui font-semibold hover:text-[var(--text-dark)] transition-colors">
              ₹ INR
            </button>

            <div className="flex items-center gap-4 ml-4">
              <a href="#" className={`text-gray-600 transition-all duration-300 hover:text-[var(--primary-coral)] hover:scale-[1.2] ${inView ? 'anim-scaleIn opacity-0 delay-1' : 'opacity-0'}`}>
                <FiFacebook size={20} className="hover:fill-[var(--primary-coral)] transition-colors" />
              </a>
              <a href="#" className={`text-gray-600 transition-all duration-300 hover:text-[var(--primary-coral)] hover:scale-[1.2] ${inView ? 'anim-scaleIn opacity-0 delay-2' : 'opacity-0'}`}>
                <FiTwitter size={20} className="hover:fill-[var(--primary-coral)] transition-colors" />
              </a>
              <a href="#" className={`text-gray-600 transition-all duration-300 hover:text-[var(--primary-coral)] hover:scale-[1.2] ${inView ? 'anim-scaleIn opacity-0 delay-3' : 'opacity-0'}`}>
                <FiInstagram size={20} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
