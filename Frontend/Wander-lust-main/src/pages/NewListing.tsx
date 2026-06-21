import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiHome, FiImage, FiSun, FiDroplet, FiCheck } from 'react-icons/fi';
import { AiOutlineCompass } from 'react-icons/ai';
import { FaMountain, FaSwimmingPool, FaLeaf, FaFire, FaChessRook } from 'react-icons/fa';
import { MdOutlineCabin } from 'react-icons/md';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ALL_AMENITIES } from '../constants/amenities';

const steps = [
  { id: 1, title: 'Category' },
  { id: 2, title: 'Details' },
  { id: 3, title: 'Amenities' },
  { id: 4, title: 'Photos' },
];

const categories = [
  { label: 'Trending', icon: FaFire },
  { label: 'Beach', icon: FiSun },
  { label: 'Mountains', icon: FaMountain },
  { label: 'Cabins', icon: MdOutlineCabin },
  { label: 'City', icon: FiHome },
  { label: 'Farms', icon: FaLeaf },
  { label: 'Pools', icon: FaSwimmingPool },
  { label: 'Castles', icon: FaChessRook },
  { label: 'Tiny homes', icon: FiHome },
  { label: 'Lake', icon: FiDroplet },
];

export default function NewListing() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [category, setCategory] = useState('');
  const [formData, setFormData] = useState({ 
    title: '', 
    description: '', 
    location: '', 
    country: '',
    price: '',
    guests: '4',
    bedrooms: '2',
    beds: '2',
    bathrooms: '1'
  });
  const [imageUrls, setImageUrls] = useState<string[]>(['', '', '', '', '']);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Fast Wifi', 'Kitchen']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clickEffect, setClickEffect] = useState(false);
  const navigate = useNavigate();

  const handleNext = () => setCurrentStep(Math.min(currentStep + 1, steps.length));
  const handlePrev = () => setCurrentStep(Math.max(currentStep - 1, 1));

  const generateAIImage = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const generatedUrl = `https://image.pollinations.ai/prompt/beautiful%20modern%20${category || 'house'}%20exterior%20travel%20destination%20airbnb?width=800&height=600`;
      setImageUrls(prev => {
        const next = [...prev];
        next[0] = generatedUrl;
        return next;
      });
      setIsGenerating(false);
    }, 800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClickEffect(true);
    setLoading(true);

    const coverImage = imageUrls[0] || `https://image.pollinations.ai/prompt/beautiful%20modern%20${category || 'house'}%20exterior%20travel%20destination%20airbnb?width=800&height=600`;
    const finalImages = imageUrls.filter(url => url.trim() !== '');
    if (finalImages.length === 0) {
      finalImages.push(coverImage);
    }

    try {
      await axios.post('http://localhost:8080/api/listings', {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        price: Number(formData.price),
        image: coverImage,
        images: finalImages,
        category: category || "Trending",
        country: formData.country || "Unknown",
        owner: user?.id,
        guests: Number(formData.guests),
        bedrooms: Number(formData.bedrooms),
        beds: Number(formData.beds),
        bathrooms: Number(formData.bathrooms),
        amenities: selectedAmenities,
      });
      setClickEffect(false);
      navigate('/');
    } catch (err) {
      console.error(err);
      alert("Failed to create listing");
    } finally {
      setLoading(false);
    }
  };

  const toggleAmenity = (label: string) => {
    setSelectedAmenities(prev =>
      prev.includes(label) ? prev.filter(a => a !== label) : [...prev, label]
    );
  };

  const currentStepData = steps.findIndex(s => s.id === currentStep);
  const progressPercent = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 page-transition-wrapper min-h-[80vh] flex flex-col">
      <div className="text-center mb-10 opacity-0 anim-fadeUp">
        <h1 className="text-4xl font-display font-bold text-[var(--text-dark)] italic mb-2">Host your home</h1>
        <p className="text-[var(--text-body)] font-body">Share your space and earn extra income</p>
      </div>

      <div className="mb-12 relative opacity-0 anim-fadeUp delay-1">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-[var(--primary-coral)] to-[var(--primary-orange)]"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
        <div className="relative flex justify-between">
          {steps.map((step) => {
            const isCompleted = step.id < currentStep;
            const isActive = step.id === currentStep;
            return (
              <div key={step.id} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 z-10 
                  ${isActive ? 'bg-white border-[var(--primary-coral)] text-[var(--primary-coral)] anim-pulseGlow' : 
                    isCompleted ? 'bg-[var(--primary-coral)] border-[var(--primary-coral)] text-white' : 
                    'bg-white border-gray-300 text-gray-400'}`}
                >
                  {isCompleted ? (
                    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <motion.polyline 
                        points="20 6 9 17 4 12" 
                        initial={{ strokeDasharray: 24, strokeDashoffset: 24 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </svg>
                  ) : <span className="font-ui font-bold">{step.id}</span>}
                </div>
                <span className={`text-xs font-ui font-bold uppercase transition-colors ${isActive || isCompleted ? 'text-[var(--text-dark)]' : 'text-gray-400'}`}>{step.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card-shadow p-8 flex-1 relative overflow-hidden bg-white mb-8 opacity-0 anim-scaleIn delay-2 border border-gray-100">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full h-full"
          >
            {currentStep === 1 && (
              <div className="h-full flex flex-col justify-center">
                <h2 className="text-2xl font-display font-bold text-[var(--text-dark)] mb-6 text-center">Which of these best describes your place?</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {categories.map(({ label, icon: Icon }, idx) => {
                    const isSelected = category === label;
                    return (
                      <motion.button
                        key={label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.04 + 0.1 }}
                        onClick={() => setCategory(label)}
                        whileTap={{ scale: 0.95 }}
                        className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all ${isSelected ? 'border-[var(--primary-coral)] bg-red-50 text-[var(--primary-coral)] scale-105' : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:text-gray-800'}`}
                        style={isSelected ? { animation: 'heartBeat 0.4s ease-out' } : {}}
                      >
                        <Icon className="text-2xl" />
                        <span className="font-ui font-semibold text-xs text-center leading-tight">{label}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="h-full flex flex-col justify-center space-y-4 max-w-lg mx-auto w-full">
                <h2 className="text-2xl font-display font-bold text-[var(--text-dark)] mb-2 text-center">Tell us about your place</h2>
                <div className="floating-label-group">
                  <input type="text" placeholder=" " value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                  <label>Title</label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="floating-label-group">
                    <input type="text" placeholder=" " value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                    <label>City / Location</label>
                  </div>
                  <div className="floating-label-group">
                    <input type="text" placeholder=" " value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} required />
                    <label>Country</label>
                  </div>
                </div>
                <div className="floating-label-group">
                  <input type="number" placeholder=" " value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
                  <label>Price per night (₹)</label>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="floating-label-group">
                    <input type="number" min="1" placeholder=" " value={formData.guests} onChange={e => setFormData({...formData, guests: e.target.value})} required />
                    <label>Max Guests</label>
                  </div>
                  <div className="floating-label-group">
                    <input type="number" min="0" placeholder=" " value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: e.target.value})} required />
                    <label>Bedrooms</label>
                  </div>
                  <div className="floating-label-group">
                    <input type="number" min="0" placeholder=" " value={formData.beds} onChange={e => setFormData({...formData, beds: e.target.value})} required />
                    <label>Beds</label>
                  </div>
                  <div className="floating-label-group">
                    <input type="number" min="0" placeholder=" " value={formData.bathrooms} onChange={e => setFormData({...formData, bathrooms: e.target.value})} required />
                    <label>Bathrooms</label>
                  </div>
                </div>

                <div className="floating-label-group">
                  <textarea 
                    placeholder=" " 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})} 
                    className="w-full padding-form p-4 pt-6 border border-gray-300 rounded-lg outline-none focus:border-[var(--primary-coral)] focus:ring-4 focus:ring-[#FF6B6B]/10 transition-all font-body min-h-[100px]"
                    required
                  />
                  <label style={{ top: formData.description ? '8px' : '20px', fontSize: formData.description ? '12px' : '16px' }}>Description</label>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="h-full flex flex-col justify-center">
                <h2 className="text-2xl font-display font-bold text-[var(--text-dark)] mb-2 text-center">What does your place offer?</h2>
                <p className="text-[var(--text-body)] font-body text-sm text-center mb-6">Select at least one amenity (required)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ALL_AMENITIES.map(({ label, icon: Icon }, idx) => {
                    const isSelected = selectedAmenities.includes(label);
                    return (
                      <motion.button
                        type="button"
                        key={label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.03 + 0.1 }}
                        onClick={() => toggleAmenity(label)}
                        whileTap={{ scale: 0.95 }}
                        className={`relative p-4 border-2 rounded-xl flex flex-col items-start gap-2 text-left transition-all ${
                          isSelected
                            ? 'border-[var(--primary-coral)] bg-red-50 text-[var(--primary-coral)]'
                            : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:text-gray-800'
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute top-2 right-2 w-5 h-5 bg-[var(--primary-coral)] rounded-full flex items-center justify-center">
                            <FiCheck size={12} className="text-white" />
                          </span>
                        )}
                        <Icon size={22} />
                        <span className="font-ui font-semibold text-xs leading-tight">{label}</span>
                      </motion.button>
                    );
                  })}
                </div>
                {selectedAmenities.length === 0 && (
                  <p className="text-red-400 text-xs text-center mt-3 font-ui">Please select at least one amenity to continue.</p>
                )}
              </div>
            )}

            {currentStep === 4 && (
              <div className="h-full flex flex-col justify-center max-w-2xl mx-auto w-full">
                <h2 className="text-2xl font-display font-bold text-[var(--text-dark)] mb-2 text-center">Add photos of your {category || 'place'}</h2>
                <p className="text-[var(--text-body)] font-body text-sm text-center mb-6">Upload up to 5 photos. The first image will be your listing's cover photo.</p>
                
                {/* 5-Image Preview Collage */}
                <div className="grid grid-cols-4 gap-2 mb-6 h-40">
                  <div className="col-span-2 row-span-2 bg-gray-100 rounded-xl overflow-hidden relative border border-gray-200">
                    {imageUrls[0] ? (
                      <img src={imageUrls[0]} alt="Cover preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <FiImage size={24} />
                        <span className="text-[10px] font-ui font-bold mt-1">COVER</span>
                      </div>
                    )}
                    {isGenerating && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                        <AiOutlineCompass className="animate-spin text-xl text-[var(--primary-coral)]" />
                      </div>
                    )}
                  </div>
                  {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="bg-gray-100 rounded-xl overflow-hidden relative border border-gray-200 flex items-center justify-center">
                      {imageUrls[idx] ? (
                        <img src={imageUrls[idx]} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                      ) : (
                        <FiImage className="text-gray-300" size={16} />
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  <div className="floating-label-group mb-0">
                    <input 
                      type="text" 
                      placeholder=" " 
                      value={imageUrls[0]} 
                      onChange={e => {
                        const next = [...imageUrls];
                        next[0] = e.target.value;
                        setImageUrls(next);
                      }} 
                    />
                    <label>Cover Photo URL *</label>
                  </div>
                  {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="floating-label-group mb-0">
                      <input 
                        type="text" 
                        placeholder=" " 
                        value={imageUrls[idx]} 
                        onChange={e => {
                          const next = [...imageUrls];
                          next[idx] = e.target.value;
                          setImageUrls(next);
                        }} 
                      />
                      <label>Photo URL {idx + 1}</label>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={generateAIImage}
                    disabled={isGenerating || !category}
                    className="flex-1 py-3 rounded-lg border border-[var(--primary-coral)] text-[var(--primary-coral)] font-ui font-bold hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-wider"
                  >
                    Generate Cover Photo with AI ✨
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setImageUrls(prev => {
                        const next = [...prev];
                        const cat = category || "Trending";
                        const categoryPlaceholders = {
                          Beach: [
                            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
                            "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80",
                            "https://images.unsplash.com/photo-1473116763269-b5541559d42b?w=800&q=80",
                            "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80"
                          ],
                          Mountains: [
                            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
                            "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80",
                            "https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?w=800&q=80",
                            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
                          ],
                          Cabins: [
                            "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800&q=80",
                            "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
                            "https://images.unsplash.com/photo-1475855581690-80accde3ae2b?w=800&q=80",
                            "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80"
                          ],
                          City: [
                            "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80",
                            "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800&q=80",
                            "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80",
                            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
                          ],
                          Pools: [
                            "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&q=80",
                            "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
                            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
                            "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80"
                          ]
                        };
                        const defaults = [
                          "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
                          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
                          "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
                          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80"
                        ];
                        const placeholders = categoryPlaceholders[cat] || defaults;
                        for (let i = 0; i < 5; i++) {
                          if (!next[i] || next[i].trim() === '') {
                            next[i] = i === 0 
                              ? `https://image.pollinations.ai/prompt/beautiful%20modern%20${cat}%20exterior%20travel%20destination%20airbnb?width=800&height=600`
                              : placeholders[i - 1];
                          }
                        }
                        return next;
                      });
                    }}
                    className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 font-ui font-bold hover:bg-gray-50 transition-colors text-xs uppercase tracking-wider"
                  >
                    Auto-Fill Remainder ✨
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-between items-center opacity-0 anim-fadeUp delay-3">
        <button 
          onClick={handlePrev}
          className={`font-ui font-bold px-6 py-2 underline transition-opacity ${currentStep === 1 ? 'opacity-0 pointer-events-none' : 'opacity-100 hover:text-[var(--primary-coral)]'}`}
        >
          Back
        </button>
        {currentStep < steps.length ? (
          <button 
            onClick={handleNext}
            disabled={(currentStep === 1 && !category) || (currentStep === 3 && selectedAmenities.length === 0)}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="relative">
            <button 
              type="submit" 
              disabled={loading}
              className={`btn-primary relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 w-32 ${!loading ? 'anim-pulseGlow' : 'opacity-80 cursor-wait'}`}
            >
              {clickEffect && <div className="ripple-element" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%) scale(0)', width: '200%', height: '200%' }} />}
              <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <AiOutlineCompass className="animate-spin text-xl" />
                  ) : 'Publish'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
