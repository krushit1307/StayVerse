import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ListingCard from '../components/ListingCard';
import FilterChips from '../components/FilterChips';
import { FiSearch } from 'react-icons/fi';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Trending');
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await axios.get('/api/listings', { timeout: 90000 });
        console.log("API Response:", response.data);
        const data = Array.isArray(response.data) ? response.data : 
                     (response.data && response.data.listings) ? response.data.listings : [];
        setListings(data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching listings:", err);
        setError("Failed to fetch listings. Please ensure the backend server is running and database is connected.");
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const filteredListings = listings.filter(listing => {
    const titleMatch = listing?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const locMatch = listing?.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const categoryMatch = listing?.category === activeCategory;
    return (titleMatch || locMatch) && categoryMatch;
  });

  if (loading) {
    return (
      <div className="text-center py-20 font-body text-xl flex flex-col items-center justify-center gap-4">
        <div>Loading extraordinary places...</div>
        <div className="text-sm text-gray-500 max-w-md">
          (Please wait, Render's free-tier server takes about a minute to wake up on the first load!)
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 font-body px-6">
        <div className="text-red-500 text-xl mb-4 font-bold">{error}</div>
        <p className="text-gray-600 mb-6 max-w-lg mx-auto">
          If you are running locally, make sure your backend server is running (`node app.js`). If this is the deployed site, the server may still be waking up.
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-8 py-3 bg-[var(--primary-coral)] text-white rounded-full hover:bg-[var(--primary-orange)] transition-all font-semibold shadow-md active:scale-95 cursor-pointer"
        >
          Try Again / Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="w-full page-transition-wrapper">
      <div 
        className="relative w-full flex items-center justify-center -mt-16 px-4 overflow-hidden group"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.8) 100%), url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=90')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 60%',
          backgroundAttachment: 'fixed',
          minHeight: '100vh'
        }}
      >
        <div className="relative z-20 text-center max-w-4xl w-full mt-16">
          <h1 
            className="text-hero font-display italic font-bold mb-6 drop-shadow-2xl overflow-hidden whitespace-nowrap mx-auto border-r-4 border-transparent"
            style={{ 
              color: '#FFFFFF',
              textShadow: '0 4px 32px rgba(0,0,0,0.3)',
              animation: 'typewriter 1.2s steps(40, end) forwards, blink .75s step-end infinite',
              width: '0'
            }}
          >
            Discover Extraordinary Places
          </h1>
          
          <p 
            className="text-xl md:text-2xl font-body mb-10 opacity-0 anim-fadeUp delay-8"
            style={{ color: 'rgba(255, 255, 255, 0.88)' }}
          >
            Find your perfect escape in curated stays around the world.
          </p>

          <div 
            className={`bg-white rounded-full p-2 flex items-center shadow-xl text-left mx-auto max-w-3xl opacity-0 anim-scaleIn delay-8 transition-transform duration-300 ${searchFocused ? '-translate-y-2 shadow-2xl' : ''}`}
            style={{ animationDelay: '1s' }}
          >
            <div className="flex-1 px-6 py-3 border-r border-gray-200 hidden sm:block">
              <label className="block text-xs font-ui font-bold text-[var(--text-dark)] uppercase tracking-widest mb-1">Location</label>
              <input 
                type="text" 
                placeholder="Where are you going?" 
                className="w-full outline-none text-[#4A4A68] bg-transparent text-base font-body"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
            </div>
            <div className="flex-1 px-6 py-3 border-r border-gray-200 hidden md:block group/input">
              <label className="block text-xs font-ui font-bold text-[var(--text-dark)] uppercase tracking-widest mb-1">Check in</label>
              <input type="text" placeholder="Add dates" className="w-full outline-none text-[#4A4A68] bg-transparent text-base font-body" onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} />
            </div>
            <div className="flex-1 px-6 py-3 hidden md:block">
              <label className="block text-xs font-ui font-bold text-[var(--text-dark)] uppercase tracking-widest mb-1">Guests</label>
              <input type="text" placeholder="Add guests" className="w-full outline-none text-[#4A4A68] bg-transparent text-base font-body" onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} />
            </div>
            
            {/* Mobile simplified search */}
            <div className="flex-1 px-6 py-3 sm:hidden">
               <input 
                type="text" 
                placeholder="Where to?" 
                className="w-full outline-none text-[#4A4A68] bg-transparent text-base font-bold font-body"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
            </div>

            <button className="bg-[var(--primary-coral)] text-white p-4 rounded-full hover:bg-[var(--primary-orange)] transition-colors anim-pulseGlow relative overflow-hidden group/btn">
              <FiSearch size={24} className="relative z-10" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <FilterChips activeCategory={activeCategory} onCategoryChange={setActiveCategory} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredListings.length > 0 ? (
            filteredListings.map((listing, index) => (
              <ListingCard key={listing._id} listing={listing} index={index} />
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-gray-500 font-body">
              <p className="text-xl">No {activeCategory.toLowerCase()} places found matching "{searchTerm}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
